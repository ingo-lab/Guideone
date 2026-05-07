import type { ScoreDef } from './types';

/**
 * APACHE II — Acute Physiology and Chronic Health Evaluation II.
 * Knaus WA et al., Crit Care Med 1985.
 *
 * Public domain — safe per ingo_clinical spec §5.2.1.
 *
 * NOTE: Tier labels are descriptive ONLY (낮음 / 중등도 / 높음 / 매우 높음).
 * No action text per spec §2.2 medical-device avoidance.
 *
 * SIMPLIFIED MOBILE VERSION: Full APACHE II requires 12 continuous
 * physiological variables (APS), age score, and chronic health points.
 * This mobile implementation uses binary yes/no items for common
 * abnormal ranges, making it practical as a bedside checklist.
 *
 * Theoretical max = 71; practical clinical range 0–40.
 * Weights reflect simplified scoring adapted from the original paper.
 */
export const APACHE_II_DEF: ScoreDef = {
  code: 'apache-ii',
  nameKo: 'APACHE II',
  nameEn: 'Acute Physiology and Chronic Health Evaluation II',
  category: 'critical_care',
  categoryKo: '호흡·중환자',
  description: 'ICU 입실 환자 중증도 평가 (간소화 버전)',
  source: 'Knaus WA et al., Crit Care Med 1985',
  reviewedAt: null,
  relatedGuidelineUrl: 'https://www.sccm.org/',
  references: [
    'Knaus WA, Draper EA, Wagner DP, Zimmerman JE. APACHE II: a severity of disease classification system. Crit Care Med. 1985;13(10):818-829.',
  ],
  items: [
    // ── 연령 점수 (나이 그룹에서 하나만 선택) ────────────────────────────
    {
      key: 'age_75plus',
      labelKo: '연령 ≥ 75세',
      labelEn: 'Age ≥ 75',
      weight: 6,
      detailKo: '연령 그룹에서 하나만 선택',
    },
    {
      key: 'age_65_74',
      labelKo: '연령 65–74세',
      labelEn: 'Age 65–74',
      weight: 5,
      detailKo: '연령 그룹에서 하나만 선택',
    },
    {
      key: 'age_55_64',
      labelKo: '연령 55–64세',
      labelEn: 'Age 55–64',
      weight: 3,
      detailKo: '연령 그룹에서 하나만 선택',
    },
    {
      key: 'age_45_54',
      labelKo: '연령 45–54세',
      labelEn: 'Age 45–54',
      weight: 2,
      detailKo: '연령 그룹에서 하나만 선택',
    },
    // 연령 ≤44: 0점, 항목 없음
    // ── 만성 건강 점수 ────────────────────────────────────────────────────
    {
      key: 'chronic_emergency',
      labelKo: '면역 저하·만성 장기 부전 + 응급 수술',
      labelEn: 'Immunocompromised / chronic organ failure + emergency surgery',
      weight: 5,
      detailKo: '간경변·심부전·COPD·만성 신부전·면역저하 + 응급 입실',
    },
    {
      key: 'chronic_elective',
      labelKo: '면역 저하·만성 장기 부전 + 선택적 수술 또는 비수술',
      labelEn: 'Immunocompromised / chronic organ failure + elective or non-surgical',
      weight: 2,
      detailKo: '간경변·심부전·COPD·만성 신부전·면역저하 + 선택적 입실',
    },
    // ── 급성 생리 지표 (APS 간소화) ───────────────────────────────────────
    {
      key: 'temp_abnormal',
      labelKo: '체온 ≥ 39°C 또는 ≤ 33°C',
      labelEn: 'Temperature ≥ 39°C or ≤ 33°C',
      weight: 3,
      detailKo: '직장 체온 기준',
    },
    {
      key: 'map_abnormal',
      labelKo: '평균 동맥압 ≥ 130 또는 ≤ 49 mmHg',
      labelEn: 'Mean arterial pressure ≥ 130 or ≤ 49 mmHg',
      weight: 4,
      detailKo: 'MAP = (SBP + 2×DBP) / 3',
    },
    {
      key: 'hr_abnormal',
      labelKo: '심박수 ≥ 140 또는 ≤ 39 회/분',
      labelEn: 'Heart rate ≥ 140 or ≤ 39 bpm',
      weight: 4,
    },
    {
      key: 'rr_abnormal',
      labelKo: '호흡수 ≥ 35 또는 ≤ 5 회/분',
      labelEn: 'Respiratory rate ≥ 35 or ≤ 5/min',
      weight: 4,
      detailKo: '자발 호흡 또는 기계 환기 시',
    },
    {
      key: 'fio2_low_pao2',
      labelKo: 'FiO₂ < 0.5 시 PaO₂ < 70 mmHg',
      labelEn: 'Oxygenation: FiO₂ < 0.5, PaO₂ < 70 mmHg',
      weight: 3,
    },
    {
      key: 'fio2_high_aado2',
      labelKo: 'FiO₂ ≥ 0.5 시 A-aDO₂ ≥ 500',
      labelEn: 'Oxygenation: FiO₂ ≥ 0.5, A-aDO₂ ≥ 500',
      weight: 4,
    },
    {
      key: 'ph_abnormal',
      labelKo: '동맥혈 pH < 7.25 또는 ≥ 7.70',
      labelEn: 'Arterial pH < 7.25 or ≥ 7.70',
      weight: 4,
    },
    {
      key: 'sodium_abnormal',
      labelKo: '혈청 Na < 120 또는 ≥ 180 mEq/L',
      labelEn: 'Serum Na < 120 or ≥ 180 mEq/L',
      weight: 4,
    },
    {
      key: 'potassium_abnormal',
      labelKo: '혈청 K < 2.5 또는 ≥ 7.0 mEq/L',
      labelEn: 'Serum K < 2.5 or ≥ 7.0 mEq/L',
      weight: 4,
    },
    {
      key: 'creatinine_arf',
      labelKo: '혈청 크레아티닌 ≥ 3.5 mg/dL (급성 신부전)',
      labelEn: 'Creatinine ≥ 3.5 mg/dL (acute renal failure)',
      weight: 8,
      detailKo: '급성 신부전 시 점수 2배. 만성 신부전이면 점수 반감.',
    },
    {
      key: 'hematocrit_abnormal',
      labelKo: '헤마토크릿 < 20% 또는 ≥ 60%',
      labelEn: 'Hematocrit < 20% or ≥ 60%',
      weight: 4,
    },
    {
      key: 'wbc_abnormal',
      labelKo: 'WBC < 1,000 또는 ≥ 40,000 /mm³',
      labelEn: 'WBC < 1,000 or ≥ 40,000 /mm³',
      weight: 4,
    },
    {
      key: 'gcs_deficit',
      labelKo: 'GCS 감점 (15 − 실제 GCS)',
      labelEn: 'GCS: 15 minus actual GCS',
      weight: 3,
      detailKo: '정확한 GCS 감점은 GCS 계산기 참조. 여기서는 유의한 의식 저하(GCS ≤ 12) 시 선택.',
    },
  ],
  tiers: [
    {
      range: [0, 9],
      severity: 'low',
      labelKo: '낮은 위험 (APACHE II 0–9)',
    },
    {
      range: [10, 19],
      severity: 'medium',
      labelKo: '중등도 위험 (APACHE II 10–19)',
    },
    {
      range: [20, 29],
      severity: 'high',
      labelKo: '높은 위험 (APACHE II 20–29)',
    },
    {
      range: [30, 71],
      severity: 'high',
      labelKo: '매우 높은 위험 (APACHE II ≥ 30)',
    },
  ],
};
