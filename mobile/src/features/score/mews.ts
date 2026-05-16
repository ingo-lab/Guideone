import type { ScoreDef } from './types';

/**
 * MEWS — Modified Early Warning Score.
 * Subbe CP et al., QJM 2001.
 *
 * Public domain — safe per ingo_clinical spec §5.2.1.
 *
 * 5 vital sign items × 0–3 each. Total 0–14.
 * Tier labels descriptive ONLY — no action verbs per spec §2.2.
 */
export const MEWS_DEF: ScoreDef = {
  code: 'mews',
  nameKo: 'MEWS (수정 조기 경보 점수)',
  nameEn: 'Modified Early Warning Score',
  category: 'critical_care',
  categoryKo: '호흡·중환자',
  description: '병동 환자 조기 악화 경보 (5개 활력 징후)',
  source: 'Subbe CP et al., QJM 2001',
  reviewedAt: null,
  relatedGuidelineUrl: 'https://www.ksccm.org/',
  references: [
    'Subbe CP, Kruger M, Rutherford P, Gemmel L. Validation of a modified early warning score in medical admissions. QJM. 2001;94(10):521-526.',
    'Burch VC, Tarr G, Morroni C. Modified early warning score predicts the need for hospital admission and in-hospital mortality. Emerg Med J. 2008;25(10):674-678.',
  ],
  items: [
    // 수축기 혈압 (mmHg) — 하나 선택
    { key: 'sbp_lt70',    labelKo: '수축기 혈압 < 70 mmHg',     weight: 3, detailKo: '혈압 그룹에서 하나만 선택' },
    { key: 'sbp_70_80',   labelKo: '수축기 혈압 70–80 mmHg',    weight: 2, detailKo: '혈압 그룹에서 하나만 선택' },
    { key: 'sbp_81_100',  labelKo: '수축기 혈압 81–100 mmHg',   weight: 1, detailKo: '혈압 그룹에서 하나만 선택' },
    { key: 'sbp_101_199', labelKo: '수축기 혈압 101–199 mmHg',  weight: 0, detailKo: '혈압 그룹에서 하나만 선택 (정상)' },
    { key: 'sbp_ge200',   labelKo: '수축기 혈압 ≥ 200 mmHg',    weight: 2, detailKo: '혈압 그룹에서 하나만 선택' },
    // 맥박 (회/분) — 하나 선택
    { key: 'hr_lt40',     labelKo: '맥박 < 40 회/분',           weight: 2, detailKo: '맥박 그룹에서 하나만 선택' },
    { key: 'hr_40_50',    labelKo: '맥박 40–50 회/분',          weight: 1, detailKo: '맥박 그룹에서 하나만 선택' },
    { key: 'hr_51_100',   labelKo: '맥박 51–100 회/분',         weight: 0, detailKo: '맥박 그룹에서 하나만 선택 (정상)' },
    { key: 'hr_101_110',  labelKo: '맥박 101–110 회/분',        weight: 1, detailKo: '맥박 그룹에서 하나만 선택' },
    { key: 'hr_111_129',  labelKo: '맥박 111–129 회/분',        weight: 2, detailKo: '맥박 그룹에서 하나만 선택' },
    { key: 'hr_ge130',    labelKo: '맥박 ≥ 130 회/분',          weight: 3, detailKo: '맥박 그룹에서 하나만 선택' },
    // 호흡수 (회/분) — 하나 선택
    { key: 'rr_lt9',      labelKo: '호흡수 < 9 회/분',          weight: 2, detailKo: '호흡수 그룹에서 하나만 선택' },
    { key: 'rr_9_14',     labelKo: '호흡수 9–14 회/분',         weight: 0, detailKo: '호흡수 그룹에서 하나만 선택 (정상)' },
    { key: 'rr_15_20',    labelKo: '호흡수 15–20 회/분',        weight: 1, detailKo: '호흡수 그룹에서 하나만 선택' },
    { key: 'rr_21_29',    labelKo: '호흡수 21–29 회/분',        weight: 2, detailKo: '호흡수 그룹에서 하나만 선택' },
    { key: 'rr_ge30',     labelKo: '호흡수 ≥ 30 회/분',         weight: 3, detailKo: '호흡수 그룹에서 하나만 선택' },
    // 체온 (°C) — 하나 선택
    { key: 'temp_lt35',   labelKo: '체온 < 35.0°C',             weight: 2, detailKo: '체온 그룹에서 하나만 선택' },
    { key: 'temp_35_38_4',labelKo: '체온 35.0–38.4°C',          weight: 0, detailKo: '체온 그룹에서 하나만 선택 (정상)' },
    { key: 'temp_ge38_5', labelKo: '체온 ≥ 38.5°C',             weight: 2, detailKo: '체온 그룹에서 하나만 선택' },
    // 의식 (AVPU) — 하나 선택
    { key: 'avpu_a',      labelKo: '의식: Alert (명료)',         weight: 0, detailKo: '의식 그룹에서 하나만 선택' },
    { key: 'avpu_v',      labelKo: '의식: Voice (소리에 반응)', weight: 1, detailKo: '의식 그룹에서 하나만 선택' },
    { key: 'avpu_p',      labelKo: '의식: Pain (통증에 반응)',   weight: 2, detailKo: '의식 그룹에서 하나만 선택' },
    { key: 'avpu_u',      labelKo: '의식: Unresponsive (무반응)',weight: 3, detailKo: '의식 그룹에서 하나만 선택' },
  ],
  tiers: [
    { range: [0, 3],         severity: 'low',    labelKo: '낮음 (MEWS 0–3)' },
    { range: [4, 4],         severity: 'medium', labelKo: '중간 (MEWS 4)' },
    { range: [5, Infinity],  severity: 'high',   labelKo: '높음 (MEWS ≥ 5)' },
  ],
};
