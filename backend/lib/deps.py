"""
HM04 — Shared FastAPI dependencies.

Each dependency in this module is designed to be injected via Depends() in
route handlers. They validate, resolve, and normalise request context — route
handlers must not re-validate the values they receive.

Security note: hospital_id is always resolved server-side from the validated
X-Hospital-Code header. Client-supplied JSON fields claiming a hospital_id are
never trusted directly — the route handler must pass the Depends() value to the
service/repo layer.
"""

from __future__ import annotations

import logging
from typing import Annotated

from fastapi import Depends, Header, HTTPException

from db.multi_tenant import VALID_HOSPITAL_CODES
from lib.auth import AuthUser, get_current_user

logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Tenant resolution
# ---------------------------------------------------------------------------


def get_hospital_id(
    x_hospital_code: Annotated[str | None, Header()] = None,
) -> str:
    """
    Resolve the hospital tenant from the X-Hospital-Code HTTP header.

    Rules:
      - If the header is absent or empty → return 'default' (no error).
      - If the header value is in VALID_HOSPITAL_CODES (case-insensitive) → return it.
      - Otherwise → 400 Bad Request.

    The returned value is always lowercase and always a member of
    VALID_HOSPITAL_CODES. Route handlers may pass it directly to repos.

    Usage in a route:
        @router.get("/channels")
        def list_channels(hospital_id: Annotated[str, Depends(get_hospital_id)]):
            ...
    """
    code = (x_hospital_code or "default").strip().lower()
    if code not in VALID_HOSPITAL_CODES:
        raise HTTPException(
            status_code=400,
            detail={
                "error": "unknown_hospital_code",
                "message": f"Unknown hospital code: '{code}'. "
                f"Valid codes: {sorted(VALID_HOSPITAL_CODES)}",
            },
        )
    return code


# ---------------------------------------------------------------------------
# RLS context injection
# ---------------------------------------------------------------------------


async def inject_rls_context(
    user: Annotated[AuthUser, Depends(get_current_user)],
    hospital_id: Annotated[str, Depends(get_hospital_id)],
) -> AuthUser:
    """Set Postgres session variables consumed by RLS policies.

    Injects app.user_id and app.hospital_id into the current session so that
    Postgres RLS policies can reference them via current_setting('app.user_id').

    Phase 0 (memory mode): no-op — returns the AuthUser unchanged.
    Phase 1 (Postgres mode): executes SET LOCAL inside the active transaction.

    Usage in a route that requires both auth AND tenant isolation::

        @router.post("/items")
        async def create_item(
            body: ItemCreateRequest,
            user: AuthUser = Depends(inject_rls_context),
        ):
            # user.id is verified; Postgres session has app.user_id set.
            ...

    Note: SET LOCAL scopes the variable to the current transaction.
    The session factory must wrap each request in a transaction for this to work
    correctly in Phase 1. Route handlers that need the session should call
    get_session() from db.connection and commit/rollback appropriately.
    """
    from db.connection import DB_MODE, get_session

    if DB_MODE == "memory":
        # Nothing to inject in Phase 0
        return user

    db = get_session()
    if db is None:
        return user

    try:
        from sqlalchemy import text

        # Escape single quotes in user_id / hospital_id for safety.
        safe_user_id = user.id.replace("'", "''")
        safe_hospital_id = hospital_id.replace("'", "''")

        db.execute(text(f"SET LOCAL app.user_id = '{safe_user_id}'"))
        db.execute(text(f"SET LOCAL app.hospital_id = '{safe_hospital_id}'"))
        db.commit()

        logger.debug("rls_context_set user_id=%s hospital_id=%s", user.id, hospital_id)
    except Exception as exc:
        logger.warning("inject_rls_context failed: %s", exc)
        db.rollback()
    finally:
        db.close()

    return user
