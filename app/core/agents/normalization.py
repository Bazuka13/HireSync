"""
Normalization Agent
===================
Maps raw extracted skills to a canonical taxonomy with
synonym resolution and hierarchy inference.
"""


class NormalizationAgent:
    """Skill normalization agent."""

    def normalize(self, raw_skills: list[str]) -> list[dict]:
        """
        Normalize raw skill strings to canonical taxonomy entries.
        
        Returns:
            list of dicts with keys: canonical_name, category,
            proficiency_estimate, synonyms_matched
        """
        # TODO: Implement skill taxonomy mapping
        raise NotImplementedError("Normalization agent not yet implemented")

def run_normalization_agent_node(state):
    print(f"[ORCHESTRATOR] -> Handing over to Agent 2 (Normalization) - SKIPPING STUB")
    return {"current_status": "NORMALIZATION_COMPLETE_STUB"}
