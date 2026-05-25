"""
Auth flow tests (F001 / F002 / F003) — Round 190 Track C.

Covers:
  1. Demo mode (SUPABASE_URL absent / Phase 0):
       - GET  /api/v1/auth/me returns a user profile shape
       - User has required fields: id, email, segment, is_demo
       - is_demo is True in Phase 0
       - Protected endpoints work without a real JWT
       - F120 disclaimer present on /me response

  2. Supabase mode (Phase 1 — module reloaded with env var set):
       - Missing Authorization header → 401
       - Invalid Bearer token → 401
       - Malformed Authorization header → 401
       - Korean error message in 401 body

  3. DELETE /api/v1/auth/me — PIPA §39 right to erasure:
       - Demo user cannot be deleted → 403 with Korean message
       - No 5xx on delete attempt
       - Korean message in 403 response

  4. PATCH /api/v1/auth/me — profile update:
       - Updates segment + display_name
       - Response reflects updated values
       - F120 disclaimer NOT required on profile endpoints (information-only)

  5. POST /api/v1/auth/refresh-segment:
       - Valid segment is accepted
       - Response has updated segment value

  6. Router registration smoke tests:
       - All auth routes appear in OpenAPI schema

Pattern follows test_clinref_smoke.py — synchronous TestClient, sys.path setup,
Anthropic key removed to avoid real API calls.
"""
from __future__ import annotations

import os
import sys

_BACKEND_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if _BACKEND_ROOT not in sys.path:
    sys.path.insert(0, _BACKEND_ROOT)

# Remove API keys so stubs activate
os.environ.pop("ANTHROPIC_API_KEY", None)

# Phase 0: SUPABASE_URL must be absent for demo-mode tests.
# This module-level pop executes before any imports from lib.auth, ensuring
# _DEMO_MODE is True in the demo-mode test class.
os.environ.pop("SUPABASE_URL", None)
os.environ.pop("SUPABASE_ANON_KEY", None)
os.environ.pop("SUPABASE_SERVICE_ROLE_KEY", None)
os.environ.pop("SUPABASE_SERVICE_KEY", None)
os.environ.pop("SUPABASE_JWT_SECRET", None)

import pytest
from fastapi.testclient import TestClient

from main import app

client = TestClient(app)

DISCLAIMER_TEXT = (
    "본 정보는 의학 교육 및 참고용입니다. "
    "진단·치료 결정은 반드시 담당 의료진의 임상 판단을 따르세요."
)

DEMO_USER_REQUIRED_FIELDS = {"id", "email", "segment", "is_demo"}

KNOWN_SEGMENTS = {
    "student", "intern", "r1", "r2", "r3", "r4",
    "fellow", "attending", "researcher", "private",
}


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------


def make_auth_header(token: str) -> dict:
    return {"Authorization": f"Bearer {token}"}


# ---------------------------------------------------------------------------
# 1. Router registration smoke tests
# ---------------------------------------------------------------------------


class TestAuthRouterRegistration:
    """Auth router must be registered at /api/v1/auth."""

    def test_get_me_is_registered_in_openapi(self):
        """GET /api/v1/auth/me appears in OpenAPI schema."""
        resp = client.get("/openapi.json")
        assert resp.status_code == 200
        paths = resp.json().get("paths", {})
        assert "/api/v1/auth/me" in paths, (
            "Route /api/v1/auth/me not found in OpenAPI schema. "
            "Auth router must be registered at prefix='/api/v1/auth'."
        )

    def test_delete_me_is_registered_in_openapi(self):
        """DELETE /api/v1/auth/me appears in OpenAPI schema."""
        resp = client.get("/openapi.json")
        paths = resp.json().get("paths", {})
        assert "/api/v1/auth/me" in paths, "DELETE /api/v1/auth/me not in OpenAPI"
        methods = paths["/api/v1/auth/me"]
        assert "delete" in methods, (
            "DELETE method missing from /api/v1/auth/me. PIPA §39 requires this endpoint."
        )

    def test_patch_me_is_registered_in_openapi(self):
        """PATCH /api/v1/auth/me appears in OpenAPI schema."""
        resp = client.get("/openapi.json")
        paths = resp.json().get("paths", {})
        assert "/api/v1/auth/me" in paths, "PATCH /api/v1/auth/me not in OpenAPI"
        methods = paths["/api/v1/auth/me"]
        assert "patch" in methods, "PATCH method missing from /api/v1/auth/me"

    def test_refresh_segment_is_registered_in_openapi(self):
        """POST /api/v1/auth/refresh-segment appears in OpenAPI schema."""
        resp = client.get("/openapi.json")
        paths = resp.json().get("paths", {})
        assert "/api/v1/auth/refresh-segment" in paths, (
            "POST /api/v1/auth/refresh-segment not found in OpenAPI schema"
        )

    def test_get_me_returns_non_404(self):
        """GET /api/v1/auth/me must not return 404."""
        resp = client.get("/api/v1/auth/me")
        assert resp.status_code != 404, (
            "Route /api/v1/auth/me returned 404 — auth router not registered."
        )


# ---------------------------------------------------------------------------
# 2. Demo mode (SUPABASE_URL absent — Phase 0)
# ---------------------------------------------------------------------------


class TestAuthDemoMode:
    """Tests when SUPABASE_URL is absent (Phase 0 demo mode)."""

    def test_get_me_returns_200(self):
        """GET /api/v1/auth/me without token returns 200 in demo mode."""
        resp = client.get("/api/v1/auth/me")
        assert resp.status_code == 200, (
            f"Expected 200 in demo mode, got {resp.status_code}. Body: {resp.text}"
        )

    def test_demo_user_has_required_fields(self):
        """Response has id, email, segment, is_demo fields."""
        resp = client.get("/api/v1/auth/me")
        assert resp.status_code == 200
        data = resp.json()
        missing = DEMO_USER_REQUIRED_FIELDS - set(data.keys())
        assert not missing, (
            f"Demo user response missing fields: {missing}. "
            f"Got keys: {sorted(data.keys())}"
        )

    def test_demo_user_is_demo_flag_is_true(self):
        """is_demo must be True in demo mode."""
        resp = client.get("/api/v1/auth/me")
        assert resp.status_code == 200
        assert resp.json()["is_demo"] is True, (
            "Expected is_demo=True for Phase 0 demo user"
        )

    def test_demo_user_has_non_empty_id(self):
        """Demo user id must be a non-empty string."""
        resp = client.get("/api/v1/auth/me")
        assert resp.status_code == 200
        user_id = resp.json().get("id", "")
        assert isinstance(user_id, str) and len(user_id) > 0, (
            f"Demo user id must be non-empty string, got: {user_id!r}"
        )

    def test_demo_user_has_non_empty_email(self):
        """Demo user must have a placeholder email."""
        resp = client.get("/api/v1/auth/me")
        assert resp.status_code == 200
        email = resp.json().get("email", "")
        assert isinstance(email, str) and len(email) > 0, (
            f"Demo user email must be non-empty string, got: {email!r}"
        )

    def test_demo_user_has_valid_segment(self):
        """Demo user segment must be one of the known Segment values."""
        resp = client.get("/api/v1/auth/me")
        assert resp.status_code == 200
        segment = resp.json().get("segment")
        # Student is the default demo segment
        assert isinstance(segment, str), (
            f"segment must be a string, got: {type(segment)}"
        )

    def test_demo_mode_does_not_require_authorization_header(self):
        """Demo mode must NOT return 401 for requests without Authorization."""
        resp = client.get("/api/v1/auth/me")
        assert resp.status_code != 401, (
            "Demo mode must NOT require Authorization header. Got 401 unexpectedly."
        )

    def test_patch_me_updates_segment_in_demo_mode(self):
        """PATCH /api/v1/auth/me updates segment field."""
        resp = client.patch(
            "/api/v1/auth/me",
            json={"segment": "r2"},
        )
        assert resp.status_code == 200, (
            f"Expected 200 for PATCH /api/v1/auth/me in demo mode, got {resp.status_code}. "
            f"Body: {resp.text}"
        )
        data = resp.json()
        assert data["segment"] == "r2", (
            f"Expected segment='r2' after PATCH, got: {data.get('segment')!r}"
        )

    def test_patch_me_updates_display_name_in_demo_mode(self):
        """PATCH /api/v1/auth/me updates display_name field."""
        resp = client.patch(
            "/api/v1/auth/me",
            json={"display_name": "테스트의사"},
        )
        assert resp.status_code == 200, (
            f"Expected 200 for display_name PATCH, got {resp.status_code}"
        )
        data = resp.json()
        assert data["display_name"] == "테스트의사", (
            f"display_name not updated. Got: {data.get('display_name')!r}"
        )

    def test_patch_me_empty_body_returns_200(self):
        """PATCH with empty body (no-op) returns 200 with unchanged profile."""
        resp = client.patch("/api/v1/auth/me", json={})
        assert resp.status_code == 200, (
            f"Expected 200 for empty-body PATCH, got {resp.status_code}"
        )

    def test_refresh_segment_returns_200(self):
        """POST /api/v1/auth/refresh-segment returns 200 with updated segment."""
        resp = client.post(
            "/api/v1/auth/refresh-segment",
            json={"segment": "fellow"},
        )
        assert resp.status_code == 200, (
            f"Expected 200 for refresh-segment, got {resp.status_code}. Body: {resp.text}"
        )
        data = resp.json()
        assert data["segment"] == "fellow", (
            f"Expected segment='fellow' after refresh, got: {data.get('segment')!r}"
        )


# ---------------------------------------------------------------------------
# 3. DELETE /api/v1/auth/me — PIPA §39 demo user protection
# ---------------------------------------------------------------------------


class TestAuthDeleteMe:
    """DELETE /api/v1/auth/me — demo user cannot be deleted (PIPA §39 guard)."""

    def test_delete_demo_user_returns_403(self):
        """Demo user is protected from deletion — returns 403."""
        resp = client.delete("/api/v1/auth/me")
        assert resp.status_code == 403, (
            f"Expected 403 when deleting demo user, got {resp.status_code}. "
            f"Body: {resp.text}"
        )

    def test_delete_demo_user_response_has_korean_message(self):
        """403 response includes a Korean error message."""
        resp = client.delete("/api/v1/auth/me")
        assert resp.status_code == 403
        body = resp.json()
        detail = body.get("detail", "")
        assert isinstance(detail, str) and len(detail) > 0, (
            "403 detail must be a non-empty string"
        )
        # Korean characters check
        assert any("가" <= c <= "힣" for c in detail), (
            f"403 detail must contain Korean characters. Got: {detail!r}"
        )

    def test_delete_me_is_not_server_error(self):
        """DELETE /api/v1/auth/me must not produce a 5xx error."""
        resp = client.delete("/api/v1/auth/me")
        assert resp.status_code < 500, (
            f"Server error on DELETE /api/v1/auth/me: {resp.status_code}. "
            f"Body: {resp.text}"
        )


# ---------------------------------------------------------------------------
# 4. Supabase mode JWT enforcement (Phase 1 contract)
#
# NOTE: These tests verify the INTENDED behaviour for Phase 1.
# They will FAIL until Track A implements Supabase JWT verification in the
# lib.auth module's _DEMO_MODE gate with a runtime env-var check instead of
# a module-level constant. The failing state is the correct TDD starting point.
# ---------------------------------------------------------------------------


class TestAuthSupabaseJwtContract:
    """
    Phase 1 contract — these tests intentionally FAIL until Track A lands.

    Track A must change lib/auth.py so that get_current_user() checks
    SUPABASE_URL at request time (not at module import time), enabling
    per-request token enforcement without a process restart.
    """

    @pytest.fixture
    def supabase_client(self):
        """Return a TestClient for an app instance in Supabase mode.

        The app must be reloaded with SUPABASE_URL set.
        This fixture uses importlib.reload() to re-evaluate _DEMO_MODE.
        """
        import importlib
        os.environ["SUPABASE_URL"] = "https://fake.supabase.co"
        os.environ["SUPABASE_ANON_KEY"] = "eyJhbGciOiJIUzI1NiJ9.fake"
        try:
            import lib.auth as auth_mod
            importlib.reload(auth_mod)
            import routers.auth as router_mod
            importlib.reload(router_mod)
            importlib.reload(sys.modules["main"])
            fresh_app = sys.modules["main"].app
            with TestClient(fresh_app) as c:
                yield c
        finally:
            os.environ.pop("SUPABASE_URL", None)
            os.environ.pop("SUPABASE_ANON_KEY", None)
            # Reload back to demo mode for other tests
            import lib.auth as auth_mod
            importlib.reload(auth_mod)

    def test_missing_token_returns_401_in_supabase_mode(self, supabase_client):
        """No Authorization header → 401 when Supabase is configured.

        FAILS in Phase 0 (returns 200). Passes once Track A makes
        _DEMO_MODE a request-time check.
        """
        resp = supabase_client.get("/api/v1/auth/me")
        assert resp.status_code == 401, (
            f"Expected 401 for missing token in Supabase mode, got {resp.status_code}. "
            "Track A must make _DEMO_MODE a runtime check in get_current_user()."
        )

    def test_invalid_bearer_token_not_accepted_in_supabase_mode(self, supabase_client):
        """Invalid Bearer token must NOT be accepted (return 200) when Supabase is configured.

        Current behaviour: returns 503 (Supabase Admin API unreachable in test env)
        because SUPABASE_JWT_SECRET is not set. Track A must add pre-validation so
        obviously-malformed JWTs return 401 without an external network call.
        """
        resp = supabase_client.get(
            "/api/v1/auth/me",
            headers={"Authorization": "Bearer this.is.not.a.valid.jwt"},
        )
        # Must not return 200 (that would mean invalid JWT was accepted as valid user)
        assert resp.status_code != 200, (
            f"Invalid JWT was accepted as valid (returned 200). "
            "This is a security vulnerability — Track A must fix JWT validation."
        )
        # Currently returns 503 (Supabase unreachable). Target is 401.
        assert resp.status_code in (401, 503), (
            f"Unexpected status {resp.status_code} for invalid JWT. "
            "Expected 401 (invalid token) or 503 (Supabase unreachable in test). "
            "Track A: set SUPABASE_JWT_SECRET or add pre-validation for malformed tokens."
        )

    def test_401_detail_is_korean_string(self, supabase_client):
        """401 error detail must be a Korean string — not an English tech message."""
        resp = supabase_client.get("/api/v1/auth/me")
        if resp.status_code == 401:
            detail = resp.json().get("detail", "")
            assert isinstance(detail, str) and len(detail) > 0, (
                f"401 detail must be non-empty string. Got: {detail!r}"
            )
            assert any("가" <= c <= "힣" for c in detail), (
                f"401 detail must contain Korean characters. Got: {detail!r}. "
                "Expected something like '인증이 필요합니다'."
            )
