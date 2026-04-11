from app import create_app, db
from app.models.database import Candidate, Job, Company
from app.services.vector_store import VectorService
import os

def test_vector_service():
    app = create_app()
    with app.app_context():
        # 1. Setup sample data
        company = Company.query.filter_by(name="Test Corp").first()
        if not company:
            company = Company(name="Test Corp", industry="Tech")
            db.session.add(company)
            db.session.commit()

        job = Job.query.filter_by(title="Python Developer").first()
        if not job:
            job = Job(
                company_id=company.id,
                title="Python Developer",
                description="Looking for an expert Python developer with experience in Flask and ChromaDB.",
                requirements=["Python", "Flask", "ChromaDB"]
            )
            db.session.add(job)
            db.session.commit()

        candidate = Candidate.query.filter_by(name="John Doe").first()
        if not candidate:
            candidate = Candidate(
                job_id=job.id,
                name="John Doe",
                email="john@example.com",
                parsed_data={"personal": "John Doe, Python dev"}
            )
            db.session.add(candidate)
            db.session.commit()

        # 2. Test Sync
        print("Testing Sync...")
        metadata = {"job_id": job.id, "company_id": company.id}
        resume_summary = "Expert Python developer specializing in Flask web apps and vector databases like ChromaDB."
        success = VectorService.sync_candidate_to_vector(candidate.id, resume_summary, metadata)
        print(f"Sync Success: {success}")

        # 3. Test Search
        print("\nTesting Search...")
        results = VectorService.search_similar_candidates("Python Expert", job.id)
        print(f"Search Results (IDs): {results}")

        # 4. Test Normalization
        print("\nTesting Normalization...")
        norm_skill = VectorService.normalize_extracted_skill("Python3")
        print(f"Normalized 'Python3': {norm_skill}")

        # 5. Test Semantic Gap
        print("\nTesting Semantic Gap...")
        gap_report = VectorService.calculate_semantic_gap(candidate.id, job.id)
        print(f"Gap Report: {gap_report}")

if __name__ == "__main__":
    test_vector_service()
