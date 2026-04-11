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

from config import config_by_name

# ── Shared extension instances (imported by other modules) ──
db = SQLAlchemy()
migrate = Migrate()
login_manager = LoginManager()
bcrypt = Bcrypt()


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

    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(company_bp, url_prefix="/api/company")
    app.register_blueprint(jobs_bp, url_prefix="/api/jobs")
    app.register_blueprint(resume_bp, url_prefix="/api/resume")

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
