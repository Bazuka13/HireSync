"""
Resume Blueprint
================
Upload resumes and trigger the AI matching pipeline.
All routes are PROTECTED.
"""

import os
import threading
from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity

from app import db
from app.models.database import User, Job, Candidate

resume_bp = Blueprint("resume", __name__)


@resume_bp.route("/upload/<int:job_id>", methods=["POST"])
@jwt_required()
def upload_resume(job_id):
    """Upload a resume file for a specific job."""
    user = User.query.get(int(get_jwt_identity()))
    job = Job.query.get(job_id)

    if not job or job.company_id != (user.company_id if user else None):
        return jsonify({"error": "Job not found"}), 404

    if "file" not in request.files:
        return jsonify({"error": "No file provided"}), 400

    file = request.files["file"]
    if not file.filename:
        return jsonify({"error": "Empty filename"}), 400

    allowed = {".pdf", ".docx", ".txt"}
    ext = "." + file.filename.rsplit(".", 1)[-1].lower() if "." in file.filename else ""
    if ext not in allowed:
        return jsonify({"error": f"File type not allowed. Accepted: {', '.join(allowed)}"}), 400

    # Save to local uploads block
    upload_dir = os.path.join(current_app.root_path, 'uploads')
    os.makedirs(upload_dir, exist_ok=True)
    file_path = os.path.join(upload_dir, file.filename)
    file.save(file_path)

    resume_url = f"local://uploads/{file.filename}"

    candidate = Candidate(
        job_id=job.id,
        resume_url=resume_url,
        status="pending",
    )
    db.session.add(candidate)
    db.session.commit()

    # Trigger agent pipeline via app.core.orchestrator in background
    from app.core.orchestrator import build_master_orchestrator
    app_instance = current_app._get_current_object()
    
    def run_pipeline_bg(app_obj, candidate_id, path):
        with app_obj.app_context():
            orchestrator_app = build_master_orchestrator()
            
            initial_state = {
                "candidate_id": candidate_id,
                "file_path": path,
                "company_context": {}, 
                "agent_config": {},
                "parsed_profile": None,
                "normalized_skills": None,
                "match_results": None,
                "error": None,
                "current_status": "QUEUED"
            }
            try:
                orchestrator_app.invoke(initial_state)
            except Exception as e:
                print(f"[ORCHESTRATOR ERROR] Thread failed: {e}")

    threading.Thread(target=run_pipeline_bg, args=(app_instance, candidate.id, file_path)).start()

    return jsonify({
        "message": "Resume uploaded. Processing will begin shortly.",
        "candidate_id": candidate.id,
    }), 202


@resume_bp.route("/candidates/<int:job_id>", methods=["GET"])
@jwt_required()
def list_candidates(job_id):
    """List all candidates for a job."""
    user = User.query.get(int(get_jwt_identity()))
    job = Job.query.get(job_id)

    if not job or job.company_id != (user.company_id if user else None):
        return jsonify({"error": "Job not found"}), 404

    candidates = Candidate.query.filter_by(job_id=job.id).order_by(
        Candidate.match_score.desc().nullslast()
    ).all()

    return jsonify({"candidates": [c.to_dict() for c in candidates]}), 200


@resume_bp.route("/candidate/<int:candidate_id>", methods=["GET"])
@jwt_required()
def get_candidate(candidate_id):
    """Get a specific candidate's full profile."""
    candidate = Candidate.query.get(candidate_id)
    if not candidate:
        return jsonify({"error": "Candidate not found"}), 404

    return jsonify({"candidate": candidate.to_dict()}), 200
