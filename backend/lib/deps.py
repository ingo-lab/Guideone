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

from typing import Annotated

from fastapi import Header, HTTPException

from db.multi_tenant import VALID_HOSPITAL_CODES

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
