"""
Match Agent (Agent 3)
=====================
Scores candidates against a Job Description using:
  1. Vector cosine similarity (math score — no AI bias)
  2. LLM Gap Analysis with Company Context-aware reasoning
"""

import json
import numpy as np
from chromadb.utils import embedding_functions
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import JsonOutputParser
from pydantic import BaseModel, Field
from typing import List, Optional
from app.core.llm_factory import get_llm_for_agent

# ── Embedding function (same as Agent 2) ──
ef = embedding_functions.DefaultEmbeddingFunction()

# ── Output Schema for LLM Gap Analysis ──
class MatchReport(BaseModel):
    summary: str = Field(description="1-2 sentence summary of the candidate's fit for the role")
    match_percentage: float = Field(description="Vector-based match score as a percentage (0-100)")
    missing_skills: List[str] = Field(description="List of specific skills the candidate lacks")
    strengths: List[str] = Field(description="Key strengths that make this candidate a good fit")
    recommendation: str = Field(description="One of: STRONG_YES / YES / MAYBE / NO")
    reasoning: str = Field(description="Detailed reasoning paragraph explaining the recommendation, considering company context")


def calculate_vector_score(candidate_skills: list, job_description: str) -> float:
    """
    Pure math: cosine similarity between candidate skill sentence and job description.
    Returns a score between 0 and 1.
    """
    if not candidate_skills or not job_description:
        return 0.0

    # Build a single candidate sentence from skill tags
    candidate_sentence = ", ".join([s for s in candidate_skills if isinstance(s, str)])
    if not candidate_sentence.strip():
        return 0.0

    # Embed both texts
    embeddings = ef([candidate_sentence, job_description])
    cand_vec = np.array(embeddings[0])
    job_vec = np.array(embeddings[1])

    # Cosine similarity
    dot = np.dot(cand_vec, job_vec)
    norm = np.linalg.norm(cand_vec) * np.linalg.norm(job_vec)
    if norm == 0:
        return 0.0
    return float(dot / norm)


def run_llm_gap_analysis(
    candidate_profile: dict,
    normalized_skills: list,
    job_title: str,
    job_description: str,
    company_context: dict,
    vector_score: float,
    model_tier: str = "balanced",
) -> dict:
    """
    LLM-powered gap analysis: explains the score and gives a hiring recommendation.
    Uses company context to adjust for startup vs enterprise, etc.
    """
    llm = get_llm_for_agent(model_tier=model_tier, temperature=0.3)
    parser = JsonOutputParser(pydantic_object=MatchReport)

    # Build context representation
    company_name = company_context.get("name", "the company")
    company_type = company_context.get("company_type", "company")
    industry = company_context.get("industry", "the industry")
    priorities = company_context.get("priorities", [])
    dealbreakers = company_context.get("dealbreakers", [])
    
    # Build candidate summary from parsed profile
    personal = candidate_profile.get("personal_information", {})
    experience = candidate_profile.get("work_experience", [])
    education = candidate_profile.get("education", [])
    certifications = candidate_profile.get("certifications", [])
    
    exp_summary = "; ".join([
        f"{e.get('role', '')} at {e.get('company', '')} ({e.get('duration', '')})"
        for e in (experience[:3] if isinstance(experience, list) else [])
    ])
    edu_summary = "; ".join([
        f"{e.get('degree', '')} from {e.get('institution', '')}"
        for e in (education[:2] if isinstance(education, list) else [])
    ])

    prompt = ChatPromptTemplate.from_messages([
        ("system", """You are an expert technical recruiter AI. Your job is to evaluate a candidate against a job description.
Be honest, specific, and factor in the company context when making your recommendation.

IMPORTANT: Return ONLY valid JSON matching this schema:
{format_instructions}"""),
        ("human", """
## Company Context
- Company: {company_name} ({company_type})
- Industry: {industry}
- Priorities: {priorities}
- Dealbreakers: {dealbreakers}

## Job: {job_title}
### Job Description:
{job_description}

## Candidate Profile
- Name: {candidate_name}
- Experience: {exp_summary}
- Education: {edu_summary}
- Certifications: {certifications}
- Normalized Skill Tags: {normalized_skills}

## Vector Match Score
The mathematical cosine similarity between their skills and the JD = **{vector_score_pct}%**

## Your Task
1. Analyze what's excellent about this candidate for this specific role at {company_name}.
2. Identify specific skill gaps (missing skills from the JD).
3. Consider the company context: if it's a {company_type}, weigh {priorities} heavily.
4. If the candidate is missing something on the dealbreaker list, flag it with NO.
5. Return a structured match report.
""")
    ])

    chain = prompt | llm | parser
    result = chain.invoke({
        "format_instructions": parser.get_format_instructions(),
        "company_name": company_name,
        "company_type": company_type,
        "industry": industry,
        "priorities": ", ".join(priorities) if priorities else "General fit",
        "dealbreakers": ", ".join(dealbreakers) if dealbreakers else "None specified",
        "job_title": job_title,
        "job_description": job_description[:2000],  # Truncate for token limits
        "candidate_name": personal.get("name", "Unknown"),
        "exp_summary": exp_summary or "No experience listed",
        "edu_summary": edu_summary or "No education listed",
        "certifications": ", ".join(certifications) if certifications else "None",
        "normalized_skills": ", ".join(normalized_skills[:40] if normalized_skills else []),
        "vector_score_pct": round(vector_score * 100, 1),
    })

    return result


def run_match_agent_node(state: dict) -> dict:
    """
    LangGraph node: Orchestrator hands this the full state after Agent 2.
    Returns match_results with score + full LLM analysis.
    """
    print("[AGENT 3] Starting Match & Gap Analysis...")

    candidate_id = state.get("candidate_id")
    parsed_profile = state.get("parsed_profile") or {}
    normalized_skills = state.get("normalized_skills") or []
    company_context = state.get("company_context") or {}

    # Pull job from DB
    try:
        from app.models.database import Job, Candidate, db
        candidate = Candidate.query.get(candidate_id)
        job = Job.query.get(candidate.job_id) if candidate else None
    except Exception as e:
        print(f"[AGENT 3] DB fetch error: {e}")
        return {"match_results": {"error": str(e)}, "current_status": "FAILED_AT_MATCHING"}

    if not job:
        print("[AGENT 3] No job found for this candidate.")
        return {"match_results": {"error": "Job not found"}, "current_status": "FAILED_AT_MATCHING"}

    job_description = job.description or job.title
    job_title = job.title

    # Enrich company_context with job requirements if not already set
    if job.requirements and not company_context.get("required_skills"):
        company_context["required_skills"] = job.requirements

    # ── Step 1: Vector Score ──
    print(f"[AGENT 3] Matching Candidate {candidate_id} against Job: '{job_title}'")
    print(f"[AGENT 3] Context Profile: {company_context.get('name', 'Unknown')}")
    
    vector_score = calculate_vector_score(normalized_skills, job_description)
    print(f"[AGENT 3] Mathematical Similarity: {round(vector_score * 100, 1)}%")

    # ── Step 2: LLM Gap Analysis ──
    agent_configs = state.get("agent_config") or {}
    matching_tier = agent_configs.get("matching_agent", {}).get("model_tier", "balanced")
    print(f"[AGENT 3] Using model tier: '{matching_tier}'")
    try:
        analysis = run_llm_gap_analysis(
            candidate_profile=parsed_profile,
            normalized_skills=normalized_skills,
            job_title=job_title,
            job_description=job_description,
            company_context=company_context,
            vector_score=vector_score,
            model_tier=matching_tier,
        )
        # Override match_percentage with our authoritative vector score
        analysis["match_percentage"] = round(vector_score * 100, 1)
    except Exception as e:
        print(f"[AGENT 3] LLM analysis failed: {e}")
        analysis = {
            "summary": "Automated analysis unavailable.",
            "match_percentage": round(vector_score * 100, 1),
            "missing_skills": [],
            "strengths": [],
            "recommendation": "MAYBE",
            "reasoning": f"Vector math score: {round(vector_score * 100, 1)}%. Full LLM analysis failed: {e}"
        }

    match_results = {
        "vector_score": round(vector_score * 100, 1),
        **analysis
    }

    print(f"[AGENT 3] Match complete. Recommendation: {analysis.get('recommendation')} | Score: {analysis.get('match_percentage')}%")
    return {
        "match_results": match_results,
        "current_status": "MATCHING_COMPLETE"
    }
