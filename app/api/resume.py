"""
Resume Blueprint
================
Upload resumes and trigger the AI matching pipeline.
All routes are PROTECTED.
"""

from flask import Blueprint, request, jsonify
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

    # TODO: Upload to S3 via app.services.s3_storage
    resume_url = f"pending://uploads/{file.filename}"

    candidate = Candidate(
        job_id=job.id,
        resume_url=resume_url,
        status="pending",
    )
    db.session.add(candidate)
    db.session.commit()

    # TODO: Trigger agent pipeline via app.core.orchestrator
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
