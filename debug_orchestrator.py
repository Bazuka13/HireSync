
import sys
import os
# Add current directory to path
sys.path.append(os.getcwd())

from app import create_app, db
from app.models.database import Candidate, Job
from app.core.orchestrator import build_master_orchestrator

def debug_orchestrator(candidate_id):
    app = create_app()
    with app.app_context():
        candidate = Candidate.query.get(candidate_id)
        if not candidate:
            print(f"Candidate {candidate_id} not found")
            return
        
        job = Job.query.get(candidate.job_id)
        file_path = candidate.resume_url.replace("local://", "")
        # Adjust path: Flask saves to app/uploads
        if not os.path.isabs(file_path):
            file_path = os.path.join(os.getcwd(), "app", file_path)
        
        print(f"Testing Candidate {candidate_id} ({candidate.name})")
        print(f"File path: {file_path}")
        
        initial_state = {
            "candidate_id": candidate_id,
            "file_path": file_path,
            "company_context": {},
            "agent_config": {},
            "parsed_profile": None,
            "normalized_skills": None,
            "match_results": None,
            "experience_results": None,
            "fraud_analysis": None,
            "error": None,
            "current_status": "QUEUED"
        }
        
        try:
            orchestrator_app = build_master_orchestrator()
            result = orchestrator_app.invoke(initial_state)
            print("PIPELINE RESULT:", result)
        except Exception as e:
            print("PIPELINE FAILED WITH EXCEPTION:")
            import traceback
            traceback.print_exc()

if __name__ == "__main__":
    if len(sys.argv) > 1:
        debug_orchestrator(int(sys.argv[1]))
    else:
        # Try the latest candidate
        app = create_app()
        with app.app_context():
            latest = Candidate.query.order_by(Candidate.id.desc()).first()
            if latest:
                debug_orchestrator(latest.id)
            else:
                print("No candidates found")
