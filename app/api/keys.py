"""
API Key Management Blueprint
============================
Routes for dashboard users to create / list / delete their API keys.
All routes require session login (Flask-Login).
"""

import secrets
from datetime import datetime, timezone
from flask import Blueprint, request, jsonify
from flask_login import current_user

from app import db
from app.models.database import ApiKey

keys_bp = Blueprint("keys", __name__)


@keys_bp.route("/generate", methods=["POST"])
def generate_key():
    """Generate a new API key for the logged-in user."""
    data = request.get_json(silent=True) or {}
    key_name = (data.get("name") or "Production Key").strip()[:80]

    # Stripe-style prefix: hs_ for HireSync
    raw_key = f"hs_{secrets.token_urlsafe(32)}"

    new_key = ApiKey(
        key_string=raw_key,
        name=key_name,
        user_id=current_user.id,
    )

    try:
        db.session.add(new_key)
        db.session.commit()
        return jsonify({
            "message": "API key generated successfully.",
            "api_key": raw_key,          # shown ONCE — user must copy now
            "name": key_name,
            "id": new_key.id,
            "created_at": new_key.created_at.isoformat(),
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Database error while generating key."}), 500


@keys_bp.route("/", methods=["GET"])
def list_keys():
    """List all API keys for the logged-in user (masked)."""
    keys = ApiKey.query.filter_by(user_id=current_user.id).order_by(ApiKey.created_at.desc()).all()

    return jsonify({
        "keys": [
            {
                "id": k.id,
                "name": k.name,
                "created_at": k.created_at.isoformat(),
                # Show first 7 chars (hs_xxx) + last 4 — never the full secret
                "preview": k.key_string[:7] + "..." + k.key_string[-4:],
            }
            for k in keys
        ]
    }), 200


@keys_bp.route("/<int:key_id>", methods=["DELETE"])
def revoke_key(key_id):
    """Revoke (delete) a specific API key."""
    key = ApiKey.query.filter_by(id=key_id, user_id=current_user.id).first()
    if not key:
        return jsonify({"error": "Key not found or not yours."}), 404

    try:
        db.session.delete(key)
        db.session.commit()
        return jsonify({"message": "Key revoked."}), 200
    except Exception:
        db.session.rollback()
        return jsonify({"error": "Failed to revoke key."}), 500
