"""
Jobs Blueprint
===============
CRUD for job postings / roles.
All routes are PROTECTED.
"""

from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

from app import db
from app.models.database import User, Job

jobs_bp = Blueprint("jobs", __name__)


@jobs_bp.route("/", methods=["GET"])
@jwt_required()
def list_jobs():
    """List all jobs for the user's company."""
    user = User.query.get(int(get_jwt_identity()))
    if not user or not user.company:
        return jsonify({"error": "No company associated"}), 404

    jobs = Job.query.filter_by(company_id=user.company.id).order_by(Job.created_at.desc()).all()
    return jsonify({"jobs": [j.to_dict() for j in jobs]}), 200


@jobs_bp.route("/", methods=["POST"])
@jwt_required()
def create_job():
    """Create a new job posting."""
    user = User.query.get(int(get_jwt_identity()))
    if not user or not user.company:
        return jsonify({"error": "No company associated"}), 404

    data = request.get_json(silent=True) or {}
    if not data.get("title"):
        return jsonify({"error": "Job title is required"}), 400

    job = Job(
        company_id=user.company.id,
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
@jwt_required()
def get_job(job_id):
    """Get a specific job by ID."""
    user = User.query.get(int(get_jwt_identity()))
    job = Job.query.get(job_id)

    if not job or job.company_id != (user.company_id if user else None):
        return jsonify({"error": "Job not found"}), 404

    return jsonify({"job": job.to_dict()}), 200


@jobs_bp.route("/<int:job_id>", methods=["PUT"])
@jwt_required()
def update_job(job_id):
    """Update a job posting."""
    user = User.query.get(int(get_jwt_identity()))
    job = Job.query.get(job_id)

    if not job or job.company_id != (user.company_id if user else None):
        return jsonify({"error": "Job not found"}), 404

    data = request.get_json(silent=True) or {}
    for field in ("title", "description", "requirements", "department", "status"):
        if field in data:
            setattr(job, field, data[field])

    db.session.commit()
    return jsonify({"message": "Job updated", "job": job.to_dict()}), 200


@jobs_bp.route("/<int:job_id>", methods=["DELETE"])
@jwt_required()
def delete_job(job_id):
    """Delete a job posting."""
    user = User.query.get(int(get_jwt_identity()))
    job = Job.query.get(job_id)

    if not job or job.company_id != (user.company_id if user else None):
        return jsonify({"error": "Job not found"}), 404

    db.session.delete(job)
    db.session.commit()
    return jsonify({"message": "Job deleted"}), 200
