"""Supabase JWT verification + current user dependency.

Dual-mode:
  Phase 0 (SUPABASE_URL empty):
    Returns a fixed DemoUser for all requests — no token required.
    All auth checks pass through. Safe for local dev and CI.

  Phase 1 (SUPABASE_URL set):
    Verifies Bearer JWT via:
      1. HS256 decode with SUPABASE_JWT_SECRET if set (fastest path).
      2. Supabase Admin API (get_user) as fallback when JWT secret is absent.
    Extracts user_id, email, and segment from token claims.

Security notes:
  - Passwords are NEVER handled here — Supabase Auth owns that entirely.
  - user_id is always resolved server-side; clients cannot impersonate via body fields.
  - Korean error messages are used throughout for user-facing 401 responses.
  - _jwks_cache holds JWKS keys in memory; restarting the process clears the cache
    (acceptable — JWKS rotation is infrequent and a restart is required anyway).
"""
from __future__ import annotations

import logging
import os
from dataclasses import dataclass, field
from typing import Optional

from fastapi import Header, HTTPException, status

logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Configuration (read once at import time)
# ---------------------------------------------------------------------------

SUPABASE_URL: str = os.getenv("SUPABASE_URL", "").strip()
SUPABASE_SERVICE_KEY: str = os.getenv("SUPABASE_SERVICE_KEY", "").strip()
SUPABASE_JWT_SECRET: str = os.getenv("SUPABASE_JWT_SECRET", "").strip()

_DEMO_MODE: bool = not SUPABASE_URL  # True when running Phase 0 locally


# ---------------------------------------------------------------------------
# AuthUser dataclass — immutable representation of the authenticated caller
# ---------------------------------------------------------------------------

@dataclass(frozen=True)
class AuthUser:
    id: str
    email: str
    segment: str = ""
    hospital_id: str = ""
    is_demo: bool = False
    metadata: dict = field(default_factory=dict)


_DEMO_USER = AuthUser(
    id="demo-user-00000000",
    email="demo@guideone.app",
    segment="student",
    is_demo=True,
)


# ---------------------------------------------------------------------------
# Internal JWT helpers
# ---------------------------------------------------------------------------

def _decode_supabase_jwt(token: str) -> dict:
    """Decode and verify a Supabase JWT token.

    Supabase signs tokens with HS256 using the JWT secret.
    Audience is always 'authenticated' for user JWTs.

    Raises jose.JWTError on invalid tokens (caught by callers).
    """
    from jose import jwt  # type: ignore[import]

    return jwt.decode(
        token,
        SUPABASE_JWT_SECRET,
        algorithms=["HS256"],
        audience="authenticated",
    )


def _user_from_jwt_payload(payload: dict) -> AuthUser:
    """Extract an AuthUser from a decoded JWT claims dict."""
    user_id: str = payload.get("sub", "")
    email: str = payload.get("email", "")
    user_metadata: dict = payload.get("user_metadata", {}) or {}
    app_metadata: dict = payload.get("app_metadata", {}) or {}

    segment: str = user_metadata.get("segment", "")
    hospital_id: str = (
        user_metadata.get("hospital_id", "")
        or app_metadata.get("hospital_id", "")
    )

    return AuthUser(
        id=user_id,
        email=email,
        segment=segment,
        hospital_id=hospital_id,
        metadata=user_metadata,
    )


async def _verify_via_admin_api(token: str) -> AuthUser:
    """Fallback: call Supabase Admin API to verify token when JWT secret is absent.

    Slower than local JWT decode but works when SUPABASE_JWT_SECRET is not set.
    """
    if not SUPABASE_SERVICE_KEY:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="인증 서비스 설정이 올바르지 않습니다. 관리자에게 문의하세요.",
        )

    try:
        from supabase import create_client  # type: ignore[import]

        sb = create_client(SUPABASE_URL, SUPABASE_SERVICE_KEY)
        user_response = sb.auth.get_user(token)
        if not user_response or not user_response.user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="유효하지 않은 토큰입니다",
                headers={"WWW-Authenticate": "Bearer"},
            )

        u = user_response.user
        user_metadata: dict = u.user_metadata or {}

        return AuthUser(
            id=str(u.id),
            email=u.email or "",
            segment=user_metadata.get("segment", ""),
            hospital_id=user_metadata.get("hospital_id", ""),
            metadata=user_metadata,
        )
    except HTTPException:
        raise
    except Exception as exc:
        logger.warning("supabase admin api verification failed: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="인증에 실패했습니다",
            headers={"WWW-Authenticate": "Bearer"},
        )


# ---------------------------------------------------------------------------
# Public dependencies
# ---------------------------------------------------------------------------

async def get_current_user(
    authorization: Optional[str] = Header(None, alias="Authorization"),
) -> AuthUser:
    """FastAPI dependency — extract and verify the authenticated user.

    Phase 0 (SUPABASE_URL empty): returns DemoUser regardless of token.
    Phase 1: validates Bearer JWT; raises 401 when missing or invalid.

    Usage in a route::

        @router.get("/me")
        async def me(user: AuthUser = Depends(get_current_user)):
            return {"id": user.id}
    """
    if _DEMO_MODE:
        return _DEMO_USER

    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="인증이 필요합니다",
            headers={"WWW-Authenticate": "Bearer"},
        )

    token: str = authorization[len("Bearer "):]

    # Fast path: local HS256 decode with JWT secret
    if SUPABASE_JWT_SECRET:
        try:
            payload = _decode_supabase_jwt(token)
            user = _user_from_jwt_payload(payload)

            if not user.id:
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="토큰에 사용자 정보가 없습니다",
                    headers={"WWW-Authenticate": "Bearer"},
                )

            return user

        except HTTPException:
            raise
        except Exception as exc:
            logger.debug("jwt decode failed: %s", exc)
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="인증에 실패했습니다",
                headers={"WWW-Authenticate": "Bearer"},
            )

    # Slow path: verify via Supabase Admin API
    return await _verify_via_admin_api(token)


async def get_optional_user(
    authorization: Optional[str] = Header(None, alias="Authorization"),
) -> Optional[AuthUser]:
    """Like get_current_user but returns None instead of 401 when unauthenticated.

    Use for endpoints that serve both authenticated and anonymous users.
    In Phase 0 demo mode, always returns the DemoUser.

    Usage::

        @router.get("/feed")
        async def feed(user: Optional[AuthUser] = Depends(get_optional_user)):
            if user:
                return personalised_feed(user.id)
            return public_feed()
    """
    if _DEMO_MODE:
        return _DEMO_USER

    if not authorization:
        return None

    return await get_current_user(authorization)
