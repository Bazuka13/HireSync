"""
Matching Agent
==============
Semantic vector similarity matching between candidate profiles and job descriptions.
"""


class MatchingAgent:
    """Semantic matching agent."""

    def match(self, candidate_profile: dict, job_description: dict) -> dict:
        """
        Compute match score between candidate and JD.
        
        Returns:
            dict with keys: score (0-100), explanation,
            skill_gaps, skill_matches
        """
        # TODO: Implement vector similarity matching via ChromaDB
        raise NotImplementedError("Matching agent not yet implemented")
