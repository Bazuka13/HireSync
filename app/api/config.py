"""
Agent Configuration API
========================
Lets the authenticated React dashboard read and update the model tier for
each AI agent in real-time. Settings are persisted per-user in the DB.
"""

from flask import Blueprint, request, jsonify
from flask_login import login_required, current_user

from app import db
from app.models.database import AgentConfig

config_bp = Blueprint("config", __name__, url_prefix="/api/v1/config")

VALID_AGENTS = {"parsing_agent", "normalization_agent", "matching_agent", "experience_agent", "fraud_agent"}
VALID_TIERS  = {"fast", "balanced", "precision"}

# ── Helper ────────────────────────────────────────────────────────────────────
def _build_config_for_user(user) -> dict:
    """
    Merges the user's saved DB rows with DEFAULT_CONFIG so every agent
    always has a value, even on first login.
    """
    config = dict(AgentConfig.DEFAULT_CONFIG)   # start from defaults (deep copy)
    for row in user.agent_configs.all():
        if row.agent_name in config:
            config[row.agent_name]["model_tier"] = row.model_tier
    return config


# ── Routes ────────────────────────────────────────────────────────────────────
@config_bp.route("/agents", methods=["GET"])
@login_required
def get_agent_config():
    """Return the current model tier for every agent belonging to the logged-in user."""
    configs = _build_config_for_user(current_user)
    return jsonify({"status": "success", "configs": configs}), 200


@config_bp.route("/agents", methods=["PUT"])
@login_required
def update_agent_config():
    """Save a new model tier for a specific agent."""
    data = request.get_json(silent=True) or {}

    agent_name = data.get("agent_name", "").strip()
    new_tier   = data.get("model_tier", "").strip().lower()

    if agent_name not in VALID_AGENTS:
        return jsonify({"error": f"Unknown agent '{agent_name}'. Valid: {sorted(VALID_AGENTS)}"}), 400
    if new_tier not in VALID_TIERS:
        return jsonify({"error": f"Invalid tier '{new_tier}'. Must be one of: {sorted(VALID_TIERS)}"}), 400

    # Upsert: update if row exists, insert if not
    row = AgentConfig.query.filter_by(
        user_id=current_user.id, agent_name=agent_name
    ).first()

    if row:
        row.model_tier = new_tier
    else:
        row = AgentConfig(
            user_id=current_user.id,
            agent_name=agent_name,
            model_tier=new_tier,
        )
        db.session.add(row)

    db.session.commit()

    return jsonify({
        "status": "success",
        "message": f"Updated {agent_name} to '{new_tier}' tier.",
        "agent_name": agent_name,
        "model_tier": new_tier,
    }), 200


@config_bp.route("/agents/reset", methods=["POST"])
@login_required
def reset_agent_config():
    """Reset all agents back to factory defaults."""
    AgentConfig.query.filter_by(user_id=current_user.id).delete()
    db.session.commit()
    return jsonify({
        "status": "success",
        "message": "All agent configurations reset to defaults.",
        "configs": AgentConfig.DEFAULT_CONFIG,
    }), 200
