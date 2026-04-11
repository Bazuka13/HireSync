"""
Orchestrator
=============
LangGraph-based coordination of the agent pipeline.
Runs: Parse → Normalize → Match → Fraud → Bias (always-on).
"""

from app.core.agents import (
    ParsingAgent,
    NormalizationAgent,
    MatchingAgent,
    FraudDetectionAgent,
    BiasDetectionAgent,
)


class PipelineOrchestrator:
    """Coordinates the multi-agent resume processing pipeline."""

    def __init__(self):
        self.parser = ParsingAgent()
        self.normalizer = NormalizationAgent()
        self.matcher = MatchingAgent()
        self.fraud_detector = FraudDetectionAgent()
        self.bias_auditor = BiasDetectionAgent()

    def process_resume(self, file_path: str, job_description: dict) -> dict:
        """
        Run the full pipeline on a single resume.
        
        Pipeline: Parse → Normalize → Match → Fraud → Bias
        
        Returns:
            dict with complete candidate evaluation
        """
        # TODO: Implement LangGraph orchestration
        # 1. parsed = self.parser.parse(file_path)
        # 2. normalized = self.normalizer.normalize(parsed["skills"])
        # 3. match_result = self.matcher.match(parsed, job_description)
        # 4. fraud_result = self.fraud_detector.analyze(parsed)
        # 5. bias_result = self.bias_auditor.audit(match_result, parsed)
        raise NotImplementedError("Pipeline orchestrator not yet implemented")
