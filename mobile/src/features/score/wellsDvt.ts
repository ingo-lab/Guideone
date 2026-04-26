/**
 * Wells Score for DVT (deep vein thrombosis).
 *
 * 9-item criteria, score range -2 .. +9, 3-tier interpretation.
 * 출처: Wells PS et al., Lancet 1997; subsequent 2003 simplification.
 *
 * ★ DRAFT — 출시 전 Darren (의대생) 검수 필요. 특히 '대체 진단이 DVT 만큼
 * 가능성 있음' 항목의 한국어 wording 은 임상 실무 어휘와 맞춰야 함.
 */

export interface WellsItem {
  key: string;
  labelKo: string;
  labelEn: string;
  weight: number;
  detailKo?: string;
}

export const WELLS_DVT_ITEMS: readonly WellsItem[] = [
  {
    key: 'active_cancer',
    labelKo: '활동성 암',
    labelEn: 'Active cancer',
    detailKo: '6개월 이내 치료 받았거나 완화 치료 중',
    weight: 1,
  },
  {
    key: 'paralysis',
    labelKo: '마비, 부전마비, 또는 최근 부동',
    labelEn: 'Paralysis, paresis, or recent cast',
    weight: 1,
  },
  {
    key: 'bedrest_or_surgery',
    labelKo: '3일 이상 침상안정 또는 4주 이내 주요 수술',
    labelEn: 'Bedridden ≥3 days OR major surgery within 4 weeks',
    weight: 1,
  },
  {
    key: 'localized_tenderness',
    labelKo: '심부정맥 분포에 국한된 압통',
    labelEn: 'Localized tenderness along deep vein system',
    weight: 1,
  },
  {
    key: 'entire_leg_swollen',
    labelKo: '다리 전체 부종',
    labelEn: 'Entire leg swollen',
    weight: 1,
  },
  {
    key: 'calf_swelling_3cm',
    labelKo: '환측 종아리 부종 (반대측 대비 3cm 이상)',
    labelEn: 'Calf swelling >3cm vs unaffected side',
    weight: 1,
  },
  {
    key: 'pitting_edema',
    labelKo: '환측에 국한된 함요부종',
    labelEn: 'Pitting edema (worse in symptomatic leg)',
    weight: 1,
  },
  {
    key: 'collateral_veins',
    labelKo: '비정맥류성 표재정맥 측부순환',
    labelEn: 'Collateral non-varicose superficial veins',
    weight: 1,
  },
  {
    key: 'previous_dvt',
    labelKo: '과거 DVT 병력',
    labelEn: 'Previously documented DVT',
    weight: 1,
  },
  {
    key: 'alternative_dx',
    labelKo: '대체 진단이 DVT 만큼 가능성 있음',
    labelEn: 'Alternative diagnosis at least as likely as DVT',
    detailKo: '예: 봉와직염, 베이커 낭종 파열, 림프부종',
    weight: -2,
  },
];

export type WellsInputs = Record<string, boolean>;

export interface WellsResult {
  score: number;
  severity: 'low' | 'medium' | 'high';
  probabilityPct: number;
  labelKo: string;
  recommendationKo: string;
}

const TIERS: { range: [number, number]; severity: WellsResult['severity']; pct: number; labelKo: string; recKo: string }[] = [
  {
    range: [-Infinity, 0],
    severity: 'low',
    pct: 5,
    labelKo: '낮음',
    recKo: 'D-dimer 음성 시 DVT 배제 가능. 필요 시 follow-up.',
  },
  {
    range: [1, 2],
    severity: 'medium',
    pct: 17,
    labelKo: '중간',
    recKo: '고감도 D-dimer 또는 compression ultrasound 권고.',
  },
  {
    range: [3, Infinity],
    severity: 'high',
    pct: 53,
    labelKo: '높음',
    recKo: 'Compression ultrasound 곧장 시행 권고.',
  },
];

export function calculateWellsDvt(inputs: WellsInputs): WellsResult {
  const score = WELLS_DVT_ITEMS.reduce(
    (sum, it) => sum + (inputs[it.key] ? it.weight : 0),
    0,
  );
  const tier = TIERS.find((t) => score >= t.range[0] && score <= t.range[1])!;
  return {
    score,
    severity: tier.severity,
    probabilityPct: tier.pct,
    labelKo: tier.labelKo,
    recommendationKo: tier.recKo,
  };
}

export const WELLS_DVT_META = {
  code: 'wells-dvt',
  nameKo: 'Wells Score (DVT)',
  nameEn: 'Wells Score for DVT',
  category: 'cardiovascular',
  categoryKo: '심혈관',
  description: '심부정맥혈전증 사전 확률 평가',
  source: 'Wells PS et al., Lancet 1997 (2003 simplification)',
  reviewedAt: null, // ★ pending Darren 검수
};
