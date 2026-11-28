"""
GuideOne — Calculators Router

Endpoints:
  GET  /api/v1/calculators/            — List available calculators
  POST /api/v1/calculators/{id}/compute — Compute result

Thin HTTP adapter — all calculator logic lives in services/calculators_service.py
(Round M1 service-layer extraction, see docs/SPEC_MCP_API.md §4-5). This
router owns only route paths, status codes, and exception translation.
"""
from __future__ import annotations

from fastapi import APIRouter, HTTPException, Path

from models.clinref import (
    CalculatorComputeRequest,
    CalculatorComputeResponse,
    CalculatorListResponse,
)
from services import calculators_service

router = APIRouter(tags=["calculators"])


@router.get("/", response_model=CalculatorListResponse)
def list_calculators() -> CalculatorListResponse:
    """Return metadata for all available calculators."""
    return CalculatorListResponse(calculators=calculators_service.list_calculators())


@router.post("/{calculator_id}/compute", response_model=CalculatorComputeResponse)
def compute_calculator(
    calculator_id: str = Path(..., min_length=1, max_length=50),
    body: CalculatorComputeRequest = ...,  # type: ignore[assignment]
) -> CalculatorComputeResponse:
    """
    Compute a calculator result.

    All calculators are pure functions — no AI involved. Inputs are
    validated per-calculator inside the compute function. Result may be
    optionally saved to an existing note (Phase 1: DB write). Response
    always includes the F120 disclaimer.
    """
    try:
        return calculators_service.compute(
            calculator_id, body.inputs, body.save_to_note_id
        )
    except calculators_service.CalculatorNotFoundError as exc:
        raise HTTPException(
            status_code=404,
            detail={
                "error": "calculator_not_found",
                "calculator_id": exc.calculator_id,
                "available": exc.available,
            },
        ) from exc
    except calculators_service.InvalidCalculatorInputError as exc:
        raise HTTPException(
            status_code=422,
            detail={"error": "invalid_inputs", "detail": exc.detail},
        ) from exc
