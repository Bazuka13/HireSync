"""
External API Blueprint  (v1)
============================
Third-party developer API — protected by API key, documented with Swagger.

Authentication: pass your key in the   x-api-key   request header.
Example:
    curl -X POST https://hiresync.app/api/v1/parse \\
         -H "x-api-key: hs_yourkey" \\
         -F "file=@resume.pdf"
"""

import os
import threading
from functools import wraps

from flask import Blueprint, request, jsonify, current_app, g

from app import db
from app.models.database import ApiKey, Job, Candidate

external_bp = Blueprint("external_v1", __name__)


# ──────────────────────────────────────────────
# Middleware decorator
# ──────────────────────────────────────────────

def api_key_required(f):
    """Bouncer decorator — validates x-api-key header."""
    @wraps(f)
    def decorated(*args, **kwargs):
        key_header = request.headers.get("x-api-key")
        if not key_header:
            return jsonify({
                "status": "error",
                "detail": "Missing x-api-key header. Get your key at hiresync.app/api.",
            }), 401

        record = ApiKey.query.filter_by(key_string=key_header).first()
        if not record:
            return jsonify({
                "status": "error",
                "detail": "Invalid or revoked API key.",
            }), 403

        # Make the developer's user object available inside the route
        g.developer = record.user
        g.api_key_name = record.name
        return f(*args, **kwargs)
    return decorated


# ──────────────────────────────────────────────
# Routes
# ──────────────────────────────────────────────

@external_bp.route("/parse", methods=["POST"])
@api_key_required
def parse_resume():
    """
    Parse a candidate resume and run full AI pipeline.
    ---
    tags:
      - Candidates
    security:
      - ApiKeyAuth: []
    consumes:
      - multipart/form-data
    parameters:
      - name: file
        in: formData
        type: file
        required: true
        description: PDF, DOCX, or TXT resume file (max 50 MB).
      - name: job_title
        in: formData
        type: string
        required: false
        description: "Job title to match against. Defaults to: General Intake."
      - name: job_description
        in: formData
        type: string
        required: false
        description: Full job description text for AI matching.
    responses:
      202:
        description: Resume accepted and pipeline queued. Poll /api/v1/candidate/{id} for results.
        schema:
          properties:
            status: { type: string, example: accepted }
            candidate_id: { type: integer }
            message: { type: string }
      400:
        description: No file or unsupported format.
      401:
        description: Missing API key header.
      403:
        description: Invalid API key.
      500:
        description: Server error.
    """
    if "file" not in request.files:
        return jsonify({"status": "error", "detail": "No file provided."}), 400

    file = request.files["file"]
    if not file.filename:
        return jsonify({"status": "error", "detail": "Empty filename."}), 400

    # Validate extension
    ext = "." + file.filename.rsplit(".", 1)[-1].lower() if "." in file.filename else ""
    if ext not in {".pdf", ".docx", ".txt"}:
        return jsonify({"status": "error", "detail": f"Unsupported file type '{ext}'. Use PDF, DOCX, or TXT."}), 400

    # Save file
    upload_dir = os.path.join(current_app.root_path, "uploads")
    os.makedirs(upload_dir, exist_ok=True)
    file_path = os.path.join(upload_dir, file.filename)
    file.save(file_path)

    # Resolve / create a job for this developer
    developer = g.developer
    company = developer.company
    if not company:
        return jsonify({"status": "error", "detail": "Your account has no associated company. Please complete signup."}), 400

    job_title = (request.form.get("job_title") or "General Intake").strip()
    job_description = (request.form.get("job_description") or "").strip()

    job = Job.query.filter_by(company_id=company.id, title=job_title).first()
    if not job:
        job = Job(
            company_id=company.id,
            title=job_title,
            description=job_description or f"Intake job created via API for '{job_title}'.",
            status="active",
        )
        db.session.add(job)
        db.session.commit()
    elif job_description and not job.description:
        job.description = job_description
        db.session.commit()

    # Create candidate record
    candidate = Candidate(
        job_id=job.id,
        resume_url=f"local://uploads/{file.filename}",
        status="pending",
    )
    db.session.add(candidate)
    db.session.commit()

    # Fire-and-forget pipeline in a background thread
    from app.core.orchestrator import build_master_orchestrator

    app_ref = current_app._get_current_object()

    def _run(app_obj, c_id, path, j_id):
        with app_obj.app_context():
            try:
                from app.models.database import Job as J, Company as Co
                j = J.query.get(j_id)
                co = Co.query.get(j.company_id) if j else None
                cco = co.cco if co else None
                company_context = {
                    "name": co.name if co else "Unknown",
                    "industry": (co.industry or "Tech") if co else "Tech",
                    **((cco.context_json or {}) if cco else {}),
                }
                orch = build_master_orchestrator()
                orch.invoke({
                    "candidate_id": c_id,
                    "file_path": path,
                    "company_context": company_context,
                    "agent_config": {},
                    "parsed_profile": None,
                    "normalized_skills": None,
                    "match_results": None,
                    "error": None,
                    "current_status": "QUEUED",
                })
            except Exception as e:
                import traceback
                print(f"[EXTERNAL API] Pipeline failed for candidate {c_id}: {e}")
                traceback.print_exc()
                try:
                    c = Candidate.query.get(c_id)
                    if c and c.status not in ("shortlisted", "screened", "rejected"):
                        c.status = "error"
                        db.session.commit()
                except Exception:
                    pass

    threading.Thread(target=_run, args=(app_ref, candidate.id, file_path, job.id), daemon=True).start()

    return jsonify({
        "status": "accepted",
        "candidate_id": candidate.id,
        "message": "Resume queued. Poll /api/v1/candidate/{id} every 3–5 s for results.",
    }), 202


@external_bp.route("/candidate/<int:candidate_id>", methods=["GET"])
@api_key_required
def get_candidate(candidate_id):
    """
    Poll candidate processing status and retrieve results.
    ---
    tags:
      - Candidates
    security:
      - ApiKeyAuth: []
    parameters:
      - name: candidate_id
        in: path
        type: integer
        required: true
        description: ID returned by the /parse endpoint.
    responses:
      200:
        description: Candidate data including parsed profile and match analysis.
      403:
        description: This candidate does not belong to your account.
      404:
        description: Candidate not found.
    """
    candidate = Candidate.query.get(candidate_id)
    if not candidate:
        return jsonify({"status": "error", "detail": "Candidate not found."}), 404

    # Security: only the developer who owns the job can read it
    if candidate.job.company_id != g.developer.company_id:
        return jsonify({"status": "error", "detail": "Forbidden."}), 403

    data = {
        "id": candidate.id,
        "status": candidate.status,
        "name": candidate.name,
        "email": candidate.email,
        "match_score": candidate.match_score,
        "skills": candidate.skills,
        "parsed_data": candidate.parsed_data,
        "match_analysis": None,
    }

    if candidate.match_explanation:
        lines = candidate.match_explanation.split("\n\n")
        ma = {}
        for line in lines:
            u = line.upper()
            if u.startswith("SUMMARY:"):
                ma["summary"] = line[len("SUMMARY:"):].strip()
            elif u.startswith("STRENGTHS:"):
                ma["strengths"] = [s.strip() for s in line[len("STRENGTHS:"):].split(",") if s.strip()]
            elif u.startswith("GAPS:"):
                ma["missing_skills"] = [s.strip() for s in line[len("GAPS:"):].split(",") if s.strip()]
            elif u.startswith("RECOMMENDATION:"):
                ma["recommendation"] = line[len("RECOMMENDATION:"):].strip()
            elif u.startswith("REASONING:"):
                ma["reasoning"] = line[len("REASONING:"):].strip()
        ma["match_percentage"] = candidate.match_score or 0
        data["match_analysis"] = ma

    return jsonify({"status": "ok", "candidate": data}), 200


@external_bp.route("/jobs", methods=["GET"])
@api_key_required
def list_jobs():
    """
    List all jobs in the developer's company.
    ---
    tags:
      - Jobs
    security:
      - ApiKeyAuth: []
    responses:
      200:
        description: List of jobs.
      400:
        description: No company associated with this API key.
    """
    company = g.developer.company
    if not company:
        return jsonify({"status": "error", "detail": "No company associated."}), 400

    jobs = Job.query.filter_by(company_id=company.id).order_by(Job.created_at.desc()).all()
    return jsonify({
        "status": "ok",
        "jobs": [j.to_dict() for j in jobs],
    }), 200
