"""
GuideOne — Rounds Session Sync Router

Round 116: Backend sync for Rounds Mode sessions and patients.

Endpoints:
  POST   /api/v1/rounds/sessions                               — Create session
  GET    /api/v1/rounds/sessions                               — List user sessions
  GET    /api/v1/rounds/sessions/{session_id}                  — Fetch session + patients
  POST   /api/v1/rounds/sessions/{session_id}/patients         — Add patient
  PATCH  /api/v1/rounds/sessions/{session_id}/patients/{pid}   — Update patient
  DELETE /api/v1/rounds/sessions/{session_id}/patients/{pid}   — Remove patient
  POST   /api/v1/rounds/sessions/{session_id}/end              — End (freeze) session

PRIVACY / PHI:
  - alias and diagnosis fields are validated with lib.phi_guard before storage.
  - Rejection returns 400 with a Korean reason string.
  - No real patient names, MRNs, or ID numbers are accepted.

F120: every response includes disclaimer (via DisclaimerMixin).
F250: "diagnosis" is the clinician's annotation label — not an AI claim.

Phase 0: in-memory dict keyed by session_id. Pattern mirrors education.py
         _cases_store. Phase 1: swap to Postgres/Supabase.
"""
from __future__ import annotations

import logging
import uuid
from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter, HTTPException, Path, Query
from fastapi.responses import Response

from db.connection import DB_MODE
from db.repos.sessions import get_sessions_repo
from lib.phi_guard import is_phi_safe, phi_rejection_reason
from models.clinref import DISCLAIMER
from models.rounds import (
    AddPatientRequest,
    CreateSessionRequest,
    PatientOut,
    SessionListOut,
    SessionOut,
    UpdatePatientRequest,
)

logger = logging.getLogger(__name__)

router = APIRouter(tags=["rounds"])

# ---------------------------------------------------------------------------
# Phase 0 in-memory store
# Structure:
#   _sessions_store[session_id] = {
#       "id": str,
#       "user_id": str,
#       "department_code": str | None,
#       "role_mode": str,
#       "ward": str | None,
#       "status": "active" | "ended" | "abandoned",
#       "started_at": datetime,
#       "ended_at": datetime | None,
#       "patients": [patient_dict, ...],
#   }
# ---------------------------------------------------------------------------

_sessions_store: dict[str, dict[str, Any]] = {}


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------


def _now_utc() -> datetime:
    return datetime.now(tz=timezone.utc)


def _patient_dict_to_out(p: dict[str, Any]) -> PatientOut:
    return PatientOut(
        id=p["id"],
        session_id=p["session_id"],
        alias=p["alias"],
        diagnosis=p["diagnosis"],
        status=p["status"],
        display_status=p.get("display_status"),  # R161: free-form specialty label
        room=p.get("room"),
        tasks=p.get("tasks", []),
        plan=p.get("plan"),
        created_at=p["created_at"],
        updated_at=p["updated_at"],
    )


def _session_dict_to_out(s: dict[str, Any], include_patients: bool = True) -> SessionOut:
    patients: list[PatientOut] = []
    if include_patients:
        patients = [_patient_dict_to_out(p) for p in s.get("patients", [])]
    return SessionOut(
        id=s["id"],
        user_id=s["user_id"],
        department_code=s.get("department_code"),
        role_mode=s["role_mode"],
        ward=s.get("ward"),
        status=s["status"],
        started_at=s["started_at"],
        ended_at=s.get("ended_at"),
        patients=patients,
    )


def _get_session_or_404(session_id: str) -> dict[str, Any]:
    session = _sessions_store.get(session_id)
    if session is None:
        raise HTTPException(status_code=404, detail={"error": "session_not_found", "session_id": session_id})
    return session


def _get_patient_or_404(session: dict[str, Any], patient_id: str) -> dict[str, Any]:
    for p in session.get("patients", []):
        if p["id"] == patient_id:
            return p
    raise HTTPException(status_code=404, detail={"error": "patient_not_found", "patient_id": patient_id})


def _guard_phi(value: str, field: str) -> None:
    """Raise HTTP 400 if value fails PHI check."""
    if not is_phi_safe(value):
        reason = phi_rejection_reason(value)
        raise HTTPException(
            status_code=400,
            detail={
                "error": "phi_detected",
                "field": field,
                "reason": reason,
                "message": f"{field} 필드에서 개인정보가 감지됩니다: {reason}",
            },
        )


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------


@router.post("/sessions", response_model=SessionOut, status_code=201)
def create_session(body: CreateSessionRequest) -> SessionOut:
    """Create a new rounds session.

    Returns the session with an empty patients list and the F120 disclaimer.

    Storage is mode-aware via get_sessions_repo():
      - DB_MODE == "memory"   → InMemorySessionsRepo (Phase 0 default)
      - DB_MODE == "sqlite"   → SqlSessionsRepo on local SQLite
      - DB_MODE == "postgres" → SqlSessionsRepo on Supabase Postgres

    In memory mode the repo writes into _sessions_store so existing direct
    dict access in other endpoints keeps working with no changes.
    """
    repo = get_sessions_repo(_sessions_store)
    session = repo.create(
        user_id=body.user_id,
        department_code=body.department_code,
        role_mode=body.role_mode,
        ward=body.ward,
    )

    # In memory mode the repo already wrote to _sessions_store.
    # In SQL mode we also mirror to _sessions_store so that the patient
    # sub-operations (which still use _sessions_store directly) work
    # correctly in Phase 0.
    if DB_MODE != "memory":
        _sessions_store[session["id"]] = session

    logger.info(
        "rounds.create_session session_id=%s user_id=%s dept=%s mode=%s",
        session["id"],
        body.user_id,
        body.department_code,
        DB_MODE,
    )

    return _session_dict_to_out(session)


@router.get("/sessions", response_model=SessionListOut)
def list_sessions(
    user_id: str = Query(..., min_length=1, max_length=100, description="Filter by user"),
    active_only: bool = Query(default=False, description="If true, return only active sessions"),
) -> SessionListOut:
    """List sessions for a given user_id.

    Phase 0: scan in-memory store. Phase 1: SELECT with index on user_id.
    """
    sessions = [
        s for s in _sessions_store.values()
        if s["user_id"] == user_id
    ]
    if active_only:
        sessions = [s for s in sessions if s["status"] == "active"]

    # Lightweight summary — no patients embedded
    summaries: list[dict[str, Any]] = [
        {
            "id": s["id"],
            "department_code": s.get("department_code"),
            "role_mode": s["role_mode"],
            "ward": s.get("ward"),
            "status": s["status"],
            "started_at": s["started_at"].isoformat(),
            "ended_at": s["ended_at"].isoformat() if s.get("ended_at") else None,
            "patient_count": len(s.get("patients", [])),
        }
        for s in sessions
    ]

    return SessionListOut(total=len(summaries), sessions=summaries)


@router.get("/sessions/{session_id}", response_model=SessionOut)
def get_session(
    session_id: str = Path(..., min_length=1, max_length=100),
) -> SessionOut:
    """Fetch full session with all patients."""
    session = _get_session_or_404(session_id)
    return _session_dict_to_out(session)


@router.post("/sessions/{session_id}/patients", response_model=PatientOut, status_code=201)
def add_patient(
    body: AddPatientRequest,
    session_id: str = Path(..., min_length=1, max_length=100),
) -> PatientOut:
    """Add a patient to an active session.

    PHI guard runs on alias and diagnosis before storage.
    Returns 400 if PHI is detected; 409 if session is already ended.
    """
    session = _get_session_or_404(session_id)

    if session["status"] != "active":
        raise HTTPException(
            status_code=409,
            detail={
                "error": "session_ended",
                "message": "종료된 회진 세션에는 환자를 추가할 수 없습니다.",
                "session_status": session["status"],
            },
        )

    # PHI validation on all user-provided text fields
    _guard_phi(body.alias, "alias")
    _guard_phi(body.diagnosis, "diagnosis")
    # R161: PHI guard on display_status (free-form string)
    if body.display_status is not None and body.display_status != "":
        _guard_phi(body.display_status, "display_status")

    now = _now_utc()
    patient: dict[str, Any] = {
        "id": str(uuid.uuid4()),
        "session_id": session_id,
        "alias": body.alias,
        "diagnosis": body.diagnosis,
        "status": body.status,
        "display_status": body.display_status,  # R161: None by default
        "room": body.room,
        "tasks": [],
        "plan": None,
        "created_at": now,
        "updated_at": now,
    }
    session["patients"].append(patient)

    logger.info(
        "rounds.add_patient session_id=%s patient_id=%s",
        session_id,
        patient["id"],
    )

    return _patient_dict_to_out(patient)


@router.patch("/sessions/{session_id}/patients/{patient_id}", response_model=PatientOut)
def update_patient(
    body: UpdatePatientRequest,
    session_id: str = Path(..., min_length=1, max_length=100),
    patient_id: str = Path(..., min_length=1, max_length=100),
) -> PatientOut:
    """Update a patient's status, tasks, or plan.

    Only fields provided in the body are updated (partial update).
    PHI guard is applied to plan text if provided.
    Returns 409 if session is ended.
    """
    session = _get_session_or_404(session_id)

    if session["status"] != "active":
        raise HTTPException(
            status_code=409,
            detail={
                "error": "session_ended",
                "message": "종료된 회진 세션의 환자 정보는 수정할 수 없습니다.",
            },
        )

    patient = _get_patient_or_404(session, patient_id)

    if body.status is not None:
        patient["status"] = body.status
    if body.tasks is not None:
        patient["tasks"] = body.tasks
    if body.plan is not None:
        _guard_phi(body.plan, "plan")
        patient["plan"] = body.plan
    # R161: partial update for display_status; None = no change, "" = clear
    if body.display_status is not None:
        if body.display_status != "":
            _guard_phi(body.display_status, "display_status")
        patient["display_status"] = body.display_status if body.display_status != "" else None

    patient["updated_at"] = _now_utc()

    logger.info(
        "rounds.update_patient session_id=%s patient_id=%s",
        session_id,
        patient_id,
    )

    return _patient_dict_to_out(patient)


@router.delete(
    "/sessions/{session_id}/patients/{patient_id}",
    status_code=204,
    response_class=Response,  # R186: FastAPI 0.115+ requires no-body Response class for 204
)
def delete_patient(
    session_id: str = Path(..., min_length=1, max_length=100),
    patient_id: str = Path(..., min_length=1, max_length=100),
) -> Response:
    """Remove a patient from an active session.

    Returns 409 if session is ended. Returns 204 No Content on success.
    """
    session = _get_session_or_404(session_id)

    if session["status"] != "active":
        raise HTTPException(
            status_code=409,
            detail={
                "error": "session_ended",
                "message": "종료된 회진 세션의 환자는 삭제할 수 없습니다.",
            },
        )

    patients = session.get("patients", [])
    idx = next((i for i, p in enumerate(patients) if p["id"] == patient_id), None)
    if idx is None:
        raise HTTPException(
            status_code=404,
            detail={"error": "patient_not_found", "patient_id": patient_id},
        )

    patients.pop(idx)

    logger.info(
        "rounds.delete_patient session_id=%s patient_id=%s",
        session_id,
        patient_id,
    )

    return Response(status_code=204)


@router.post("/sessions/{session_id}/end", response_model=SessionOut)
def end_session(
    session_id: str = Path(..., min_length=1, max_length=100),
) -> SessionOut:
    """End (freeze) a session.

    Sets status to 'ended' and records ended_at timestamp.
    After this, no patients can be added or modified.
    Idempotent — calling end on an already-ended session returns the session unchanged.
    """
    session = _get_session_or_404(session_id)

    if session["status"] != "ended":
        session["status"] = "ended"
        session["ended_at"] = _now_utc()

    logger.info("rounds.end_session session_id=%s", session_id)

    return _session_dict_to_out(session)
