"""
HM01 — License Verification API (admin queue stub)

Phase 0 implementation: in-memory queue, no DB yet.
Endpoints:
  POST /api/v1/license/student       — validate email/studentNumber format → approve instantly
  POST /api/v1/license/physician     — accept photoHash → queue for manual review
  GET  /api/v1/license/admin/queue   — list pending verifications (admin only, mock)
  POST /api/v1/license/admin/approve/{queueId}  — approve a pending application
  POST /api/v1/license/admin/reject/{queueId}   — reject with reason

PIPA 23조 note: raw photo base64 is NEVER stored here. Only the SHA-256 hash
received from the mobile client is recorded, and queue entries are purged after
30 days (deferred to a background task in Phase 1).

Wired into main.py via:
  from backend.api.v1.license import router as license_router
  app.include_router(license_router, prefix="/api/v1/license")
"""
from __future__ import annotations

import hashlib
import re
import time
import uuid
from typing import Any

from fastapi import APIRouter, Header, HTTPException
from pydantic import BaseModel

router = APIRouter(tags=["license"])

# ---------------------------------------------------------------------------
# In-memory queue (Phase 0 stub — replaced with Supabase Postgres in Phase 1)
# ---------------------------------------------------------------------------

_physician_queue: dict[str, dict[str, Any]] = {}

# One fixed sample in the queue so admins can test the GET endpoint immediately.
_SAMPLE_ID = "sample-pending-001"
_physician_queue[_SAMPLE_ID] = {
    "queueId": _SAMPLE_ID,
    "photoHash": "deadbeef",
    "submittedAt": int(time.time()) - 3600,
    "status": "pending",
    "rejectReason": None,
}

# ---------------------------------------------------------------------------
# Validation helpers
# ---------------------------------------------------------------------------

_AC_KR_RE = re.compile(r"^[\w.\-]+@[\w.\-]+\.ac\.kr$", re.IGNORECASE)
_STUDENT_NUM_RE = re.compile(r"^\d{4}-?\d{4,8}$")

THIRTY_DAYS_S = 30 * 24 * 60 * 60


def _purge_old_entries() -> None:
    """Remove queue entries older than 30 days (PIPA 23조 — data minimisation)."""
    cutoff = time.time() - THIRTY_DAYS_S
    stale = [k for k, v in _physician_queue.items() if v["submittedAt"] < cutoff]
    for k in stale:
        del _physician_queue[k]


# ---------------------------------------------------------------------------
# Schemas
# ---------------------------------------------------------------------------

class StudentVerificationRequest(BaseModel):
    email: str
    studentNumber: str
    schoolDomain: str | None = None


class PhysicianVerificationRequest(BaseModel):
    """Mobile sends only the hash — never the raw image."""
    photoHash: str


class AdminRejectRequest(BaseModel):
    reason: str


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@router.post("/student")
async def verify_student(body: StudentVerificationRequest) -> dict[str, Any]:
    """
    Validate student email + student number format and approve instantly.

    Returns 200 { tier: 'student', status: 'approved' } on success.
    Returns 422 with validation detail on failure.
    """
    email = (body.email or "").strip()
    student_number = (body.studentNumber or "").strip()

    if not _AC_KR_RE.match(email):
        raise HTTPException(
            status_code=422,
            detail={
                "field": "email",
                "message": ".ac.kr 이메일 주소만 허용됩니다 (예: user@snu.ac.kr)",
            },
        )
    if not _STUDENT_NUM_RE.match(student_number):
        raise HTTPException(
            status_code=422,
            detail={
                "field": "studentNumber",
                "message": "올바른 학번을 입력하세요 (예: 2021-12345 또는 20211234)",
            },
        )

    domain = email.split("@")[-1]
    return {
        "tier": "student",
        "status": "approved",
        "schoolDomain": domain,
        "expiresAt": int(time.time()) + 365 * 24 * 3600,
    }


@router.post("/physician")
async def submit_physician(body: PhysicianVerificationRequest) -> dict[str, Any]:
    """
    Accept a physician license photo hash and enqueue for manual review (24h SLA).

    The mobile client already hashed the image; we store only the hash here.
    Returns 200 { status: 'pending', queueId }.
    """
    _purge_old_entries()

    queue_id = str(uuid.uuid4())
    _physician_queue[queue_id] = {
        "queueId": queue_id,
        # Double-hash for defence-in-depth (PIPA 23조)
        "photoHash": hashlib.sha256(body.photoHash.encode()).hexdigest(),
        "submittedAt": int(time.time()),
        "status": "pending",
        "rejectReason": None,
    }

    return {
        "status": "pending",
        "queueId": queue_id,
        "message": "면허 검수 요청이 접수되었습니다. 24시간 이내 이메일로 결과를 알려드립니다.",
    }


@router.get("/admin/queue")
async def admin_list_queue(x_admin_token: str | None = Header(default=None)) -> dict[str, Any]:
    """
    List all pending verifications in the queue.
    Admin-only endpoint (token check deferred to Phase 1 auth middleware).
    """
    _purge_old_entries()
    pending = [v for v in _physician_queue.values() if v["status"] == "pending"]
    return {
        "total": len(pending),
        "items": pending,
    }


@router.post("/admin/approve/{queue_id}")
async def admin_approve(
    queue_id: str,
    x_admin_token: str | None = Header(default=None),
) -> dict[str, Any]:
    """Approve a pending physician license application."""
    entry = _physician_queue.get(queue_id)
    if entry is None:
        raise HTTPException(status_code=404, detail="queueId not found")
    if entry["status"] != "pending":
        raise HTTPException(
            status_code=409,
            detail=f"Entry is already '{entry['status']}', not 'pending'",
        )

    entry["status"] = "approved"
    entry["approvedAt"] = int(time.time())
    return {
        "queueId": queue_id,
        "status": "approved",
        "tier": "physician",
        "expiresAt": int(time.time()) + 365 * 24 * 3600,
    }


@router.post("/admin/reject/{queue_id}")
async def admin_reject(
    queue_id: str,
    body: AdminRejectRequest,
    x_admin_token: str | None = Header(default=None),
) -> dict[str, Any]:
    """Reject a pending physician license application with a reason."""
    entry = _physician_queue.get(queue_id)
    if entry is None:
        raise HTTPException(status_code=404, detail="queueId not found")
    if entry["status"] != "pending":
        raise HTTPException(
            status_code=409,
            detail=f"Entry is already '{entry['status']}', not 'pending'",
        )

    entry["status"] = "rejected"
    entry["rejectReason"] = body.reason
    entry["rejectedAt"] = int(time.time())
    return {
        "queueId": queue_id,
        "status": "rejected",
        "reason": body.reason,
    }
