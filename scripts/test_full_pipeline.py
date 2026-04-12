import os
import sys
from dotenv import load_dotenv

# Add parent dir to path so we can import app
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

load_dotenv()

from app import create_app, db
from app.models.database import Candidate, Job, Company
from app.core.orchestrator import build_master_orchestrator

def test_single_go():
    app = create_app()
    with app.app_context():
        print("--- STARTING SINGLE-GO PIPELINE TEST ---")
        
        # 1. Setup Data
        # Use an existing job or create a dummy one
        job = Job.query.filter_by(title="General Intake").first()
        if not job:
            company = Company.query.first()
            if not company:
                print("Error: No company found in DB. Run migrations/seeds first.")
                return
            job = Job(company_id=company.id, title="General Intake", description="Test job for pipeline.")
            db.session.add(job)
            db.session.commit()
            print(f"Created Test Job: {job.id}")
        else:
            print(f"Using Existing Job: {job.id} ({job.title})")

        # 2. Setup Candidate
        test_file = "app/uploads/resume_Samarth.pdf"
        if not os.path.exists(test_file):
            print(f"Error: {test_file} not found.")
            # Fallback to any file in uploads
            uploads = os.listdir("app/uploads")
            if uploads:
                test_file = os.path.join("app/uploads", uploads[0])
                print(f"Using fallback file: {test_file}")
            else:
                print("Error: No files in app/uploads. Upload one via UI first.")
                return

        candidate = Candidate(
            job_id=job.id,
            name="Test User",
            status="INITIALIZING"
        )
        db.session.add(candidate)
        db.session.commit()
        print(f"Created Test Candidate ID: {candidate.id}")

        # 3. Context Loading
        cco = job.company.cco
        ctx = cco.context_json if cco else {}
        company_context = {
            "name": job.company.name,
            "industry": job.company.industry or "Tech",
            **(ctx or {}),
        }
        print(f"Loaded Company Context: {company_context['name']} ({company_context['industry']})")

        # 4. Invoke Orchestrator
        orchestrator_app = build_master_orchestrator()
        initial_state = {
            "candidate_id": candidate.id,
            "file_path": test_file,
            "company_context": company_context,
            "agent_config": {},
            "parsed_profile": None,
            "normalized_skills": None,
            "match_results": None,
            "error": None,
            "current_status": "QUEUED"
        }

        print("\n--- INVOKING LANGGRAPH ORCHESTRATOR ---")
        try:
            final_state = orchestrator_app.invoke(initial_state)
            
            print("\n--- PIPELINE COMPLETED ---")
            print(f"Current Status: {final_state.get('current_status')}")
            print(f"Error: {final_state.get('error')}")
            
            # Check Agent 1 (Parsing)
            parsed = final_state.get('parsed_profile')
            if parsed:
                print(f"[OK] Agent 1 (Parsing) name: {parsed.get('personal_information', {}).get('name')}")
            else:
                print("[FAIL] Agent 1 returned no data.")

            # Check Agent 2 (Normalization)
            normalized = final_state.get('normalized_skills')
            if normalized:
                print(f"[OK] Agent 2 (Normalization) tags count: {len(normalized)}")
            else:
                print("[FAIL] Agent 2 returned no tags.")

            # Check Agent 3 (Matching)
            match = final_state.get('match_results')
            if match:
                print(f"[OK] Agent 3 (Matching) Score: {match.get('match_percentage')}%")
                print(f"Recommendation: {match.get('recommendation')}")
            else:
                print("[FAIL] Agent 3 returned no results.")

            # Check DB Persistence
            db.session.refresh(candidate)
            print(f"\nFinal Candidate Status in DB: {candidate.status}")
            print(f"Match Score in DB: {candidate.match_score}")
            # Simulate API Response (resume_bp.get_candidate)
            print("\n--- SIMULATING GET_CANDIDATE API RESPONSE ---")
            lines = candidate.match_explanation.split("\n\n") if candidate.match_explanation else []
            parsed_match = {}
            for line in lines:
                if line.startswith("SUMMARY:"):
                    parsed_match["summary"] = line.replace("SUMMARY:", "").strip()
                elif line.startswith("STRENGTHS:"):
                    parsed_match["strengths"] = [s.strip() for s in line.replace("STRENGTHS:", "").split(",") if s.strip()]
                elif line.startswith("GAPS:"):
                    parsed_match["missing_skills"] = [s.strip() for s in line.replace("GAPS:", "").split(",") if s.strip()]
                elif line.startswith("RECOMMENDATION:"):
                    parsed_match["recommendation"] = line.replace("RECOMMENDATION:", "").strip()
                elif line.startswith("REASONING:"):
                    parsed_match["reasoning"] = line.replace("REASONING:", "").strip()
            
            print(f"MATCH ANALYSIS OBJECT: {parsed_match}")
            if not parsed_match:
                print("ERROR: Match Analysis object is EMPTY even though data might be in DB.")
            else:
                print("SUCCESS: Match Analysis object is ready for frontend.")

        except Exception as e:
            print(f"\n[CRITICAL ERROR] Pipeline failed: {e}")
            import traceback
            traceback.print_exc()

if __name__ == "__main__":
    test_single_go()
