# app/core/orchestrator.py

from typing import TypedDict, Optional, Dict, Any
from langgraph.graph import StateGraph, END

from app.core.agents.parsing import build_agent_1_graph
import time

# Initialize the parsing sub-graph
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
    parsed_profile: Optional[dict]      
    normalized_skills: Optional[list]   
    match_results: Optional[dict]       
    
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
        from app.models.database import Candidate, Job, Company
        candidate = Candidate.query.get(state["candidate_id"])
        if candidate:
            candidate.status = "INITIALIZING"
            db.session.commit()
            # Load company context from DB if not injected
            job = Job.query.get(candidate.job_id)
            if job:
                company = Company.query.get(job.company_id)
                cco = company.cco if company else None
                ctx = cco.context_json if cco else {}
                enriched_context = {
                    "name": company.name if company else "Unknown",
                    "industry": company.industry if company else "Tech",
                    **(ctx or {}),
                }
                return {"current_status": "INITIALIZING", "company_context": enriched_context}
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
            # Set to MATCHING so frontend knows Agent 3 is starting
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

    # Persist results to PostgreSQL
    try:
        from app import db
        from app.models.database import Candidate
        candidate = Candidate.query.get(state["candidate_id"])
        if candidate:
            candidate.match_score = match_data.get("match_percentage", match_data.get("vector_score", 0))

            # Build full explanation string for DB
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

            # Move to terminal status based on score
            score = candidate.match_score or 0
            if score >= 75:
                candidate.status = "shortlisted"
            elif score >= 40:
                candidate.status = "screened"
            else:
                candidate.status = "rejected"
            
            db.session.commit()
            print(f"[ORCHESTRATOR] Agent 3 Persistence Done. Final Status: {candidate.status}")
    except Exception as e:
        print(f"[ORCHESTRATOR] Matching DB final save failed: {e}")
        try:
            from app import db
            candidate = Candidate.query.get(state["candidate_id"])
            if candidate:
                candidate.status = "COMPLETED" # Fallback status
                db.session.commit()
        except: pass

    return {
        "match_results": match_data,
        "current_status": "COMPLETED"
    }


# ==========================================
# 4. BUILD THE MASTER GRAPH
# ==========================================
def build_master_orchestrator():
    workflow = StateGraph(MasterState)
    
    workflow.add_node("Initialize", initialize_pipeline_node)
    workflow.add_node("Agent_1_Parsing", run_parsing_agent_node)
    workflow.add_node("Agent_2_Normalizing", run_normalization_agent_node)
    workflow.add_node("Agent_3_Matching", run_matching_agent_node)
    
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
    
    workflow.add_edge("Agent_2_Normalizing", "Agent_3_Matching")
    workflow.add_edge("Agent_3_Matching", END)
    
    return workflow.compile()