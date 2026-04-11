"""
Auth Blueprint
==============
Handles user registration, login (session-based), logout, and profile.
Login/register/logout are PUBLIC. Everything else is protected by middleware.
"""

from flask import Blueprint, request, jsonify, session
from flask_login import login_user, logout_user, login_required, current_user
from marshmallow import Schema, fields, validate, ValidationError

from app import db, bcrypt
from app.models.database import User, Company

auth_bp = Blueprint("auth", __name__)


# ─────────────────────────────────────────────
# Validation Schemas
# ─────────────────────────────────────────────

class RegisterSchema(Schema):
    email = fields.Email(required=True)
    password = fields.String(required=True, validate=validate.Length(min=8, max=128))
    full_name = fields.String(required=True, validate=validate.Length(min=1, max=200))
    role = fields.String(
        load_default="company",
        validate=validate.OneOf(["company", "developer"]),
    )
    # Developer-only fields
    primary_use_case = fields.String(
        validate=validate.OneOf(["Job Search", "Freelancing", "Open Source", "Networking"]),
    )
    # Company-only fields (for company registration)
    company_name = fields.String(validate=validate.Length(max=255))
    company_industry = fields.String(validate=validate.Length(max=100))
    company_size = fields.String(validate=validate.OneOf(["1-10", "11-100", "101-500", "500+"]))


class LoginSchema(Schema):
    email = fields.Email(required=True)
    password = fields.String(required=True)


register_schema = RegisterSchema()
login_schema = LoginSchema()


# ─────────────────────────────────────────────
# POST /api/auth/register
# ─────────────────────────────────────────────

@auth_bp.route("/register", methods=["POST"])
def register():
    """Create a new user account (and optionally a company). Auto-logs in."""
    data = request.get_json(silent=True) or {}

    # Validate input
    try:
        validated = register_schema.load(data)
    except ValidationError as err:
        return jsonify({"error": "Validation failed", "details": err.messages}), 400

    # Check duplicate email
    if User.query.filter_by(email=validated["email"]).first():
        return jsonify({"error": "A user with this email already exists"}), 409

    # Hash password
    pw_hash = bcrypt.generate_password_hash(validated["password"]).decode("utf-8")

    # Optionally create company for company accounts
    company = None
    if validated.get("role") == "company" and validated.get("company_name"):
        company = Company(
            name=validated["company_name"],
            industry=validated.get("company_industry"),
            size=validated.get("company_size"),
        )
        db.session.add(company)
        db.session.flush()  # get company.id before user insert

    # Create user
    user = User(
        email=validated["email"],
        password_hash=pw_hash,
        full_name=validated["full_name"],
        role=validated.get("role", "company"),
        primary_use_case=validated.get("primary_use_case"),
        company_id=company.id if company else None,
    )
    db.session.add(user)
    db.session.commit()

    # Auto-login after registration
    login_user(user, remember=True)
    session.permanent = True

    return jsonify({
        "message": "Account created successfully",
        "user": user.to_dict(),
    }), 201


# ─────────────────────────────────────────────
# POST /api/auth/login
# ─────────────────────────────────────────────

@auth_bp.route("/login", methods=["POST"])
def login():
    """Authenticate user and create a session."""
    data = request.get_json(silent=True) or {}

    try:
        validated = login_schema.load(data)
    except ValidationError as err:
        return jsonify({"error": "Validation failed", "details": err.messages}), 400

    user = User.query.filter_by(email=validated["email"]).first()

    if not user or not bcrypt.check_password_hash(user.password_hash, validated["password"]):
        return jsonify({"error": "Invalid email or password"}), 401

    if not user.is_active:
        return jsonify({"error": "Account is deactivated"}), 403

    login_user(user, remember=True)
    session.permanent = True

    return jsonify({
        "message": "Login successful",
        "user": user.to_dict(),
    }), 200


# ─────────────────────────────────────────────
# POST /api/auth/logout
# ─────────────────────────────────────────────

@auth_bp.route("/logout", methods=["POST"])
def logout():
    """Destroy the current session."""
    logout_user()
    session.clear()
    return jsonify({"message": "Logged out successfully"}), 200


# ─────────────────────────────────────────────
# GET /api/auth/me  (PROTECTED — middleware enforced)
# ─────────────────────────────────────────────

@auth_bp.route("/me", methods=["GET"])
def me():
    """Return the currently authenticated user's profile."""
    if not current_user.is_authenticated:
        return jsonify({"user": None}), 200
        
    response = current_user.to_dict()
    if current_user.company:
        response["company"] = current_user.company.to_dict()

    return jsonify({"user": response}), 200


# ─────────────────────────────────────────────
# PUT /api/auth/me  (PROTECTED)
# ─────────────────────────────────────────────

@auth_bp.route("/me", methods=["PUT"])
@login_required
def update_profile():
    """Update current user's profile."""
    data = request.get_json(silent=True) or {}

    if "full_name" in data:
        current_user.full_name = data["full_name"]
    if "primary_use_case" in data:
        current_user.primary_use_case = data["primary_use_case"]

    db.session.commit()

    return jsonify({"message": "Profile updated", "user": current_user.to_dict()}), 200


# ─────────────────────────────────────────────
# POST /api/auth/change-password  (PROTECTED)
# ─────────────────────────────────────────────

@auth_bp.route("/change-password", methods=["POST"])
@login_required
def change_password():
    """Change authenticated user's password."""
    data = request.get_json(silent=True) or {}
    old_password = data.get("old_password", "")
    new_password = data.get("new_password", "")

    if not bcrypt.check_password_hash(current_user.password_hash, old_password):
        return jsonify({"error": "Current password is incorrect"}), 400

    if len(new_password) < 8:
        return jsonify({"error": "New password must be at least 8 characters"}), 400

    current_user.password_hash = bcrypt.generate_password_hash(new_password).decode("utf-8")
    db.session.commit()

    return jsonify({"message": "Password changed successfully"}), 200
