import type { ScoreDef } from './types';

/**
 * Bishop Score — cervical favorability for labor induction.
 * Bishop EH, Obstet Gynecol 1964.
 *
 * Public domain — safe per ingo_clinical spec §5.2.1.
 *
 * Five parameters; each 0–3 or 0–2.
 * Total 0–13. Tier labels descriptive ONLY — no action verbs per spec §2.2.
 */
export const BISHOP_DEF: ScoreDef = {
  code: 'bishop',
  nameKo: 'Bishop Score',
  nameEn: 'Bishop Score for Cervical Favorability',
  category: 'obstetric',
  categoryKo: '임신',
  description: '자궁경부 성숙도 평가 (분만 유도 전)',
  source: 'Bishop EH, Obstet Gynecol 1964',
  reviewedAt: null,
  relatedGuidelineUrl: 'https://www.ksog.org/',
  references: [
    'Bishop EH. Pelvic scoring for elective induction. Obstet Gynecol. 1964;24:266-268.',
    'Laughon SK, Zhang J, Troendle J, et al. Using a simplified Bishop score to predict vaginal delivery. Obstet Gynecol. 2011;117(4):805-811.',
  ],
  items: [
    // 경부 개대 (cm) — 하나 선택
    { key: 'dilation_0',   labelKo: '경부 개대 0 cm',    weight: 0, detailKo: '개대 그룹에서 하나만 선택' },
    { key: 'dilation_1_2', labelKo: '경부 개대 1–2 cm',  weight: 1, detailKo: '개대 그룹에서 하나만 선택' },
    { key: 'dilation_3_4', labelKo: '경부 개대 3–4 cm',  weight: 2, detailKo: '개대 그룹에서 하나만 선택' },
    { key: 'dilation_5p',  labelKo: '경부 개대 ≥ 5 cm',  weight: 3, detailKo: '개대 그룹에서 하나만 선택' },
    // 경부 소실 (%) — 하나 선택
    { key: 'effacement_0_30',  labelKo: '경부 소실 0–30%',  weight: 0, detailKo: '소실 그룹에서 하나만 선택' },
    { key: 'effacement_40_50', labelKo: '경부 소실 40–50%', weight: 1, detailKo: '소실 그룹에서 하나만 선택' },
    { key: 'effacement_60_70', labelKo: '경부 소실 60–70%', weight: 2, detailKo: '소실 그룹에서 하나만 선택' },
    { key: 'effacement_80p',   labelKo: '경부 소실 ≥ 80%',  weight: 3, detailKo: '소실 그룹에서 하나만 선택' },
    // 선진부 하강 (station) — 하나 선택
    { key: 'station_m3',  labelKo: '선진부 -3 (높음)',  weight: 0, detailKo: '선진부 그룹에서 하나만 선택' },
    { key: 'station_m2',  labelKo: '선진부 -2',         weight: 1, detailKo: '선진부 그룹에서 하나만 선택' },
    { key: 'station_m1',  labelKo: '선진부 -1 또는 0',  weight: 2, detailKo: '선진부 그룹에서 하나만 선택' },
    { key: 'station_p1p', labelKo: '선진부 +1 이상',    weight: 3, detailKo: '선진부 그룹에서 하나만 선택' },
    // 경부 경도 — 하나 선택
    { key: 'consistency_firm',   labelKo: '경부 딱딱함 (Firm)',  weight: 0, detailKo: '경도 그룹에서 하나만 선택' },
    { key: 'consistency_medium', labelKo: '경부 중간 (Medium)',  weight: 1, detailKo: '경도 그룹에서 하나만 선택' },
    { key: 'consistency_soft',   labelKo: '경부 부드러움 (Soft)',weight: 2, detailKo: '경도 그룹에서 하나만 선택' },
    // 경부 위치 — 하나 선택
    { key: 'position_posterior', labelKo: '경부 후방 위치', weight: 0, detailKo: '위치 그룹에서 하나만 선택' },
    { key: 'position_mid',       labelKo: '경부 중간 위치', weight: 1, detailKo: '위치 그룹에서 하나만 선택' },
    { key: 'position_anterior',  labelKo: '경부 전방 위치', weight: 2, detailKo: '위치 그룹에서 하나만 선택' },
  ],
  tiers: [
    { range: [-Infinity, 5],  severity: 'low',    labelKo: '불리 (Bishop ≤ 5)' },
    { range: [6, 8],          severity: 'medium', labelKo: '중간 성숙도 (Bishop 6–8)' },
    { range: [9, Infinity],   severity: 'high',   labelKo: '유리 (Bishop ≥ 9)' },
  ],
};
