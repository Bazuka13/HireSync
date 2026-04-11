"""
Bias Detection Agent (Always ON)
================================
Anonymizes candidate data and generates fairness reports.
This agent CANNOT be disabled.
"""


class BiasDetectionAgent:
    """Bias detection and fairness audit agent."""

    def audit(self, match_result: dict, candidate_profile: dict) -> dict:
        """
        Run bias/fairness audit on a match result.
        
        Returns:
            dict with keys: bias_detected (bool), report (str),
            anonymization_applied (bool), demographic_flags (list)
        """
        # TODO: Implement bias detection and anonymization
        raise NotImplementedError("Bias detection agent not yet implemented")
