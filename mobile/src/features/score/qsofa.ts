import type { ScoreDef } from './types';

/**
 * qSOFA — quick Sepsis-related Organ Failure Assessment.
 * Singer M et al., JAMA 2016 (Sepsis-3 definitions).
 *
 * 3 항목, 각 +1. ICU 외 환경에서 패혈증 사망 위험 빠르게 선별.
 *
 * ★ DRAFT — Darren 의학 검수 필요.
 */
export const QSOFA_DEF: ScoreDef = {
  code: 'qsofa',
  nameKo: 'qSOFA',
  nameEn: 'quick Sepsis-related Organ Failure Assessment',
  category: 'critical_care',
  categoryKo: '호흡·중환자',
  description: 'ICU 외 환경 패혈증 빠른 선별',
  source: 'Singer M et al., JAMA 2016 (Sepsis-3)',
  reviewedAt: null,
  items: [
    {
      key: 'rr_22',
      labelKo: '호흡수 ≥ 22 회/분',
      labelEn: 'Respiratory rate ≥ 22/min',
      weight: 1,
    },
    {
      key: 'altered_mentation',
      labelKo: '의식 변화 (GCS < 15)',
      labelEn: 'Altered mentation (GCS < 15)',
      detailKo: '평소와 다른 의식 상태',
      weight: 1,
    },
    {
      key: 'sbp_100',
      labelKo: '수축기 혈압 ≤ 100 mmHg',
      labelEn: 'Systolic BP ≤ 100 mmHg',
      weight: 1,
    },
  ],
  tiers: [
    {
      range: [0, 1],
      severity: 'low',
      labelKo: '낮음',
      recommendationKo: 'qSOFA 음성. 그러나 임상적 의심 있으면 SOFA / lactate 추가 평가.',
    },
    {
      range: [2, 3],
      severity: 'high',
      labelKo: '높음',
      recommendationKo: 'qSOFA 양성 — 패혈증 의심. lactate · 혈액배양 · 광범위 항생제 1시간 내 시작.',
    },
  ],
};
