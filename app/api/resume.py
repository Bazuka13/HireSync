"""
Resume Blueprint
================
Upload resumes and trigger the AI matching pipeline.
All routes are PROTECTED (session-based via Flask-Login middleware).
"""

import os
import threading
from flask import Blueprint, request, jsonify, current_app
from flask_login import current_user

from app import db
from app.models.database import User, Job, Candidate

resume_bp = Blueprint("resume", __name__)


@resume_bp.route("/upload", methods=["POST"])
def upload_resume_auto():
    """Upload a resume — auto-creates a 'General Intake' job if none exists."""
    user = current_user

    # Auto-create a default job if user's company has none
    company = user.company
    if not company:
        return jsonify({"error": "No company associated with this account"}), 400

    job = Job.query.filter_by(company_id=company.id).order_by(Job.created_at.desc()).first()
    if not job:
        job = Job(
            company_id=company.id,
            title="General Intake",
            description="Auto-created job for quick resume ingestion.",
            status="active"
        )
        db.session.add(job)
        db.session.commit()

    return _handle_upload(user, job)


@resume_bp.route("/upload/<int:job_id>", methods=["POST"])
def upload_resume(job_id):
    """Upload a resume file for a specific job."""
    user = current_user
    job = Job.query.get(job_id)

    if not job or job.company_id != user.company_id:
        return jsonify({"error": "Job not found"}), 404

    return _handle_upload(user, job)


def _handle_upload(user, job):
    """Shared upload + pipeline trigger logic."""
    print(f"\n[BACKEND] Incoming upload for Job ID: {job.id} (Company: {job.company_id})")
    
    if "file" not in request.files:
        print("[BACKEND] [ERROR] No file part in request.files")
        return jsonify({"error": "No file part in request"}), 400

    file = request.files["file"]
    if not file.filename:
        print("[BACKEND] [ERROR] Empty filename in request")
        return jsonify({"error": "No file selected"}), 400

    print(f"[BACKEND] Processing file: {file.filename}")
    allowed = {".pdf", ".docx", ".txt"}
    ext = "." + file.filename.rsplit(".", 1)[-1].lower() if "." in file.filename else ""
    if ext not in allowed:
        print(f"[BACKEND] [ERROR] Extension {ext} not allowed.")
        return jsonify({"error": f"Unsupported file type: {ext}"}), 400

    # Save to local uploads directory
    try:
        upload_dir = os.path.join(current_app.root_path, 'uploads')
        os.makedirs(upload_dir, exist_ok=True)
        file_path = os.path.join(upload_dir, file.filename)
        file.save(file_path)
        print(f"[BACKEND] File saved to: {file_path}")
    except Exception as e:
        print(f"[BACKEND] [ERROR] File save failed: {e}")
        return jsonify({"error": "Failed to save file on server"}), 500

    resume_url = f"local://uploads/{file.filename}"

    try:
        candidate = Candidate(
            job_id=job.id,
            resume_url=resume_url,
            status="pending",
        )
        db.session.add(candidate)
        db.session.commit()
        print(f"[BACKEND] Candidate created in DB: ID {candidate.id}")
    except Exception as e:
        print(f"[BACKEND] [ERROR] DB commit failed: {e}")
        return jsonify({"error": "Database error while creating candidate"}), 500

    # Trigger agent pipeline in background thread
    from app.core.orchestrator import build_master_orchestrator
    app_instance = current_app._get_current_object()

    def run_pipeline_bg(app_obj, candidate_id, path, job_id):
        print(f"[PIPELINE-THREAD] Starting for Candidate {candidate_id}...")
        with app_obj.app_context():
            try:
                orchestrator_app = build_master_orchestrator()
                # Load company context
                from app.models.database import Job, Company
                j = Job.query.get(job_id)
                company = Company.query.get(j.company_id) if j else None
                cco = company.cco if company else None
                ctx = cco.context_json if cco else {}
                company_context = {
                    "name": company.name if company else "Unknown",
                    "industry": company.industry or "Tech",
                    **(ctx or {}),
                }

                initial_state = {
                    "candidate_id": candidate_id,
                    "file_path": path,
                    "company_context": company_context,
                    "agent_config": {},
                    "parsed_profile": None,
                    "normalized_skills": None,
                    "match_results": None,
                    "experience_results": None,
                    "fraud_analysis": None,
                    "error": None,
                    "current_status": "QUEUED"
                }
                print(f"[PIPELINE-THREAD] Invoking orchestrator for ID {candidate_id}...")
                orchestrator_app.invoke(initial_state)
                print(f"[PIPELINE-THREAD] Success for ID {candidate_id}.")
            except Exception as e:
                print(f"[PIPELINE-THREAD] [CRITICAL ERROR] ID {candidate_id}: {e}")
                import traceback
                traceback.print_exc()
                try:
                    from app.models.database import Candidate
                    c = Candidate.query.get(candidate_id)
                    if c:
                        c.status = 'error'
                        db.session.commit()
                except: pass

    threading.Thread(target=run_pipeline_bg, args=(app_instance, candidate.id, file_path, job.id)).start()

    return jsonify({
        "message": "Upload successful",
        "candidate_id": candidate.id,
        "job_id": job.id,
    }), 202


@resume_bp.route("/candidates/<int:job_id>", methods=["GET"])
def list_candidates(job_id):
    """List all candidates for a job."""
    user = current_user
    job = Job.query.get(job_id)

    if not job or job.company_id != user.company_id:
        return jsonify({"error": "Job not found"}), 404

    candidates = Candidate.query.filter_by(job_id=job.id).order_by(
        Candidate.match_score.desc().nullslast()
    ).all()

    return jsonify({"candidates": [c.to_dict() for c in candidates]}), 200


@resume_bp.route("/candidate/<int:candidate_id>", methods=["GET"])
def get_candidate(candidate_id):
    """Get a specific candidate's full profile including match results."""
    candidate = Candidate.query.get(candidate_id)
    if not candidate:
        return jsonify({"error": "Candidate not found"}), 404

    data = candidate.to_dict()

    # Parse match_explanation back into structured fields for the frontend
    if candidate.match_explanation:
        lines = candidate.match_explanation.split("\n\n")
        parsed_match = {}
        for line in lines:
            l_upper = line.upper()
            if l_upper.startswith("SUMMARY:"):
                parsed_match["summary"] = line[len("SUMMARY:"):].strip()
            elif l_upper.startswith("STRENGTHS:"):
                val = line[len("STRENGTHS:"):].strip()
                parsed_match["strengths"] = [s.strip() for s in val.split(",") if s.strip()]
            elif l_upper.startswith("GAPS:"):
                val = line[len("GAPS:"):].strip()
                parsed_match["missing_skills"] = [s.strip() for s in val.split(",") if s.strip()]
            elif l_upper.startswith("RECOMMENDATION:"):
                parsed_match["recommendation"] = line[len("RECOMMENDATION:"):].strip()
            elif l_upper.startswith("REASONING:"):
                parsed_match["reasoning"] = line[len("REASONING:"):].strip()
        
        # Map legacy or fallback names
        if "missing_skills" in parsed_match:
            parsed_match["gaps"] = parsed_match["missing_skills"]
        
        parsed_match["match_percentage"] = candidate.match_score or 0
        data["match_analysis"] = parsed_match
    else:
        data["match_analysis"] = None

    return jsonify({"candidate": data}), 200
