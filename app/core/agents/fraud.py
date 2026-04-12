# app/core/agents/fraud.py
"""
Agent 5 — Fraud & Integrity Agent
===================================
Acts as a digital detective: detects timeline overlaps, keyword stuffing,
AI-generated fluff, and title inflation in the parsed candidate profile.
"""

import json
from typing import Dict, Any
from langchain_core.prompts import ChatPromptTemplate
from app.core.llm_factory import get_llm_for_agent


def run_fraud_agent_node(state: Dict[str, Any]) -> Dict[str, Any]:
    """Run integrity check on the parsed candidate profile."""
    print(f"\n[AGENT 5] Fraud & Integrity Check -- Candidate: {state['candidate_id']}")

    parsed_profile = state.get("parsed_profile") or {}
    normalized_skills = state.get("normalized_skills") or []
    experience_results = state.get("experience_results") or {}

    if not parsed_profile:
        print("[AGENT 5] No profile data. Marking as unverifiable.")
        return {
            "fraud_analysis": {
                "risk_level": "Unknown",
                "fraud_indicators": ["No profile data available for audit."],
                "confidence_score": 0.0,
                "fraud_score": 0,
            },
            "current_status": "FRAUD_CHECK_COMPLETE",
        }

    # Build a compact audit payload
    work_exp = parsed_profile.get("work_experience") or []
    education = parsed_profile.get("education") or []
    raw_skills = parsed_profile.get("skills") or {}
    skills_count = len(normalized_skills) or (
        len(raw_skills.get("technical", [])) + len(raw_skills.get("soft", []))
    )
    calc_years = experience_results.get("calculated_years", 0) or 0

    audit_payload = {
        "work_experience": work_exp,
        "education": education,
        "skills_count": skills_count,
        "normalized_skills_sample": normalized_skills[:20],
        "calculated_years_of_experience": calc_years,
        "raw_summary": parsed_profile.get("summary") or parsed_profile.get("objective") or "",
    }

    # LLM evaluation
    agent_configs = state.get("agent_config") or {}
    fraud_tier = agent_configs.get("fraud_agent", {}).get("model_tier", "fast")
    print(f"[AGENT 5] Using model tier: '{fraud_tier}'")
    llm = get_llm_for_agent(model_tier=fraud_tier, temperature=0)

    prompt = ChatPromptTemplate.from_messages([
        ("system", """You are a strict technical recruiter and fraud detection system.
Audit this candidate profile for integrity issues. Check for:

1. IMPOSSIBLE TIMELINES: Overlapping full-time jobs, graduating years AFTER entering senior roles.
2. KEYWORD STUFFING: More than 30 distinct technical skills claimed by someone with < 2 years experience.
3. TITLE INFLATION: CTO/VP roles lasting < 4 months with zero team references.
4. AI-GENERATED FLUFF: Overuse of words like delve, testament, tapestry, nuanced, synergy.
5. IMPOSSIBLE EXPERIENCE RATIOS: Claiming 5+ years in a technology less than 3 years old.

Be skeptical but FAIR. Give benefit of the doubt on ambiguous data.
If everything looks normal, return Low risk.

Output ONLY a valid JSON object. No markdown, no extra text.

Required schema:
{{
  "risk_level": "<Low|Medium|High>",
  "fraud_indicators": ["<specific anomaly 1>", "<specific anomaly 2>"],
  "confidence_score": <float 0.0 to 1.0>
}}

If no fraud indicators, return an empty list for fraud_indicators."""),
        ("human", "Candidate Audit Data:\n{audit_payload}"),
    ])

    try:
        response = llm.invoke(
            prompt.format_messages(
                audit_payload=json.dumps(audit_payload, indent=2)
            )
        )
        raw = response.content.strip()

        # Strip markdown fences if present
        if raw.startswith("```"):
            raw = raw.split("```")[1]
            if raw.startswith("json"):
                raw = raw[4:]
        raw = raw.strip()

        fraud_report = json.loads(raw)

        # Validate required keys
        for key in ("risk_level", "fraud_indicators", "confidence_score"):
            if key not in fraud_report:
                fraud_report[key] = "Low" if key == "risk_level" else ([] if key == "fraud_indicators" else 0.5)

        # Derive numeric fraud_score for DB (0-100)
        risk_map = {"Low": 10, "Medium": 50, "High": 90, "Unknown": 0}
        fraud_report["fraud_score"] = risk_map.get(fraud_report.get("risk_level", "Low"), 10)

        print(
            f"[AGENT 5] Risk: {fraud_report.get('risk_level')} | "
            f"Confidence: {fraud_report.get('confidence_score', 0):.0%} | "
            f"Indicators: {len(fraud_report.get('fraud_indicators', []))}"
        )
        return {"fraud_analysis": fraud_report, "current_status": "FRAUD_CHECK_COMPLETE"}

    except json.JSONDecodeError as e:
        print(f"[AGENT 5] JSON parse error -- Low-risk fallback. Detail: {e}")
        return {
            "fraud_analysis": {
                "risk_level": "Low",
                "fraud_indicators": [],
                "confidence_score": 0.5,
                "fraud_score": 10,
            },
            "current_status": "FRAUD_CHECK_COMPLETE",
        }
    except Exception as e:
        print(f"[AGENT 5] LLM call failed: {e}")
        return {
            "fraud_analysis": {
                "risk_level": "Unknown",
                "fraud_indicators": [f"Fraud detection error: {str(e)}"],
                "confidence_score": 0.0,
                "fraud_score": 0,
            },
            "current_status": "FRAUD_CHECK_COMPLETE",
        }
