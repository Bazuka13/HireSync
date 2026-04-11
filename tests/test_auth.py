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
        "first_name": "John",
        "last_name": "Doe",
        "role": "employer",
        "company_name": "TestCorp",
    })
    assert resp.status_code == 201
    assert "access_token" in resp.json


def test_login(client):
    # Register first
    client.post("/api/auth/register", json={
        "email": "login@example.com",
        "password": "securepass123",
        "first_name": "Jane",
        "last_name": "Doe",
    })
    # Login
    resp = client.post("/api/auth/login", json={
        "email": "login@example.com",
        "password": "securepass123",
    })
    assert resp.status_code == 200
    assert "access_token" in resp.json


def test_protected_route_without_token(client):
    resp = client.get("/api/jobs/")
    assert resp.status_code == 401


def test_protected_route_with_token(client):
    # Register
    reg = client.post("/api/auth/register", json={
        "email": "auth@example.com",
        "password": "securepass123",
        "first_name": "Auth",
        "last_name": "User",
        "company_name": "AuthCorp",
    })
    token = reg.json["access_token"]

    # Access protected route
    resp = client.get("/api/jobs/", headers={
        "Authorization": f"Bearer {token}"
    })
    assert resp.status_code == 200
