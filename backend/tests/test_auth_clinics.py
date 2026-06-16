"""Auth + clinics regression tests for Aurora iteration 3."""
import os
import uuid
import requests
import pytest

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://aurora-dental-ops.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"

SEED_EMAIL = "owner@aurora.app"
SEED_PASSWORD = "Aurora123!"


# ---- Auth: login (seeded user) ----
class TestSeedLogin:
    def test_login_success(self):
        r = requests.post(f"{API}/auth/login", json={"email": SEED_EMAIL, "password": SEED_PASSWORD}, timeout=20)
        assert r.status_code == 200, r.text
        data = r.json()
        assert "access_token" in data
        assert data["token_type"] == "bearer"
        assert data["user"]["email"] == SEED_EMAIL
        assert data["user"]["name"] == "Zakaria"
        assert data["user"]["role"] == "owner"
        assert isinstance(data["access_token"], str) and len(data["access_token"]) > 20

    def test_login_wrong_password(self):
        r = requests.post(f"{API}/auth/login", json={"email": SEED_EMAIL, "password": "wrong-password"}, timeout=20)
        assert r.status_code == 401

    def test_login_unknown_user(self):
        r = requests.post(f"{API}/auth/login", json={"email": "nobody@aurora.app", "password": "whatever123"}, timeout=20)
        assert r.status_code == 401


# ---- Auth: register ----
class TestRegister:
    def test_register_new_user(self):
        email = f"test_{uuid.uuid4().hex[:10]}@aurora.app"
        r = requests.post(f"{API}/auth/register", json={"email": email, "password": "Password123", "name": "Test User"}, timeout=20)
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["user"]["email"] == email
        assert d["user"]["name"] == "Test User"
        assert "access_token" in d

    def test_register_duplicate(self):
        email = f"test_{uuid.uuid4().hex[:10]}@aurora.app"
        r1 = requests.post(f"{API}/auth/register", json={"email": email, "password": "Password123", "name": "Dup"}, timeout=20)
        assert r1.status_code == 200
        r2 = requests.post(f"{API}/auth/register", json={"email": email, "password": "Password123", "name": "Dup"}, timeout=20)
        assert r2.status_code == 409

    def test_register_short_password(self):
        email = f"test_{uuid.uuid4().hex[:10]}@aurora.app"
        r = requests.post(f"{API}/auth/register", json={"email": email, "password": "short", "name": "Short"}, timeout=20)
        assert r.status_code == 422


# ---- /auth/me ----
class TestMe:
    def test_me_no_token(self):
        r = requests.get(f"{API}/auth/me", timeout=20)
        assert r.status_code == 401

    def test_me_invalid_token(self):
        r = requests.get(f"{API}/auth/me", headers={"Authorization": "Bearer not-a-real-token"}, timeout=20)
        assert r.status_code == 401

    def test_me_with_token(self):
        login = requests.post(f"{API}/auth/login", json={"email": SEED_EMAIL, "password": SEED_PASSWORD}, timeout=20).json()
        tok = login["access_token"]
        r = requests.get(f"{API}/auth/me", headers={"Authorization": f"Bearer {tok}"}, timeout=20)
        assert r.status_code == 200
        d = r.json()
        assert d["email"] == SEED_EMAIL
        assert d["name"] == "Zakaria"


# ---- Clinics CRUD ----
@pytest.fixture(scope="module")
def user_a():
    email = f"test_{uuid.uuid4().hex[:10]}@aurora.app"
    r = requests.post(f"{API}/auth/register", json={"email": email, "password": "Password123", "name": "Owner A"}, timeout=20).json()
    return {"email": email, "token": r["access_token"], "id": r["user"]["id"]}


@pytest.fixture(scope="module")
def user_b():
    email = f"test_{uuid.uuid4().hex[:10]}@aurora.app"
    r = requests.post(f"{API}/auth/register", json={"email": email, "password": "Password123", "name": "Owner B"}, timeout=20).json()
    return {"email": email, "token": r["access_token"], "id": r["user"]["id"]}


class TestClinics:
    def test_clinics_empty_for_new_user(self, user_a):
        r = requests.get(f"{API}/clinics", headers={"Authorization": f"Bearer {user_a['token']}"}, timeout=20)
        assert r.status_code == 200
        assert r.json() == []

    def test_clinics_requires_auth(self):
        r = requests.get(f"{API}/clinics", timeout=20)
        assert r.status_code == 401

    def test_create_clinic(self, user_a):
        r = requests.post(
            f"{API}/clinics",
            headers={"Authorization": f"Bearer {user_a['token']}"},
            json={"name": "TEST_Clinic Aurora", "city": "Casablanca", "chairs": 5},
            timeout=20,
        )
        assert r.status_code == 201, r.text
        d = r.json()
        assert d["name"] == "TEST_Clinic Aurora"
        assert d["city"] == "Casablanca"
        assert d["chairs"] == 5
        assert d["owner_id"] == user_a["id"]
        user_a["clinic_id"] = d["id"]

        # GET should now include it
        lst = requests.get(f"{API}/clinics", headers={"Authorization": f"Bearer {user_a['token']}"}, timeout=20).json()
        assert any(c["id"] == d["id"] for c in lst)

    def test_clinics_scoped_to_owner(self, user_a, user_b):
        # user_b creates a clinic
        r = requests.post(
            f"{API}/clinics",
            headers={"Authorization": f"Bearer {user_b['token']}"},
            json={"name": "TEST_Clinic B"},
            timeout=20,
        )
        assert r.status_code == 201
        b_clinic_id = r.json()["id"]
        user_b["clinic_id"] = b_clinic_id

        # user_a's list must NOT contain user_b's clinic
        a_list = requests.get(f"{API}/clinics", headers={"Authorization": f"Bearer {user_a['token']}"}, timeout=20).json()
        assert not any(c["id"] == b_clinic_id for c in a_list)
        # user_b's list contains only their own
        b_list = requests.get(f"{API}/clinics", headers={"Authorization": f"Bearer {user_b['token']}"}, timeout=20).json()
        assert all(c["owner_id"] == user_b["id"] for c in b_list)

    def test_delete_clinic(self, user_a):
        cid = user_a.get("clinic_id")
        assert cid
        r = requests.delete(f"{API}/clinics/{cid}", headers={"Authorization": f"Bearer {user_a['token']}"}, timeout=20)
        assert r.status_code == 204
        # verify gone
        lst = requests.get(f"{API}/clinics", headers={"Authorization": f"Bearer {user_a['token']}"}, timeout=20).json()
        assert not any(c["id"] == cid for c in lst)

    def test_delete_other_user_clinic_fails(self, user_a, user_b):
        # user_a tries to delete user_b's clinic
        cid = user_b.get("clinic_id")
        assert cid
        r = requests.delete(f"{API}/clinics/{cid}", headers={"Authorization": f"Bearer {user_a['token']}"}, timeout=20)
        assert r.status_code == 404


# ---- Dashboard endpoints gated by auth ----
class TestDashboardAuth:
    @pytest.mark.parametrize("path", [
        "/dashboard/kpis", "/dashboard/revenue-trend", "/dashboard/noshow-trend",
        "/dashboard/aging", "/dashboard/providers", "/dashboard/appointments",
        "/dashboard/appointments-week", "/dashboard/invoices", "/dashboard/meta",
    ])
    def test_unauth_401(self, path):
        r = requests.get(f"{API}{path}", timeout=20)
        assert r.status_code == 401, f"{path} returned {r.status_code}"

    @pytest.mark.parametrize("path", [
        "/dashboard/kpis", "/dashboard/revenue-trend", "/dashboard/noshow-trend",
        "/dashboard/aging", "/dashboard/providers", "/dashboard/appointments",
        "/dashboard/appointments-week", "/dashboard/invoices", "/dashboard/meta",
    ])
    def test_with_token_200(self, path):
        tok = requests.post(f"{API}/auth/login", json={"email": SEED_EMAIL, "password": SEED_PASSWORD}, timeout=20).json()["access_token"]
        r = requests.get(f"{API}{path}", headers={"Authorization": f"Bearer {tok}"}, timeout=20)
        assert r.status_code == 200, f"{path} -> {r.status_code} {r.text}"


# ---- Idempotent seed ----
class TestSeedIdempotent:
    def test_seed_idempotent(self):
        # Login twice — should yield same user id
        a = requests.post(f"{API}/auth/login", json={"email": SEED_EMAIL, "password": SEED_PASSWORD}, timeout=20).json()
        b = requests.post(f"{API}/auth/login", json={"email": SEED_EMAIL, "password": SEED_PASSWORD}, timeout=20).json()
        assert a["user"]["id"] == b["user"]["id"]


# ---- bcrypt hash format check (via direct DB lookup is overkill; instead verify login works) ----
# We verify functional behaviour via login + me; format validated implicitly by bcrypt.checkpw.
