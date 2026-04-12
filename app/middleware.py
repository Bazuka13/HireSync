"""
Auth Middleware
===============
Enforces session-based authentication on every /api/* request
except the public whitelist (auth endpoints, health, external v1 API).
"""

from flask import request, jsonify
from flask_login import current_user


# ── Routes that do NOT require session authentication ──
# The external /api/v1/* endpoints use their own API-key middleware.
PUBLIC_EXACT = {
    "/api/auth/register",
    "/api/auth/login",
    "/api/auth/logout",
    "/api/auth/me",
    "/api/health",
}

# Route prefixes that bypass the session check entirely
PUBLIC_PREFIXES = (
    "/api/v1/",          # third-party developer API (uses api_key_required)
    "/api/docs",         # Swagger UI
    "/apispec.json",     # Swagger spec
    "/flasgger_static",  # Swagger static assets
)


def _is_public_route(path: str) -> bool:
    """Return True when the request path should skip session auth."""
    if path in PUBLIC_EXACT:
        return True
    return any(path.startswith(prefix) for prefix in PUBLIC_PREFIXES)


def register_auth_middleware(app):
    """Attach a before_request hook that guards all /api/* routes."""

    @app.before_request
    def enforce_authentication():
        path = request.path

        # Skip non-API routes (static files, Vite dev server proxy, etc.)
        if not path.startswith("/api") and not any(path.startswith(p) for p in PUBLIC_PREFIXES):
            return None

        # Skip public / externally-authenticated endpoints
        if _is_public_route(path):
            return None

        # ── Check session ──
        if not current_user.is_authenticated:
            return jsonify({
                "error": "Authentication required. Please log in.",
                "code": "AUTH_REQUIRED",
            }), 401

        return None

