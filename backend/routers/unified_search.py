"""
GuideOne — Unified Search Router

Round 116: Cross-content-type search endpoint for the guidelines tab.

Endpoint:
  GET /api/v1/search/unified?q=&type=&limit=&segment=

Thin HTTP adapter — all search/ranking logic lives in
services/unified_search_service.py (Round M1 service-layer extraction,
see docs/SPEC_MCP_API.md §4-5). This router owns only route paths, query
param validation, and response typing.

F120: disclaimer present on every response.
No AI calls — pure local data for fast response.
"""
from __future__ import annotations

from fastapi import APIRouter, Query

from services.unified_search_service import (
    SearchType,
    UnifiedSearchResponse,
    run_unified_search,
)

router = APIRouter(tags=["search"])

_MAX_LIMIT = 50


@router.get("/unified", response_model=UnifiedSearchResponse)
def unified_search(
    q: str = Query(default="", max_length=500, description="Search query (empty = featured items)"),
    type: SearchType = Query(default="all", description="Content type filter"),
    limit: int = Query(default=20, ge=1, le=_MAX_LIMIT, description="Maximum results"),
    segment: str | None = Query(
        default=None,
        max_length=50,
        description=(
            "Optional user role segment (student / intern / r1..r4 / fellow / "
            "attending / researcher / private). When provided, results are "
            "stably re-ranked to surface role-relevant content. Omit (default) "
            "for the standard relevance ordering — behaviour is unchanged."
        ),
    ),
) -> UnifiedSearchResponse:
    """
    Unified cross-content search.

    Searches across guidelines, scores, insurance cards, drugs, and (Phase 1)
    learning content. Pure local search — no AI calls. Fast.

    Returns results ranked by relevance with type diversity bias when type=all.
    When the optional `segment` param is supplied, results are additionally
    re-ranked (stably) by role preference; when omitted the ordering is the
    standard relevance ordering (no behaviour change for existing clients).
    Disclaimer (F120) is always included in the response.
    """
    return run_unified_search(q=q, type_filter=type, limit=limit, segment=segment)
