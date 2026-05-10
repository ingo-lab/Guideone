"""
GuideOne — Notes Follow-up Router

Endpoints:
  POST  /api/v1/notes/                      — Create note with optional follow-up fields
  GET   /api/v1/notes/followups             — Follow-up queue (pending by default)
  PATCH /api/v1/notes/{id}/followup         — Update followup status

PRIVACY RULES (PIPA 23조):
  - patient_label stores anonymised labels only (e.g. "케이스 A").
  - Pydantic validator rejects Korean resident registration number patterns.
  - content field stores clinical notes — application layer must inform users
    to avoid entering PHI (MRNs, full names). PHI masking is best-effort here.
  - No real patient names, IDs, phone numbers permitted.

Phase 0: in-memory store. Phase 1: Supabase notes table with RLS per hospital_id.
"""
from __future__ import annotations

import logging
import uuid
from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter, HTTPException, Path, Query

from models.clinref import (
    FollowupQueueResponse,
    FollowupUpdateRequest,
    NoteCreateRequest,
    NoteResponse,
)

logger = logging.getLogger(__name__)

router = APIRouter(tags=["notes"])

# ---------------------------------------------------------------------------
# Phase 0 in-memory store (replace with Supabase in Phase 1)
# ---------------------------------------------------------------------------

_notes_store: dict[str, dict[str, Any]] = {}


def _now_utc() -> datetime:
    """Return current UTC datetime (timezone-aware)."""
    return datetime.now(tz=timezone.utc)


def _dict_to_note_response(d: dict[str, Any]) -> NoteResponse:
    return NoteResponse(
        id=d["id"],
        user_id=d["user_id"],
        content=d["content"],
        patient_label=d.get("patient_label"),
        followup_due_at=d.get("followup_due_at"),
        followup_status=d.get("followup_status"),
        followup_type=d.get("followup_type"),
        reminder_at=d.get("reminder_at"),
        created_at=d["created_at"],
        updated_at=d["updated_at"],
    )


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------


@router.post("/", response_model=NoteResponse, status_code=201)
def create_note(body: NoteCreateRequest) -> NoteResponse:
    """
    Create a clinical note with optional follow-up scheduling fields.

    Follow-up fields (all optional):
      - followup_due_at: ISO8601 datetime (UTC) when follow-up is due
      - followup_type: free text (e.g. "lab_review", "clinic_visit")
      - reminder_at: push notification time before due date

    patient_label: anonymised reference only — no real patient names or MRNs.
    The Pydantic validator rejects resident registration number patterns.

    Phase 0: stored in memory. Phase 1: INSERT INTO notes (...) with hospital_id
    from X-Hospital-Code header (RLS will enforce tenant isolation).
    """
    note_id = str(uuid.uuid4())
    now = _now_utc()

    # Automatically set followup_status = 'pending' if a due date is provided
    followup_status: str | None = None
    if body.followup_due_at is not None:
        followup_status = "pending"

    record: dict[str, Any] = {
        "id": note_id,
        "user_id": body.user_id,
        "content": body.content,
        "patient_label": body.patient_label,
        "followup_due_at": body.followup_due_at,
        "followup_status": followup_status,
        "followup_type": body.followup_type,
        "reminder_at": body.reminder_at,
        "created_at": now,
        "updated_at": now,
    }
    _notes_store[note_id] = record

    logger.info(
        "note_created id=%s user=%s followup=%s",
        note_id,
        body.user_id,
        followup_status,
    )

    return _dict_to_note_response(record)


@router.get("/followups", response_model=FollowupQueueResponse)
def get_followups(
    status: str = Query(
        default="pending",
        pattern=r"^(pending|done|dismissed)$",
        description="Filter by followup_status",
    ),
    user_id: str | None = Query(default=None, max_length=100, description="Filter by user_id"),
    limit: int = Query(default=50, ge=1, le=200),
) -> FollowupQueueResponse:
    """
    Return the follow-up queue sorted by followup_due_at ascending (soonest first).

    Filters:
      - status: pending (default) | done | dismissed
      - user_id: optional filter to a specific user's notes
      - limit: max items returned (default 50, max 200)

    Phase 0: in-memory scan.
    Phase 1: SELECT ... WHERE followup_status = $1 AND hospital_id = $2
             ORDER BY followup_due_at ASC NULLS LAST LIMIT $3
             (the partial index on notes.followup_due_at makes this fast).
    """
    matched = [
        v for v in _notes_store.values()
        if v.get("followup_status") == status
        and (user_id is None or v["user_id"] == user_id)
    ]

    # Sort: notes with a due date first (ascending), then notes without
    def _sort_key(n: dict[str, Any]) -> tuple[int, datetime]:
        due = n.get("followup_due_at")
        if due is None:
            return (1, _now_utc())
        if isinstance(due, str):
            due = datetime.fromisoformat(due)
        return (0, due)

    matched.sort(key=_sort_key)
    matched = matched[:limit]

    return FollowupQueueResponse(
        total=len(matched),
        items=[_dict_to_note_response(n) for n in matched],
    )


@router.patch("/{note_id}/followup", response_model=NoteResponse)
def update_followup(
    note_id: str = Path(..., min_length=1, max_length=36),
    body: FollowupUpdateRequest = ...,  # type: ignore[assignment]
) -> NoteResponse:
    """
    Update the follow-up status and optional scheduling fields of a note.

    Valid transitions:
      pending → done | dismissed
      done → pending (re-open)
      dismissed → pending (re-open)

    Phase 0: in-memory update.
    Phase 1: UPDATE notes SET followup_status=$1, updated_at=NOW()
             WHERE id=$2 AND hospital_id=$3 (ownership enforced by RLS).
    """
    record = _notes_store.get(note_id)
    if record is None:
        raise HTTPException(status_code=404, detail=f"Note '{note_id}' not found")

    record["followup_status"] = body.status
    record["updated_at"] = _now_utc()

    if body.followup_due_at is not None:
        record["followup_due_at"] = body.followup_due_at
    if body.reminder_at is not None:
        record["reminder_at"] = body.reminder_at

    logger.info("followup_updated note_id=%s status=%s", note_id, body.status)

    return _dict_to_note_response(record)
