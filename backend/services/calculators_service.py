"""
GuideOne — Calculators Service

Pure business logic for clinical score calculators, extracted from
routers/calculators.py (Round M1 service-layer extraction — see
docs/SPEC_MCP_API.md §4-5). No FastAPI types here: callers (routers,
future MCP tools) translate the domain exceptions below into their own
transport-specific errors.

Calculators (pure Python, no AI):
  cha2ds2vasc — Stroke risk in non-valvular AF
  meld        — Model for End-Stage Liver Disease (MELD-Na)
  egfr_ckdepi — eGFR by CKD-EPI 2021 (creatinine)
  wells_dvt   — Wells DVT clinical prediction score
  qsofa       — Quick SOFA (sepsis screening)

Phase 0: computation logs are stored in-memory. Phase 1: INSERT into
calculator_logs table.
"""
from __future__ import annotations

import logging
import math
import uuid
from typing import Any

from models.clinref import (
    CalculatorComputeResponse,
    CalculatorMeta,
    CalculatorResult,
)
from services.calculators_data import CALCULATORS

logger = logging.getLogger(__name__)

# In-memory log store (Phase 0 stub)
_calc_logs: list[dict[str, Any]] = []


# ---------------------------------------------------------------------------
# Domain exceptions — routers/MCP tools translate these to transport errors.
# ---------------------------------------------------------------------------


class CalculatorNotFoundError(Exception):
    """Raised when `calculator_id` is not a registered calculator."""

    def __init__(self, calculator_id: str, available: list[str]) -> None:
        self.calculator_id = calculator_id
        self.available = available
        super().__init__(f"calculator not found: {calculator_id}")


class InvalidCalculatorInputError(Exception):
    """Raised when a calculator's compute function rejects its inputs."""

    def __init__(self, detail: str) -> None:
        self.detail = detail
        super().__init__(detail)


# ---------------------------------------------------------------------------
# Pure calculator functions
# ---------------------------------------------------------------------------


def _normalize_cha2ds2vasc(inputs: dict[str, Any]) -> dict[str, Any]:
    """Accept common field aliases so callers don't need to memorise exact names.

    Canonical names → aliases accepted:
      hypertension  ← htn, hypertension
      stroke_tia    ← stroke, stroke_tia
      vascular_disease ← vascular, vascular_disease
      female        ← sex="F"|"f"|"female", female=True
      age_gte75     ← age >= 75 (when age is supplied as a number)
      age_65_74     ← 65 <= age < 75 (derived from numeric age)
    """
    out = dict(inputs)
    if "htn" in out and "hypertension" not in out:
        out["hypertension"] = out.pop("htn")
    if "stroke" in out and "stroke_tia" not in out:
        out["stroke_tia"] = out.pop("stroke")
    if "vascular" in out and "vascular_disease" not in out:
        out["vascular_disease"] = out.pop("vascular")
    if "sex" in out and "female" not in out:
        sex_val = str(out.pop("sex")).strip().lower()
        out["female"] = sex_val in ("f", "female")
    if "age" in out:
        age_val = int(out["age"])
        if "age_gte75" not in out:
            out["age_gte75"] = age_val >= 75
        if "age_65_74" not in out:
            out["age_65_74"] = 65 <= age_val < 75
    return out


def _compute_cha2ds2vasc(inputs: dict[str, Any]) -> CalculatorResult:
    inputs = _normalize_cha2ds2vasc(inputs)
    fields = ["chf", "hypertension", "age_gte75", "diabetes", "stroke_tia",
              "vascular_disease", "age_65_74", "female"]
    weights = [1, 1, 2, 1, 2, 1, 1, 1]

    score = 0
    for field, weight in zip(fields, weights):
        if inputs.get(field):
            score += weight

    if score == 0:
        interp = "저위험 — 항응고 요법 가이드라인 기준 범위 해당 없음"
        tier = "low"
    elif score == 1:
        female_only = inputs.get("female") and score == 1
        if female_only:
            interp = "저위험 (여성 단독 점수) — 가이드라인 기준 범위 재확인 필요"
            tier = "low"
        else:
            interp = "중등도 위험 — 가이드라인에 따라 항응고 요법 고려 범위"
            tier = "moderate"
    else:
        interp = f"고위험 (점수 {score}) — 가이드라인 기준 항응고 요법 범위 해당"
        tier = "high"

    return CalculatorResult(
        score=score,
        interpretation=interp,
        risk_tier=tier,
        detail={"max_score": 9},
    )


def _compute_meld(inputs: dict[str, Any]) -> CalculatorResult:
    """MELD-Na calculation per UNOS 2022 formula."""
    cr = float(inputs.get("creatinine", 1.0))
    bili = float(inputs.get("bilirubin", 1.0))
    inr = float(inputs.get("inr", 1.0))
    na = float(inputs.get("sodium", 137.0))

    cr = max(1.0, min(cr, 4.0))
    bili = max(1.0, bili)
    inr = max(1.0, inr)
    na = max(125.0, min(na, 137.0))

    meld = (
        4.562 * math.log(inr)
        + 11.20 * math.log(cr)
        + 9.574 * math.log(bili)
        + 6.43
    )
    meld_na = meld - na - (0.025 * meld * (140 - na)) + 140
    score = round(min(max(meld_na, 6), 40), 1)

    if score < 10:
        tier, interp = "low", "간질환 중증도 낮음"
    elif score < 20:
        tier, interp = "moderate", "간질환 중등도 — 가이드라인 기준 간이식 대기 등록 고려 범위"
    elif score < 30:
        tier, interp = "high", "간질환 중증 — 가이드라인 기준 간이식 우선 범위"
    else:
        tier, interp = "very_high", "간질환 매우 중증 (점수 ≥ 30) — 긴급 간이식 고려 범위"

    return CalculatorResult(
        score=score,
        interpretation=interp,
        risk_tier=tier,
        detail={"formula": "MELD-Na (UNOS 2022)", "meld_raw": round(meld, 1)},
    )


def _compute_egfr_ckdepi(inputs: dict[str, Any]) -> CalculatorResult:
    """CKD-EPI 2021 creatinine equation (race-free)."""
    cr_raw = inputs.get("creatinine") if "creatinine" in inputs else inputs.get("creatinine_mg_dl")
    cr = float(cr_raw) if cr_raw is not None else 1.0
    age = int(inputs.get("age", 40))
    if "female" in inputs:
        female = bool(inputs["female"])
    elif "sex" in inputs:
        female = str(inputs["sex"]).strip().lower() in ("f", "female")
    else:
        female = False

    kappa = 0.7 if female else 0.9
    alpha = -0.241 if female else -0.302
    sex_factor = 1.012 if female else 1.0

    cr_kappa = cr / kappa
    egfr = (
        142
        * (min(cr_kappa, 1.0) ** alpha)
        * (max(cr_kappa, 1.0) ** -1.200)
        * (0.9938 ** age)
        * sex_factor
    )
    egfr = round(egfr, 1)

    if egfr >= 90:
        tier, interp, ckd_stage = "g1", "정상 또는 경도 증가", "G1"
    elif egfr >= 60:
        tier, interp, ckd_stage = "g2", "경도 감소", "G2"
    elif egfr >= 45:
        tier, interp, ckd_stage = "g3a", "경도~중등도 감소", "G3a"
    elif egfr >= 30:
        tier, interp, ckd_stage = "g3b", "중등도~중증 감소", "G3b"
    elif egfr >= 15:
        tier, interp, ckd_stage = "g4", "중증 감소 — 신장 전문의 협진 범위", "G4"
    else:
        tier, interp, ckd_stage = "g5", "신부전 (eGFR < 15) — 신대체요법 고려 범위", "G5"

    return CalculatorResult(
        score=egfr,
        interpretation=f"CKD 단계 {ckd_stage}: {interp}",
        risk_tier=tier,
        detail={
            "ckd_stage": ckd_stage,
            "unit": "mL/min/1.73m²",
            "formula": "CKD-EPI 2021 (race-free)",
        },
    )


def _compute_wells_dvt(inputs: dict[str, Any]) -> CalculatorResult:
    bool_fields = [
        "active_cancer", "paralysis_plaster", "bedridden_gt3d", "tenderness",
        "entire_leg_swollen", "calf_swelling_gt3cm", "pitting_edema",
        "collateral_veins", "prev_dvt",
    ]
    score = sum(1 for f in bool_fields if inputs.get(f))
    if inputs.get("alt_dx_likely"):
        score -= 2

    if score <= 0:
        tier = "low"
        interp = "저위험 (Wells ≤ 0) — D-dimer 선행 검사 후 음성 시 DVT 가능성 낮음"
    elif score <= 2:
        tier = "moderate"
        interp = f"중등도 위험 (Wells {score}) — 가이드라인 기준 D-dimer 또는 영상 검사 범위"
    else:
        tier = "high"
        interp = f"고위험 (Wells {score}) — 가이드라인 기준 영상 검사(초음파) 우선 범위"

    return CalculatorResult(
        score=score,
        interpretation=interp,
        risk_tier=tier,
        detail={"reference": "Wells PS, et al. Lancet 1997"},
    )


def _compute_qsofa(inputs: dict[str, Any]) -> CalculatorResult:
    fields = ["altered_mentation", "rr_gte22", "sbp_lte100"]
    score = sum(1 for f in fields if inputs.get(f))

    if score < 2:
        tier, interp = "low", f"저위험 (qSOFA {score}/3) — 패혈증 고위험 기준 미충족"
    else:
        tier, interp = "high", (
            f"고위험 (qSOFA {score}/3) — 패혈증 고위험 선별 양성. "
            "가이드라인 기준 전신 평가(SOFA, 혈액 배양, 항생제) 고려 범위"
        )

    return CalculatorResult(
        score=score,
        interpretation=interp,
        risk_tier=tier,
        detail={"max_score": 3, "reference": "Singer M, et al. JAMA 2016"},
    )


_COMPUTE_FNS = {
    "cha2ds2vasc": _compute_cha2ds2vasc,
    "meld": _compute_meld,
    "egfr_ckdepi": _compute_egfr_ckdepi,
    "wells_dvt": _compute_wells_dvt,
    "qsofa": _compute_qsofa,
}


# ---------------------------------------------------------------------------
# Public service API
# ---------------------------------------------------------------------------


def list_calculators() -> list[CalculatorMeta]:
    """Return metadata for all available calculators."""
    return list(CALCULATORS.values())


def compute(
    calculator_id: str,
    inputs: dict[str, Any],
    save_to_note_id: str | None = None,
) -> CalculatorComputeResponse:
    """
    Compute a calculator result.

    All calculators are pure functions — no AI involved. Inputs are
    validated per-calculator inside the compute function. Raises
    CalculatorNotFoundError / InvalidCalculatorInputError on failure —
    callers translate these to transport-specific errors (e.g. HTTP 404/422).
    """
    if calculator_id not in _COMPUTE_FNS:
        raise CalculatorNotFoundError(calculator_id, available=list(_COMPUTE_FNS.keys()))

    compute_fn = _COMPUTE_FNS[calculator_id]
    try:
        result = compute_fn(inputs)
    except (ValueError, KeyError, TypeError, ZeroDivisionError) as exc:
        raise InvalidCalculatorInputError(str(exc)) from exc

    log_id = str(uuid.uuid4())
    _calc_logs.append({
        "log_id": log_id,
        "calculator_id": calculator_id,
        "inputs": inputs,
        "result": result.model_dump(),
        "note_id": save_to_note_id,
    })

    logger.info(
        "calculator_compute id=%s score=%s tier=%s",
        calculator_id,
        result.score,
        result.risk_tier,
    )

    return CalculatorComputeResponse(
        calculator_id=calculator_id,
        inputs=inputs,
        result=result,
        log_id=log_id,
    )
