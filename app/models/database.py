"""
Database Models
===============
SQLAlchemy ORM models for the HireSync platform.
"""

from datetime import datetime, timezone
from flask_login import UserMixin
from app import db


class User(UserMixin, db.Model):
    """Registered user (company or developer)."""
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(255), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    full_name = db.Column(db.String(200), nullable=False)
    role = db.Column(db.String(20), nullable=False, default="company")  # company | developer | admin
    primary_use_case = db.Column(db.String(50), nullable=True)  # developer only: Job Search, Freelancing, etc.
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    # ── Relationships ──
    company_id = db.Column(db.Integer, db.ForeignKey("companies.id"), nullable=True)
    company = db.relationship("Company", back_populates="members")
    api_keys = db.relationship("ApiKey", back_populates="user", lazy="dynamic", cascade="all, delete-orphan")
    agent_configs = db.relationship("AgentConfig", back_populates="user", lazy="dynamic", cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id,
            "email": self.email,
            "full_name": self.full_name,
            "role": self.role,
            "primary_use_case": self.primary_use_case,
            "is_active": self.is_active,
            "company_id": self.company_id,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class Company(db.Model):
    """Employer organisation."""
    __tablename__ = "companies"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(255), nullable=False)
    industry = db.Column(db.String(100))
    size = db.Column(db.String(20))  # 1-10, 11-100, 101-500, 500+ 
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    # ── Relationships ──
    members = db.relationship("User", back_populates="company", lazy="dynamic")
    jobs = db.relationship("Job", back_populates="company", lazy="dynamic")
    cco = db.relationship("CompanyContext", back_populates="company", uselist=False)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "industry": self.industry,
            "size": self.size,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class CompanyContext(db.Model):
    """Company Context Object — AI-generated hiring profile."""
    __tablename__ = "company_contexts"

    id = db.Column(db.Integer, primary_key=True)
    company_id = db.Column(db.Integer, db.ForeignKey("companies.id"), unique=True, nullable=False)
    context_json = db.Column(db.JSON)  # AI-generated context blob
    generated_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    company = db.relationship("Company", back_populates="cco")


class Job(db.Model):
    """Job posting / role."""
    __tablename__ = "jobs"

    id = db.Column(db.Integer, primary_key=True)
    company_id = db.Column(db.Integer, db.ForeignKey("companies.id"), nullable=False)
    title = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text)
    requirements = db.Column(db.JSON)  # list of skill requirements
    department = db.Column(db.String(100))
    status = db.Column(db.String(20), default="draft")  # draft | active | closed | deleted
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    deleted_at = db.Column(db.DateTime, nullable=True)

    company = db.relationship("Company", back_populates="jobs")
    candidates = db.relationship("Candidate", back_populates="job", lazy="dynamic")

    def to_dict(self):
        return {
            "id": self.id,
            "company_id": self.company_id,
            "title": self.title,
            "description": self.description,
            "requirements": self.requirements,
            "department": self.department,
            "status": self.status,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "deleted_at": self.deleted_at.isoformat() if self.deleted_at else None,
        }


class Candidate(db.Model):
    """Parsed resume / candidate profile."""
    __tablename__ = "candidates"

    id = db.Column(db.Integer, primary_key=True)
    job_id = db.Column(db.Integer, db.ForeignKey("jobs.id"), nullable=False)
    name = db.Column(db.String(255))
    email = db.Column(db.String(255))
    phone = db.Column(db.String(50))
    location = db.Column(db.String(255))
    resume_url = db.Column(db.String(500))  # S3 path
    parsed_data = db.Column(db.JSON)  # structured resume data
    skills = db.Column(db.JSON)  # normalised skill list
    match_score = db.Column(db.Float)
    match_explanation = db.Column(db.Text)
    fraud_score = db.Column(db.Float)
    fraud_flags = db.Column(db.JSON)      # Agent 5: list of fraud indicator strings
    fraud_analysis = db.Column(db.JSON)   # Agent 5: full fraud report {risk_level, indicators, confidence}
    experience_analysis = db.Column(db.JSON)  # Agent 4: {calculated_years, adjusted_seniority, contextual_fit, red_flags}
    bias_report = db.Column(db.Text)
    status = db.Column(db.String(30), default="pending")  # pending | screened | shortlisted | rejected
    is_vectorized = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    job = db.relationship("Job", back_populates="candidates")

    def to_dict(self):
        return {
            "id": self.id,
            "job_id": self.job_id,
            "name": self.name,
            "email": self.email,
            "match_score": self.match_score,
            "match_explanation": self.match_explanation,
            "fraud_score": self.fraud_score,
            "fraud_analysis": self.fraud_analysis,
            "experience_analysis": self.experience_analysis,
            "bias_report": self.bias_report,
            "status": self.status,
            "is_vectorized": self.is_vectorized,
            "skills": self.skills,
            "parsed_data": self.parsed_data,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class ApiKey(db.Model):
    """Third-party developer API key (Stripe-style, prefixed hs_)."""
    __tablename__ = "api_keys"

    id = db.Column(db.Integer, primary_key=True)
    key_string = db.Column(db.String(120), unique=True, index=True, nullable=False)
    name = db.Column(db.String(80), nullable=False, default="Production Key")
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)

    # ── Relationships ──
    user = db.relationship("User", back_populates="api_keys")

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "preview": self.key_string[:7] + "..." + self.key_string[-4:],
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "user_id": self.user_id,
        }


class AgentConfig(db.Model):
    """Per-user model tier configuration for each AI agent."""
    __tablename__ = "agent_configs"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    agent_name = db.Column(db.String(50), nullable=False)   # e.g. "parsing_agent"
    model_tier = db.Column(db.String(20), default="fast")   # fast | balanced | precision
    updated_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    user = db.relationship("User", back_populates="agent_configs")

    # Canonical defaults — used when no DB row exists for a user
    DEFAULT_CONFIG = {
        "parsing_agent":       {"model_tier": "fast"},
        "normalization_agent": {"model_tier": "fast"},
        "matching_agent":      {"model_tier": "balanced"},
        "experience_agent":    {"model_tier": "balanced"},
        "fraud_agent":         {"model_tier": "fast"},
    }

    def to_dict(self):
        return {
            "agent_name": self.agent_name,
            "model_tier": self.model_tier,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }
