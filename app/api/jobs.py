"""
Jobs Blueprint
===============
CRUD for job postings / roles.
All routes are PROTECTED (session-based via Flask-Login middleware).
"""

from flask import Blueprint, request, jsonify
from flask_login import current_user

from app import db
from app.models.database import User, Job

jobs_bp = Blueprint("jobs", __name__)


@jobs_bp.route("/", methods=["GET"])
def list_jobs():
    """List all jobs for the user's company."""
    if not current_user.company:
        return jsonify({"error": "No company associated"}), 404

    jobs = Job.query.filter_by(company_id=current_user.company.id).order_by(Job.created_at.desc()).all()
    return jsonify({"jobs": [j.to_dict() for j in jobs]}), 200


@jobs_bp.route("/", methods=["POST"])
def create_job():
    """Create a new job posting."""
    if not current_user.company:
        return jsonify({"error": "No company associated"}), 404

    data = request.get_json(silent=True) or {}
    if not data.get("title"):
        return jsonify({"error": "Job title is required"}), 400

    job = Job(
        company_id=current_user.company.id,
        title=data["title"],
        description=data.get("description"),
        requirements=data.get("requirements", []),
        department=data.get("department"),
        status=data.get("status", "draft"),
    )
    db.session.add(job)
    db.session.commit()

    return jsonify({"message": "Job created", "job": job.to_dict()}), 201


@jobs_bp.route("/<int:job_id>", methods=["GET"])
def get_job(job_id):
    """Get a specific job by ID."""
    job = Job.query.get(job_id)

    if not job or job.company_id != current_user.company_id:
        return jsonify({"error": "Job not found"}), 404

    return jsonify({"job": job.to_dict()}), 200


@jobs_bp.route("/<int:job_id>", methods=["PUT"])
def update_job(job_id):
    """Update a job posting."""
    job = Job.query.get(job_id)

    if not job or job.company_id != current_user.company_id:
        return jsonify({"error": "Job not found"}), 404

    data = request.get_json(silent=True) or {}
    for field in ("title", "description", "requirements", "department", "status"):
        if field in data:
            setattr(job, field, data[field])

    db.session.commit()
    return jsonify({"message": "Job updated", "job": job.to_dict()}), 200


@jobs_bp.route("/<int:job_id>", methods=["DELETE"])
def delete_job(job_id):
    """Delete a job posting."""
    job = Job.query.get(job_id)

    if not job or job.company_id != current_user.company_id:
        return jsonify({"error": "Job not found"}), 404

    db.session.delete(job)
    db.session.commit()
    return jsonify({"message": "Job deleted"}), 200
