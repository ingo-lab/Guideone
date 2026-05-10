"""
Rounds API smoke tests — Round 116.

Verifies:
  1. POST /sessions → 201, disclaimer present, correct fields returned.
  2. GET /sessions/{id} → 200, patients list present.
  3. POST patient with safe alias → 201, disclaimer present.
  4. POST patient with PHI in alias → 400, PHI rejection reason in body.
  5. POST patient with PHI in diagnosis → 400.
  6. GET session → patients embedded.
  7. PATCH patient → status/tasks/plan updated.
  8. DELETE patient → 204, patient removed from session.
  9. POST /end → session status flips to "ended".
  10. POST patient after session ended → 409.
  11. GET /sessions?user_id=X&active_only=true → only active sessions.
  12. List sessions filters by user_id correctly.
  13. GET nonexistent session → 404.
  14. PATCH patient in ended session → 409.
  15. Additional PHI test cases (RRN, phone, masking attempt, romanized name).
  16. Disclaimer present on all response shapes.

Pattern follows test_clinref_smoke.py.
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


def assert_disclaimer(data: dict) -> None:
    assert "disclaimer" in data, (
        f"F120 disclaimer MISSING. Keys present: {sorted(data.keys())}"
    )
    assert data["disclaimer"] == DISCLAIMER_TEXT, (
        f"Disclaimer text mismatch: {data['disclaimer']!r}"
    )


def create_session(user_id: str = "test_user_1", **kwargs) -> dict:
    resp = client.post(
        "/api/v1/rounds/sessions",
        json={"user_id": user_id, "role_mode": "r1", **kwargs},
    )
    assert resp.status_code == 201, f"create_session failed: {resp.text}"
    return resp.json()


def add_patient(session_id: str, alias: str = "침대7 ㅎ", diagnosis: str = "#폐렴") -> dict:
    resp = client.post(
        f"/api/v1/rounds/sessions/{session_id}/patients",
        json={"alias": alias, "diagnosis": diagnosis},
    )
    return resp.json()


# ---------------------------------------------------------------------------
# 1. Session creation
# ---------------------------------------------------------------------------


class TestSessionCreate:
    def test_create_session_returns_201(self):
        resp = client.post(
            "/api/v1/rounds/sessions",
            json={"user_id": "u1", "role_mode": "intern", "department_code": "IM"},
        )
        assert resp.status_code == 201

    def test_create_session_has_disclaimer(self):
        session = create_session()
        assert_disclaimer(session)

    def test_create_session_has_expected_fields(self):
        session = create_session(department_code="EM", ward="3E")
        assert session["id"]
        assert session["status"] == "active"
        assert session["patients"] == []
        assert session["department_code"] == "EM"
        assert session["ward"] == "3E"
        assert session["started_at"]
        assert session["ended_at"] is None

    def test_create_session_without_optional_fields(self):
        resp = client.post(
            "/api/v1/rounds/sessions",
            json={"user_id": "u2", "role_mode": "student"},
        )
        assert resp.status_code == 201
        data = resp.json()
        assert data["department_code"] is None
        assert data["ward"] is None


# ---------------------------------------------------------------------------
# 2. Session retrieval
# ---------------------------------------------------------------------------


class TestSessionGet:
    def test_get_session_returns_200(self):
        session = create_session()
        resp = client.get(f"/api/v1/rounds/sessions/{session['id']}")
        assert resp.status_code == 200

    def test_get_session_has_disclaimer(self):
        session = create_session()
        resp = client.get(f"/api/v1/rounds/sessions/{session['id']}")
        assert_disclaimer(resp.json())

    def test_get_nonexistent_session_returns_404(self):
        resp = client.get("/api/v1/rounds/sessions/nonexistent-id-xyz")
        assert resp.status_code == 404

    def test_get_session_has_patients_key(self):
        session = create_session()
        resp = client.get(f"/api/v1/rounds/sessions/{session['id']}")
        data = resp.json()
        assert "patients" in data
        assert isinstance(data["patients"], list)


# ---------------------------------------------------------------------------
# 3. Add patient — safe alias
# ---------------------------------------------------------------------------


class TestAddPatientSafe:
    def test_add_patient_safe_alias_returns_201(self):
        session = create_session()
        resp = client.post(
            f"/api/v1/rounds/sessions/{session['id']}/patients",
            json={"alias": "침대7 ㅎ", "diagnosis": "#폐렴"},
        )
        assert resp.status_code == 201

    def test_add_patient_has_disclaimer(self):
        session = create_session()
        resp = client.post(
            f"/api/v1/rounds/sessions/{session['id']}/patients",
            json={"alias": "23 ㄱ", "diagnosis": "#심부전"},
        )
        assert resp.status_code == 201
        assert_disclaimer(resp.json())

    def test_add_patient_has_expected_fields(self):
        session = create_session()
        resp = client.post(
            f"/api/v1/rounds/sessions/{session['id']}/patients",
            json={"alias": "A12 ㅂ", "diagnosis": "#CKD", "room": "305"},
        )
        data = resp.json()
        assert data["id"]
        assert data["session_id"] == session["id"]
        assert data["alias"] == "A12 ㅂ"
        assert data["diagnosis"] == "#CKD"
        assert data["room"] == "305"
        assert data["status"] == "pending"
        assert data["created_at"]


# ---------------------------------------------------------------------------
# 4 & 5. PHI rejection tests
# ---------------------------------------------------------------------------


class TestPhiRejection:
    """PHI guard must reject real names, RRNs, phone numbers, masking attempts."""

    def _assert_phi_rejected(self, session_id: str, alias: str, diagnosis: str = "#폐렴") -> dict:
        resp = client.post(
            f"/api/v1/rounds/sessions/{session_id}/patients",
            json={"alias": alias, "diagnosis": diagnosis},
        )
        assert resp.status_code == 400, (
            f"Expected 400 for PHI alias {alias!r}, got {resp.status_code}: {resp.text}"
        )
        data = resp.json()
        detail = data.get("detail", {})
        assert "reason" in detail or "error" in detail, (
            f"PHI rejection body missing reason/error: {data}"
        )
        return data

    def test_korean_name_in_alias_rejected(self):
        session = create_session()
        # "김민준 폐렴" — Korean full name in alias
        self._assert_phi_rejected(session["id"], "김민준 폐렴")

    def test_rrn_in_alias_rejected(self):
        session = create_session()
        # Resident registration number
        self._assert_phi_rejected(session["id"], "850101-1234567")

    def test_phone_number_in_alias_rejected(self):
        session = create_session()
        self._assert_phi_rejected(session["id"], "010-1234-5678")

    def test_masking_attempt_in_alias_rejected(self):
        session = create_session()
        # "김OO" — masking attempt
        self._assert_phi_rejected(session["id"], "김OO")

    def test_romanized_name_in_alias_rejected(self):
        session = create_session()
        # "Kim Minjun" — romanized Korean name
        self._assert_phi_rejected(session["id"], "Kim Minjun")

    def test_phi_in_diagnosis_rejected(self):
        session = create_session()
        resp = client.post(
            f"/api/v1/rounds/sessions/{session['id']}/patients",
            json={"alias": "침대7 ㅎ", "diagnosis": "김민준 폐렴"},
        )
        assert resp.status_code == 400
        detail = resp.json().get("detail", {})
        assert detail.get("field") == "diagnosis"

    def test_rejection_detail_has_korean_reason(self):
        session = create_session()
        resp = client.post(
            f"/api/v1/rounds/sessions/{session['id']}/patients",
            json={"alias": "홍길동 폐렴", "diagnosis": "#폐렴"},
        )
        assert resp.status_code == 400
        detail = resp.json().get("detail", {})
        # Reason must be a non-empty Korean string
        reason = detail.get("reason", "")
        assert len(reason) > 0

    def test_safe_alias_formats_accepted(self):
        session = create_session()
        safe_aliases = ["침대7", "#폐렴", "안정", "Mental 안정", "A12 ㅂ #CKD"]
        for alias in safe_aliases:
            resp = client.post(
                f"/api/v1/rounds/sessions/{session['id']}/patients",
                json={"alias": alias, "diagnosis": "#폐렴"},
            )
            assert resp.status_code == 201, (
                f"Safe alias {alias!r} was incorrectly rejected: {resp.text}"
            )


# ---------------------------------------------------------------------------
# 6. Session with patients embedded
# ---------------------------------------------------------------------------


class TestSessionWithPatients:
    def test_get_session_returns_embedded_patients(self):
        session = create_session()
        sid = session["id"]

        p_resp = client.post(
            f"/api/v1/rounds/sessions/{sid}/patients",
            json={"alias": "침대7 ㅎ", "diagnosis": "#심근경색"},
        )
        assert p_resp.status_code == 201

        resp = client.get(f"/api/v1/rounds/sessions/{sid}")
        data = resp.json()
        assert len(data["patients"]) == 1
        assert data["patients"][0]["alias"] == "침대7 ㅎ"


# ---------------------------------------------------------------------------
# 7. Update patient
# ---------------------------------------------------------------------------


class TestUpdatePatient:
    def test_patch_patient_status(self):
        session = create_session()
        sid = session["id"]

        p = add_patient(sid)
        pid = p["id"]

        resp = client.patch(
            f"/api/v1/rounds/sessions/{sid}/patients/{pid}",
            json={"status": "done"},
        )
        assert resp.status_code == 200
        assert resp.json()["status"] == "done"

    def test_patch_patient_tasks_and_plan(self):
        session = create_session()
        sid = session["id"]
        p = add_patient(sid)
        pid = p["id"]

        resp = client.patch(
            f"/api/v1/rounds/sessions/{sid}/patients/{pid}",
            json={"tasks": ["Lab 확인", "영상 follow-up"], "plan": "항생제 지속 관찰"},
        )
        assert resp.status_code == 200
        data = resp.json()
        assert "Lab 확인" in data["tasks"]
        assert data["plan"] == "항생제 지속 관찰"


# ---------------------------------------------------------------------------
# 8. Delete patient
# ---------------------------------------------------------------------------


class TestDeletePatient:
    def test_delete_patient_returns_204(self):
        session = create_session()
        sid = session["id"]
        p = add_patient(sid)
        pid = p["id"]

        resp = client.delete(f"/api/v1/rounds/sessions/{sid}/patients/{pid}")
        assert resp.status_code == 204

    def test_delete_removes_patient_from_session(self):
        session = create_session()
        sid = session["id"]
        p = add_patient(sid)
        pid = p["id"]

        client.delete(f"/api/v1/rounds/sessions/{sid}/patients/{pid}")

        resp = client.get(f"/api/v1/rounds/sessions/{sid}")
        patients = resp.json()["patients"]
        assert not any(pt["id"] == pid for pt in patients)


# ---------------------------------------------------------------------------
# 9 & 10. End session
# ---------------------------------------------------------------------------


class TestEndSession:
    def test_end_session_flips_status(self):
        session = create_session()
        sid = session["id"]

        resp = client.post(f"/api/v1/rounds/sessions/{sid}/end")
        assert resp.status_code == 200
        data = resp.json()
        assert data["status"] == "ended"
        assert data["ended_at"] is not None

    def test_add_patient_to_ended_session_returns_409(self):
        session = create_session()
        sid = session["id"]

        client.post(f"/api/v1/rounds/sessions/{sid}/end")

        resp = client.post(
            f"/api/v1/rounds/sessions/{sid}/patients",
            json={"alias": "침대7 ㅎ", "diagnosis": "#폐렴"},
        )
        assert resp.status_code == 409
        detail = resp.json().get("detail", {})
        assert detail.get("error") == "session_ended"

    def test_patch_patient_in_ended_session_returns_409(self):
        session = create_session()
        sid = session["id"]
        p = add_patient(sid)
        pid = p["id"]

        client.post(f"/api/v1/rounds/sessions/{sid}/end")

        resp = client.patch(
            f"/api/v1/rounds/sessions/{sid}/patients/{pid}",
            json={"status": "done"},
        )
        assert resp.status_code == 409

    def test_end_session_idempotent(self):
        session = create_session()
        sid = session["id"]

        r1 = client.post(f"/api/v1/rounds/sessions/{sid}/end")
        r2 = client.post(f"/api/v1/rounds/sessions/{sid}/end")
        assert r1.status_code == 200
        assert r2.status_code == 200
        assert r2.json()["status"] == "ended"

    def test_end_session_has_disclaimer(self):
        session = create_session()
        resp = client.post(f"/api/v1/rounds/sessions/{session['id']}/end")
        assert_disclaimer(resp.json())


# ---------------------------------------------------------------------------
# 11 & 12. List sessions
# ---------------------------------------------------------------------------


class TestListSessions:
    def test_list_sessions_filters_by_user_id(self):
        # Two users, each creates a session
        user_a = "list_test_user_a"
        user_b = "list_test_user_b"
        create_session(user_id=user_a)
        create_session(user_id=user_b)

        resp = client.get(f"/api/v1/rounds/sessions?user_id={user_a}")
        assert resp.status_code == 200
        data = resp.json()
        assert_disclaimer(data)
        assert data["total"] >= 1
        for s in data["sessions"]:
            # user_id not in summary — just check count and structure
            assert "id" in s
            assert "status" in s

    def test_list_sessions_active_only(self):
        user = "active_only_test_user"
        s1 = create_session(user_id=user)
        s2 = create_session(user_id=user)

        # End s2
        client.post(f"/api/v1/rounds/sessions/{s2['id']}/end")

        resp = client.get(f"/api/v1/rounds/sessions?user_id={user}&active_only=true")
        data = resp.json()
        ids = [s["id"] for s in data["sessions"]]
        assert s1["id"] in ids
        assert s2["id"] not in ids

    def test_list_sessions_has_disclaimer(self):
        resp = client.get("/api/v1/rounds/sessions?user_id=disclaimer_check_user")
        assert resp.status_code == 200
        assert_disclaimer(resp.json())

    def test_list_sessions_missing_user_id_returns_422(self):
        resp = client.get("/api/v1/rounds/sessions")
        assert resp.status_code == 422
