"""
Jobs Blueprint
===============
CRUD for job postings / roles.
All routes are PROTECTED (session-based via Flask-Login middleware).
"""

import os
import pdfplumber
import docx
from io import BytesIO
from datetime import datetime, timezone, timedelta
from flask import Blueprint, request, jsonify
from flask_login import current_user

from app import db
from app.models.database import User, Job

jobs_bp = Blueprint("jobs", __name__)


def _extract_text_from_file(file_storage) -> str:
    """
    Extract plain text from an uploaded PDF or DOCX file.
    Returns an empty string if extraction fails.
    """
    filename = file_storage.filename.lower()
    file_bytes = file_storage.read()

    try:
        if filename.endswith(".pdf"):
            with pdfplumber.open(BytesIO(file_bytes)) as pdf:
                pages = [page.extract_text() or "" for page in pdf.pages]
                return "\n".join(pages).strip()

        elif filename.endswith(".docx"):
            document = docx.Document(BytesIO(file_bytes))
            paragraphs = [p.text for p in document.paragraphs if p.text.strip()]
            return "\n".join(paragraphs).strip()

    except Exception as e:
        print(f"[JOBS] File extraction error: {e}")

    return ""


@jobs_bp.route("/", methods=["GET"])
def list_jobs():
    """List all jobs for the user's company (Prunes expired deletions)."""
    if not current_user.company:
        return jsonify({"error": "No company associated"}), 404

    # Lazy Pruning: Delete jobs marked for deletion > 24 hours ago
    cutoff = datetime.now(timezone.utc) - timedelta(hours=24)
    expired_jobs = Job.query.filter(
        Job.company_id == current_user.company.id,
        Job.deleted_at != None,
        Job.deleted_at < cutoff
    ).all()
    
    if expired_jobs:
        for ej in expired_jobs:
            db.session.delete(ej)
        db.session.commit()

    jobs = Job.query.filter_by(company_id=current_user.company.id).order_by(Job.created_at.desc()).all()
    return jsonify({"jobs": [j.to_dict() for j in jobs]}), 200


@jobs_bp.route("/", methods=["POST"])
def create_job():
    """
    Create a new job posting.
    Accepts EITHER:
      - JSON body (manual text input)
      - multipart/form-data with an optional 'jd_file' (PDF or DOCX)
    """
    if not current_user.company:
        return jsonify({"error": "No company associated"}), 404

    # ── Detect content type ──
    content_type = request.content_type or ""

    if "multipart/form-data" in content_type:
        # File upload flow
        title = request.form.get("title", "").strip()
        department = request.form.get("department", "").strip()
        description = request.form.get("description", "").strip()
        requirements_raw = request.form.get("requirements", "")
        status = request.form.get("status", "draft")

        # Extract text from the uploaded document (if provided)
        jd_file = request.files.get("jd_file")
        if jd_file and jd_file.filename:
            extracted_text = _extract_text_from_file(jd_file)
            if extracted_text:
                # Prepend extracted text to any manually typed description
                description = (extracted_text + "\n\n" + description).strip() if description else extracted_text
    else:
        # JSON flow (backward compatible)
        data = request.get_json(silent=True) or {}
        title = data.get("title", "").strip()
        department = data.get("department", "")
        description = data.get("description", "")
        requirements_raw = data.get("requirements", [])
        status = data.get("status", "draft")

    if not title:
        return jsonify({"error": "Job title is required"}), 400

    # Parse requirements — accept either a list or comma-separated string
    if isinstance(requirements_raw, list):
        requirements = requirements_raw
    else:
        requirements = [r.strip() for r in requirements_raw.split(",") if r.strip()]

    job = Job(
        company_id=current_user.company.id,
        title=title,
        description=description,
        requirements=requirements,
        department=department,
        status=status,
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
            # Any explicit status update cancels pending deletion
            if field == "status":
                job.deleted_at = None

    db.session.commit()
    return jsonify({"message": "Job updated", "job": job.to_dict()}), 200


@jobs_bp.route("/<int:job_id>", methods=["DELETE"])
def delete_job(job_id):
    """Mark a job for deletion (24h safety window)."""
    job = Job.query.get(job_id)

    if not job or job.company_id != current_user.company_id:
        return jsonify({"error": "Job not found"}), 404

    # Set deleted_at timestamp and update status
    job.deleted_at = datetime.now(timezone.utc)
    job.status = "deleted"
    db.session.commit()
    
    return jsonify({
        "message": "Job scheduled for deletion in 24 hours",
        "job": job.to_dict()
    }), 200
