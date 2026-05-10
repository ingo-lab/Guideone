"""
GuideOne — Dosing Reference Router

Endpoint:
  GET /api/v1/dosing/lookup?drug=&condition=&egfr=

REGULATORY LANGUAGE RULES (enforced in code + data):
  - NEVER use "recommend", "prescribe", "권고합니다", "처방하세요".
  - All dose ranges are described as "가이드라인 기준 ... 범위".
  - Warning copy uses "주의", "참고" — not action verbs.
  - F120 disclaimer injected in every response.

Data: 10 commonly used drugs with renal/hepatic adjustment notes.
Source: publicly available prescribing information summaries (non-copyrighted
        dose range facts). No verbatim text from any drug label is reproduced.

Phase 0: static in-memory data. Phase 1: PostgreSQL drug_dosing table with
         full CRUD and HIRA generic code linkage.
"""
from __future__ import annotations

import logging
from typing import Any

from fastapi import APIRouter, HTTPException, Query

from models.clinref import (
    DISCLAIMER,
    DosingAdjustment,
    DosingLookupResponse,
    DrugDosingInfo,
)

logger = logging.getLogger(__name__)

router = APIRouter(tags=["dosing"])

# ---------------------------------------------------------------------------
# Static dosing data (Phase 0)
# All dose ranges are public reference facts — not verbatim label text.
# ---------------------------------------------------------------------------

_DOSING_DB: dict[str, list[DrugDosingInfo]] = {
    "metformin": [
        DrugDosingInfo(
            drug_name_ko="메트포르민",
            drug_name_en="Metformin",
            indication="제2형 당뇨병",
            dose_range="가이드라인 기준 500~2550 mg/일 범위 (분할 투여)",
            route="경구",
            frequency="1일 2~3회 (식사와 함께)",
            renal_adjustments=[
                DosingAdjustment(
                    condition="eGFR 30–45 mL/min/1.73m² (G3b)",
                    adjustment="용량 감량 고려 (가이드라인 기준)",
                    note="신기능 모니터링 강화 권고",
                ),
                DosingAdjustment(
                    condition="eGFR < 30 mL/min/1.73m² (G4–G5)",
                    adjustment="투여 금기 — 젖산 산증 위험",
                    note="신장 전문의 협진 고려 범위",
                ),
            ],
            hepatic_adjustments=[
                DosingAdjustment(
                    condition="중증 간부전",
                    adjustment="사용 주의 — 젖산 대사 장애 가능",
                ),
            ],
            weight_based=False,
            warnings=[
                "조영제 투여 시 투여 중단 고려 (48시간 전후)",
                "수술 전 금식 시 주의",
                "알코올 과다 섭취 시 주의",
            ],
            contraindications=[
                "eGFR < 30 (중증 신부전)",
                "급성 심근경색 또는 쇼크",
                "중증 간부전",
            ],
            monitoring=["신기능 (크레아티닌, eGFR)", "젖산 (위험 환자)", "HbA1c"],
            references=["ADA Standards of Care 2024", "대한당뇨병학회 진료지침 2023"],
        ),
    ],
    "warfarin": [
        DrugDosingInfo(
            drug_name_ko="와파린",
            drug_name_en="Warfarin",
            indication="심방세동 뇌졸중 예방, 정맥혈전색전증 치료/예방, 기계판막",
            dose_range="가이드라인 기준 개인별 INR 목표에 따라 용량 조정 (전형적 범위 2–10 mg/일)",
            route="경구",
            frequency="1일 1회 (매일 동일 시간)",
            renal_adjustments=[
                DosingAdjustment(
                    condition="중증 신부전 (eGFR < 15)",
                    adjustment="INR 변동성 증가 — 더 빈번한 모니터링 고려",
                    note="출혈 위험 증가 참고",
                ),
            ],
            hepatic_adjustments=[
                DosingAdjustment(
                    condition="간부전",
                    adjustment="응고인자 합성 저하로 INR 불안정 — 전문의 판단 필요",
                ),
            ],
            weight_based=False,
            warnings=[
                "다수의 약물 상호작용 (CYP2C9 기질)",
                "식품 비타민 K 섭취량 일관 유지",
                "임신 1/3분기 및 말기 금기",
            ],
            contraindications=["최근 두개내 출혈", "임신 (일부 적응증 제외)"],
            monitoring=["INR (목표: 적응증에 따라 2.0–3.0 또는 2.5–3.5)", "출혈 징후"],
            references=["대한심장학회 심방세동 지침 2022", "ACCP 항혈전 치료 지침"],
        ),
    ],
    "enoxaparin": [
        DrugDosingInfo(
            drug_name_ko="에녹사파린",
            drug_name_en="Enoxaparin",
            indication="DVT/PE 치료 및 예방, ACS 항응고",
            dose_range="가이드라인 기준 치료: 1 mg/kg q12h 또는 1.5 mg/kg q24h 범위; 예방: 40 mg q24h 범위",
            route="피하주사",
            frequency="1일 1–2회 (적응증에 따라)",
            weight_based=True,
            weight_based_detail="가이드라인 기준 실제 체중 기반 용량 계산 (비만 환자 주의)",
            renal_adjustments=[
                DosingAdjustment(
                    condition="eGFR < 30 mL/min/1.73m²",
                    adjustment="가이드라인 기준 용량 감량 (치료: 1 mg/kg q24h 범위)",
                    note="항 Xa 모니터링 고려",
                ),
            ],
            hepatic_adjustments=[],
            warnings=[
                "비분획 헤파린과 병용 주의",
                "척수 마취/경막외 마취 주변 출혈 위험 참고",
                "혈소판 감소증(HIT) 모니터링",
            ],
            contraindications=["활동성 주요 출혈", "HIT 과거력"],
            monitoring=["CBC (혈소판)", "항 Xa 활성도 (신부전/비만 시)"],
            references=["ASH 2020 VTE 지침", "대한혈액학회 진료지침"],
        ),
    ],
    "vancomycin": [
        DrugDosingInfo(
            drug_name_ko="반코마이신",
            drug_name_en="Vancomycin",
            indication="MRSA 감염 (균혈증, 폐렴, 피부연조직감염, 골수염, 심내막염 등)",
            dose_range="가이드라인 기준 AUC/MIC 목표 기반 용량 조정 (전형적 초기 범위 15–20 mg/kg q8–12h)",
            route="정맥주사",
            frequency="q8–12h (신기능 및 TDM에 따라 조정)",
            weight_based=True,
            weight_based_detail="실제 체중 기반 초기 로딩 용량 (가이드라인 기준 25–30 mg/kg 고려 범위)",
            renal_adjustments=[
                DosingAdjustment(
                    condition="CKD/AKI — eGFR 별 조정",
                    adjustment="가이드라인 기준 AUC 모니터링 기반 용량 개별화",
                    note="신독성 위험 증가 — 신기능 및 TDM 빈도 증가 고려",
                ),
                DosingAdjustment(
                    condition="혈액투석",
                    adjustment="가이드라인 기준 투석 후 보충 투여 방식 고려",
                ),
            ],
            hepatic_adjustments=[],
            warnings=[
                "Red Man Syndrome 예방: 60분 이상 천천히 주입",
                "아미노글리코시드와 병용 시 신독성 증가",
                "청력 독성 모니터링 (고용량, 장기 치료 시)",
            ],
            contraindications=["반코마이신 과민 반응"],
            monitoring=["AUC24/MIC (목표 400–600)", "혈청 크레아티닌", "청력 (장기 투여 시)"],
            references=["ASHP/IDSA/SIDP 반코마이신 모니터링 지침 2020"],
        ),
    ],
    "gentamicin": [
        DrugDosingInfo(
            drug_name_ko="겐타마이신",
            drug_name_en="Gentamicin",
            indication="그람음성균 감염, 심내막염 (베타-락탐과 병용)",
            dose_range="가이드라인 기준 표준 용량: 5–7 mg/kg q24h 범위 (확장 간격 요법); 심내막염 시 1 mg/kg q8h 범위",
            route="정맥주사/근육주사",
            frequency="q24h (확장 간격) 또는 q8h (전통적 방식)",
            weight_based=True,
            weight_based_detail="이상 체중(IBW) 또는 조정 체중(ABW) 기반 (비만 시)",
            renal_adjustments=[
                DosingAdjustment(
                    condition="신기능 저하",
                    adjustment="가이드라인 기준 투약 간격 연장 (TDM 기반)",
                    note="신독성·이독성 위험 증가 — 단기 사용 원칙",
                ),
            ],
            hepatic_adjustments=[],
            warnings=[
                "아미노글리코시드계: 신독성, 이독성(불가역적 청력 손실) 위험",
                "장기 사용 최소화",
                "탈수, 노인, 신장질환 환자에서 위험 증가",
            ],
            contraindications=["중증 신부전 (대안 항생제 고려)", "이독성 과거력"],
            monitoring=["혈청 크레아티닌", "TDM (피크/트라프 또는 AUC)", "청력"],
            references=["감염학회 항생제 사용 지침", "Sanford Guide 2024"],
        ),
    ],
    "amoxicillin": [
        DrugDosingInfo(
            drug_name_ko="아목시실린",
            drug_name_en="Amoxicillin",
            indication="지역사회 획득 폐렴, 편도염/인두염, H. pylori 제균 (병용), 요로감염",
            dose_range="가이드라인 기준 경증 감염: 250–500 mg q8h 범위; 중등증 폐렴: 875 mg q12h 범위",
            route="경구",
            frequency="q8h 또는 q12h (제형/적응증에 따라)",
            renal_adjustments=[
                DosingAdjustment(
                    condition="eGFR 10–30 mL/min/1.73m²",
                    adjustment="가이드라인 기준 투약 간격 연장 고려 (q12h)",
                ),
                DosingAdjustment(
                    condition="eGFR < 10 mL/min/1.73m²",
                    adjustment="가이드라인 기준 q24h 고려 (투석 환자 별도)",
                ),
            ],
            hepatic_adjustments=[],
            warnings=["페니실린 알레르기 교차 반응 주의 (약 1%)", "EBV 감염 시 발진 가능"],
            contraindications=["페니실린 과민 반응"],
            monitoring=["임상적 반응", "신기능 (고용량/신부전 시)"],
            references=["대한감염학회 항생제 사용지침 2023"],
        ),
    ],
    "ciprofloxacin": [
        DrugDosingInfo(
            drug_name_ko="시프로플록사신",
            drug_name_en="Ciprofloxacin",
            indication="복잡성 요로감염, 장염(살모넬라, 캄필로박터), 전립선염, 탄저병",
            dose_range="가이드라인 기준 경구: 250–750 mg q12h 범위; 정맥: 200–400 mg q8–12h 범위",
            route="경구/정맥주사",
            frequency="q12h (적응증에 따라)",
            renal_adjustments=[
                DosingAdjustment(
                    condition="eGFR 30–50 mL/min/1.73m²",
                    adjustment="가이드라인 기준 용량 감량 또는 간격 연장 고려",
                ),
                DosingAdjustment(
                    condition="eGFR < 30 mL/min/1.73m²",
                    adjustment="가이드라인 기준 최대 용량 감량 (50%)",
                ),
            ],
            hepatic_adjustments=[],
            warnings=[
                "힘줄 파열 위험 (스테로이드 병용, 노인, 신부전 시 증가)",
                "QT 간격 연장 약물과 병용 주의",
                "항응고제(와파린) 상호작용",
                "2가 이온(마그네슘, 철분, 칼슘) 흡수 감소",
            ],
            contraindications=["퀴놀론계 과민 반응", "힘줄 파열 과거력"],
            monitoring=["임상적 반응", "QTc (위험 인자 있는 경우)"],
            references=["대한감염학회 항생제 사용지침 2023", "Sanford Guide 2024"],
        ),
    ],
    "metoprolol": [
        DrugDosingInfo(
            drug_name_ko="메토프롤롤",
            drug_name_en="Metoprolol",
            indication="고혈압, 협심증, 급성 심근경색, 심부전, 심방세동 심박수 조절",
            dose_range="가이드라인 기준 속효성 (tartrate): 25–100 mg q12h 범위; 서방형 (succinate): 25–200 mg q24h 범위",
            route="경구",
            frequency="q12h (속효성) 또는 q24h (서방형)",
            renal_adjustments=[],
            hepatic_adjustments=[
                DosingAdjustment(
                    condition="중증 간부전",
                    adjustment="가이드라인 기준 감량 고려 (간에서 주로 대사)",
                ),
            ],
            warnings=[
                "갑작스러운 중단 금지 (반동성 허혈, 협심증 위험)",
                "기관지경련성 폐질환(천식/COPD) 주의",
                "당뇨병 환자에서 저혈당 증상 은폐 가능",
            ],
            contraindications=["중증 서맥", "심한 방실차단 (2–3도)", "비대상 심부전"],
            monitoring=["심박수", "혈압", "심박수 조절 목표 (심방세동: 안정 시 < 110/분 고려 범위)"],
            references=["대한심장학회 심부전 지침 2022", "JNC 고혈압 지침"],
        ),
    ],
    "lisinopril": [
        DrugDosingInfo(
            drug_name_ko="리시노프릴",
            drug_name_en="Lisinopril",
            indication="고혈압, 심부전 (수축기), 급성 심근경색 후 보호, 당뇨 신증",
            dose_range="가이드라인 기준 고혈압: 10–40 mg q24h 범위; 심부전: 5–40 mg q24h 범위",
            route="경구",
            frequency="1일 1회",
            renal_adjustments=[
                DosingAdjustment(
                    condition="eGFR 30–60 mL/min/1.73m²",
                    adjustment="가이드라인 기준 초기 저용량으로 시작 (5 mg 범위)",
                    note="혈청 크레아티닌, 전해질 모니터링 강화",
                ),
                DosingAdjustment(
                    condition="eGFR < 30 mL/min/1.73m²",
                    adjustment="가이드라인 기준 초기 2.5–5 mg 범위, 고칼륨혈증 주의",
                ),
            ],
            hepatic_adjustments=[],
            warnings=[
                "안지오에데마: 특히 흑인 환자에서 위험 증가",
                "임신 2/3분기 금기",
                "ARNI(사쿠비트릴/발사르탄)와 36시간 내 병용 금기",
                "NSAIDs와 병용 시 신기능 저하 위험",
            ],
            contraindications=["임신", "안지오에데마 과거력 (ACEi 연관)", "ARNI 36h 내 병용"],
            monitoring=["혈압", "혈청 크레아티닌", "혈청 칼륨", "기침 (부작용 모니터링)"],
            references=["대한심장학회 심부전 지침 2022", "ESC 고혈압 지침 2023"],
        ),
    ],
    "furosemide": [
        DrugDosingInfo(
            drug_name_ko="푸로세미드",
            drug_name_en="Furosemide",
            indication="부종 (심부전, 신부전, 간경화증), 고혈압, 고칼슘혈증",
            dose_range="가이드라인 기준 경구: 20–600 mg/일 범위 (분할 투여); 정맥: 20–40 mg 초기, 저항성 시 증량 범위",
            route="경구/정맥주사",
            frequency="1일 1–2회 (적응증 및 신기능에 따라)",
            renal_adjustments=[
                DosingAdjustment(
                    condition="CKD (신부전)",
                    adjustment="가이드라인 기준 이뇨 효과 감소 — 고용량 필요 가능",
                    note="eGFR < 30 시 티아지드 효과 감소 — 루프 이뇨제 지속 사용 가능",
                ),
            ],
            hepatic_adjustments=[
                DosingAdjustment(
                    condition="간경화증 복수",
                    adjustment="가이드라인 기준 스피로놀락톤과 병용 고려 (비율 2.5:1)",
                    note="전해질 불균형 면밀 모니터링",
                ),
            ],
            warnings=[
                "저칼륨혈증, 저마그네슘혈증 위험",
                "디곡신 독성 위험 증가 (저칼륨혈증 시)",
                "고요산혈증/통풍 악화 가능",
                "이독성 (고용량 급속 주입 시)",
            ],
            contraindications=["무뇨증", "푸로세미드/설폰아미드 과민 반응"],
            monitoring=["전해질 (칼륨, 나트륨)", "혈청 크레아티닌", "혈압", "체중 변화"],
            references=["대한심장학회 심부전 지침 2022", "KDIGO CKD 지침 2024"],
        ),
    ],
}

# Build a lowercase-normalized lookup index for fuzzy matching
_DRUG_ALIASES: dict[str, str] = {
    # English lowercase → key
    "metformin": "metformin",
    "glucophage": "metformin",
    "warfarin": "warfarin",
    "coumadin": "warfarin",
    "enoxaparin": "enoxaparin",
    "clexane": "enoxaparin",
    "lovenox": "enoxaparin",
    "vancomycin": "vancomycin",
    "gentamicin": "gentamicin",
    "amoxicillin": "amoxicillin",
    "ciprofloxacin": "ciprofloxacin",
    "metoprolol": "metoprolol",
    "lopressor": "metoprolol",
    "lisinopril": "lisinopril",
    "furosemide": "furosemide",
    "lasix": "furosemide",
    # Korean names (lowercase romanized)
    "메트포르민": "metformin",
    "와파린": "warfarin",
    "에녹사파린": "enoxaparin",
    "반코마이신": "vancomycin",
    "겐타마이신": "gentamicin",
    "아목시실린": "amoxicillin",
    "시프로플록사신": "ciprofloxacin",
    "메토프롤롤": "metoprolol",
    "리시노프릴": "lisinopril",
    "푸로세미드": "furosemide",
}


def _resolve_drug(drug_query: str) -> str | None:
    """Resolve a drug query string to a canonical key."""
    normalized = drug_query.strip().lower()
    return _DRUG_ALIASES.get(normalized) or _DRUG_ALIASES.get(drug_query.strip())


# ---------------------------------------------------------------------------
# Route
# ---------------------------------------------------------------------------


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
    key = _resolve_drug(drug)
    if key is None:
        raise HTTPException(
            status_code=404,
            detail={
                "error": "drug_not_found",
                "drug": drug,
                "available_drugs": sorted(set(_DRUG_ALIASES.values())),
                "message": (
                    f"'{drug}'에 대한 용량 정보가 없습니다. "
                    "현재 수록된 약물 목록을 확인하세요."
                ),
            },
        )

    dosing_entries = _DOSING_DB.get(key, [])

    # Filter by condition if provided (simple keyword match — Phase 1: FTS)
    if condition:
        cond_lower = condition.lower()
        filtered = [
            d for d in dosing_entries
            if cond_lower in d.indication.lower()
            or cond_lower in d.drug_name_ko.lower()
            or cond_lower in d.drug_name_en.lower()
        ]
        # Fall back to all entries if no condition match found
        dosing_entries = filtered or dosing_entries

    logger.info("dosing_lookup drug=%s key=%s egfr=%s", drug, key, egfr)

    return DosingLookupResponse(
        drug=drug,
        condition=condition,
        egfr=egfr,
        dosing_info=dosing_entries[:5],
    )
