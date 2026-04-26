import type { ScoreDef } from './types';

/**
 * CURB-65 — community-acquired pneumonia severity score.
 * Lim WS et al., Thorax 2003.
 *
 * 5 항목, 각 +1. 외래·입원·ICU 결정에 사용.
 *
 * ★ DRAFT — Darren 의학 검수 필요.
 */
export const CURB65_DEF: ScoreDef = {
  code: 'curb-65',
  nameKo: 'CURB-65',
  nameEn: 'CURB-65',
  category: 'critical_care',
  categoryKo: '호흡·중환자',
  description: '지역사회 폐렴 중증도 평가',
  source: 'Lim WS et al., Thorax 2003',
  reviewedAt: null,
  items: [
    {
      key: 'confusion',
      labelKo: '의식 변화 (Confusion)',
      labelEn: 'Confusion (new)',
      detailKo: '신규 발생한 인지 장애 / 지남력 상실',
      weight: 1,
    },
    {
      key: 'urea_19',
      labelKo: 'Urea (BUN) > 19 mg/dL',
      labelEn: 'BUN > 19 mg/dL (>7 mmol/L)',
      weight: 1,
    },
    {
      key: 'rr_30',
      labelKo: '호흡수 ≥ 30 회/분',
      labelEn: 'Respiratory rate ≥ 30/min',
      weight: 1,
    },
    {
      key: 'bp_low',
      labelKo: '저혈압 (SBP < 90 또는 DBP ≤ 60)',
      labelEn: 'BP: SBP < 90 OR DBP ≤ 60',
      weight: 1,
    },
    {
      key: 'age_65',
      labelKo: '65세 이상',
      labelEn: 'Age ≥ 65',
      weight: 1,
    },
  ],
  tiers: [
    {
      range: [0, 1],
      severity: 'low',
      probabilityPct: 1.5,
      labelKo: '낮음',
      recommendationKo: '외래 치료 고려. 30일 사망률 낮음 (~1.5%).',
    },
    {
      range: [2, 2],
      severity: 'medium',
      probabilityPct: 9,
      labelKo: '중간',
      recommendationKo: '입원 고려 (~9% 사망률). 단기 경과관찰 가능.',
    },
    {
      range: [3, 5],
      severity: 'high',
      probabilityPct: 22,
      labelKo: '높음',
      recommendationKo: '입원 + ICU 평가 권고 (~22% 사망률).',
    },
  ],
};
