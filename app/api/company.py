"""
Company Blueprint
=================
CRUD for company profiles and CCO (Company Context Object) generation.
All routes are PROTECTED (middleware enforces JWT).
"""

from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

from app import db
from app.models.database import User, Company, CompanyContext

company_bp = Blueprint("company", __name__)


@company_bp.route("/", methods=["GET"])
@jwt_required()
def get_company():
    """Get the current user's company profile."""
    user = User.query.get(int(get_jwt_identity()))
    if not user or not user.company:
        return jsonify({"error": "No company associated with this account"}), 404
    return jsonify({"company": user.company.to_dict()}), 200


@company_bp.route("/", methods=["PUT"])
@jwt_required()
def update_company():
    """Update company details."""
    user = User.query.get(int(get_jwt_identity()))
    if not user or not user.company:
        return jsonify({"error": "No company associated with this account"}), 404

    data = request.get_json(silent=True) or {}
    company = user.company

    if "name" in data:
        company.name = data["name"]
    if "industry" in data:
        company.industry = data["industry"]
    if "size" in data:
        company.size = data["size"]
    if "website" in data:
        company.website = data["website"]

    db.session.commit()
    return jsonify({"message": "Company updated", "company": company.to_dict()}), 200


@company_bp.route("/onboard", methods=["POST"])
@jwt_required()
def onboard():
    """Create company for a user who doesn't have one yet."""
    user = User.query.get(int(get_jwt_identity()))
    if user.company:
        return jsonify({"error": "User already has a company"}), 409

    data = request.get_json(silent=True) or {}
    if not data.get("name"):
        return jsonify({"error": "Company name is required"}), 400

    company = Company(
        name=data["name"],
        industry=data.get("industry"),
        size=data.get("size"),
        website=data.get("website"),
    )
    db.session.add(company)
    db.session.flush()

    user.company_id = company.id
    db.session.commit()

    return jsonify({"message": "Company created", "company": company.to_dict()}), 201


@company_bp.route("/cco", methods=["POST"])
@jwt_required()
def generate_cco():
    """Trigger CCO (Company Context Object) generation — placeholder."""
    user = User.query.get(int(get_jwt_identity()))
    if not user or not user.company:
        return jsonify({"error": "No company associated with this account"}), 404

    # TODO: Wire to app.core.company_context module
    return jsonify({
        "message": "CCO generation queued",
        "company_id": user.company.id,
    }), 202
