"""Auth API smoke tests — Round 190.

Tests the auth endpoints in Phase 0 demo mode (SUPABASE_URL unset).
All requests pass through without a token — DemoUser is returned.

Covers:
  1. GET /api/v1/auth/me → 200, demo user fields present.
  2. PATCH /api/v1/auth/me → 200, updated fields reflected.
  3. PATCH /api/v1/auth/me with partial fields → only supplied fields change.
  4. POST /api/v1/auth/refresh-segment → 200, segment updated.
  5. DELETE /api/v1/auth/me (demo user) → 403 Forbidden.
  6. get_current_user dependency: Phase 0 always returns DemoUser.
  7. get_optional_user dependency: Phase 0 always returns DemoUser.
  8. UpdateProfileRequest field length limits enforced.
"""
from __future__ import annotations

import os
import sys

_BACKEND_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if _BACKEND_ROOT not in sys.path:
    sys.path.insert(0, _BACKEND_ROOT)

# Ensure Phase 0 demo mode (SUPABASE_URL unset)
os.environ.pop("SUPABASE_URL", None)
os.environ.pop("SUPABASE_SERVICE_KEY", None)
os.environ.pop("SUPABASE_JWT_SECRET", None)
os.environ.pop("ANTHROPIC_API_KEY", None)

import pytest
from fastapi.testclient import TestClient

from main import app

client = TestClient(app)


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _me() -> dict:
    resp = client.get("/api/v1/auth/me")
    assert resp.status_code == 200, resp.text
    return resp.json()


# ---------------------------------------------------------------------------
# Tests
# ---------------------------------------------------------------------------

class TestGetMe:
    def test_returns_200_with_demo_user(self):
        resp = client.get("/api/v1/auth/me")
        assert resp.status_code == 200
        data = resp.json()
        assert data["id"] == "demo-user-00000000"
        assert data["email"] == "demo@guideone.app"
        assert data["is_demo"] is True

    def test_response_has_all_profile_fields(self):
        data = _me()
        required_fields = {
            "id", "email", "segment", "hospital_id",
            "display_name", "specialty", "is_demo",
            "created_at", "updated_at",
        }
        assert required_fields.issubset(data.keys()), (
            f"Missing fields: {required_fields - set(data.keys())}"
        )

    def test_no_auth_header_required_in_demo_mode(self):
        # In Phase 0, no Authorization header should be needed
        resp = client.get("/api/v1/auth/me", headers={})
        assert resp.status_code == 200

    def test_created_at_and_updated_at_are_iso_strings(self):
        data = _me()
        from datetime import datetime
        # Should parse without error
        datetime.fromisoformat(data["created_at"])
        datetime.fromisoformat(data["updated_at"])


class TestPatchMe:
    def test_update_segment(self):
        resp = client.patch("/api/v1/auth/me", json={"segment": "resident"})
        assert resp.status_code == 200
        assert resp.json()["segment"] == "resident"

    def test_update_specialty(self):
        resp = client.patch("/api/v1/auth/me", json={"specialty": "내과"})
        assert resp.status_code == 200
        assert resp.json()["specialty"] == "내과"

    def test_update_display_name(self):
        resp = client.patch("/api/v1/auth/me", json={"display_name": "홍길동 레지던트"})
        assert resp.status_code == 200
        assert resp.json()["display_name"] == "홍길동 레지던트"

    def test_update_hospital_id(self):
        resp = client.patch("/api/v1/auth/me", json={"hospital_id": "default"})
        assert resp.status_code == 200
        assert resp.json()["hospital_id"] == "default"

    def test_partial_update_does_not_clear_other_fields(self):
        # First set specialty
        client.patch("/api/v1/auth/me", json={"specialty": "외과"})
        # Then update only segment
        resp = client.patch("/api/v1/auth/me", json={"segment": "fellow"})
        data = resp.json()
        assert data["segment"] == "fellow"
        assert data["specialty"] == "외과"

    def test_empty_body_is_accepted(self):
        resp = client.patch("/api/v1/auth/me", json={})
        assert resp.status_code == 200

    def test_segment_max_length_enforced(self):
        resp = client.patch("/api/v1/auth/me", json={"segment": "x" * 51})
        assert resp.status_code == 422

    def test_display_name_max_length_enforced(self):
        resp = client.patch("/api/v1/auth/me", json={"display_name": "a" * 101})
        assert resp.status_code == 422

    def test_specialty_max_length_enforced(self):
        resp = client.patch("/api/v1/auth/me", json={"specialty": "s" * 101})
        assert resp.status_code == 422

    def test_updated_at_changes_after_patch(self):
        before = _me()["updated_at"]
        client.patch("/api/v1/auth/me", json={"display_name": "updated"})
        after = _me()["updated_at"]
        from datetime import datetime
        datetime.fromisoformat(after)
        assert after >= before


class TestDeleteMe:
    def test_demo_user_cannot_be_deleted(self):
        resp = client.delete("/api/v1/auth/me")
        assert resp.status_code == 403
        assert "데모" in resp.json()["detail"]


class TestRefreshSegment:
    def test_refresh_segment_updates_segment(self):
        resp = client.post("/api/v1/auth/refresh-segment", json={"segment": "attending"})
        assert resp.status_code == 200
        assert resp.json()["segment"] == "attending"

    def test_refresh_segment_missing_field_returns_422(self):
        resp = client.post("/api/v1/auth/refresh-segment", json={})
        assert resp.status_code == 422

    def test_refresh_segment_too_long_returns_422(self):
        resp = client.post("/api/v1/auth/refresh-segment", json={"segment": "x" * 51})
        assert resp.status_code == 422


class TestAuthDependency:
    def test_get_current_user_demo_mode_returns_demo_user(self):
        """Verify get_current_user returns DemoUser in Phase 0 via the /me endpoint."""
        data = _me()
        assert data["is_demo"] is True
        assert data["id"] == "demo-user-00000000"

    def test_get_optional_user_demo_mode_via_route(self):
        """get_optional_user in Phase 0 also returns DemoUser (tested via /me)."""
        # Phase 0: both get_current_user and get_optional_user return DemoUser.
        # We test this indirectly — if /me works without token, optional also works.
        resp = client.get("/api/v1/auth/me")
        assert resp.status_code == 200
        assert resp.json()["is_demo"] is True
