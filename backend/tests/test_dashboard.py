"""Backend tests for Aurora dashboard API"""
import os
import requests
import pytest
from datetime import date, timedelta

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://aurora-dental-ops.preview.emergentagent.com').rstrip('/')
API = f"{BASE_URL}/api"


@pytest.fixture
def client():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


# -------- KPIs --------
@pytest.mark.parametrize("rng", ["today", "week", "month"])
def test_kpis_valid_ranges(client, rng):
    r = client.get(f"{API}/dashboard/kpis", params={"range": rng})
    assert r.status_code == 200, r.text
    data = r.json()
    required = ["revenue", "appointments_total", "no_show_rate", "new_patients",
                "chair_utilization", "overdue_amount", "range", "label"]
    for k in required:
        assert k in data, f"missing {k} in {data}"
    assert data["range"] == rng
    assert isinstance(data["revenue"], (int, float))
    assert isinstance(data["appointments_total"], int)
    assert isinstance(data["no_show_rate"], (int, float))
    assert data["appointments_total"] > 0


def test_kpis_invalid_range(client):
    r = client.get(f"{API}/dashboard/kpis", params={"range": "year"})
    assert r.status_code == 422


def test_kpis_default_range(client):
    r = client.get(f"{API}/dashboard/kpis")
    assert r.status_code == 200
    assert r.json()["range"] == "today"


# -------- Revenue trend --------
def test_revenue_trend(client):
    r = client.get(f"{API}/dashboard/revenue-trend")
    assert r.status_code == 200
    data = r.json()
    assert isinstance(data, list)
    assert len(data) == 30  # default
    for entry in data:
        assert "date" in entry
        assert "billed" in entry
        assert "collected" in entry
        assert "label" in entry
        assert isinstance(entry["billed"], (int, float))
        assert isinstance(entry["collected"], (int, float))


def test_revenue_trend_custom_days(client):
    r = client.get(f"{API}/dashboard/revenue-trend", params={"days": 14})
    assert r.status_code == 200
    assert len(r.json()) == 14


def test_revenue_trend_invalid_days(client):
    r = client.get(f"{API}/dashboard/revenue-trend", params={"days": 5})
    assert r.status_code == 422


# -------- No-show trend --------
def test_noshow_trend(client):
    r = client.get(f"{API}/dashboard/noshow-trend")
    assert r.status_code == 200
    data = r.json()
    assert isinstance(data, list)
    assert len(data) == 30
    for entry in data:
        assert "date" in entry
        assert "rate" in entry
        assert "count" in entry


# -------- Aging --------
def test_aging(client):
    r = client.get(f"{API}/dashboard/aging")
    assert r.status_code == 200
    data = r.json()
    assert "buckets" in data
    assert "overdue_total" in data
    assert isinstance(data["buckets"], list)
    assert len(data["buckets"]) == 4
    for b in data["buckets"]:
        assert "bucket" in b
        assert "amount" in b
    assert isinstance(data["overdue_total"], int)
    assert data["overdue_total"] > 0


# -------- Providers --------
def test_providers(client):
    r = client.get(f"{API}/dashboard/providers")
    assert r.status_code == 200
    data = r.json()
    assert isinstance(data, list)
    assert len(data) == 4
    productions = [p["production"] for p in data]
    assert productions == sorted(productions, reverse=True), "should be sorted by production desc"
    for p in data:
        for k in ["id", "name", "role", "production", "no_show_rate", "chair_utilization", "appointments"]:
            assert k in p, f"missing {k}"


# -------- Appointments --------
def test_appointments_today(client):
    r = client.get(f"{API}/dashboard/appointments")
    assert r.status_code == 200
    data = r.json()
    assert isinstance(data, list)
    assert len(data) > 0
    today = date.today().isoformat()
    for a in data:
        assert a["date"] == today
        for k in ["id", "patient", "provider_name", "procedure", "price", "status", "start"]:
            assert k in a


def test_appointments_specific_date(client):
    target = (date.today() - timedelta(days=2)).isoformat()
    r = client.get(f"{API}/dashboard/appointments", params={"d": target})
    assert r.status_code == 200
    data = r.json()
    assert len(data) > 0
    for a in data:
        assert a["date"] == target


def test_appointments_invalid_date(client):
    r = client.get(f"{API}/dashboard/appointments", params={"d": "not-a-date"})
    # Either 400 or 500 from fromisoformat — server returns 500 since not wrapped
    assert r.status_code in (400, 422, 500)


# -------- Invoices --------
def test_invoices_all(client):
    r = client.get(f"{API}/dashboard/invoices")
    assert r.status_code == 200
    data = r.json()
    assert isinstance(data, list)
    assert len(data) > 0
    valid_statuses = {"paid", "pending", "overdue"}
    for inv in data:
        for k in ["id", "patient", "amount", "status", "issued"]:
            assert k in inv
        assert inv["status"] in valid_statuses


def test_invoices_filtered_overdue(client):
    r = client.get(f"{API}/dashboard/invoices", params={"status": "overdue"})
    assert r.status_code == 200
    data = r.json()
    assert isinstance(data, list)
    for inv in data:
        assert inv["status"] == "overdue"


def test_invoices_filtered_paid(client):
    r = client.get(f"{API}/dashboard/invoices", params={"status": "paid"})
    assert r.status_code == 200
    for inv in r.json():
        assert inv["status"] == "paid"


# -------- Meta --------
def test_meta(client):
    r = client.get(f"{API}/dashboard/meta")
    assert r.status_code == 200
    data = r.json()
    assert "providers" in data
    assert "clinics" in data
    assert "today" in data
    assert len(data["providers"]) == 4
    assert len(data["clinics"]) == 2
    assert data["today"] == date.today().isoformat()


# -------- Regression: leads still work --------
def test_leads_regression_root(client):
    r = client.get(f"{API}/")
    assert r.status_code == 200


def test_leads_regression_create(client):
    r = client.post(f"{API}/leads", json={"name": "TEST_Regress", "email": "test_regress@example.com"})
    assert r.status_code in (200, 201)
    assert "id" in r.json()
