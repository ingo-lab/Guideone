"""
Hospital Protocol API tests — Round 133.

Verifies:
  1.  POST / creates protocol, returns disclaimer (F120).
  2.  POST / with PHI in title → 400.
  3.  POST / with PHI in body_md → 400.
  4.  POST / with F250 action verb in body_md → 400.
  5.  POST / with F250 action verb in title → 400.
  6.  POST / by non-member → 403.
  7.  GET / filtered by hospital_code returns correct protocols.
  8.  GET / with non-member requesting_user_id returns empty list.
  9.  GET /{id} returns latest version + revision_count.
  10. GET /{id} non-existent → 404.
  11. PATCH /{id} updates body + bumps version + creates new revision.
  12. PATCH /{id} with PHI in body → 400.
  13. PATCH /{id} with F250 in body → 400.
  14. PATCH /{id} by non-author → 403.
  15. DELETE /{id} soft-deletes (visibility='draft').
  16. DELETE /{id} by non-author → 403.
  17. GET /{id}/revisions returns full history in descending version order.
  18. GET /{id}/revisions non-existent protocol → 404.
  19. GET /membership returns user's hospitals.
  20. F120 disclaimer present on all response shapes.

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
# Test data constants
# ---------------------------------------------------------------------------

HOSPITAL_A = "SEOUL_AMC"
HOSPITAL_B = "ASAN_MEDICAL"
USER_AUTHOR = "user_author_001"
USER_OTHER = "user_other_002"
USER_NONMEMBER = "user_nonmember_999"

_VALID_BODY = (
    "## 심부전 입원 프로토콜\n\n"
    "입원 기준:\n"
    "- NYHA class III-IV\n"
    "- BNP > 500 pg/mL\n\n"
    "검사 항목:\n"
    "- ECG, X-ray, echo\n"
    "- labs: BMP, BNP, troponin\n\n"
    "추적 관리:\n"
    "- 활력징후 4시간마다\n"
    "- 체중 매일 측정\n"
)

_VALID_TITLE = "심부전 입원 프로토콜 v2.1"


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


def seed_membership(user_id: str = USER_AUTHOR, hospital_code: str = HOSPITAL_A) -> None:
    """Add a verified membership record directly to the in-memory store.

    This bypasses the endpoint so we can seed without a membership API.
    In Phase 1 the membership would be set by admin/license-verification flow.
    """
    from routers.protocols import _memberships_store
    from datetime import datetime, timezone
    import uuid as _uuid
    key = f"{user_id}::{hospital_code}"
    if key not in _memberships_store:
        now = datetime.now(tz=timezone.utc)
        _memberships_store[key] = {
            "id": str(_uuid.uuid4()),
            "user_id": user_id,
            "hospital_code": hospital_code,
            "department_code": None,
            "verified_at": now,
            "verified_method": "license_physician",
            "created_at": now,
        }


def create_protocol(
    title: str = _VALID_TITLE,
    body_md: str = _VALID_BODY,
    hospital_code: str = HOSPITAL_A,
    user_id: str = USER_AUTHOR,
    visibility: str = "hospital",
) -> dict:
    seed_membership(user_id, hospital_code)
    resp = client.post(
        "/api/v1/protocols/",
        json={
            "hospital_code": hospital_code,
            "hospital_mode": "대학병원",
            "title": title,
            "body_md": body_md,
            "visibility": visibility,
            "uploaded_by_user_id": user_id,
        },
    )
    return resp


# ---------------------------------------------------------------------------
# 1. POST creates protocol + disclaimer
# ---------------------------------------------------------------------------


def test_create_protocol_success():
    seed_membership(USER_AUTHOR, HOSPITAL_A)
    resp = create_protocol()
    assert resp.status_code == 201, resp.text
    data = resp.json()
    assert_disclaimer(data)
    assert data["hospital_code"] == HOSPITAL_A
    assert data["title"] == _VALID_TITLE
    assert data["current_version"] == 1
    assert data["revision_count"] == 1
    assert data["visibility"] == "hospital"
    assert "id" in data


# ---------------------------------------------------------------------------
# 2–3. PHI rejection
# ---------------------------------------------------------------------------


def test_create_protocol_phi_in_title():
    seed_membership(USER_AUTHOR, HOSPITAL_A)
    resp = client.post(
        "/api/v1/protocols/",
        json={
            "hospital_code": HOSPITAL_A,
            "hospital_mode": "대학병원",
            "title": "김민준 심부전 프로토콜",  # Korean name — PHI
            "body_md": _VALID_BODY,
            "visibility": "hospital",
            "uploaded_by_user_id": USER_AUTHOR,
        },
    )
    assert resp.status_code == 400, resp.text
    detail = resp.json()["detail"]
    assert detail["error"] == "phi_detected"
    assert detail["field"] == "title"


def test_create_protocol_phi_in_body():
    seed_membership(USER_AUTHOR, HOSPITAL_A)
    resp = client.post(
        "/api/v1/protocols/",
        json={
            "hospital_code": HOSPITAL_A,
            "hospital_mode": "대학병원",
            "title": _VALID_TITLE,
            "body_md": "이 프로토콜은 박철수 환자의 케이스를 기반으로 합니다.",  # PHI
            "visibility": "hospital",
            "uploaded_by_user_id": USER_AUTHOR,
        },
    )
    assert resp.status_code == 400, resp.text
    detail = resp.json()["detail"]
    assert detail["error"] == "phi_detected"
    assert detail["field"] == "body_md"


# ---------------------------------------------------------------------------
# 4–5. F250 action verb rejection
# ---------------------------------------------------------------------------


def test_create_protocol_f250_in_body():
    seed_membership(USER_AUTHOR, HOSPITAL_A)
    resp = client.post(
        "/api/v1/protocols/",
        json={
            "hospital_code": HOSPITAL_A,
            "hospital_mode": "대학병원",
            "title": _VALID_TITLE,
            "body_md": "furosemide 40mg 투여하십시오.",  # F250 banned verb
            "visibility": "hospital",
            "uploaded_by_user_id": USER_AUTHOR,
        },
    )
    assert resp.status_code == 400, resp.text
    detail = resp.json()["detail"]
    assert detail["error"] == "f250_action_verb"
    assert detail["field"] == "body_md"
    assert "matched" in detail


def test_create_protocol_f250_in_title():
    seed_membership(USER_AUTHOR, HOSPITAL_A)
    resp = client.post(
        "/api/v1/protocols/",
        json={
            "hospital_code": HOSPITAL_A,
            "hospital_mode": "대학병원",
            "title": "심부전 처방하십시오 가이드",  # F250 in title
            "body_md": _VALID_BODY,
            "visibility": "hospital",
            "uploaded_by_user_id": USER_AUTHOR,
        },
    )
    assert resp.status_code == 400, resp.text
    detail = resp.json()["detail"]
    assert detail["error"] == "f250_action_verb"
    assert detail["field"] == "title"


# ---------------------------------------------------------------------------
# 6. Non-member POST → 403
# ---------------------------------------------------------------------------


def test_create_protocol_non_member():
    resp = client.post(
        "/api/v1/protocols/",
        json={
            "hospital_code": HOSPITAL_A,
            "hospital_mode": "대학병원",
            "title": _VALID_TITLE,
            "body_md": _VALID_BODY,
            "visibility": "hospital",
            "uploaded_by_user_id": USER_NONMEMBER,  # no membership seeded
        },
    )
    assert resp.status_code == 403, resp.text
    detail = resp.json()["detail"]
    assert detail["error"] == "not_a_member"


# ---------------------------------------------------------------------------
# 7. GET list filtered by hospital_code
# ---------------------------------------------------------------------------


def test_list_protocols_filtered_by_hospital():
    # Create protocol in HOSPITAL_A
    seed_membership(USER_AUTHOR, HOSPITAL_A)
    r1 = create_protocol(hospital_code=HOSPITAL_A)
    assert r1.status_code == 201, r1.text
    pid_a = r1.json()["id"]

    # Create protocol in HOSPITAL_B
    seed_membership(USER_AUTHOR, HOSPITAL_B)
    r2 = create_protocol(hospital_code=HOSPITAL_B)
    assert r2.status_code == 201, r2.text

    # List only HOSPITAL_A
    resp = client.get("/api/v1/protocols/", params={"hospital_code": HOSPITAL_A})
    assert resp.status_code == 200, resp.text
    data = resp.json()
    assert_disclaimer(data)
    ids = [p["id"] for p in data["protocols"]]
    assert pid_a in ids
    for p in data["protocols"]:
        assert p["hospital_code"] == HOSPITAL_A


# ---------------------------------------------------------------------------
# 8. Non-member requesting_user_id gets empty list
# ---------------------------------------------------------------------------


def test_list_protocols_non_member_gets_empty():
    seed_membership(USER_AUTHOR, HOSPITAL_A)
    create_protocol(hospital_code=HOSPITAL_A)

    resp = client.get(
        "/api/v1/protocols/",
        params={
            "hospital_code": HOSPITAL_A,
            "requesting_user_id": USER_NONMEMBER,
        },
    )
    assert resp.status_code == 200, resp.text
    data = resp.json()
    assert_disclaimer(data)
    assert data["total"] == 0
    assert data["protocols"] == []


# ---------------------------------------------------------------------------
# 9. GET /{id} returns latest version + revision_count
# ---------------------------------------------------------------------------


def test_get_protocol_by_id():
    seed_membership(USER_AUTHOR, HOSPITAL_A)
    create_resp = create_protocol()
    assert create_resp.status_code == 201
    pid = create_resp.json()["id"]

    resp = client.get(f"/api/v1/protocols/{pid}")
    assert resp.status_code == 200, resp.text
    data = resp.json()
    assert_disclaimer(data)
    assert data["id"] == pid
    assert data["current_version"] == 1
    assert data["revision_count"] >= 1


# ---------------------------------------------------------------------------
# 10. GET non-existent → 404
# ---------------------------------------------------------------------------


def test_get_protocol_not_found():
    resp = client.get("/api/v1/protocols/00000000-0000-0000-0000-000000000000")
    assert resp.status_code == 404


# ---------------------------------------------------------------------------
# 11. PATCH updates body + bumps version + creates revision
# ---------------------------------------------------------------------------


def test_patch_protocol_creates_revision():
    seed_membership(USER_AUTHOR, HOSPITAL_A)
    create_resp = create_protocol()
    assert create_resp.status_code == 201
    pid = create_resp.json()["id"]

    new_body = _VALID_BODY + "\n\nAdditional:\n- eGFR check q12h\n- daily CXR"
    resp = client.patch(
        f"/api/v1/protocols/{pid}",
        json={
            "body_md": new_body,
            "changed_by_user_id": USER_AUTHOR,
            "change_note": "추적 항목 추가",
        },
    )
    assert resp.status_code == 200, resp.text
    data = resp.json()
    assert_disclaimer(data)
    assert data["current_version"] == 2
    assert data["revision_count"] == 2
    assert data["body_md"] == new_body


# ---------------------------------------------------------------------------
# 12. PATCH with PHI in body → 400
# ---------------------------------------------------------------------------


def test_patch_protocol_phi_rejected():
    seed_membership(USER_AUTHOR, HOSPITAL_A)
    create_resp = create_protocol()
    pid = create_resp.json()["id"]

    resp = client.patch(
        f"/api/v1/protocols/{pid}",
        json={
            "body_md": "이 케이스는 김민준 환자의 증례입니다.",
            "changed_by_user_id": USER_AUTHOR,
        },
    )
    assert resp.status_code == 400, resp.text
    assert resp.json()["detail"]["error"] == "phi_detected"


# ---------------------------------------------------------------------------
# 13. PATCH with F250 in body → 400
# ---------------------------------------------------------------------------


def test_patch_protocol_f250_rejected():
    seed_membership(USER_AUTHOR, HOSPITAL_A)
    create_resp = create_protocol()
    pid = create_resp.json()["id"]

    resp = client.patch(
        f"/api/v1/protocols/{pid}",
        json={
            "body_md": "furosemide 40mg 투여하십시오.",  # F250 banned verb — passes PHI check
            "changed_by_user_id": USER_AUTHOR,
        },
    )
    assert resp.status_code == 400, resp.text
    assert resp.json()["detail"]["error"] == "f250_action_verb"


# ---------------------------------------------------------------------------
# 14. PATCH by non-author → 403
# ---------------------------------------------------------------------------


def test_patch_protocol_non_author_forbidden():
    seed_membership(USER_AUTHOR, HOSPITAL_A)
    create_resp = create_protocol()
    pid = create_resp.json()["id"]

    resp = client.patch(
        f"/api/v1/protocols/{pid}",
        json={
            "body_md": _VALID_BODY + "\n수정됨",
            "changed_by_user_id": USER_OTHER,  # not the author
        },
    )
    assert resp.status_code == 403, resp.text
    assert resp.json()["detail"]["error"] == "not_author"


# ---------------------------------------------------------------------------
# 15. DELETE soft-deletes (visibility='draft')
# ---------------------------------------------------------------------------


def test_delete_protocol_soft_deletes():
    seed_membership(USER_AUTHOR, HOSPITAL_A)
    create_resp = create_protocol()
    pid = create_resp.json()["id"]

    resp = client.delete(
        f"/api/v1/protocols/{pid}",
        params={"deleted_by_user_id": USER_AUTHOR, "note": "더 이상 사용 안 함"},
    )
    assert resp.status_code == 200, resp.text
    data = resp.json()
    assert_disclaimer(data)
    assert data["visibility"] == "draft"
    assert data["current_version"] >= 2


# ---------------------------------------------------------------------------
# 16. DELETE by non-author → 403
# ---------------------------------------------------------------------------


def test_delete_protocol_non_author_forbidden():
    seed_membership(USER_AUTHOR, HOSPITAL_A)
    create_resp = create_protocol()
    pid = create_resp.json()["id"]

    resp = client.delete(
        f"/api/v1/protocols/{pid}",
        params={"deleted_by_user_id": USER_OTHER},
    )
    assert resp.status_code == 403, resp.text
    assert resp.json()["detail"]["error"] == "not_author"


# ---------------------------------------------------------------------------
# 17. GET /{id}/revisions returns full history, newest first
# ---------------------------------------------------------------------------


def test_get_revisions_returns_history():
    seed_membership(USER_AUTHOR, HOSPITAL_A)
    create_resp = create_protocol()
    pid = create_resp.json()["id"]

    # Do a PATCH to create revision 2
    client.patch(
        f"/api/v1/protocols/{pid}",
        json={
            "body_md": _VALID_BODY + "\n\n개정 내용",
            "changed_by_user_id": USER_AUTHOR,
            "change_note": "첫 번째 개정",
        },
    )

    resp = client.get(f"/api/v1/protocols/{pid}/revisions")
    assert resp.status_code == 200, resp.text
    data = resp.json()
    assert_disclaimer(data)
    assert data["protocol_id"] == pid
    assert data["total"] >= 2
    versions = [r["version"] for r in data["revisions"]]
    # Newest first — version 2 should come before version 1
    assert versions[0] > versions[-1]


# ---------------------------------------------------------------------------
# 18. GET /{id}/revisions non-existent protocol → 404
# ---------------------------------------------------------------------------


def test_get_revisions_not_found():
    resp = client.get("/api/v1/protocols/00000000-0000-0000-0000-000000000001/revisions")
    assert resp.status_code == 404


# ---------------------------------------------------------------------------
# 19. GET /membership returns user's hospitals
# ---------------------------------------------------------------------------


def test_get_membership_returns_hospitals():
    seed_membership(USER_AUTHOR, HOSPITAL_A)
    seed_membership(USER_AUTHOR, HOSPITAL_B)

    resp = client.get("/api/v1/protocols/membership", params={"user_id": USER_AUTHOR})
    assert resp.status_code == 200, resp.text
    data = resp.json()
    assert_disclaimer(data)
    assert data["user_id"] == USER_AUTHOR
    hospital_codes = [m["hospital_code"] for m in data["memberships"]]
    assert HOSPITAL_A in hospital_codes
    assert HOSPITAL_B in hospital_codes


# ---------------------------------------------------------------------------
# 20. F120 disclaimer present on all response shapes
# ---------------------------------------------------------------------------


def test_f120_disclaimer_on_list():
    seed_membership(USER_AUTHOR, HOSPITAL_A)
    resp = client.get("/api/v1/protocols/", params={"hospital_code": HOSPITAL_A})
    assert resp.status_code == 200
    assert_disclaimer(resp.json())


def test_f120_disclaimer_on_revisions():
    seed_membership(USER_AUTHOR, HOSPITAL_A)
    cr = create_protocol()
    pid = cr.json()["id"]
    resp = client.get(f"/api/v1/protocols/{pid}/revisions")
    assert resp.status_code == 200
    assert_disclaimer(resp.json())


def test_f120_disclaimer_on_membership():
    resp = client.get("/api/v1/protocols/membership", params={"user_id": "any_user"})
    assert resp.status_code == 200
    assert_disclaimer(resp.json())


def test_f120_disclaimer_on_create():
    seed_membership(USER_AUTHOR, HOSPITAL_A)
    cr = create_protocol()
    assert cr.status_code == 201
    assert_disclaimer(cr.json())


def test_f120_disclaimer_on_patch():
    seed_membership(USER_AUTHOR, HOSPITAL_A)
    cr = create_protocol()
    pid = cr.json()["id"]
    resp = client.patch(
        f"/api/v1/protocols/{pid}",
        json={"body_md": _VALID_BODY + "\n추가", "changed_by_user_id": USER_AUTHOR},
    )
    assert resp.status_code == 200
    assert_disclaimer(resp.json())


def test_f120_disclaimer_on_delete():
    seed_membership(USER_AUTHOR, HOSPITAL_A)
    cr = create_protocol()
    pid = cr.json()["id"]
    resp = client.delete(
        f"/api/v1/protocols/{pid}",
        params={"deleted_by_user_id": USER_AUTHOR},
    )
    assert resp.status_code == 200
    assert_disclaimer(resp.json())
