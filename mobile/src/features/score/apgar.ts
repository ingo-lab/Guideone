import type { ScoreDef } from './types';

/**
 * APGAR Score — neonatal vitality assessment.
 * Apgar V, Curr Res Anesth Analg 1953.
 *
 * Public domain — safe per ingo_clinical spec §5.2.1.
 *
 * 5 items × 0–2. Total 0–10.
 * NOTE: severity convention reversed — low score = high severity.
 * Tier labels descriptive ONLY — no action verbs per spec §2.2.
 */
export const APGAR_DEF: ScoreDef = {
  code: 'apgar',
  nameKo: 'APGAR Score',
  nameEn: 'APGAR Score',
  category: 'obstetric',
  categoryKo: '임신',
  description: '신생아 활력 평가 (출생 후 1분·5분)',
  source: 'Apgar V, Curr Res Anesth Analg 1953',
  reviewedAt: null,
  relatedGuidelineUrl: 'https://www.ksog.org/',
  references: [
    'Apgar V. A proposal for a new method of evaluation of the newborn infant. Curr Res Anesth Analg. 1953;32(4):260-267.',
    'Casey BM, McIntire DD, Leveno KJ. The continuing value of the Apgar score for the assessment of newborn infants. N Engl J Med. 2001;344(7):467-471.',
  ],
  items: [
    // 외관(피부색) — 하나 선택
    { key: 'appearance_0', labelKo: '피부색: 전신 청색증 또는 창백',  weight: 0, detailKo: '외관 그룹에서 하나만 선택' },
    { key: 'appearance_1', labelKo: '피부색: 몸통 분홍, 사지 청색증', weight: 1, detailKo: '외관 그룹에서 하나만 선택' },
    { key: 'appearance_2', labelKo: '피부색: 전신 분홍',              weight: 2, detailKo: '외관 그룹에서 하나만 선택' },
    // 맥박 — 하나 선택
    { key: 'pulse_0',      labelKo: '맥박: 없음',           weight: 0, detailKo: '맥박 그룹에서 하나만 선택' },
    { key: 'pulse_1',      labelKo: '맥박: < 100 회/분',    weight: 1, detailKo: '맥박 그룹에서 하나만 선택' },
    { key: 'pulse_2',      labelKo: '맥박: ≥ 100 회/분',   weight: 2, detailKo: '맥박 그룹에서 하나만 선택' },
    // 찡그림(반사) — 하나 선택
    { key: 'grimace_0',    labelKo: '자극 반응: 없음',       weight: 0, detailKo: '찡그림 그룹에서 하나만 선택' },
    { key: 'grimace_1',    labelKo: '자극 반응: 찡그림',     weight: 1, detailKo: '찡그림 그룹에서 하나만 선택' },
    { key: 'grimace_2',    labelKo: '자극 반응: 울음/기침',  weight: 2, detailKo: '찡그림 그룹에서 하나만 선택' },
    // 근육 긴장도 — 하나 선택
    { key: 'activity_0',   labelKo: '근긴장도: 이완 (Flaccid)',      weight: 0, detailKo: '근긴장도 그룹에서 하나만 선택' },
    { key: 'activity_1',   labelKo: '근긴장도: 약간의 굴곡',          weight: 1, detailKo: '근긴장도 그룹에서 하나만 선택' },
    { key: 'activity_2',   labelKo: '근긴장도: 활발한 움직임',         weight: 2, detailKo: '근긴장도 그룹에서 하나만 선택' },
    // 호흡 — 하나 선택
    { key: 'respiration_0',labelKo: '호흡: 없음',            weight: 0, detailKo: '호흡 그룹에서 하나만 선택' },
    { key: 'respiration_1',labelKo: '호흡: 약하거나 불규칙', weight: 1, detailKo: '호흡 그룹에서 하나만 선택' },
    { key: 'respiration_2',labelKo: '호흡: 강하게 울음',     weight: 2, detailKo: '호흡 그룹에서 하나만 선택' },
  ],
  tiers: [
    { range: [0, 3],       severity: 'high',   labelKo: '위험 (APGAR 0–3)' },
    { range: [4, 6],       severity: 'medium', labelKo: '주의 (APGAR 4–6)' },
    { range: [7, Infinity],severity: 'low',    labelKo: '양호 (APGAR 7–10)' },
  ],
};
