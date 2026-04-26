import type { ScoreDef } from './types';

/**
 * Wells Score for DVT.
 * Wells PS et al., Lancet 1997 / 2003 simplification.
 *
 * ★ DRAFT — 출시 전 Darren 의학 검수 필요.
 */
export const WELLS_DVT_DEF: ScoreDef = {
  code: 'wells-dvt',
  nameKo: 'Wells Score (DVT)',
  nameEn: 'Wells Score for DVT',
  category: 'cardiovascular',
  categoryKo: '심혈관',
  description: '심부정맥혈전증 사전 확률 평가',
  source: 'Wells PS et al., Lancet 1997 (2003 simplification)',
  reviewedAt: null,
  items: [
    {
      key: 'active_cancer',
      labelKo: '활동성 암',
      labelEn: 'Active cancer',
      detailKo: '6개월 이내 치료 받았거나 완화 치료 중',
      weight: 1,
    },
    { key: 'paralysis', labelKo: '마비, 부전마비, 또는 최근 부동', weight: 1 },
    { key: 'bedrest_or_surgery', labelKo: '3일 이상 침상안정 또는 4주 이내 주요 수술', weight: 1 },
    { key: 'localized_tenderness', labelKo: '심부정맥 분포에 국한된 압통', weight: 1 },
    { key: 'entire_leg_swollen', labelKo: '다리 전체 부종', weight: 1 },
    { key: 'calf_swelling_3cm', labelKo: '환측 종아리 부종 (반대측 대비 3cm 이상)', weight: 1 },
    { key: 'pitting_edema', labelKo: '환측에 국한된 함요부종', weight: 1 },
    { key: 'collateral_veins', labelKo: '비정맥류성 표재정맥 측부순환', weight: 1 },
    { key: 'previous_dvt', labelKo: '과거 DVT 병력', weight: 1 },
    {
      key: 'alternative_dx',
      labelKo: '대체 진단이 DVT 만큼 가능성 있음',
      detailKo: '예: 봉와직염, 베이커 낭종 파열, 림프부종',
      weight: -2,
    },
  ],
  tiers: [
    {
      range: [-Infinity, 0],
      severity: 'low',
      probabilityPct: 5,
      labelKo: '낮음',
      recommendationKo: 'D-dimer 음성 시 DVT 배제 가능. 필요 시 follow-up.',
    },
    {
      range: [1, 2],
      severity: 'medium',
      probabilityPct: 17,
      labelKo: '중간',
      recommendationKo: '고감도 D-dimer 또는 compression ultrasound 권고.',
    },
    {
      range: [3, Infinity],
      severity: 'high',
      probabilityPct: 53,
      labelKo: '높음',
      recommendationKo: 'Compression ultrasound 곧장 시행 권고.',
    },
  ],
};
