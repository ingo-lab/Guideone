"""
GuideOne — Pydantic v2 models for Rounds session sync API.

Round 116: Rounds session + patient schemas.
Round 161: display_status changed from Literal enum to free-form Optional[str]
           with max_length=32 and PHI guard. Frontend PRESETS define the
           vocabulary (ESI tier / 수술 stage / 투석 day / etc.).

NOTES:
  - All responses include DisclaimerMixin (F120).
  - "diagnosis" is allowed as a field name here because it is the clinician's
    own annotation label — not an AI-generated claim (F250 does not apply).
  - PHI validation is handled at the router level via lib.phi_guard, not
    at the model level, to produce a richer rejection payload.
  - display_status is validated for length (≤32 chars) and PHI at the router level.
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

# R161: display_status is free-form — frontend PRESETS define the vocabulary.
# Length limit matches the VARCHAR(32) constraint in migration 005.
_MAX_DISPLAY_STATUS_LEN: int = 32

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
    # R161: free-form display status — vocabulary defined by frontend PRESETS
    display_status: str | None = Field(
        default=None,
        max_length=_MAX_DISPLAY_STATUS_LEN,
        description=(
            "분과별 분류 레이블 (예: 'ESI 2', '투석 day 1', 'pre-op'). "
            "어휘는 프론트엔드 PRESETS 에서 정의. 최대 32자. PHI 금지."
        ),
    )


class UpdatePatientRequest(BaseModel):
    status: RoundsPatientStatus | None = None
    tasks: list[str] | None = Field(
        default=None,
        max_length=10,
        description="Short task chip strings (max 10 items)",
    )
    plan: str | None = Field(default=None, max_length=_MAX_PLAN_LEN)
    # R161: free-form display status update; None = no change, "" = clear label
    display_status: str | None = Field(
        default=None,
        max_length=_MAX_DISPLAY_STATUS_LEN,
        description=(
            "분과별 분류 레이블. None = 변경 없음. "
            "빈 문자열('')은 레이블 초기화를 의미합니다."
        ),
    )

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
    display_status: str | None = None  # R161: free-form specialty label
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
