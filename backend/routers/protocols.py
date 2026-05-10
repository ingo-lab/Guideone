"""
GuideOne — Hospital-scoped Private Protocol Upload Router

Round 133: 의국별 자체 프로토콜 업로드 + 그 병원 사람만 볼 수 있는 구조.

Endpoints under /api/v1/protocols:
  POST   /                            — Create protocol
  GET    /                            — List protocols (filtered)
  GET    /{protocol_id}               — Read single protocol + revision count
  PATCH  /{protocol_id}               — Update body (creates new revision)
  DELETE /{protocol_id}               — Soft delete (visibility → draft)
  GET    /{protocol_id}/revisions     — Version history
  GET    /membership                  — User's hospital memberships

SECURITY:
  Phase 0: server-side membership check via _memberships_store.
  Phase 1: RLS (004_hospital_protocols.sql) enforces the same rules at DB level.
           The service layer retains the membership check as defence-in-depth.

COMPLIANCE:
  F120 — every response includes `disclaimer` (DisclaimerMixin).
  F250 — title + body_md are scanned server-side for action verbs before
          storage; returns 400 if found.
  PHI  — title + body_md pass through lib.phi_guard; returns 400 if PHI detected.

INPUT LIMITS:
  body_md:  max 50,000 chars
  title:    max 500 chars
  All query params have explicit length constraints.
"""
from __future__ import annotations

import logging
import re
import uuid
from datetime import datetime, timezone
from typing import Any, Literal

from fastapi import APIRouter, HTTPException, Path, Query
from pydantic import BaseModel, Field, field_validator

from db.repos.protocols import get_protocols_repo
from lib.phi_guard import is_phi_safe, phi_rejection_reason
from models.clinref import DISCLAIMER, DisclaimerMixin

logger = logging.getLogger(__name__)

router = APIRouter(tags=["protocols"])

# ---------------------------------------------------------------------------
# Phase 0 in-memory stores
# See db/repos/protocols.py for the tri-mode repo that wraps these.
# ---------------------------------------------------------------------------

_protocols_store: dict[str, dict[str, Any]] = {}
_revisions_store: dict[str, list[dict[str, Any]]] = {}
_memberships_store: dict[str, dict[str, Any]] = {}  # key = "user_id::hospital_code"

# ---------------------------------------------------------------------------
# Constants
# ---------------------------------------------------------------------------

_MAX_TITLE_LEN: int = 500
_MAX_BODY_LEN: int = 50_000
_MAX_CODE_LEN: int = 100
_MAX_NOTE_LEN: int = 500
_MAX_USER_ID_LEN: int = 100

HospitalMode = Literal["대학병원", "종합병원", "권역응급의료센터", "전문병원"]
Visibility = Literal["hospital", "department", "draft"]

# ---------------------------------------------------------------------------
# F250 action-verb enforcement
# ---------------------------------------------------------------------------

# These are "action verbs" that imply a clinical decision or recommendation.
# Their presence in user-generated clinical text triggers F250 rejection.
# Patterns are Korean-specific per the GuideOne spec.
_F250_BANNED_PATTERNS: list[re.Pattern[str]] = [
    re.compile(r"투여(?:하|해|하세|해주|합니다|하십시오)", re.IGNORECASE),
    re.compile(r"처방(?:하|해|하세|해주|합니다|하십시오)", re.IGNORECASE),
    re.compile(r"시행(?:하|해|하세|해주|합니다|하십시오)", re.IGNORECASE),
    re.compile(r"권고(?:합니다|드립니다|드려요|사항)", re.IGNORECASE),
    re.compile(r"권장(?:합니다|드립니다|드려요)", re.IGNORECASE),
    re.compile(r"사용(?:하세요|해주세요|하십시오)", re.IGNORECASE),
    re.compile(r"복용(?:하세요|해주세요|하십시오)", re.IGNORECASE),
    re.compile(r"반드시\s+(?:투여|처방|시행|복용|사용)", re.IGNORECASE),
    re.compile(r"적용(?:하세요|해주세요|하십시오)", re.IGNORECASE),
]


def _check_f250(text: str) -> str | None:
    """Return the first banned pattern found as a human-readable label, or None if safe."""
    for pattern in _F250_BANNED_PATTERNS:
        m = pattern.search(text)
        if m:
            return m.group(0)
    return None


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------


def _now_utc() -> datetime:
    return datetime.now(tz=timezone.utc)


def _get_repo() -> Any:
    return get_protocols_repo(_protocols_store, _revisions_store, _memberships_store)


def _is_member(user_id: str, hospital_code: str) -> bool:
    """Phase 0: check in-memory membership store.

    Phase 1: Supabase RLS handles this at the DB layer, but we retain this
    check as a defence-in-depth guard so the router still works when
    DB_MODE is 'memory'.
    """
    from db.connection import DB_MODE
    if DB_MODE != "memory":
        # In SQL mode the repo's membership table is the source of truth.
        repo = _get_repo()
        memberships = repo.get_memberships(user_id)
        return any(
            m["hospital_code"] == hospital_code and m.get("verified_at") is not None
            for m in memberships
        )
    key = f"{user_id}::{hospital_code}"
    record = _memberships_store.get(key)
    return record is not None and record.get("verified_at") is not None


# ---------------------------------------------------------------------------
# Request / Response models
# ---------------------------------------------------------------------------


class ProtocolCreateRequest(BaseModel):
    hospital_code: str = Field(..., min_length=1, max_length=_MAX_CODE_LEN)
    hospital_mode: HospitalMode
    department_code: str | None = Field(default=None, max_length=_MAX_CODE_LEN)
    title: str = Field(..., min_length=1, max_length=_MAX_TITLE_LEN)
    body_md: str = Field(..., min_length=1, max_length=_MAX_BODY_LEN)
    visibility: Visibility = "hospital"
    uploaded_by_user_id: str = Field(..., min_length=1, max_length=_MAX_USER_ID_LEN)

    @field_validator("body_md")
    @classmethod
    def _body_length(cls, v: str) -> str:
        if len(v) > _MAX_BODY_LEN:
            raise ValueError(f"body_md too long (max {_MAX_BODY_LEN} chars)")
        return v


class ProtocolUpdateRequest(BaseModel):
    body_md: str = Field(..., min_length=1, max_length=_MAX_BODY_LEN)
    changed_by_user_id: str = Field(..., min_length=1, max_length=_MAX_USER_ID_LEN)
    change_note: str | None = Field(default=None, max_length=_MAX_NOTE_LEN)
    visibility: Visibility | None = None
    title: str | None = Field(default=None, min_length=1, max_length=_MAX_TITLE_LEN)

    @field_validator("body_md")
    @classmethod
    def _body_length(cls, v: str) -> str:
        if len(v) > _MAX_BODY_LEN:
            raise ValueError(f"body_md too long (max {_MAX_BODY_LEN} chars)")
        return v


class RevisionOut(DisclaimerMixin):
    id: str
    protocol_id: str
    version: int
    body_md: str
    changed_by_user_id: str
    change_note: str | None
    created_at: datetime


class ProtocolOut(DisclaimerMixin):
    id: str
    hospital_code: str
    hospital_mode: str
    department_code: str | None
    title: str
    body_md: str
    visibility: str
    uploaded_by_user_id: str
    current_version: int
    revision_count: int = 0
    created_at: datetime
    updated_at: datetime


class ProtocolListOut(DisclaimerMixin):
    total: int
    protocols: list[ProtocolOut]


class RevisionListOut(DisclaimerMixin):
    protocol_id: str
    total: int
    revisions: list[RevisionOut]


class MembershipOut(BaseModel):
    id: str
    user_id: str
    hospital_code: str
    department_code: str | None
    verified_at: datetime | None
    verified_method: str | None
    created_at: datetime


class MembershipListOut(DisclaimerMixin):
    user_id: str
    total: int
    memberships: list[MembershipOut]


# ---------------------------------------------------------------------------
# Serialisation helpers
# ---------------------------------------------------------------------------


def _protocol_to_out(p: dict[str, Any], revision_count: int = 0) -> ProtocolOut:
    return ProtocolOut(
        id=p["id"],
        hospital_code=p["hospital_code"],
        hospital_mode=p["hospital_mode"],
        department_code=p["department_code"],
        title=p["title"],
        body_md=p["body_md"],
        visibility=p["visibility"],
        uploaded_by_user_id=p["uploaded_by_user_id"],
        current_version=p["current_version"],
        revision_count=revision_count,
        created_at=p["created_at"],
        updated_at=p["updated_at"],
    )


def _revision_to_out(r: dict[str, Any]) -> RevisionOut:
    return RevisionOut(
        id=r["id"],
        protocol_id=r["protocol_id"],
        version=r["version"],
        body_md=r["body_md"],
        changed_by_user_id=r["changed_by_user_id"],
        change_note=r.get("change_note"),
        created_at=r["created_at"],
    )


def _membership_to_out(m: dict[str, Any]) -> MembershipOut:
    return MembershipOut(
        id=m["id"],
        user_id=m["user_id"],
        hospital_code=m["hospital_code"],
        department_code=m.get("department_code"),
        verified_at=m.get("verified_at"),
        verified_method=m.get("verified_method"),
        created_at=m["created_at"],
    )


# ---------------------------------------------------------------------------
# Routes — ORDER MATTERS: /membership must come before /{protocol_id}
# ---------------------------------------------------------------------------


@router.get("/membership", response_model=MembershipListOut)
def get_membership(
    user_id: str = Query(..., min_length=1, max_length=_MAX_USER_ID_LEN),
) -> MembershipListOut:
    """Return all hospital memberships for a user.

    Phase 0: scans in-memory memberships store.
    Phase 1: SELECT from hospital_memberships WHERE user_id = $1
             (RLS: membership_select_own ensures users can only see their own rows).
    """
    repo = _get_repo()
    memberships = repo.get_memberships(user_id)
    return MembershipListOut(
        user_id=user_id,
        total=len(memberships),
        memberships=[_membership_to_out(m) for m in memberships],
    )


@router.post("/", response_model=ProtocolOut, status_code=201)
def create_protocol(body: ProtocolCreateRequest) -> ProtocolOut:
    """Create a hospital-scoped private protocol.

    Guards (executed in order):
      1. Membership check — uploaded_by_user_id must be a verified member
         of hospital_code.  Returns 403 if not.
      2. PHI check — title + body_md. Returns 400 if PHI detected.
      3. F250 check — title + body_md scanned for action verbs. Returns 400
         if found.

    Phase 0: stores in _protocols_store + creates revision 1.
    Phase 1: INSERT INTO hospital_protocols; RLS rejects if not a member.
    """
    # 1. Membership guard
    if not _is_member(body.uploaded_by_user_id, body.hospital_code):
        raise HTTPException(
            status_code=403,
            detail={
                "error": "not_a_member",
                "message": "해당 병원의 인증된 구성원만 프로토콜을 업로드할 수 있습니다.",
                "hospital_code": body.hospital_code,
            },
        )

    # 2. PHI guard
    for field_name, value in [("title", body.title), ("body_md", body.body_md)]:
        if not is_phi_safe(value):
            raise HTTPException(
                status_code=400,
                detail={
                    "error": "phi_detected",
                    "field": field_name,
                    "reason": phi_rejection_reason(value),
                    "message": "개인정보(PHI)가 포함된 것 같습니다. 익명화된 내용만 업로드해 주세요.",
                },
            )

    # 3. F250 guard
    for field_name, value in [("title", body.title), ("body_md", body.body_md)]:
        banned = _check_f250(value)
        if banned:
            raise HTTPException(
                status_code=400,
                detail={
                    "error": "f250_action_verb",
                    "field": field_name,
                    "matched": banned,
                    "message": (
                        f"임상 지시/권고 동사({banned!r})가 포함되어 있습니다. "
                        "프로토콜은 교육·참고용 정보만 담아야 합니다."
                    ),
                },
            )

    repo = _get_repo()
    protocol = repo.create(
        hospital_code=body.hospital_code,
        hospital_mode=body.hospital_mode,
        title=body.title,
        body_md=body.body_md,
        visibility=body.visibility,
        uploaded_by_user_id=body.uploaded_by_user_id,
        department_code=body.department_code,
    )
    logger.info(
        "protocol_created id=%s hospital=%s user=%s",
        protocol["id"], body.hospital_code, body.uploaded_by_user_id,
    )
    revisions = repo.get_revisions(protocol["id"])
    return _protocol_to_out(protocol, revision_count=len(revisions))


@router.get("/", response_model=ProtocolListOut)
def list_protocols(
    hospital_code: str = Query(..., min_length=1, max_length=_MAX_CODE_LEN),
    department_code: str | None = Query(default=None, max_length=_MAX_CODE_LEN),
    visibility: str | None = Query(default=None, max_length=20),
    limit: int = Query(default=50, ge=1, le=200),
    requesting_user_id: str | None = Query(default=None, max_length=_MAX_USER_ID_LEN),
) -> ProtocolListOut:
    """List protocols for a hospital, optionally filtered by department or visibility.

    Access control:
      Phase 0: if requesting_user_id is provided, only non-draft protocols are
               returned unless the user is a verified member of hospital_code.
      Phase 1: RLS auto-filters — authenticated users only see protocols they
               are allowed to read (hospital member + non-draft, or own drafts).
    """
    repo = _get_repo()
    protocols = repo.list_protocols(
        hospital_code=hospital_code,
        department_code=department_code,
        visibility=visibility,
    )

    # Phase 0 access control: filter out drafts if requester is not a member
    if requesting_user_id:
        if not _is_member(requesting_user_id, hospital_code):
            protocols = []
        else:
            # Members see non-draft + their own drafts
            protocols = [
                p for p in protocols
                if p["visibility"] != "draft" or p["uploaded_by_user_id"] == requesting_user_id
            ]

    protocols = protocols[:limit]
    out = []
    for p in protocols:
        revisions = repo.get_revisions(p["id"])
        out.append(_protocol_to_out(p, revision_count=len(revisions)))

    return ProtocolListOut(total=len(out), protocols=out)


@router.get("/{protocol_id}", response_model=ProtocolOut)
def get_protocol(
    protocol_id: str = Path(..., min_length=1, max_length=36),
) -> ProtocolOut:
    """Read a single protocol with its current version and revision count.

    Phase 1: RLS ensures only authorised users can read the row.
    """
    repo = _get_repo()
    protocol = repo.get(protocol_id)
    if protocol is None:
        raise HTTPException(status_code=404, detail=f"Protocol '{protocol_id}' not found")
    revisions = repo.get_revisions(protocol_id)
    return _protocol_to_out(protocol, revision_count=len(revisions))


@router.patch("/{protocol_id}", response_model=ProtocolOut)
def update_protocol(
    protocol_id: str = Path(..., min_length=1, max_length=36),
    body: ProtocolUpdateRequest = ...,  # type: ignore[assignment]
) -> ProtocolOut:
    """Update a protocol's body (and optionally title/visibility).

    Creates an immutable revision record on every successful update.

    Guards:
      1. PHI check on new body_md.
      2. F250 check on new body_md (+ title if provided).

    Phase 0: author-equality check (changed_by_user_id must match uploaded_by_user_id).
    Phase 1: RLS (hospital_protocol_update policy) enforces ownership at DB level.
    """
    repo = _get_repo()
    existing = repo.get(protocol_id)
    if existing is None:
        raise HTTPException(status_code=404, detail=f"Protocol '{protocol_id}' not found")

    # Phase 0 ownership check
    if existing["uploaded_by_user_id"] != body.changed_by_user_id:
        raise HTTPException(
            status_code=403,
            detail={
                "error": "not_author",
                "message": "프로토콜 작성자만 수정할 수 있습니다.",
            },
        )

    # PHI guard
    texts_to_check = [("body_md", body.body_md)]
    if body.title:
        texts_to_check.append(("title", body.title))
    for field_name, value in texts_to_check:
        if not is_phi_safe(value):
            raise HTTPException(
                status_code=400,
                detail={
                    "error": "phi_detected",
                    "field": field_name,
                    "reason": phi_rejection_reason(value),
                    "message": "개인정보(PHI)가 포함된 것 같습니다. 익명화된 내용만 저장해 주세요.",
                },
            )

    # F250 guard
    for field_name, value in texts_to_check:
        banned = _check_f250(value)
        if banned:
            raise HTTPException(
                status_code=400,
                detail={
                    "error": "f250_action_verb",
                    "field": field_name,
                    "matched": banned,
                    "message": (
                        f"임상 지시/권고 동사({banned!r})가 포함되어 있습니다. "
                        "프로토콜은 교육·참고용 정보만 담아야 합니다."
                    ),
                },
            )

    updated = repo.update(
        protocol_id=protocol_id,
        body_md=body.body_md,
        changed_by_user_id=body.changed_by_user_id,
        change_note=body.change_note,
        new_visibility=body.visibility,
        new_title=body.title,
    )
    if updated is None:
        raise HTTPException(status_code=404, detail=f"Protocol '{protocol_id}' not found")

    logger.info("protocol_updated id=%s version=%s", protocol_id, updated["current_version"])
    revisions = repo.get_revisions(protocol_id)
    return _protocol_to_out(updated, revision_count=len(revisions))


@router.delete("/{protocol_id}", response_model=ProtocolOut)
def delete_protocol(
    protocol_id: str = Path(..., min_length=1, max_length=36),
    deleted_by_user_id: str = Query(..., min_length=1, max_length=_MAX_USER_ID_LEN),
    note: str | None = Query(default=None, max_length=_MAX_NOTE_LEN),
) -> ProtocolOut:
    """Soft-delete a protocol: sets visibility='draft' and creates a revision.

    This is a reversible operation — a PATCH to restore visibility is always
    possible by the author.

    Phase 0: author-equality check.
    Phase 1: RLS (hospital_protocol_delete) enforces ownership at DB level.
    """
    repo = _get_repo()
    existing = repo.get(protocol_id)
    if existing is None:
        raise HTTPException(status_code=404, detail=f"Protocol '{protocol_id}' not found")

    if existing["uploaded_by_user_id"] != deleted_by_user_id:
        raise HTTPException(
            status_code=403,
            detail={
                "error": "not_author",
                "message": "프로토콜 작성자만 삭제할 수 있습니다.",
            },
        )

    updated = repo.soft_delete(
        protocol_id=protocol_id,
        changed_by_user_id=deleted_by_user_id,
        note=note,
    )
    if updated is None:
        raise HTTPException(status_code=404, detail=f"Protocol '{protocol_id}' not found")

    logger.info("protocol_soft_deleted id=%s user=%s", protocol_id, deleted_by_user_id)
    revisions = repo.get_revisions(protocol_id)
    return _protocol_to_out(updated, revision_count=len(revisions))


@router.get("/{protocol_id}/revisions", response_model=RevisionListOut)
def get_revisions(
    protocol_id: str = Path(..., min_length=1, max_length=36),
) -> RevisionListOut:
    """Return the full version history for a protocol, newest revision first.

    Phase 1: RLS (revision_select) gates access via parent protocol membership.
    """
    repo = _get_repo()
    protocol = repo.get(protocol_id)
    if protocol is None:
        raise HTTPException(status_code=404, detail=f"Protocol '{protocol_id}' not found")
    revisions = repo.get_revisions(protocol_id)
    return RevisionListOut(
        protocol_id=protocol_id,
        total=len(revisions),
        revisions=[_revision_to_out(r) for r in revisions],
    )
