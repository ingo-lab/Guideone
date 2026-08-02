"""
GuideOne — Search Router

Endpoints:
  POST /api/v1/search/clinical       — Natural language clinical scenario search
  POST /api/v1/search/differential   — Clinical findings → differential considerations

Thin HTTP adapter — all AI-assisted search logic lives in
services/search_service.py (Round M1 service-layer extraction, see
docs/SPEC_MCP_API.md §4-5). This router owns only route paths, status
codes, and exception translation.

REGULATORY NOTES:
  - All responses include disclaimer (F120) via DisclaimerMixin.
  - Differential: NEVER "diagnosis" key — only "to_consider".
  - Input is length-capped by the request Pydantic schemas, and the whole
    request body is capped at lib/body_size_limit.MAX_SEARCH_BODY_BYTES by
    BodySizeLimitMiddleware (413) — registered in main.py, not here, so the
    oversized body never reaches Pydantic or Claude (Round 332).
"""
from __future__ import annotations

from fastapi import APIRouter, HTTPException

from models.clinref import (
    ClinicalSearchRequest,
    ClinicalSearchResponse,
    DifferentialFindings,
    DifferentialResponse,
)
from services import search_service

router = APIRouter(tags=["search"])


@router.post("/clinical", response_model=ClinicalSearchResponse)
async def clinical_search(body: ClinicalSearchRequest) -> ClinicalSearchResponse:
    """
    Natural language clinical scenario search.

    Flow:
      1. Parse query → structured intent (Claude).
      2. Search local guidelines table (Phase 0: stub).
      3. Search PubMed E-utilities.
      4. Synthesize results into Korean summary (Claude).
      5. Return with F120 disclaimer.

    Input limits: query ≤ 2000 chars, max_results ≤ 20 (enforced in schema).
    """
    try:
        return await search_service.run_clinical_search(body)
    except search_service.AIServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.detail) from exc


@router.post("/differential", response_model=DifferentialResponse)
async def differential_search(body: DifferentialFindings) -> DifferentialResponse:
    """
    Clinical findings → differential considerations list.

    REGULATORY: Output key is `considerations`, items use `to_consider` —
    never `diagnosis`. Items are NOT ranked by probability.

    Input limits: findings array ≤ 20 items, each item string length handled
    by Pydantic (no explicit cap on individual string lengths beyond the
    general query max of 2000 chars for `context`).
    """
    try:
        return await search_service.run_differential_search(body)
    except search_service.AIServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.detail) from exc
