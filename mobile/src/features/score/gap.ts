import type { ScoreDef } from './types';

/**
 * GAP Score — Glasgow Coma Scale, Age, Pressure.
 * Kondo Y et al., Crit Care 2011.
 *
 * Public domain — safe per ingo_clinical spec §5.2.1.
 * Tier labels descriptive ONLY — no action verbs per spec §2.2.
 */
export const GAP_DEF: ScoreDef = {
  code: 'gap',
  nameKo: 'GAP Score',
  nameEn: 'Glasgow Coma Scale, Age, and Systolic Blood Pressure Score',
  category: 'trauma',
  categoryKo: '외상',
  description: '외상 환자 병원 내 사망 예측 (GCS + 연령 + SBP)',
  source: 'Kondo Y et al., Crit Care 2011',
  reviewedAt: null,
  relatedGuidelineUrl: 'https://www.surgery.or.kr/',
  references: [
    'Kondo Y, Abe T, Kohshi K, et al. Revised trauma scoring system to predict in-hospital mortality in the emergency department: Glasgow Coma Scale, Age, and Systolic Blood Pressure score. Crit Care. 2011;15(4):R191.',
    'Dantas Junior W, Moreno Reyes B, Saes M, et al. Comparison of GAP and RTS scores in predicting trauma outcomes. Injury. 2020;51(11):2476-2481.',
  ],
  items: [
    // GCS — 하나 선택
    { key: 'gcs_13_15', labelKo: 'GCS 13–15', weight: 10, detailKo: 'GCS 그룹에서 하나만 선택' },
    { key: 'gcs_9_12',  labelKo: 'GCS 9–12',  weight: 8,  detailKo: 'GCS 그룹에서 하나만 선택' },
    { key: 'gcs_6_8',   labelKo: 'GCS 6–8',   weight: 6,  detailKo: 'GCS 그룹에서 하나만 선택' },
    { key: 'gcs_4_5',   labelKo: 'GCS 4–5',   weight: 4,  detailKo: 'GCS 그룹에서 하나만 선택' },
    { key: 'gcs_3',     labelKo: 'GCS 3',      weight: 2,  detailKo: 'GCS 그룹에서 하나만 선택' },
    // 연령 — 하나 선택
    { key: 'age_lt20',    labelKo: '연령 < 20세',   weight: 6, detailKo: '연령 그룹에서 하나만 선택' },
    { key: 'age_20_39',   labelKo: '연령 20–39세',  weight: 5, detailKo: '연령 그룹에서 하나만 선택' },
    { key: 'age_40_59',   labelKo: '연령 40–59세',  weight: 4, detailKo: '연령 그룹에서 하나만 선택' },
    { key: 'age_60_74',   labelKo: '연령 60–74세',  weight: 3, detailKo: '연령 그룹에서 하나만 선택' },
    { key: 'age_ge75',    labelKo: '연령 ≥ 75세',   weight: 1, detailKo: '연령 그룹에서 하나만 선택' },
    // 수축기 혈압 (mmHg) — 하나 선택
    { key: 'sbp_gt119',  labelKo: '수축기 혈압 > 119 mmHg',  weight: 6, detailKo: '혈압 그룹에서 하나만 선택' },
    { key: 'sbp_90_119', labelKo: '수축기 혈압 90–119 mmHg', weight: 4, detailKo: '혈압 그룹에서 하나만 선택' },
    { key: 'sbp_60_89',  labelKo: '수축기 혈압 60–89 mmHg',  weight: 2, detailKo: '혈압 그룹에서 하나만 선택' },
    { key: 'sbp_1_59',   labelKo: '수축기 혈압 1–59 mmHg',   weight: 1, detailKo: '혈압 그룹에서 하나만 선택' },
    { key: 'sbp_0',      labelKo: '수축기 혈압 0 mmHg',      weight: 0, detailKo: '혈압 그룹에서 하나만 선택' },
  ],
  tiers: [
    { range: [-Infinity, 10], severity: 'high',   labelKo: '높음 (GAP ≤ 10)' },
    { range: [11, 18],        severity: 'medium', labelKo: '중간 (GAP 11–18)' },
    { range: [19, Infinity],  severity: 'low',    labelKo: '낮음 (GAP ≥ 19)' },
  ],
};
