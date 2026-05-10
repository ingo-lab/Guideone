"""
GuideOne — Pydantic v2 models for Rounds session sync API.

Round 116: Rounds session + patient schemas.

NOTES:
  - All responses include DisclaimerMixin (F120).
  - "diagnosis" is allowed as a field name here because it is the clinician's
    own annotation label — not an AI-generated claim (F250 does not apply).
  - PHI validation is handled at the router level via lib.phi_guard, not
    at the model level, to produce a richer rejection payload.
  - In-memory store in Phase 0. Phase 1: Postgres via Supabase.
"""
from __future__ import annotations

from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, Field, field_validator

from models.clinref import DisclaimerMixin, _MAX_LABEL_LEN

# ---------------------------------------------------------------------------
# Shared constants
# ---------------------------------------------------------------------------

_MAX_ALIAS_LEN: int = 80
_MAX_DIAGNOSIS_LEN: int = 200
_MAX_ROOM_LEN: int = 40
_MAX_USER_ID_LEN: int = 100
_MAX_DEPT_CODE_LEN: int = 50
_MAX_ROLE_MODE_LEN: int = 30
_MAX_WARD_LEN: int = 80
_MAX_TASKS_LEN: int = 200
_MAX_PLAN_LEN: int = 2000

# ---------------------------------------------------------------------------
# Enums / Literals
# ---------------------------------------------------------------------------

RoundsSessionStatus = Literal["active", "ended", "abandoned"]
RoundsPatientStatus = Literal["pending", "active", "done"]

# ---------------------------------------------------------------------------
# Request models
# ---------------------------------------------------------------------------


class CreateSessionRequest(BaseModel):
    user_id: str = Field(..., min_length=1, max_length=_MAX_USER_ID_LEN)
    department_code: str | None = Field(default=None, max_length=_MAX_DEPT_CODE_LEN)
    role_mode: str = Field(..., min_length=1, max_length=_MAX_ROLE_MODE_LEN)
    ward: str | None = Field(default=None, max_length=_MAX_WARD_LEN)


class AddPatientRequest(BaseModel):
    alias: str = Field(..., min_length=1, max_length=_MAX_ALIAS_LEN)
    diagnosis: str = Field(..., min_length=1, max_length=_MAX_DIAGNOSIS_LEN)
    status: RoundsPatientStatus = "pending"
    room: str | None = Field(default=None, max_length=_MAX_ROOM_LEN)


class UpdatePatientRequest(BaseModel):
    status: RoundsPatientStatus | None = None
    tasks: list[str] | None = Field(
        default=None,
        max_length=10,
        description="Short task chip strings (max 10 items)",
    )
    plan: str | None = Field(default=None, max_length=_MAX_PLAN_LEN)

    @field_validator("tasks")
    @classmethod
    def _limit_task_len(cls, v: list[str] | None) -> list[str] | None:
        if v is not None:
            for t in v:
                if len(t) > _MAX_TASKS_LEN:
                    raise ValueError(f"Task string too long (max {_MAX_TASKS_LEN} chars)")
        return v


# ---------------------------------------------------------------------------
# Response models
# ---------------------------------------------------------------------------


class PatientOut(DisclaimerMixin):
    """Single patient entry returned from rounds endpoints."""

    id: str
    session_id: str
    alias: str
    diagnosis: str
    status: RoundsPatientStatus
    room: str | None
    tasks: list[str] = Field(default_factory=list)
    plan: str | None = None
    created_at: datetime
    updated_at: datetime


class SessionOut(DisclaimerMixin):
    """Full session object with embedded patients list."""

    id: str
    user_id: str
    department_code: str | None
    role_mode: str
    ward: str | None
    status: RoundsSessionStatus
    started_at: datetime
    ended_at: datetime | None
    patients: list[PatientOut] = Field(default_factory=list)


class SessionListOut(DisclaimerMixin):
    """List of sessions (lightweight — no embedded patients)."""

    total: int
    sessions: list[dict[str, Any]] = Field(default_factory=list)
