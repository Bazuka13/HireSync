"""
Normalization Agent (Agent 2)
=============================
Maps raw extracted skills to a canonical taxonomy using ChromaDB, 
Fuzzy matching, and Industry-aware RAG disambiguation.
"""

import chromadb
from chromadb.utils import embedding_functions
from rapidfuzz import process, fuzz
import numpy as np
from flask import current_app

# ── INITIALIZE CLIENT ──
client = chromadb.PersistentClient(path="./chroma_db_data")
ef = embedding_functions.DefaultEmbeddingFunction()
skills_coll = client.get_collection(name="skills_taxonomy", embedding_function=ef)

# ── COMMON SYNONYMS ──
SYNONYM_LOOKUP = {
    "k8s": "Kubernetes",
    "aws": "Amazon Web Services",
    "gcp": "Google Cloud Platform",
    "ror": "Ruby on Rails",
    "mern": ["MongoDB", "Express.js", "React", "Node.js"],
    "backend": "Backend Development",
    "frontend": "Frontend Development"
}

# ── AMBIGUOUS TERMS (RAG TARGETS) ──
AMBIGUOUS_TERMS = {
    "modeling": {
        "gaming": "3D Modeling",
        "game_development": "3D Modeling",
        "finance": "Financial Modeling",
        "business_and_finance": "Financial Modeling",
        "data": "Data Modeling",
        "data_and_ai": "Data Modeling"
    }
}

class NormalizationAgent:
    """Skill normalization agent with RAG & Hierarchy Inference."""

    def __init__(self, company_context=None):
        self.company_context = company_context or {}
        self.industry = self.company_context.get("industry", "").lower()
        
        # Pre-cache all canonical names for RapidFuzz
        metadatas = skills_coll.get(include=['metadatas'])['metadatas']
        self.all_canonical_names = [meta['canonical_name'] for meta in metadatas]

    def normalize_skill(self, raw_skill: str) -> list[dict]:
        """
        Processes a single raw skill through the multi-step cleaning pipeline.
        Returns a list of refined skill dictionaries.
        """
        raw_skill_cleaned = raw_skill.strip().lower()
        
        # Step 1: Synonym Mapping
        if raw_skill_cleaned in SYNONYM_LOOKUP:
            matches = SYNONYM_LOOKUP[raw_skill_cleaned]
            if isinstance(matches, list):
                return [self._resolve_single_skill(m) for m in matches]
            return [self._resolve_single_skill(matches)]

        # Step 2: RAG Disambiguation (High priority for ambiguous terms)
        if raw_skill_cleaned in AMBIGUOUS_TERMS:
            mapping = AMBIGUOUS_TERMS[raw_skill_cleaned]
            for industry_key, canonical in mapping.items():
                if industry_key in self.industry or self.industry in industry_key:
                    return [self._resolve_single_skill(canonical)]

        # Step 3: Fuzzy Matching (Catch typos)
        fuzzy_match = process.extractOne(
            raw_skill_cleaned, 
            [n.lower() for n in self.all_canonical_names], 
            scorer=fuzz.WRatio
        )
        if fuzzy_match and fuzzy_match[1] > 85:
            # Match the lowercase back to original capitalization
            try:
                idx = [n.lower() for n in self.all_canonical_names].index(fuzzy_match[0])
                canonical = self.all_canonical_names[idx]
                return [self._resolve_single_skill(canonical)]
            except: pass

        # Step 4: Vector Search (ChromaDB) for Semantic Match
        results = skills_coll.query(
            query_texts=[raw_skill],
            n_results=3
        )
        
        if results['documents'] and results['distances'][0][0] < 0.4:
            # If we have multiple high matches, pick the one most related to the industry sub_category
            top_matches = results['metadatas'][0]
            for meta in top_matches:
                if self.industry in meta['category'].lower() or self.industry in meta['sub_category'].lower():
                    return [self._resolve_single_skill(meta['canonical_name'])]
            
            # Default to first match if no industry hint
            return [self._resolve_single_skill(top_matches[0]['canonical_name'])]

        # Fallback: Return raw if no high-confidence match found
        return [{"name": raw_skill, "tags": ["unverified"]}]

    def _resolve_single_skill(self, canonical_name: str) -> dict:
        """Helper to fetch metadata and build tags."""
        res = skills_coll.get(where={"canonical_name": {"$eq": canonical_name}}, include=['metadatas'])
        if res['metadatas']:
            meta = res['metadatas'][0]
            # hierarchy inference: category and sub_category
            return {
                "name": canonical_name,
                "tags": [meta['category'], meta['sub_category'], "normalized"]
            }
        return {"name": canonical_name, "tags": ["normalized"]}

    def process_all(self, raw_skills: list[str]) -> list[str]:
        """
        Full pipeline: normalizes all skills and flattens into a tag list 
        for Candidate.skills as requested by the user.
        """
        final_skill_tags = set()
        for s in raw_skills:
            normalized_list = self.normalize_skill(s)
            for item in normalized_list:
                # Add the skill name itself as a tag
                final_skill_tags.add(item['name'])
                # Add categories as tags (Hierarchy Inference)
                for tag in item.get('tags', []):
                    final_skill_tags.add(tag)
        
        return list(final_skill_tags)

def run_normalization_agent_node(state):
    """LangGraph node for orchestrator inclusion."""
    from app.core.agents.normalization import NormalizationAgent
    
    # Extraction skills from the parsing agent output
    raw_skills_obj = state.get("parsed_profile", {}).get("skills", {})
    # skills is often a dict with 'technical', 'soft', etc.
    raw_list = []
    if isinstance(raw_skills_obj, dict):
        for k, v in raw_skills_obj.items():
            if isinstance(v, list): raw_list.extend(v)
            elif isinstance(v, str): raw_list.append(v)
    else:
        raw_list = raw_skills_obj if isinstance(raw_skills_obj, list) else []

    agent = NormalizationAgent(company_context=state.get("company_context", {}))
    normalized_tags = agent.process_all(raw_list)
    
    print(f"[AGENT 2] Normalized {len(raw_list)} raw skills into {len(normalized_tags)} tags.")
    
    return {
        "normalized_skills": normalized_tags,
        "current_status": "NORMALIZATION_COMPLETE"
    }
