"""
Company Blueprint
=================
CRUD for company profiles and CCO (Company Context Object) generation.
All routes are PROTECTED (session-based via Flask-Login middleware).
"""

from flask import Blueprint, request, jsonify
from flask_login import current_user

from app import db
from app.models.database import Company, CompanyContext

company_bp = Blueprint("company", __name__)


@company_bp.route("/", methods=["GET"])
def get_company():
    """Get the current user's company profile."""
    if not current_user.company:
        return jsonify({"error": "No company associated with this account"}), 404
    return jsonify({"company": current_user.company.to_dict()}), 200


@company_bp.route("/", methods=["PUT"])
def update_company():
    """Update company details."""
    if not current_user.company:
        return jsonify({"error": "No company associated with this account"}), 404

    data = request.get_json(silent=True) or {}
    company = current_user.company

    for field in ("name", "industry", "size"):
        if field in data:
            setattr(company, field, data[field])

    db.session.commit()
    return jsonify({"message": "Company updated", "company": company.to_dict()}), 200


@company_bp.route("/onboard", methods=["POST"])
def onboard():
    """Create company for a user who doesn't have one yet."""
    if current_user.company:
        return jsonify({"error": "User already has a company"}), 409

    data = request.get_json(silent=True) or {}
    if not data.get("name"):
        return jsonify({"error": "Company name is required"}), 400

    company = Company(
        name=data["name"],
        industry=data.get("industry"),
        size=data.get("size"),
    )
    db.session.add(company)
    db.session.flush()

    current_user.company_id = company.id
    db.session.commit()

    return jsonify({"message": "Company created", "company": company.to_dict()}), 201


@company_bp.route("/cco", methods=["POST"])
def generate_cco():
    """Trigger CCO (Company Context Object) generation — placeholder."""
    if not current_user.company:
        return jsonify({"error": "No company associated with this account"}), 404

    # TODO: Wire to app.core.company_context module
    return jsonify({
        "message": "CCO generation queued",
        "company_id": current_user.company.id,
    }), 202
