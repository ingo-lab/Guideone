import type { ScoreDef } from './types';

/**
 * PERC Rule — Pulmonary Embolism Rule-Out Criteria.
 * Kline JA et al., J Thromb Haemost 2004.
 *
 * Public domain — safe per ingo_clinical spec §5.2.1.
 *
 * 8 binary criteria. Score = 0 → low-probability PE.
 * Tier labels descriptive ONLY — no action verbs per spec §2.2.
 */
export const PERC_DEF: ScoreDef = {
  code: 'perc',
  nameKo: 'PERC 규칙',
  nameEn: 'PERC Rule for Pulmonary Embolism',
  category: 'cardiovascular',
  categoryKo: '심혈관',
  description: '폐색전증 저위험 배제 기준 (8항목)',
  source: 'Kline JA et al., J Thromb Haemost 2004',
  reviewedAt: null,
  relatedGuidelineUrl: 'https://www.circulation.or.kr/',
  references: [
    'Kline JA, Mitchell AM, Kabrhel C, et al. Clinical criteria to prevent unnecessary diagnostic testing in emergency department patients with suspected pulmonary embolism. J Thromb Haemost. 2004;2(8):1247-1255.',
    'Carpenter CR, Keim SM, Worster A, Rowe BH. Brain natriuretic peptide in the evaluation of emergency department dyspnea: is there a role? J Emerg Med. 2012;42(2):197-205.',
  ],
  items: [
    { key: 'age_ge50',      labelKo: '연령 ≥ 50세',                        weight: 1 },
    { key: 'hr_ge100',      labelKo: '심박수 ≥ 100 회/분',                  weight: 1 },
    { key: 'spo2_lt95',     labelKo: 'SpO₂ < 95% (실내 공기)',              weight: 1 },
    { key: 'unilateral_leg_swelling', labelKo: '편측 하지 부종',             weight: 1 },
    { key: 'hemoptysis',    labelKo: '객혈',                                 weight: 1 },
    { key: 'recent_surgery_trauma', labelKo: '최근 4주 이내 수술 또는 외상', weight: 1 },
    { key: 'prior_pe_dvt',  labelKo: '과거 PE 또는 DVT 병력',               weight: 1 },
    { key: 'exogenous_estrogen', labelKo: '외인성 에스트로겐 사용 중',        weight: 1 },
  ],
  tiers: [
    { range: [0, 0],         severity: 'low',  labelKo: '저위험 — 8개 기준 모두 음성' },
    { range: [1, Infinity],  severity: 'high', labelKo: '고위험 — 1개 이상 기준 양성' },
  ],
};
