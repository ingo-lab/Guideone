"""
GuideOne — Calculator metadata registry (static data).

Split out of services/calculators_service.py purely to respect the
per-file line budget (Round M1 service-layer extraction). No logic here —
just the parameter/label metadata surfaced by GET /api/v1/calculators/.
"""
from __future__ import annotations

from models.clinref import CalculatorMeta

CALCULATORS: dict[str, CalculatorMeta] = {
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
