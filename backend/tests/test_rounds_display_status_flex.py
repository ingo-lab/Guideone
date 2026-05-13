"""
GuideOne — Rounds API: display_status flex tests — Round 161.

Verifies:
  1. AddPatient accepts free-form display_status strings (ESI tier, 투석 day, pre-op, etc.)
  2. AddPatient with display_status > 32 chars returns 422.
  3. AddPatient without display_status -> display_status is None in response.
  4. Backward compatibility: legacy 4-value presets still accepted.
  5. PATCH updates display_status to a new free-form string.
  6. PATCH with display_status="" clears the label (returns None).
  7. PATCH with display_status key absent leaves the existing value unchanged.
  8. PHI in display_status is rejected with 400.
  9. display_status field is present in PatientOut response.
  10. display_status is reflected when GET session returns embedded patients.

Pattern follows test_rounds_api.py.
"""
from __future__ import annotations

import os
import sys

_BACKEND_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if _BACKEND_ROOT not in sys.path:
    sys.path.insert(0, _BACKEND_ROOT)

os.environ.pop("ANTHROPIC_API_KEY", None)

import pytest
from fastapi.testclient import TestClient

from main import app

client = TestClient(app)

DISCLAIMER_TEXT = (
    "본 정보는 의학 교육 및 참고용입니다. "
    "진단·치료 결정은 반드시 담당 의료진의 임상 판단을 따르세요."
)


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------


def _create_session(user_id: str = "ds_test_user") -> dict:
    resp = client.post(
        "/api/v1/rounds/sessions",
        json={"user_id": user_id, "role_mode": "r2"},
    )
    assert resp.status_code == 201, f"create_session failed: {resp.text}"
    return resp.json()


def _add_patient(session_id: str, display_status: str | None = None) -> "Response":
    body: dict = {"alias": "침대7 ㅎ", "diagnosis": "#폐렴"}
    if display_status is not None:
        body["display_status"] = display_status
    return client.post(
        f"/api/v1/rounds/sessions/{session_id}/patients",
        json=body,
    )


# ---------------------------------------------------------------------------
# 1. Free-form display_status strings are accepted
# ---------------------------------------------------------------------------


class TestDisplayStatusFreeForm:
    """Free-form specialty labels must be accepted without enum restriction."""

    @pytest.mark.parametrize("label", [
        "ESI 2",
        "ESI 3",
        "투석 day 1",
        "투석 day 14",
        "pre-op",
        "post-op day 2",
        "수술 stage 2",
        "ICU transfer",
        "보류",
        "f/u 예정",
    ])
    def test_free_form_label_accepted(self, label: str) -> None:
        session = _create_session()
        resp = _add_patient(session["id"], display_status=label)
        assert resp.status_code == 201, (
            f"Free-form label {label!r} was rejected (expected 201): {resp.text}"
        )
        data = resp.json()
        assert data["display_status"] == label, (
            f"display_status mismatch: expected {label!r}, got {data['display_status']!r}"
        )

    def test_display_status_present_in_response(self) -> None:
        session = _create_session()
        resp = _add_patient(session["id"], display_status="ESI 2")
        assert resp.status_code == 201
        data = resp.json()
        assert "display_status" in data, (
            f"display_status key missing from PatientOut. Keys: {sorted(data.keys())}"
        )

    def test_disclaimer_present_with_display_status(self) -> None:
        session = _create_session()
        resp = _add_patient(session["id"], display_status="투석 day 1")
        assert resp.status_code == 201
        data = resp.json()
        assert "disclaimer" in data
        assert data["disclaimer"] == DISCLAIMER_TEXT


# ---------------------------------------------------------------------------
# 2. Length constraint: > 32 chars rejected
# ---------------------------------------------------------------------------


class TestDisplayStatusLengthConstraint:
    """display_status exceeding 32 characters must be rejected with 422."""

    def test_33_char_label_rejected(self) -> None:
        session = _create_session()
        too_long = "A" * 33
        resp = _add_patient(session["id"], display_status=too_long)
        assert resp.status_code == 422, (
            f"Expected 422 for 33-char label, got {resp.status_code}: {resp.text}"
        )

    def test_exactly_32_chars_accepted(self) -> None:
        session = _create_session()
        exactly_32 = "A" * 32
        resp = _add_patient(session["id"], display_status=exactly_32)
        assert resp.status_code == 201, (
            f"32-char label should be accepted, got {resp.status_code}: {resp.text}"
        )

    def test_100_char_label_rejected(self) -> None:
        session = _create_session()
        too_long = "x" * 100
        resp = _add_patient(session["id"], display_status=too_long)
        assert resp.status_code == 422, (
            f"Expected 422 for 100-char label, got {resp.status_code}: {resp.text}"
        )


# ---------------------------------------------------------------------------
# 3. Omitting display_status -> None in response
# ---------------------------------------------------------------------------


class TestDisplayStatusOmitted:
    """Omitting display_status from AddPatientRequest yields None in PatientOut."""

    def test_omitted_display_status_is_none(self) -> None:
        session = _create_session()
        resp = client.post(
            f"/api/v1/rounds/sessions/{session['id']}/patients",
            json={"alias": "침대7 ㅎ", "diagnosis": "#폐렴"},
        )
        assert resp.status_code == 201
        data = resp.json()
        assert "display_status" in data
        assert data["display_status"] is None


# ---------------------------------------------------------------------------
# 4. Backward compatibility: legacy 4-value presets
# ---------------------------------------------------------------------------


class TestDisplayStatusBackwardCompat:
    """The four original preset values must remain accepted."""

    @pytest.mark.parametrize("label", ["신환", "TODO", "중환자", "퇴원"])
    def test_legacy_preset_accepted(self, label: str) -> None:
        session = _create_session()
        resp = _add_patient(session["id"], display_status=label)
        assert resp.status_code == 201, (
            f"Legacy preset {label!r} was rejected: {resp.text}"
        )
        assert resp.json()["display_status"] == label


# ---------------------------------------------------------------------------
# 5. PATCH updates display_status
# ---------------------------------------------------------------------------


class TestDisplayStatusPatchUpdate:
    """PATCH endpoint must accept free-form display_status update."""

    def test_patch_sets_new_display_status(self) -> None:
        session = _create_session()
        p_resp = _add_patient(session["id"], display_status="신환")
        assert p_resp.status_code == 201
        pid = p_resp.json()["id"]
        sid = session["id"]

        patch_resp = client.patch(
            f"/api/v1/rounds/sessions/{sid}/patients/{pid}",
            json={"display_status": "ESI 2"},
        )
        assert patch_resp.status_code == 200, (
            f"PATCH failed: {patch_resp.text}"
        )
        assert patch_resp.json()["display_status"] == "ESI 2"

    def test_patch_display_status_to_free_form(self) -> None:
        session = _create_session()
        p_resp = _add_patient(session["id"])
        pid = p_resp.json()["id"]
        sid = session["id"]

        patch_resp = client.patch(
            f"/api/v1/rounds/sessions/{sid}/patients/{pid}",
            json={"display_status": "투석 day 3"},
        )
        assert patch_resp.status_code == 200
        assert patch_resp.json()["display_status"] == "투석 day 3"


# ---------------------------------------------------------------------------
# 6. PATCH with "" clears the label
# ---------------------------------------------------------------------------


class TestDisplayStatusClear:
    """PATCH display_status='' should clear the label (return None)."""

    def test_empty_string_clears_label(self) -> None:
        session = _create_session()
        p_resp = _add_patient(session["id"], display_status="ESI 2")
        pid = p_resp.json()["id"]
        sid = session["id"]

        patch_resp = client.patch(
            f"/api/v1/rounds/sessions/{sid}/patients/{pid}",
            json={"display_status": ""},
        )
        assert patch_resp.status_code == 200
        assert patch_resp.json()["display_status"] is None, (
            f"Expected None after clearing, got: {patch_resp.json()['display_status']!r}"
        )


# ---------------------------------------------------------------------------
# 7. PATCH with display_status key absent leaves value unchanged
# ---------------------------------------------------------------------------


class TestDisplayStatusNoChange:
    """PATCH with no display_status key must not modify the existing label."""

    def test_patch_without_display_status_preserves_value(self) -> None:
        session = _create_session()
        p_resp = _add_patient(session["id"], display_status="pre-op")
        pid = p_resp.json()["id"]
        sid = session["id"]

        patch_resp = client.patch(
            f"/api/v1/rounds/sessions/{sid}/patients/{pid}",
            json={"status": "done"},
        )
        assert patch_resp.status_code == 200
        data = patch_resp.json()
        assert data["display_status"] == "pre-op", (
            f"display_status was modified unexpectedly: {data['display_status']!r}"
        )
        assert data["status"] == "done"


# ---------------------------------------------------------------------------
# 8. PHI in display_status is rejected
# ---------------------------------------------------------------------------


class TestDisplayStatusPhiGuard:
    """PHI patterns in display_status must be rejected with 400."""

    def test_korean_name_in_display_status_rejected(self) -> None:
        session = _create_session()
        resp = _add_patient(session["id"], display_status="김민준 분류")
        assert resp.status_code == 400, (
            f"Expected 400 for PHI in display_status, got {resp.status_code}: {resp.text}"
        )
        detail = resp.json().get("detail", {})
        assert detail.get("error") == "phi_detected"
        assert detail.get("field") == "display_status"

    def test_rrn_in_display_status_rejected(self) -> None:
        session = _create_session()
        resp = _add_patient(session["id"], display_status="850101-1234567")
        assert resp.status_code == 400, (
            f"Expected 400 for RRN in display_status, got {resp.status_code}"
        )

    def test_phone_in_display_status_rejected(self) -> None:
        session = _create_session()
        resp = _add_patient(session["id"], display_status="010-1234-5678")
        assert resp.status_code == 400, (
            f"Expected 400 for phone number in display_status, got {resp.status_code}"
        )

    def test_phi_rejection_specifies_display_status_field(self) -> None:
        session = _create_session()
        resp = _add_patient(session["id"], display_status="홍길동 긴급")
        assert resp.status_code == 400
        detail = resp.json().get("detail", {})
        assert detail.get("field") == "display_status", (
            f"PHI rejection field mismatch: {detail.get('field')!r}"
        )

    def test_phi_in_display_status_patch_rejected(self) -> None:
        session = _create_session()
        p_resp = _add_patient(session["id"])
        pid = p_resp.json()["id"]
        sid = session["id"]

        patch_resp = client.patch(
            f"/api/v1/rounds/sessions/{sid}/patients/{pid}",
            json={"display_status": "박철수 수술"},
        )
        assert patch_resp.status_code == 400, (
            f"Expected 400 for PHI in PATCH display_status, got {patch_resp.status_code}"
        )
        detail = patch_resp.json().get("detail", {})
        assert detail.get("field") == "display_status"

    def test_safe_labels_not_false_positive(self) -> None:
        """Values like '안정', 'ESI 2', '투석 day 1' must NOT be rejected as PHI."""
        session = _create_session()
        safe_labels = ["안정", "ESI 2", "투석 day 1", "pre-op", "보류", "f/u"]
        for label in safe_labels:
            resp = _add_patient(session["id"], display_status=label)
            assert resp.status_code == 201, (
                f"Safe label {label!r} was incorrectly flagged as PHI: {resp.text}"
            )


# ---------------------------------------------------------------------------
# 9 & 10. display_status reflected in GET session embedded patients
# ---------------------------------------------------------------------------


class TestDisplayStatusInSessionGet:
    """GET session must return display_status in embedded patients list."""

    def test_get_session_reflects_display_status(self) -> None:
        session = _create_session()
        sid = session["id"]

        p_resp = _add_patient(sid, display_status="ESI 3")
        assert p_resp.status_code == 201

        get_resp = client.get(f"/api/v1/rounds/sessions/{sid}")
        assert get_resp.status_code == 200
        patients = get_resp.json().get("patients", [])
        assert len(patients) == 1
        assert patients[0]["display_status"] == "ESI 3"

    def test_get_session_reflects_none_display_status(self) -> None:
        session = _create_session()
        sid = session["id"]

        resp = client.post(
            f"/api/v1/rounds/sessions/{sid}/patients",
            json={"alias": "침대5 ㄱ", "diagnosis": "#심근경색"},
        )
        assert resp.status_code == 201

        get_resp = client.get(f"/api/v1/rounds/sessions/{sid}")
        patients = get_resp.json().get("patients", [])
        assert patients[0]["display_status"] is None
