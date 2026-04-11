"""Basic tests for auth endpoints."""

import json
import pytest
from app import create_app, db


@pytest.fixture
def client():
    app = create_app("testing")
    with app.test_client() as client:
        with app.app_context():
            db.create_all()
            yield client
            db.drop_all()


def test_health(client):
    resp = client.get("/api/health")
    assert resp.status_code == 200
    assert resp.json["status"] == "ok"


def test_register(client):
    resp = client.post("/api/auth/register", json={
        "email": "test@example.com",
        "password": "securepass123",
        "full_name": "John Doe",
        "role": "company",
        "company_name": "TestCorp",
    })
    assert resp.status_code == 201
    assert "user" in resp.json


def test_login(client):
    # Register first
    client.post("/api/auth/register", json={
        "email": "login@example.com",
        "password": "securepass123",
        "full_name": "Jane Doe",
    })
    # Login
    resp = client.post("/api/auth/login", json={
        "email": "login@example.com",
        "password": "securepass123",
    })
    assert resp.status_code == 200
    assert "user" in resp.json


def test_protected_route_without_token(client):
    resp = client.get("/api/jobs/")
    assert resp.status_code == 401


def test_protected_route_with_token(client):
    # Register (creates session)
    client.post("/api/auth/register", json={
        "email": "auth@example.com",
        "password": "securepass123",
        "full_name": "Auth User",
        "role": "company",
        "company_name": "AuthCorp",
    })

    # Access protected route (session-based)
    resp = client.get("/api/jobs/")
    assert resp.status_code == 200
