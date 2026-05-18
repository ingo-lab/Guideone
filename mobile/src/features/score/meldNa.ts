import type { ScoreDef } from './types';

/**
 * MELD-Na — MELD with Sodium (hyponatremia adjustment).
 * Kim WR et al., Hepatology 2008; UNOS adopted 2016.
 *
 * Public domain — safe per ingo_clinical spec §5.2.1.
 *
 * Same stratified approach as MELD with additional Na tier.
 * Tier labels descriptive ONLY — no action verbs per spec §2.2.
 */
export const MELD_NA_DEF: ScoreDef = {
  code: 'meld-na',
  nameKo: 'MELD-Na Score',
  nameEn: 'MELD with Serum Sodium',
  category: 'hepatic',
  categoryKo: '간',
  description: '저나트륨혈증 보정 MELD — 이식 대기자 우선순위',
  source: 'Kim WR et al., Hepatology 2008; UNOS 2016',
  reviewedAt: null,
  relatedGuidelineUrl: 'http://www.kasl.org/',
  references: [
    'Kim WR, Biggins SW, Kremers WK, et al. Hyponatremia and mortality among patients on the liver-transplant waiting list. N Engl J Med. 2008;359(10):1018-1026.',
    'Biggins SW, Kim WR, Terrault NA, et al. Evidence-based incorporation of serum sodium concentration into MELD. Gastroenterology. 2006;130(6):1652-1660.',
  ],
  items: [
    // 빌리루빈 — 하나 선택
    {
      key: 'bili_low',
      labelKo: '총 빌리루빈 < 2 mg/dL',
      labelEn: 'Total bilirubin < 2 mg/dL',
      weight: 0,
      detailKo: '빌리루빈 그룹에서 하나만 선택',
    },
    {
      key: 'bili_mid',
      labelKo: '총 빌리루빈 2–4 mg/dL',
      labelEn: 'Total bilirubin 2–4 mg/dL',
      weight: 3,
      detailKo: '빌리루빈 그룹에서 하나만 선택',
    },
    {
      key: 'bili_high',
      labelKo: '총 빌리루빈 > 4 mg/dL',
      labelEn: 'Total bilirubin > 4 mg/dL',
      weight: 6,
      detailKo: '빌리루빈 그룹에서 하나만 선택',
    },
    // INR — 하나 선택
    {
      key: 'inr_low',
      labelKo: 'INR < 1.5',
      labelEn: 'INR < 1.5',
      weight: 0,
      detailKo: 'INR 그룹에서 하나만 선택',
    },
    {
      key: 'inr_mid',
      labelKo: 'INR 1.5–2.0',
      labelEn: 'INR 1.5–2.0',
      weight: 3,
      detailKo: 'INR 그룹에서 하나만 선택',
    },
    {
      key: 'inr_high',
      labelKo: 'INR > 2.0',
      labelEn: 'INR > 2.0',
      weight: 6,
      detailKo: 'INR 그룹에서 하나만 선택',
    },
    // 크레아티닌 — 하나 선택
    {
      key: 'cr_low',
      labelKo: '크레아티닌 < 1.5 mg/dL',
      labelEn: 'Creatinine < 1.5 mg/dL',
      weight: 0,
      detailKo: '크레아티닌 그룹에서 하나만 선택',
    },
    {
      key: 'cr_mid',
      labelKo: '크레아티닌 1.5–3.0 mg/dL',
      labelEn: 'Creatinine 1.5–3.0 mg/dL',
      weight: 4,
      detailKo: '크레아티닌 그룹에서 하나만 선택',
    },
    {
      key: 'cr_high',
      labelKo: '크레아티닌 > 3.0 mg/dL 또는 투석 중',
      labelEn: 'Creatinine > 3.0 mg/dL or on dialysis',
      weight: 8,
      detailKo: '크레아티닌 그룹에서 하나만 선택',
    },
    // 혈청 나트륨 보정 (저나트륨혈증 가산)
    {
      key: 'na_125_136',
      labelKo: '혈청 Na 125–136 mEq/L',
      labelEn: 'Serum Na 125–136 mEq/L',
      weight: 2,
      detailKo: 'MELD-Na 보정: 저나트륨혈증 시 추가',
    },
    {
      key: 'na_lt125',
      labelKo: '혈청 Na < 125 mEq/L',
      labelEn: 'Serum Na < 125 mEq/L',
      weight: 4,
      detailKo: 'MELD-Na 보정: 중증 저나트륨혈증 시 추가',
    },
  ],
  tiers: [
    {
      range: [-Infinity, 9],
      severity: 'low',
      labelKo: '낮음 (MELD-Na < 10)',
    },
    {
      range: [10, 19],
      severity: 'medium',
      labelKo: '중간 (MELD-Na 10–19)',
    },
    {
      range: [20, Infinity],
      severity: 'high',
      labelKo: '높음 (MELD-Na ≥ 20)',
    },
  ],
};
