"""
HM04 — Workspace channels API (tenant-scoped example endpoint).

Demonstrates the multi-tenant pattern:
  1. The `get_hospital_id` dependency resolves the tenant from X-Hospital-Code.
  2. All data access (stub or real) is filtered by hospital_id.
  3. The response always echoes hospital_id so clients can verify routing.

Phase 0: in-memory stub data. No DB.
Phase 1: replace _stub_channels() with a repo call that adds
         `WHERE hospital_id = $1` (or relies on Postgres RLS).

See backend/docs/MULTI_TENANT.md for the full architecture description.
"""

from __future__ import annotations

from typing import Annotated, Any

from fastapi import APIRouter, Depends

from lib.deps import get_hospital_id

router = APIRouter(tags=["workspace"])

# ---------------------------------------------------------------------------
# Phase 0 stub data.
# Each hospital gets a named set of channels derived from its code.
# Phase 1: replace with a SELECT * FROM workspace_channels WHERE hospital_id=$1.
# ---------------------------------------------------------------------------

_CHANNEL_TEMPLATES: list[dict[str, str]] = [
    {"suffix": "응급실", "type": "clinical"},
    {"suffix": "내과", "type": "clinical"},
    {"suffix": "외과", "type": "clinical"},
    {"suffix": "공지", "type": "announcement"},
    {"suffix": "교육", "type": "education"},
]


def _stub_channels(hospital_id: str) -> list[dict[str, Any]]:
    """Generate stub workspace channels tagged with hospital_id."""
    return [
        {
            "id": f"ch-{hospital_id}-{i + 1}",
            "name": f"{hospital_id}-{tpl['suffix']}",
            "channel_type": tpl["type"],
            "hospital_id": hospital_id,
        }
        for i, tpl in enumerate(_CHANNEL_TEMPLATES)
    ]


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------


@router.get("/channels")
def list_channels(
    hospital_id: Annotated[str, Depends(get_hospital_id)],
) -> dict[str, Any]:
    """
    List workspace channels for the current hospital tenant.

    Tenant is resolved from the X-Hospital-Code header (falls back to 'default').

    Phase 0: returns stub channels tagged with hospital_id.
    Phase 1: SELECT * FROM workspace_channels WHERE hospital_id = $1
             (or RLS handles the filter automatically if session variable is set).

    Response:
        {
            "hospital_id": "amc",
            "channels": [
                {"id": "ch-amc-1", "name": "amc-응급실", "channel_type": "clinical", "hospital_id": "amc"},
                ...
            ]
        }
    """
    return {
        "hospital_id": hospital_id,
        "channels": _stub_channels(hospital_id),
    }


@router.get("/channels/{channel_id}")
def get_channel(
    channel_id: str,
    hospital_id: Annotated[str, Depends(get_hospital_id)],
) -> dict[str, Any]:
    """
    Get a single workspace channel by ID, scoped to the current tenant.

    Returns 200 with channel details, or 404 if not found for this tenant.

    Phase 0: matches against stub data.
    Phase 1: SELECT * FROM workspace_channels
             WHERE id = $1 AND hospital_id = $2
             (ownership check enforced in the WHERE clause, not just RLS,
             so cross-tenant ID guessing is rejected even without RLS).
    """
    channels = _stub_channels(hospital_id)
    match = next((ch for ch in channels if ch["id"] == channel_id), None)
    if match is None:
        from fastapi import HTTPException

        raise HTTPException(
            status_code=404,
            detail={
                "error": "channel_not_found",
                "message": f"Channel '{channel_id}' not found for hospital '{hospital_id}'.",
            },
        )
    return {"hospital_id": hospital_id, "channel": match}
