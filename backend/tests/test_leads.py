"""Backend tests for Aurora leads API"""
import os
import requests
import pytest

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://aurora-dental-ops.preview.emergentagent.com').rstrip('/')
API = f"{BASE_URL}/api"


@pytest.fixture
def client():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


def test_root(client):
    r = client.get(f"{API}/")
    assert r.status_code == 200
    assert "Aurora" in r.json().get("message", "")


def test_create_lead_valid(client):
    payload = {
        "name": "TEST_Alice",
        "email": "test_alice@example.com",
        "clinic": "TEST Clinic",
        "message": "Interested",
        "intent": "trial",
        "plan": "growing"
    }
    r = client.post(f"{API}/leads", json=payload)
    assert r.status_code in (200, 201), r.text
    data = r.json()
    assert data["name"] == payload["name"]
    assert data["email"] == payload["email"]
    assert data["intent"] == "trial"
    assert data["plan"] == "growing"
    assert "id" in data
    assert "created_at" in data
    # No _id leakage
    assert "_id" not in data


def test_create_lead_minimal(client):
    r = client.post(f"{API}/leads", json={"name": "TEST_Bob", "email": "test_bob@example.com"})
    assert r.status_code in (200, 201)
    data = r.json()
    assert data["intent"] == "trial"  # default


def test_create_lead_invalid_email(client):
    r = client.post(f"{API}/leads", json={"name": "TEST_X", "email": "not-an-email"})
    assert r.status_code == 422


def test_create_lead_missing_name(client):
    r = client.post(f"{API}/leads", json={"email": "test@example.com"})
    assert r.status_code == 422


def test_create_lead_missing_email(client):
    r = client.post(f"{API}/leads", json={"name": "TEST_NoEmail"})
    assert r.status_code == 422


def test_list_leads(client):
    # Ensure at least one exists
    client.post(f"{API}/leads", json={"name": "TEST_List", "email": "test_list@example.com"})
    r = client.get(f"{API}/leads")
    assert r.status_code == 200
    data = r.json()
    assert isinstance(data, list)
    assert len(data) >= 1
    for lead in data:
        assert "_id" not in lead
        assert "id" in lead
        assert "name" in lead
        assert "email" in lead
        assert "created_at" in lead
        # ISO timestamp
        ts = lead["created_at"]
        assert isinstance(ts, str) and ("T" in ts)
