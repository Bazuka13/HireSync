"""
Auth Middleware
===============
Enforces session-based authentication on every /api/* request
except the public whitelist (auth endpoints, health).
"""

from flask import request, jsonify
from flask_login import current_user


# ── Routes that do NOT require authentication ──
PUBLIC_EXACT = {
    "/api/auth/register",
    "/api/auth/login",
    "/api/auth/logout",
    "/api/auth/me",
    "/api/health",
}


def _is_public_route(path: str) -> bool:
    """Return True when the request path should skip auth."""
    return path in PUBLIC_EXACT


def register_auth_middleware(app):
    """Attach a before_request hook that guards all /api/* routes."""

    @app.before_request
    def enforce_authentication():
        path = request.path

        # Skip non-API routes (static files, etc.)
        if not path.startswith("/api"):
            return None

        # Skip public endpoints
        if _is_public_route(path):
            return None

        # ── Check session ──
        if not current_user.is_authenticated:
            return jsonify({
                "error": "Authentication required. Please log in.",
                "code": "AUTH_REQUIRED",
            }), 401

        return None
