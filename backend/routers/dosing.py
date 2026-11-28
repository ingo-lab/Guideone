"""
GuideOne — Dosing Reference Router

Endpoint:
  GET /api/v1/dosing/lookup?drug=&condition=&egfr=

Thin HTTP adapter — all dosing lookup logic lives in
services/dosing_service.py (Round M1 service-layer extraction, see
docs/SPEC_MCP_API.md §4-5). This router owns only route paths, status
codes, and exception translation.
"""
from __future__ import annotations

from fastapi import APIRouter, HTTPException, Query

from models.clinref import DosingLookupResponse
from services import dosing_service

router = APIRouter(tags=["dosing"])


@router.get("/lookup", response_model=DosingLookupResponse)
def dosing_lookup(
    drug: str = Query(..., min_length=2, max_length=200, description="Drug name (Korean or English)"),
    condition: str | None = Query(default=None, max_length=500, description="Clinical indication"),
    egfr: float | None = Query(
        default=None,
        ge=0.0,
        le=200.0,
        description="eGFR in mL/min/1.73m² for renal adjustment reference",
    ),
) -> DosingLookupResponse:
    """
    Guideline-based dosing reference lookup.

    Returns dose ranges and adjustment notes. Language is strictly
    '가이드라인 기준 범위' — no "recommend" or "prescribe".

    Phase 0: static data. Phase 1: PostgreSQL drug_dosing table with HIRA
    generic code linkage and quarterly update workflow.
    """
    try:
        return dosing_service.lookup(drug, condition, egfr)
    except dosing_service.DrugNotFoundError as exc:
        raise HTTPException(
            status_code=404,
            detail={
                "error": "drug_not_found",
                "drug": exc.drug,
                "available_drugs": exc.available_drugs,
                "message": (
                    f"'{exc.drug}'에 대한 용량 정보가 없습니다. "
                    "현재 수록된 약물 목록을 확인하세요."
                ),
            },
        ) from exc
