# app/core/agents/experience.py
"""
Agent 4 — Experience & Seniority Agent
=======================================
Evaluates work history depth, calculates total years, and produces an
"Adjusted Seniority" rating calibrated to the hiring company's profile.
"""

import json
from typing import Dict, Any
from langchain_core.prompts import ChatPromptTemplate
from app.core.llm_factory import get_llm_for_agent


def run_experience_agent_node(state: Dict[str, Any]) -> Dict[str, Any]:
    """Evaluate candidate's experience depth and contextual seniority."""
    print(f"\n[AGENT 4] Evaluating Experience for Candidate: {state['candidate_id']}")

    parsed_profile = state.get("parsed_profile") or {}
    work_history = parsed_profile.get("work_experience") or []
    context = state.get("company_context") or {}

    # ── Fast path: no work history ──────────────────────────────────────────
    if not work_history:
        print("[AGENT 4] No work history found. Returning Entry-Level default.")
        return {
            "experience_results": {
                "calculated_years": 0.0,
                "adjusted_seniority": "Entry-Level",
                "contextual_fit": "No professional work history provided.",
                "red_flags": [],
            },
            "current_status": "EXPERIENCE_EVALUATED",
        }

    # ── LLM evaluation ──────────────────────────────────────────────────────
    agent_configs = state.get("agent_config") or {}
    experience_tier = agent_configs.get("experience_agent", {}).get("model_tier", "balanced")
    print(f"[AGENT 4] Using model tier: '{experience_tier}'")
    llm = get_llm_for_agent(model_tier=experience_tier, temperature=0)

    prompt = ChatPromptTemplate.from_messages([
        ("system", """You are an elite HR auditor evaluating a candidate's work history.
The hiring company is a {company_type} in the {industry} sector.

Your job:
1. Calculate total years of professional experience from the dates given.
2. Evaluate whether their experience scope (startup vs enterprise) fits the hiring company.
3. Detect job-hopping (< 8 months per role), title inflation, or unexplained gaps.
4. Output ONLY a valid JSON object. No markdown, no extra text.

Required JSON schema:
{{
  "calculated_years": <float>,
  "adjusted_seniority": "<Junior|Mid-Level|Senior|Lead|Executive>",
  "contextual_fit": "<1-2 sentences on how their background fits this company type>",
  "red_flags": ["<flag1>", "<flag2>"]
}}

If no red flags exist, return an empty list for red_flags."""),
        ("human", "Work History:\n{work_history}"),
    ])

    try:
        response = llm.invoke(
            prompt.format_messages(
                company_type=context.get("company_type") or context.get("type") or "Standard Company",
                industry=context.get("industry") or "General",
                work_history=json.dumps(work_history, indent=2),
            )
        )
        raw = response.content.strip()

        # Strip markdown fences if present
        if raw.startswith("```"):
            raw = raw.split("```")[1]
            if raw.startswith("json"):
                raw = raw[4:]
        raw = raw.strip()

        analysis = json.loads(raw)

        # Validate required keys
        for key in ("calculated_years", "adjusted_seniority", "contextual_fit", "red_flags"):
            if key not in analysis:
                analysis[key] = "" if key != "red_flags" else []

        print(
            f"[AGENT 4] ✔ {analysis.get('calculated_years', 0)} yrs → "
            f"{analysis.get('adjusted_seniority', '?')} | "
            f"Flags: {len(analysis.get('red_flags', []))}"
        )
        return {"experience_results": analysis, "current_status": "EXPERIENCE_EVALUATED"}

    except json.JSONDecodeError as e:
        print(f"[AGENT 4] JSON parse error — using safe fallback. Detail: {e}")
        return {
            "experience_results": {
                "calculated_years": 0.0,
                "adjusted_seniority": "Unknown",
                "contextual_fit": "Experience analysis could not be parsed.",
                "red_flags": [],
            },
            "current_status": "EXPERIENCE_EVALUATED",
        }
    except Exception as e:
        print(f"[AGENT 4] LLM call failed: {e}")
        return {
            "experience_results": {
                "calculated_years": 0.0,
                "adjusted_seniority": "Unknown",
                "contextual_fit": f"Experience evaluation error: {str(e)}",
                "red_flags": [],
            },
            "current_status": "EXPERIENCE_EVALUATED",
        }
