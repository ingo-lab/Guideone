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
    // GCS — 합계(3–15)를 그대로 더함, 하나 선택
    { key: 'gcs_15', labelKo: 'GCS 15', weight: 15, detailKo: 'GCS 그룹에서 하나만 선택' },
    { key: 'gcs_14', labelKo: 'GCS 14', weight: 14, detailKo: 'GCS 그룹에서 하나만 선택' },
    { key: 'gcs_13', labelKo: 'GCS 13', weight: 13, detailKo: 'GCS 그룹에서 하나만 선택' },
    { key: 'gcs_12', labelKo: 'GCS 12', weight: 12, detailKo: 'GCS 그룹에서 하나만 선택' },
    { key: 'gcs_11', labelKo: 'GCS 11', weight: 11, detailKo: 'GCS 그룹에서 하나만 선택' },
    { key: 'gcs_10', labelKo: 'GCS 10', weight: 10, detailKo: 'GCS 그룹에서 하나만 선택' },
    { key: 'gcs_9',  labelKo: 'GCS 9',  weight: 9,  detailKo: 'GCS 그룹에서 하나만 선택' },
    { key: 'gcs_8',  labelKo: 'GCS 8',  weight: 8,  detailKo: 'GCS 그룹에서 하나만 선택' },
    { key: 'gcs_7',  labelKo: 'GCS 7',  weight: 7,  detailKo: 'GCS 그룹에서 하나만 선택' },
    { key: 'gcs_6',  labelKo: 'GCS 6',  weight: 6,  detailKo: 'GCS 그룹에서 하나만 선택' },
    { key: 'gcs_5',  labelKo: 'GCS 5',  weight: 5,  detailKo: 'GCS 그룹에서 하나만 선택' },
    { key: 'gcs_4',  labelKo: 'GCS 4',  weight: 4,  detailKo: 'GCS 그룹에서 하나만 선택' },
    { key: 'gcs_3',  labelKo: 'GCS 3',  weight: 3,  detailKo: 'GCS 그룹에서 하나만 선택' },
    // 연령 — 하나 선택
    { key: 'age_lt60', labelKo: '연령 < 60세', weight: 3, detailKo: '연령 그룹에서 하나만 선택' },
    { key: 'age_ge60', labelKo: '연령 ≥ 60세', weight: 0, detailKo: '연령 그룹에서 하나만 선택' },
    // 수축기 혈압 (mmHg) — 하나 선택
    { key: 'sbp_gt120',  labelKo: '수축기 혈압 > 120 mmHg',  weight: 6, detailKo: '혈압 그룹에서 하나만 선택' },
    { key: 'sbp_60_120', labelKo: '수축기 혈압 60–120 mmHg', weight: 4, detailKo: '혈압 그룹에서 하나만 선택' },
    { key: 'sbp_lt60',   labelKo: '수축기 혈압 < 60 mmHg',   weight: 0, detailKo: '혈압 그룹에서 하나만 선택' },
  ],
  tiers: [
    { range: [-Infinity, 10], severity: 'high',   labelKo: '높음 (GAP ≤ 10)' },
    { range: [11, 18],        severity: 'medium', labelKo: '중간 (GAP 11–18)' },
    { range: [19, Infinity],  severity: 'low',    labelKo: '낮음 (GAP ≥ 19)' },
  ],
};
