import os
import json
from app import create_app, db
from app.models.database import Company, Job, Candidate, User
from app.core.orchestrator import build_master_orchestrator

def main():
    # 1. Init Flask App Context and DB
    app = create_app("development")
    with app.app_context():
        # Setup clean test DB tables
        db.create_all()
        
        # 2. Mock basic database entities using User, Company, Job
        company = Company.query.filter_by(name="Test Corp").first()
        if not company:
            company = Company(name="Test Corp", industry="Tech", size="1-10")
            db.session.add(company)
            db.session.commit()
            
        job = Job.query.filter_by(title="Software Engineer test").first()
        if not job:
            job = Job(company_id=company.id, title="Software Engineer test", status="active")
            db.session.add(job)
            db.session.commit()

        # 3. Create a pending Candidate referencing our test PDF
        file_path = os.path.abspath("tests/resumetest2.pdf")
        candidate = Candidate(
            job_id=job.id,
            resume_url=f"local://{file_path}",
            status="pending"
        )
        db.session.add(candidate)
        db.session.commit()
        
        cand_id = candidate.id
        print(f"Created Candidate #{cand_id} with status: {candidate.status}")

        print("Initializing Master Orchestrator...")
        orchestrator_app = build_master_orchestrator()
        
        initial_state = {
            "candidate_id": cand_id,
            "file_path": file_path,
            "company_context": {},
            "agent_config": {},
            "parsed_profile": None,
            "normalized_skills": None,
            "match_results": None,
            "error": None,
            "current_status": "QUEUED"
        }
        
        # 4. Invoke orchestrator
        try:
            print("Invoking pipeline...")
            result = orchestrator_app.invoke(initial_state)
            print("\n=== PIPELINE COMPLETED ===")
            print(f"Pipeline Result Status: {result['current_status']}")
        except Exception as e:
            print("\n=== PIPELINE FAILED ===")
            print(f"Error: {e}")
            
        # 5. Fetch candidate from DB and verify what was stored
        db.session.expire_all() # Ensure fresh DB pull
        updated_cand = Candidate.query.get(cand_id)
        
        print("\n=== DATABASE RECORD VERIFICATION ===")
        print(f"Name: {updated_cand.name}")
        print(f"Email: {updated_cand.email}")
        print(f"Location: {updated_cand.location}")
        print(f"Status in DB: {updated_cand.status}")
        
        if updated_cand.parsed_data:
            skills_data = updated_cand.parsed_data.get('skills')
            print(f"Skills from DB: {json.dumps(skills_data, indent=2)}")
        else:
            print("No parsed data in DB.")

if __name__ == "__main__":
    main()
