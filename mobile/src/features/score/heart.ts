import type { ScoreDef } from './types';

/**
 * HEART Score — chest pain evaluation in the ED.
 * Six AS et al., Eur J Emerg Med 2010.
 *
 * Public domain — safe per ingo_clinical spec §5.2.1.
 *
 * 5 domains × 0–2. Total 0–10.
 * Tier labels descriptive ONLY — no action verbs per spec §2.2.
 */
export const HEART_DEF: ScoreDef = {
  code: 'heart',
  nameKo: 'HEART Score',
  nameEn: 'HEART Score for Major Cardiac Events',
  category: 'cardiovascular',
  categoryKo: '심혈관',
  description: '응급실 흉통 환자의 주요 심장 사건 위험 평가',
  source: 'Six AS et al., Eur J Emerg Med 2010',
  reviewedAt: null,
  relatedGuidelineUrl: 'https://www.circulation.or.kr/',
  references: [
    'Six AJ, Backus BE, Kelder JC. Chest pain in the emergency room: value of the HEART score. Neth Heart J. 2008;16(6):191-196.',
    'Backus BE, Six AJ, Kelder JC, et al. A prospective validation of the HEART score for chest pain patients at the emergency department. Int J Cardiol. 2013;168(3):2153-2158.',
  ],
  items: [
    // 병력 (History) — 하나 선택
    { key: 'history_0', labelKo: '병력: ACS와 무관한 흉통',      weight: 0, detailKo: '병력 그룹에서 하나만 선택' },
    { key: 'history_1', labelKo: '병력: 중등도 ACS 의심',        weight: 1, detailKo: '병력 그룹에서 하나만 선택' },
    { key: 'history_2', labelKo: '병력: 고도 ACS 의심 (전형적)', weight: 2, detailKo: '병력 그룹에서 하나만 선택' },
    // 심전도 (ECG) — 하나 선택
    { key: 'ecg_0', labelKo: 'ECG: 정상',                   weight: 0, detailKo: 'ECG 그룹에서 하나만 선택' },
    { key: 'ecg_1', labelKo: 'ECG: 비특이적 변화 (LBBB 등)', weight: 1, detailKo: 'ECG 그룹에서 하나만 선택' },
    { key: 'ecg_2', labelKo: 'ECG: 유의한 ST 변화',          weight: 2, detailKo: 'ECG 그룹에서 하나만 선택' },
    // 연령 (Age) — 하나 선택
    { key: 'age_lt45',  labelKo: '연령 < 45세', weight: 0, detailKo: '연령 그룹에서 하나만 선택' },
    { key: 'age_45_64', labelKo: '연령 45–64세',weight: 1, detailKo: '연령 그룹에서 하나만 선택' },
    { key: 'age_ge65',  labelKo: '연령 ≥ 65세', weight: 2, detailKo: '연령 그룹에서 하나만 선택' },
    // 위험 요인 (Risk factors) — 하나 선택
    { key: 'risk_0', labelKo: '위험 요인: 없음',           weight: 0, detailKo: '위험 요인 그룹에서 하나만 선택 (HTN, DM, 고지혈, 비만, 흡연, 가족력, 죽상동맥경화증)' },
    { key: 'risk_1', labelKo: '위험 요인: 1–2개',          weight: 1, detailKo: '위험 요인 그룹에서 하나만 선택' },
    { key: 'risk_2', labelKo: '위험 요인: ≥ 3개 또는 기존 죽상동맥경화증', weight: 2, detailKo: '위험 요인 그룹에서 하나만 선택' },
    // 트로포닌 (Troponin) — 하나 선택
    { key: 'trop_0', labelKo: '트로포닌: 정상 이하',   weight: 0, detailKo: '트로포닌 그룹에서 하나만 선택' },
    { key: 'trop_1', labelKo: '트로포닌: 1–3× 정상 상한', weight: 1, detailKo: '트로포닌 그룹에서 하나만 선택' },
    { key: 'trop_2', labelKo: '트로포닌: > 3× 정상 상한', weight: 2, detailKo: '트로포닌 그룹에서 하나만 선택' },
  ],
  tiers: [
    { range: [0, 3],       severity: 'low',    labelKo: '저위험 (HEART 0–3)' },
    { range: [4, 6],       severity: 'medium', labelKo: '중위험 (HEART 4–6)' },
    { range: [7, Infinity],severity: 'high',   labelKo: '고위험 (HEART 7–10)' },
  ],
};
