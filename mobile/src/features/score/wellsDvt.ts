import type { ScoreDef } from './types';

/**
 * Wells Score for DVT.
 * Wells PS et al., Lancet 1997 / 2003 simplification.
 *
 * Public domain — safe per ingo_clinical spec §5.2.1.
 *
 * NOTE: Tier labels are descriptive ONLY (낮음 / 중간 / 높음 + probability%).
 * No action verbs (권고, 시행, 처방) — medical-device avoidance per spec §2.2.
 * Users wanting actionable next steps follow `references` to the original paper
 * or `relatedGuidelineUrl` to the AHA/ASA VTE guideline.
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
  // ★ DARREN CONTRIBUTION (5-10 sec, clinical judgment): pick the URL that best
  //    serves a Korean medical resident on call. Uncomment ONE line below or
  //    paste your own. Leaving relatedGuidelineUrl undefined hides the link button.
  //
  //    Candidates (rank by Korean clinical relevance + accessibility):
  // relatedGuidelineUrl: 'https://www.ahajournals.org/doi/10.1161/CIR.0000000000000707', // AHA VTE 2020 (영문, 공개)
  // relatedGuidelineUrl: 'https://www.kosth.or.kr/',                                       // 대한혈전지혈학회 (한국, deep link 미확인)
  // relatedGuidelineUrl: 'https://www.acpjournals.org/doi/10.7326/M16-2862',              // ACP DVT diagnosis 2017 (영문, 공개)
  references: [
    'Wells PS, Anderson DR, Bormanis J, et al. Value of assessment of pretest probability of deep-vein thrombosis in clinical management. Lancet. 1997;350(9094):1795-1798.',
    'Wells PS, Anderson DR, Rodger M, et al. Evaluation of D-dimer in the diagnosis of suspected deep-vein thrombosis. N Engl J Med. 2003;349(13):1227-1235.',
  ],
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
    },
    {
      range: [1, 2],
      severity: 'medium',
      probabilityPct: 17,
      labelKo: '중간',
    },
    {
      range: [3, Infinity],
      severity: 'high',
      probabilityPct: 53,
      labelKo: '높음',
    },
  ],
};
