"""
HireSync App Factory
====================
Initialises Flask extensions, registers blueprints,
and wires the session-based auth middleware.
"""

import os
from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from flask_login import LoginManager
from flask_cors import CORS
from flask_bcrypt import Bcrypt
from flasgger import Swagger

from config import config_by_name

# ── Shared extension instances (imported by other modules) ──
db = SQLAlchemy()
migrate = Migrate()
login_manager = LoginManager()
bcrypt = Bcrypt()

# ── Swagger / OpenAPI template ──
SWAGGER_TEMPLATE = {
    "swagger": "2.0",
    "info": {
        "title": "HireSync Developer API",
        "description": (
            "## HireSync Third-Party API\n"
            "Integrate AI-powered resume parsing and candidate matching into any product.\n\n"
            "**Authentication**: Pass your key in the `x-api-key` header.\n\n"
            "Get your free API key at [localhost:3000 → API page](http://localhost:3000)."
        ),
        "version": "1.0.0",
        "contact": {"email": "api@hiresync.app"},
    },
    "securityDefinitions": {
        "ApiKeyAuth": {
            "type": "apiKey",
            "name": "x-api-key",
            "in": "header",
            "description": "Your HireSync API key (starts with hs_).",
        }
    },
    "host": "localhost:5000",
    "basePath": "/api/v1",
    "schemes": ["http"],
}

SWAGGER_CONFIG = {
    "headers": [],
    "specs": [
        {
            "endpoint": "apispec",
            "route": "/apispec.json",
            "rule_filter": lambda rule: rule.rule.startswith("/api/v1"),
            "model_filter": lambda tag: True,
        }
    ],
    "static_url_path": "/flasgger_static",
    "swagger_ui": True,
    "specs_route": "/api/docs/",
}


def create_app(config_name: str = "development") -> Flask:
    """Application factory."""

    app = Flask(__name__)
    app.config.from_object(config_by_name[config_name])

    # ── Init extensions ──
    db.init_app(app)
    migrate.init_app(app, db)
    login_manager.init_app(app)
    bcrypt.init_app(app)
    CORS(app, supports_credentials=True, resources={r"/api/*": {"origins": ["http://localhost:3000", "http://127.0.0.1:3000"]}})

    # ── Swagger UI ──
    Swagger(app, template=SWAGGER_TEMPLATE, config=SWAGGER_CONFIG)

    # ── Flask-Login config ──
    login_manager.session_protection = "strong"

    @login_manager.user_loader
    def load_user(user_id):
        from app.models.database import User
        return User.query.get(int(user_id))

    @login_manager.unauthorized_handler
    def unauthorized_callback():
        from flask import jsonify
        return jsonify({
            "error": "Authentication required. Please log in.",
            "code": "AUTH_REQUIRED",
        }), 401

    # ── Register blueprints ──
    from app.api.auth import auth_bp
    from app.api.company import company_bp
    from app.api.jobs import jobs_bp
    from app.api.resume import resume_bp
    from app.api.keys import keys_bp
    from app.api.external import external_bp
    from app.api.config import config_bp

    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(company_bp, url_prefix="/api/company")
    app.register_blueprint(jobs_bp, url_prefix="/api/jobs")
    app.register_blueprint(resume_bp, url_prefix="/api/resume")
    app.register_blueprint(keys_bp, url_prefix="/api/keys")       # key management (session-auth)
    app.register_blueprint(external_bp, url_prefix="/api/v1")     # third-party API (api-key-auth)
    app.register_blueprint(config_bp)                             # agent config: /api/v1/config/*

    # ── Register auth middleware ──
    from app.middleware import register_auth_middleware
    register_auth_middleware(app)

    # ── Create tables on first request (dev convenience) ──
    with app.app_context():
        from app.models import database  # noqa: F401
        db.create_all()

    # ── Health check ──
    @app.route("/api/health")
    def health():
        return {"status": "ok", "service": "HireSync-Backend"}

    return app
