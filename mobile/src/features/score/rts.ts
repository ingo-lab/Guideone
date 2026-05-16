import type { ScoreDef } from './types';

/**
 * RTS — Revised Trauma Score.
 * Champion HR et al., J Trauma 1989.
 *
 * Public domain — safe per ingo_clinical spec §5.2.1.
 * Tier labels descriptive ONLY — no action verbs per spec §2.2.
 * Higher raw score = worse physiology in this additive model.
 */
export const RTS_DEF: ScoreDef = {
  code: 'rts',
  nameKo: 'RTS (수정 외상 점수)',
  nameEn: 'Revised Trauma Score',
  category: 'trauma',
  categoryKo: '외상',
  description: '현장 외상 중증도 신속 평가',
  source: 'Champion HR et al., J Trauma 1989',
  reviewedAt: null,
  relatedGuidelineUrl: 'https://www.surgery.or.kr/',
  references: [
    'Champion HR, Sacco WJ, Copes WS, et al. A revision of the Trauma Score. J Trauma. 1989;29(5):623-629.',
    'Kondo Y, Abe T, Kohshi K, et al. Revised trauma scoring system to predict in-hospital mortality in the emergency department: Glasgow Coma Scale, Age, and Systolic Blood Pressure score. Crit Care. 2011;15(4):R191.',
  ],
  items: [
    // GCS 그룹 — 하나 선택 (비정상 시 가산)
    { key: 'gcs_13_15', labelKo: 'GCS 13–15', labelEn: 'GCS 13–15', weight: 0, detailKo: 'GCS 그룹에서 하나만 선택' },
    { key: 'gcs_9_12',  labelKo: 'GCS 9–12',  labelEn: 'GCS 9–12',  weight: 1, detailKo: 'GCS 그룹에서 하나만 선택' },
    { key: 'gcs_6_8',   labelKo: 'GCS 6–8',   labelEn: 'GCS 6–8',   weight: 2, detailKo: 'GCS 그룹에서 하나만 선택' },
    { key: 'gcs_4_5',   labelKo: 'GCS 4–5',   labelEn: 'GCS 4–5',   weight: 3, detailKo: 'GCS 그룹에서 하나만 선택' },
    { key: 'gcs_3',     labelKo: 'GCS 3',      labelEn: 'GCS 3',     weight: 4, detailKo: 'GCS 그룹에서 하나만 선택' },
    // 수축기 혈압 (mmHg) — 하나 선택
    { key: 'sbp_gt89',  labelKo: '수축기 혈압 > 89 mmHg',       labelEn: 'SBP > 89 mmHg',    weight: 0, detailKo: '혈압 그룹에서 하나만 선택' },
    { key: 'sbp_76_89', labelKo: '수축기 혈압 76–89 mmHg',      labelEn: 'SBP 76–89 mmHg',   weight: 1, detailKo: '혈압 그룹에서 하나만 선택' },
    { key: 'sbp_50_75', labelKo: '수축기 혈압 50–75 mmHg',      labelEn: 'SBP 50–75 mmHg',   weight: 2, detailKo: '혈압 그룹에서 하나만 선택' },
    { key: 'sbp_1_49',  labelKo: '수축기 혈압 1–49 mmHg',       labelEn: 'SBP 1–49 mmHg',    weight: 3, detailKo: '혈압 그룹에서 하나만 선택' },
    { key: 'sbp_0',     labelKo: '수축기 혈압 0 mmHg (무맥박)', labelEn: 'SBP 0 mmHg',       weight: 4, detailKo: '혈압 그룹에서 하나만 선택' },
    // 호흡수 (회/분) — 하나 선택
    { key: 'rr_10_29',  labelKo: '호흡수 10–29 회/분', labelEn: 'RR 10–29/min', weight: 0, detailKo: '호흡수 그룹에서 하나만 선택' },
    { key: 'rr_gt29',   labelKo: '호흡수 > 29 회/분',  labelEn: 'RR > 29/min',  weight: 1, detailKo: '호흡수 그룹에서 하나만 선택' },
    { key: 'rr_6_9',    labelKo: '호흡수 6–9 회/분',   labelEn: 'RR 6–9/min',   weight: 2, detailKo: '호흡수 그룹에서 하나만 선택' },
    { key: 'rr_1_5',    labelKo: '호흡수 1–5 회/분',   labelEn: 'RR 1–5/min',   weight: 3, detailKo: '호흡수 그룹에서 하나만 선택' },
    { key: 'rr_0',      labelKo: '호흡 없음 (RR = 0)', labelEn: 'No respirations',weight: 4, detailKo: '호흡수 그룹에서 하나만 선택' },
  ],
  tiers: [
    { range: [-Infinity, 2],  severity: 'low',    labelKo: '경증 (생리지표 정상)' },
    { range: [3, 6],          severity: 'medium', labelKo: '중등도' },
    { range: [7, Infinity],   severity: 'high',   labelKo: '중증 (이상생리 다수)' },
  ],
};
