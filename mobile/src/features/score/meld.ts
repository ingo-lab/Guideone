import type { ScoreDef } from './types';

/**
 * MELD — Model for End-stage Liver Disease.
 * Malinchoc M et al., Hepatology 2000. Updated by UNOS 2002.
 *
 * Public domain — safe per ingo_clinical spec §5.2.1.
 *
 * NOTE: Original MELD uses continuous variables (bilirubin, INR, creatinine).
 * This mobile version uses stratified ranges for binary/radio UI.
 * Tier labels are descriptive ONLY — no action verbs per spec §2.2.
 */
export const MELD_DEF: ScoreDef = {
  code: 'meld',
  nameKo: 'MELD Score',
  nameEn: 'Model for End-stage Liver Disease',
  category: 'hepatic',
  categoryKo: '간',
  description: '만성 간질환 중증도 및 90일 사망률 예측',
  source: 'Malinchoc M et al., Hepatology 2000; UNOS 2002',
  reviewedAt: null,
  relatedGuidelineUrl: 'http://www.kasl.org/',
  references: [
    'Malinchoc M, Kamath PS, Gordon FD, et al. A model to predict poor survival in patients undergoing transjugular intrahepatic portosystemic shunts. Hepatology. 2000;31(4):864-871.',
    'Kamath PS, Wiesner RH, Malinchoc M, et al. A model to predict survival in patients with end-stage liver disease. Hepatology. 2001;33(2):464-470.',
    'Wiesner R, Edwards E, Freeman R, et al. Model for end-stage liver disease (MELD) and allocation of donor livers. Gastroenterology. 2003;124(1):91-96.',
  ],
  items: [
    // 빌리루빈 (mg/dL) — 하나 선택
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
    // 크레아티닌 (mg/dL) — 하나 선택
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
  ],
  tiers: [
    {
      range: [-Infinity, 9],
      severity: 'low',
      labelKo: '낮음 (MELD < 10)',
    },
    {
      range: [10, 19],
      severity: 'medium',
      labelKo: '중간 (MELD 10–19)',
    },
    {
      range: [20, Infinity],
      severity: 'high',
      labelKo: '높음 (MELD ≥ 20)',
    },
  ],
};
