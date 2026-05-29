"""Auth-related endpoints for GuideOne API.

The mobile app talks to Supabase Auth directly for signup, login, and OAuth.
This router handles user profile management and account lifecycle:

  GET  /api/v1/auth/me                  — current user profile
  PATCH /api/v1/auth/me                 — update profile fields
  DELETE /api/v1/auth/me                — PIPA §39 account deletion
  POST /api/v1/auth/refresh-segment     — update user segment in Supabase metadata

Design:
  - Passwords are NEVER accepted or stored here — Supabase Auth owns that.
  - All endpoints use get_current_user dependency; Phase 0 demo mode returns DemoUser.
  - PIPA §39: deletion marks the user as deleted and purges all personal data.
  - Korean error messages throughout.
  - Phase 0: profile is stored in-memory. Phase 1: Supabase users_profiles table + RLS.
"""
from __future__ import annotations

import logging
import os
from datetime import datetime, timezone
from typing import Annotated, Any, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field

from lib.auth import AuthUser, get_current_user

logger = logging.getLogger(__name__)

router = APIRouter(tags=["auth"])

SUPABASE_URL: str = os.getenv("SUPABASE_URL", "").strip()
SUPABASE_SERVICE_KEY: str = os.getenv("SUPABASE_SERVICE_KEY", "").strip()

# ---------------------------------------------------------------------------
# Phase 0 in-memory profile store
# Keyed by user_id. Phase 1: Supabase users_profiles table with RLS.
# ---------------------------------------------------------------------------

_profiles_store: dict[str, dict[str, Any]] = {}
_deleted_users: set[str] = set()


def _now_utc() -> str:
    return datetime.now(tz=timezone.utc).isoformat()


# ---------------------------------------------------------------------------
# Schemas
# ---------------------------------------------------------------------------

class UserProfileOut(BaseModel):
    """Profile returned to the mobile client."""
    id: str
    email: str
    segment: str
    hospital_id: str
    display_name: str
    specialty: str
    is_demo: bool
    created_at: str
    updated_at: str


class UpdateProfileRequest(BaseModel):
    """Partial profile update. All fields optional."""
    segment: Optional[str] = Field(
        default=None,
        max_length=50,
        description="사용자 세그먼트 (student / intern / resident / fellow / attending / researcher)",
    )
    specialty: Optional[str] = Field(
        default=None,
        max_length=100,
        description="전문 분과 (내과 / 외과 / 응급의학과 등)",
    )
    hospital_id: Optional[str] = Field(
        default=None,
        max_length=100,
        description="병원 코드 (X-Hospital-Code 헤더와 동일)",
    )
    display_name: Optional[str] = Field(
        default=None,
        max_length=100,
        description="표시 이름 (한국어 가능)",
    )


class RefreshSegmentRequest(BaseModel):
    """Update the user segment stored in Supabase user_metadata."""
    segment: str = Field(
        ...,
        max_length=50,
        description="새 세그먼트 값",
    )


class DeleteAccountResponse(BaseModel):
    deleted: bool
    message: str


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _ensure_profile(user: AuthUser) -> dict[str, Any]:
    """Return existing profile or create a default one from AuthUser claims."""
    if user.id not in _profiles_store:
        now = _now_utc()
        _profiles_store[user.id] = {
            "id": user.id,
            "email": user.email,
            "segment": user.segment,
            "hospital_id": user.hospital_id,
            "display_name": "",
            "specialty": "",
            "is_demo": user.is_demo,
            "created_at": now,
            "updated_at": now,
        }
    return _profiles_store[user.id]


def _check_not_deleted(user_id: str) -> None:
    if user_id in _deleted_users:
        raise HTTPException(
            status_code=status.HTTP_410_GONE,
            detail="탈퇴 처리된 계정입니다.",
        )


def _profile_to_out(profile: dict[str, Any]) -> UserProfileOut:
    return UserProfileOut(
        id=profile["id"],
        email=profile["email"],
        segment=profile.get("segment", ""),
        hospital_id=profile.get("hospital_id", ""),
        display_name=profile.get("display_name", ""),
        specialty=profile.get("specialty", ""),
        is_demo=profile.get("is_demo", False),
        created_at=profile["created_at"],
        updated_at=profile["updated_at"],
    )


async def _update_supabase_metadata(user_id: str, metadata: dict[str, Any]) -> None:
    """Update Supabase user_metadata via Admin API (Phase 1 only)."""
    if not SUPABASE_URL or not SUPABASE_SERVICE_KEY:
        return  # Phase 0: no-op

    try:
        from supabase import create_client  # type: ignore[import]

        sb = create_client(SUPABASE_URL, SUPABASE_SERVICE_KEY)
        sb.auth.admin.update_user_by_id(user_id, {"user_metadata": metadata})
        logger.info("supabase metadata updated for user_id=%s", user_id)
    except Exception as exc:
        # Non-fatal: local profile is the source of truth in Phase 0/1 transition.
        logger.warning("failed to update supabase metadata user_id=%s: %s", user_id, exc)


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@router.get("/me", response_model=UserProfileOut)
async def get_me(
    user: Annotated[AuthUser, Depends(get_current_user)],
) -> UserProfileOut:
    """Return the current user's profile.

    Phase 0: builds profile from JWT claims + in-memory store.
    Phase 1: reads from users_profiles table via RLS (user sees only their row).
    """
    _check_not_deleted(user.id)
    profile = _ensure_profile(user)
    return _profile_to_out(profile)


@router.patch("/me", response_model=UserProfileOut)
async def update_me(
    body: UpdateProfileRequest,
    user: Annotated[AuthUser, Depends(get_current_user)],
) -> UserProfileOut:
    """Update the current user's profile fields.

    Only fields supplied in the request body are updated (partial update).
    Syncs changed segment to Supabase user_metadata when SUPABASE_URL is set.

    Phase 0: in-memory update.
    Phase 1: UPDATE users_profiles SET ... WHERE id = auth.uid() (RLS enforced).
    """
    _check_not_deleted(user.id)
    profile = _ensure_profile(user)
    now = _now_utc()

    supabase_metadata_patch: dict[str, Any] = {}

    if body.segment is not None:
        profile["segment"] = body.segment
        supabase_metadata_patch["segment"] = body.segment
    if body.specialty is not None:
        profile["specialty"] = body.specialty
        supabase_metadata_patch["specialty"] = body.specialty
    if body.hospital_id is not None:
        profile["hospital_id"] = body.hospital_id
        supabase_metadata_patch["hospital_id"] = body.hospital_id
    if body.display_name is not None:
        profile["display_name"] = body.display_name

    profile["updated_at"] = now

    if supabase_metadata_patch:
        await _update_supabase_metadata(user.id, supabase_metadata_patch)

    logger.info("profile_updated user_id=%s fields=%s", user.id, list(supabase_metadata_patch.keys()))

    return _profile_to_out(profile)


@router.delete("/me", response_model=DeleteAccountResponse)
async def delete_me(
    user: Annotated[AuthUser, Depends(get_current_user)],
) -> DeleteAccountResponse:
    """PIPA §39 — Account deletion with full personal data purge.

    Marks the user as deleted in the local store and purges the profile.
    In Phase 1, this will also:
      - Call Supabase Admin API to delete the auth user.
      - Cascade-delete all user data via Postgres ON DELETE CASCADE.
      - Purge any personal data from notes, sessions, protocols tables.

    Demo user cannot be deleted.

    Phase 0: in-memory purge only.
    Phase 1: Supabase admin delete + Postgres cascade.
    """
    if user.is_demo:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="데모 계정은 삭제할 수 없습니다.",
        )

    _check_not_deleted(user.id)

    # Purge in-memory profile
    _profiles_store.pop(user.id, None)

    # Mark as deleted so subsequent requests get 410 Gone
    _deleted_users.add(user.id)

    # Phase 1: Supabase admin delete
    if SUPABASE_URL and SUPABASE_SERVICE_KEY:
        try:
            from supabase import create_client  # type: ignore[import]

            sb = create_client(SUPABASE_URL, SUPABASE_SERVICE_KEY)
            sb.auth.admin.delete_user(user.id)
            logger.info("supabase auth user deleted user_id=%s", user.id)
        except Exception as exc:
            # Log and continue — local purge succeeded; Supabase cleanup is best-effort.
            # A background job should retry Supabase deletion on next startup.
            logger.error(
                "supabase delete_user failed user_id=%s will need manual cleanup: %s",
                user.id,
                exc,
            )

    logger.info("account_deleted user_id=%s (PIPA§39)", user.id)

    return DeleteAccountResponse(
        deleted=True,
        message="계정과 모든 개인정보가 삭제되었습니다. 이용해 주셔서 감사합니다.",
    )


@router.post("/refresh-segment", response_model=UserProfileOut)
async def refresh_segment(
    body: RefreshSegmentRequest,
    user: Annotated[AuthUser, Depends(get_current_user)],
) -> UserProfileOut:
    """Update the user's segment both locally and in Supabase user_metadata.

    Mobile clients call this after the license verification flow upgrades the
    user from 'student' to 'physician' (or similar transitions).

    Phase 0: updates in-memory profile only.
    Phase 1: also updates Supabase user_metadata so the JWT refresh picks it up.
    """
    _check_not_deleted(user.id)
    profile = _ensure_profile(user)

    old_segment = profile.get("segment", "")
    profile["segment"] = body.segment
    profile["updated_at"] = _now_utc()

    await _update_supabase_metadata(user.id, {"segment": body.segment})

    logger.info(
        "segment_refreshed user_id=%s %s->%s",
        user.id,
        old_segment,
        body.segment,
    )

    return _profile_to_out(profile)
