from app import create_app, db
from app.core.agents.normalization import NormalizationAgent
from app.models.database import Candidate, Job, Company

def test_normalization():
    app = create_app()
    with app.app_context():
        # 1. Setup Company Context for RAG
        # Case A: Gaming Industry
        gaming_context = {"industry": "Gaming", "name": "Game Studio X"}
        
        # Case B: Finance Industry
        finance_context = {"industry": "Finance", "name": "WallStreet Bank"}

        print("--- TESTING NORMALIZATION AGENT ---")

        # Test A: Typo Correction
        agent_a = NormalizationAgent(company_context=gaming_context)
        res_typo = agent_a.normalize_skill("Pyhton")
        print(f"\n[TYPO] 'Pyhton' -> {res_typo}")

        # Test B: RAG Disambiguation - Gaming
        res_gaming = agent_a.normalize_skill("Modeling")
        print(f"\n[RAG GAMING] 'Modeling' -> {res_gaming}")

        # Test C: RAG Disambiguation - Finance
        agent_c = NormalizationAgent(company_context=finance_context)
        res_finance = agent_c.normalize_skill("Modeling")
        print(f"\n[RAG FINANCE] 'Modeling' -> {res_finance}")

        # Test D: Synonym Mapping
        res_syn = agent_a.normalize_skill("K8s")
        print(f"\n[SYNONYM] 'K8s' -> {res_syn}")

        # Test E: Hierarchy Inference
        res_hier = agent_a.normalize_skill("React")
        print(f"\n[HIERARCHY] 'React' -> {res_hier}")

        # Test F: Full List Processing (Tag flattening)
        raw_list = ["Pyhton", "Modeling", "K8s", "React"]
        final_tags = agent_a.process_all(raw_list)
        print(f"\n[FULL TAG LIST] {final_tags}")

if __name__ == "__main__":
    test_normalization()
