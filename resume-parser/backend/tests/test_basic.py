import os
import sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import pytest
from app import create_app
from extensions import db


@pytest.fixture
def client():
    app = create_app("testing")
    with app.app_context():
        db.create_all()
        with app.test_client() as client:
            yield client
        db.drop_all()


def test_health(client):
    resp = client.get("/api/health")
    assert resp.status_code == 200
    assert resp.get_json()["status"] == "ok"


def test_register_and_login(client):
    resp = client.post("/api/auth/register", json={
        "name": "Test Recruiter", "email": "test@example.com", "password": "secret123"
    })
    assert resp.status_code == 201

    resp = client.post("/api/auth/login", json={
        "email": "test@example.com", "password": "secret123"
    })
    assert resp.status_code == 200
    assert "access_token" in resp.get_json()


def test_duplicate_register_rejected(client):
    client.post("/api/auth/register", json={
        "name": "A", "email": "dup@example.com", "password": "secret123"
    })
    resp = client.post("/api/auth/register", json={
        "name": "B", "email": "dup@example.com", "password": "secret123"
    })
    assert resp.status_code == 409


def test_candidates_list_empty(client):
    resp = client.get("/api/candidates")
    assert resp.status_code == 200
    assert resp.get_json()["total"] == 0


def test_resume_parser_extraction():
    from parser.resume_parser import parse_resume
    sample = """John Doe
john.doe@example.com
+1 555-123-4567
linkedin.com/in/johndoe github.com/johndoe

SUMMARY
Experienced software engineer.

SKILLS
Python, React, Docker, AWS, Machine Learning

EXPERIENCE
Senior Software Engineer
Acme Technologies Inc
Jan 2020 - Present

EDUCATION
B.Tech Computer Science
ABC University
CGPA: 8.5
2019
"""
    parsed = parse_resume(sample)
    assert parsed["email"] == "john.doe@example.com"
    assert "python" in parsed["skills"]
    assert parsed["github"] is not None
