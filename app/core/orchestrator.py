# app/core/orchestrator.py

from typing import TypedDict, Optional, Dict, Any
from langgraph.graph import StateGraph, END

from app.core.agents.parsing import build_agent_1_graph
import time

# Initialize the parsing sub-graph (module-level, created once)
parser_subgraph = build_agent_1_graph()

# ==========================================
# 2. DEFINE THE MASTER STATE
# ==========================================
class MasterState(TypedDict):
    candidate_id: int
    file_path: str

    # Context & Configuration injected from PostgreSQL
    company_context: Dict[str, Any]
    agent_config: Dict[str, Any]

    # Outputs from the Agents
    parsed_profile: Optional[dict]       # Agent 1
    normalized_skills: Optional[list]    # Agent 2
    match_results: Optional[dict]        # Agent 3
    experience_results: Optional[dict]   # Agent 4
    fraud_analysis: Optional[dict]       # Agent 5

    # Pipeline Tracking
    error: Optional[str]
    current_status: str


# ==========================================
# 3. DEFINE THE NODES
# ==========================================
def initialize_pipeline_node(state: MasterState):
    print(f"\n[ORCHESTRATOR] STARTING PIPELINE FOR CANDIDATE: {state['candidate_id']}")
    try:
        from app import db
        from app.models.database import Candidate, Job, Company, AgentConfig

        candidate = Candidate.query.get(state["candidate_id"])
        if candidate:
            candidate.status = "INITIALIZING"
            db.session.commit()

            # ── Load company context ──────────────────────────────────────
            job = Job.query.get(candidate.job_id)
            enriched_context = {}
            user_id = None
            if job:
                company = Company.query.get(job.company_id)
                cco = company.cco if company else None
                ctx = cco.context_json if cco else {}
                enriched_context = {
                    "name": company.name if company else "Unknown",
                    "industry": company.industry if company else "Tech",
                    **(ctx or {}),
                }
                # Get the company owner's user_id for config lookup
                from app.models.database import User
                owner = User.query.filter_by(company_id=company.id).first() if company else None
                user_id = owner.id if owner else None

            # ── Load agent config from DB ─────────────────────────────────
            agent_config = dict(AgentConfig.DEFAULT_CONFIG)
            if user_id:
                rows = AgentConfig.query.filter_by(user_id=user_id).all()
                for row in rows:
                    if row.agent_name in agent_config:
                        agent_config[row.agent_name]["model_tier"] = row.model_tier

            # Inject the parsing model tier into the sub-graph module
            from app.core.agents.parsing import set_parsing_model_tier
            set_parsing_model_tier(agent_config.get("parsing_agent", {}).get("model_tier", "fast"))

            print(f"[ORCHESTRATOR] Agent config loaded: "
                  + " | ".join(f"{k} -> {v['model_tier']}" for k, v in agent_config.items()))

            return {
                "current_status": "INITIALIZING",
                "company_context": enriched_context,
                "agent_config": agent_config,
            }
    except Exception as e:
        print(f"[ORCHESTRATOR] Init warning: {e}")
    return {"current_status": "INITIALIZING"}


def run_parsing_agent_node(state: MasterState):
    print(f"[ORCHESTRATOR] -> Handing over to Agent 1 (Parsing)...")

    agent_1_initial_state = {
        "file_path": state["file_path"],
        "raw_text": "",
        "parsed_json": {},
        "error": ""
    }

    try:
        from app import db
        from app.models.database import Candidate
        candidate = Candidate.query.get(state["candidate_id"])
        if candidate:
            candidate.status = "PARSING"
            db.session.commit()
    except Exception:
        pass

    result = parser_subgraph.invoke(agent_1_initial_state)

    if result.get("error"):
        print(f"[ORCHESTRATOR] [ERROR] Agent 1 Failed: {result['error']}")
        try:
            from app import db
            from app.models.database import Candidate
            candidate = Candidate.query.get(state["candidate_id"])
            if candidate:
                candidate.status = "error"
                db.session.commit()
        except RuntimeError:
            pass
        return {"error": result["error"], "current_status": "FAILED_AT_PARSING"}

    print(f"[ORCHESTRATOR] [OK] Agent 1 Parsing Successful!")

    try:
        from app import db
        from app.models.database import Candidate
        candidate = Candidate.query.get(state["candidate_id"])
        if candidate:
            parsed = result["parsed_json"]
            personal_info = parsed.get("personal_information", {})
            candidate.name = personal_info.get("name")
            candidate.email = personal_info.get("contact")
            candidate.location = personal_info.get("location")
            candidate.parsed_data = parsed
            candidate.status = "EXTRACTING_DATA"
            db.session.commit()
            time.sleep(1.2)
    except Exception:
        pass

    return {
        "parsed_profile": result["parsed_json"],
        "current_status": "PARSING_COMPLETE"
    }


def run_normalization_agent_node(state: MasterState):
    print(f"[ORCHESTRATOR] -> Handing over to Agent 2 (Normalization)...")

    from app.core.agents.normalization import run_normalization_agent_node as agent_2_logic
    result = agent_2_logic(state)

    try:
        from app import db
        from app.models.database import Candidate
        candidate = Candidate.query.get(state["candidate_id"])
        if candidate:
            candidate.status = "NORMALIZING"
            db.session.commit()
            candidate.skills = result["normalized_skills"]
            candidate.status = "MATCHING"
            db.session.commit()
            print(f"[ORCHESTRATOR] Agent 2 Done. Synced {len(candidate.skills)} skills. Moving to Agent 3...")
    except Exception as e:
        print(f"[ORCHESTRATOR] Normalization DB update failed: {e}")

    return {
        "normalized_skills": result["normalized_skills"],
        "current_status": "MATCHING"
    }


def run_matching_agent_node(state: MasterState):
    print(f"[ORCHESTRATOR] -> Handing over to Agent 3 (Matching)...")

    try:
        from app import db
        from app.models.database import Candidate
        candidate = Candidate.query.get(state["candidate_id"])
        if candidate:
            candidate.status = "MATCHING"
            db.session.commit()
    except Exception:
        pass

    try:
        from app.core.agents.matching import run_match_agent_node
        result = run_match_agent_node(state)
        match_data = result.get("match_results", {})
    except Exception as e:
        print(f"[ORCHESTRATOR] Agent 3 CRITICAL FAILURE: {e}")
        match_data = {
            "match_percentage": 0,
            "summary": "AI Matching failed due to a system error.",
            "recommendation": "MAYBE",
            "reasoning": f"Critical Error in Match Agent: {str(e)}"
        }

    # Persist match results — but DON'T set the terminal status yet
    # (Agents 4 and 5 will run next; final status is set by Agent 5)
    try:
        from app import db
        from app.models.database import Candidate
        candidate = Candidate.query.get(state["candidate_id"])
        if candidate:
            candidate.match_score = match_data.get("match_percentage", match_data.get("vector_score", 0))

            explanation_parts = []
            if match_data.get("summary"):
                explanation_parts.append(f"SUMMARY: {match_data['summary']}")
            if match_data.get("strengths"):
                explanation_parts.append(f"STRENGTHS: {', '.join(match_data['strengths'])}")
            if match_data.get("missing_skills"):
                explanation_parts.append(f"GAPS: {', '.join(match_data['missing_skills'])}")
            if match_data.get("recommendation"):
                explanation_parts.append(f"RECOMMENDATION: {match_data['recommendation']}")
            if match_data.get("reasoning"):
                explanation_parts.append(f"REASONING: {match_data['reasoning']}")

            candidate.match_explanation = "\n\n".join(explanation_parts)
            # Hold at MATCHING status — Agent 4 will advance it
            candidate.status = "PROFILING"
            db.session.commit()
            print(f"[ORCHESTRATOR] Agent 3 Done. Match score: {candidate.match_score}%. Moving to Agent 4...")
    except Exception as e:
        print(f"[ORCHESTRATOR] Matching DB save failed: {e}")

    return {
        "match_results": match_data,
        "current_status": "MATCH_COMPLETE"
    }


def run_experience_agent_node(state: MasterState):
    print(f"[ORCHESTRATOR] -> Handing over to Agent 4 (Experience)...")

    try:
        from app import db
        from app.models.database import Candidate
        candidate = Candidate.query.get(state["candidate_id"])
        if candidate:
            candidate.status = "PROFILING"
            db.session.commit()
    except Exception:
        pass

    from app.core.agents.experience import run_experience_agent_node as agent_4_logic
    result = agent_4_logic(state)

    try:
        from app import db
        from app.models.database import Candidate
        candidate = Candidate.query.get(state["candidate_id"])
        if candidate:
            candidate.experience_analysis = result.get("experience_results")
            candidate.status = "AUDITING"
            db.session.commit()
            exp = result.get("experience_results", {})
            print(f"[ORCHESTRATOR] Agent 4 Done. Seniority: {exp.get('adjusted_seniority')}. Moving to Agent 5...")
    except Exception as e:
        print(f"[ORCHESTRATOR] Experience DB save failed: {e}")

    return result


def run_fraud_agent_node(state: MasterState):
    print(f"[ORCHESTRATOR] -> Handing over to Agent 5 (Fraud)...")

    try:
        from app import db
        from app.models.database import Candidate
        candidate = Candidate.query.get(state["candidate_id"])
        if candidate:
            candidate.status = "AUDITING"
            db.session.commit()
    except Exception:
        pass

    from app.core.agents.fraud import run_fraud_agent_node as agent_5_logic
    result = agent_5_logic(state)
    fraud_data = result.get("fraud_analysis", {})

    # ── Persist Agent 5 results and set FINAL terminal status ──
    try:
        from app import db
        from app.models.database import Candidate
        candidate = Candidate.query.get(state["candidate_id"])
        if candidate:
            candidate.fraud_analysis = fraud_data
            candidate.fraud_score = fraud_data.get("fraud_score", 0)
            candidate.fraud_flags = fraud_data.get("fraud_indicators", [])

            # Final status based on match score (set by Agent 3)
            score = candidate.match_score or 0
            if score >= 75:
                candidate.status = "shortlisted"
            elif score >= 40:
                candidate.status = "screened"
            else:
                candidate.status = "rejected"

            db.session.commit()
            print(
                f"[ORCHESTRATOR] Agent 5 Done. Fraud Risk: {fraud_data.get('risk_level')}. "
                f"Final Status: {candidate.status}"
            )
    except Exception as e:
        print(f"[ORCHESTRATOR] Fraud DB save failed: {e}")
        try:
            from app import db
            candidate = Candidate.query.get(state["candidate_id"])
            if candidate:
                score = candidate.match_score or 0
                candidate.status = "shortlisted" if score >= 75 else ("screened" if score >= 40 else "rejected")
                db.session.commit()
        except Exception:
            pass

    return result


# ==========================================
# 4. BUILD THE MASTER GRAPH
# ==========================================
def build_master_orchestrator():
    workflow = StateGraph(MasterState)

    workflow.add_node("Initialize", initialize_pipeline_node)
    workflow.add_node("Agent_1_Parsing", run_parsing_agent_node)
    workflow.add_node("Agent_2_Normalizing", run_normalization_agent_node)
    workflow.add_node("Agent_3_Matching", run_matching_agent_node)
    workflow.add_node("Agent_4_Experience", run_experience_agent_node)
    workflow.add_node("Agent_5_Fraud", run_fraud_agent_node)

    workflow.set_entry_point("Initialize")
    workflow.add_edge("Initialize", "Agent_1_Parsing")

    def check_parsing_status(state: MasterState):
        if state.get("error"):
            return "end"
        return "continue"

    workflow.add_conditional_edges(
        "Agent_1_Parsing",
        check_parsing_status,
        {"continue": "Agent_2_Normalizing", "end": END}
    )

    # Linear pipeline: Agent 2 → 3 → 4 → 5 → END
    workflow.add_edge("Agent_2_Normalizing", "Agent_3_Matching")
    workflow.add_edge("Agent_3_Matching", "Agent_4_Experience")
    workflow.add_edge("Agent_4_Experience", "Agent_5_Fraud")
    workflow.add_edge("Agent_5_Fraud", END)

    return workflow.compile()