"""
GuideOne — Calculators Router

Endpoints:
  GET  /api/v1/calculators/            — List available calculators
  POST /api/v1/calculators/{id}/compute — Compute result

Calculators (pure Python, no AI):
  cha2ds2vasc — Stroke risk in non-valvular AF
  meld        — Model for End-Stage Liver Disease (MELD-Na)
  egfr_ckdepi — eGFR by CKD-EPI 2021 (creatinine)
  wells_dvt   — Wells DVT clinical prediction score
  qsofa       — Quick SOFA (sepsis screening)

All calculators are pure functions that accept typed inputs and return a score
with interpretation. No AI is involved. The disclaimer (F120) is still included
in every response as this is a clinical tool.

Phase 0: Logs are stored in-memory. Phase 1: INSERT into calculator_logs table.
"""
from __future__ import annotations

import logging
import math
import uuid
from typing import Any

from fastapi import APIRouter, HTTPException, Path

from models.clinref import (
    CalculatorComputeRequest,
    CalculatorComputeResponse,
    CalculatorListResponse,
    CalculatorMeta,
    CalculatorResult,
)

logger = logging.getLogger(__name__)

router = APIRouter(tags=["calculators"])

# In-memory log store (Phase 0 stub)
_calc_logs: list[dict[str, Any]] = []

# ---------------------------------------------------------------------------
# Calculator metadata registry
# ---------------------------------------------------------------------------

_CALCULATORS: dict[str, CalculatorMeta] = {
    "cha2ds2vasc": CalculatorMeta(
        id="cha2ds2vasc",
        name_ko="CHA₂DS₂-VASc 점수",
        name_en="CHA2DS2-VASc Score",
        description_ko="비판막성 심방세동에서 뇌졸중 위험도 평가. 가이드라인 기준 항응고 요법 적응증 참고용.",
        specialty="cardiology",
        parameters=[
            {"name": "chf", "type": "boolean", "label_ko": "울혈성 심부전", "points": 1},
            {"name": "hypertension", "type": "boolean", "label_ko": "고혈압", "points": 1},
            {"name": "age_gte75", "type": "boolean", "label_ko": "나이 ≥ 75세", "points": 2},
            {"name": "diabetes", "type": "boolean", "label_ko": "당뇨병", "points": 1},
            {"name": "stroke_tia", "type": "boolean", "label_ko": "뇌졸중/TIA/혈전색전증 과거력", "points": 2},
            {"name": "vascular_disease", "type": "boolean", "label_ko": "혈관 질환 (심근경색, 말초동맥질환, 대동맥 플라크)", "points": 1},
            {"name": "age_65_74", "type": "boolean", "label_ko": "나이 65–74세", "points": 1},
            {"name": "female", "type": "boolean", "label_ko": "여성", "points": 1},
        ],
    ),
    "meld": CalculatorMeta(
        id="meld",
        name_ko="MELD-Na 점수",
        name_en="MELD-Na Score",
        description_ko="말기 간질환 중증도 평가. 간이식 대기 우선순위 참고용 점수.",
        specialty="hepatology",
        parameters=[
            {"name": "creatinine", "type": "number", "label_ko": "크레아티닌 (mg/dL)", "min": 0.1, "max": 40},
            {"name": "bilirubin", "type": "number", "label_ko": "총 빌리루빈 (mg/dL)", "min": 0.1, "max": 100},
            {"name": "inr", "type": "number", "label_ko": "INR", "min": 0.5, "max": 20},
            {"name": "sodium", "type": "number", "label_ko": "나트륨 (mEq/L)", "min": 100, "max": 200},
        ],
    ),
    "egfr_ckdepi": CalculatorMeta(
        id="egfr_ckdepi",
        name_ko="eGFR (CKD-EPI 2021)",
        name_en="eGFR CKD-EPI 2021 Creatinine",
        description_ko="CKD-EPI 2021 공식 (인종 계수 없음) 기반 사구체 여과율 추정.",
        specialty="nephrology",
        parameters=[
            {"name": "creatinine", "type": "number", "label_ko": "혈청 크레아티닌 (mg/dL)", "min": 0.1, "max": 30},
            {"name": "age", "type": "integer", "label_ko": "나이 (세)", "min": 18, "max": 120},
            {"name": "female", "type": "boolean", "label_ko": "여성 여부"},
        ],
    ),
    "wells_dvt": CalculatorMeta(
        id="wells_dvt",
        name_ko="Wells DVT 점수",
        name_en="Wells Score for DVT",
        description_ko="하지 심부정맥혈전증 사전 검사 확률 평가 (Wells DVT 기준).",
        specialty="vascular",
        parameters=[
            {"name": "active_cancer", "type": "boolean", "label_ko": "활동성 암 (치료 중 또는 6개월 내 완치)", "points": 1},
            {"name": "paralysis_plaster", "type": "boolean", "label_ko": "하지 마비, 부전마비, 또는 최근 석고붕대", "points": 1},
            {"name": "bedridden_gt3d", "type": "boolean", "label_ko": "최근 3일 이상 침상 안정 또는 12주 내 수술", "points": 1},
            {"name": "tenderness", "type": "boolean", "label_ko": "심부정맥 분포 따라 국소 압통", "points": 1},
            {"name": "entire_leg_swollen", "type": "boolean", "label_ko": "전체 하지 부종", "points": 1},
            {"name": "calf_swelling_gt3cm", "type": "boolean", "label_ko": "종아리 증가 > 3cm (비증상 측 대비)", "points": 1},
            {"name": "pitting_edema", "type": "boolean", "label_ko": "증상 있는 하지에만 함요부종 (pitting edema)", "points": 1},
            {"name": "collateral_veins", "type": "boolean", "label_ko": "표재 측부 정맥 발달 (정맥류 아님)", "points": 1},
            {"name": "prev_dvt", "type": "boolean", "label_ko": "심부정맥혈전증 과거력", "points": 1},
            {"name": "alt_dx_likely", "type": "boolean", "label_ko": "DVT 외 다른 진단이 동등하게 또는 더 가능함", "points": -2},
        ],
    ),
    "qsofa": CalculatorMeta(
        id="qsofa",
        name_ko="qSOFA 점수",
        name_en="Quick SOFA (qSOFA)",
        description_ko="감염 의심 환자에서 패혈증 고위험 선별. qSOFA ≥ 2점은 ICU 입원 및 예후 불량 위험 참고용.",
        specialty="critical_care",
        parameters=[
            {"name": "altered_mentation", "type": "boolean", "label_ko": "의식 변화 (GCS < 15)", "points": 1},
            {"name": "rr_gte22", "type": "boolean", "label_ko": "호흡수 ≥ 22회/분", "points": 1},
            {"name": "sbp_lte100", "type": "boolean", "label_ko": "수축기 혈압 ≤ 100 mmHg", "points": 1},
        ],
    ),
}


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
    # Alias: htn → hypertension
    if "htn" in out and "hypertension" not in out:
        out["hypertension"] = out.pop("htn")
    # Alias: stroke → stroke_tia
    if "stroke" in out and "stroke_tia" not in out:
        out["stroke_tia"] = out.pop("stroke")
    # Alias: vascular → vascular_disease
    if "vascular" in out and "vascular_disease" not in out:
        out["vascular_disease"] = out.pop("vascular")
    # Alias: sex string → female boolean
    if "sex" in out and "female" not in out:
        sex_val = str(out.pop("sex")).strip().lower()
        out["female"] = sex_val in ("f", "female")
    # Derive age_gte75 / age_65_74 from numeric age if provided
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

    # Female modifier: female alone (score=1) does not increase stroke risk
    # in most guidelines; reflected in interpretation only
    if score == 0:
        interp = "저위험 — 항응고 요법 가이드라인 기준 범위 해당 없음"
        tier = "low"
    elif score == 1:
        # Check if the sole point is from female sex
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

    # Clamp values per UNOS specification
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
    # Accept creatinine_mg_dl as alias for creatinine
    cr_raw = inputs.get("creatinine") if "creatinine" in inputs else inputs.get("creatinine_mg_dl")
    cr = float(cr_raw) if cr_raw is not None else 1.0
    age = int(inputs.get("age", 40))
    # Accept sex string ("M"/"F") as alias for female boolean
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
# Routes
# ---------------------------------------------------------------------------


@router.get("/", response_model=CalculatorListResponse)
def list_calculators() -> CalculatorListResponse:
    """Return metadata for all available calculators."""
    return CalculatorListResponse(calculators=list(_CALCULATORS.values()))


@router.post("/{calculator_id}/compute", response_model=CalculatorComputeResponse)
def compute_calculator(
    calculator_id: str = Path(..., min_length=1, max_length=50),
    body: CalculatorComputeRequest = ...,  # type: ignore[assignment]
) -> CalculatorComputeResponse:
    """
    Compute a calculator result.

    All calculators are pure functions — no AI involved.
    Inputs are validated per-calculator inside the compute function.
    Result may be optionally saved to an existing note (Phase 1: DB write).
    Response always includes the F120 disclaimer.
    """
    if calculator_id not in _COMPUTE_FNS:
        raise HTTPException(
            status_code=404,
            detail={
                "error": "calculator_not_found",
                "calculator_id": calculator_id,
                "available": list(_COMPUTE_FNS.keys()),
            },
        )

    compute_fn = _COMPUTE_FNS[calculator_id]
    try:
        result = compute_fn(body.inputs)
    except (ValueError, KeyError, TypeError, ZeroDivisionError) as exc:
        raise HTTPException(
            status_code=422,
            detail={"error": "invalid_inputs", "detail": str(exc)},
        )

    log_id = str(uuid.uuid4())
    _calc_logs.append({
        "log_id": log_id,
        "calculator_id": calculator_id,
        "inputs": body.inputs,
        "result": result.model_dump(),
        "note_id": body.save_to_note_id,
    })

    logger.info(
        "calculator_compute id=%s score=%s tier=%s",
        calculator_id,
        result.score,
        result.risk_tier,
    )

    return CalculatorComputeResponse(
        calculator_id=calculator_id,
        inputs=body.inputs,
        result=result,
        log_id=log_id,
    )
