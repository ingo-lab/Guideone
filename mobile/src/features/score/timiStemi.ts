import type { ScoreDef } from './types';

/**
 * TIMI Risk Score for STEMI — 30-day mortality risk.
 * Morrow DA et al., Circulation 2000; referenced in 2013 ACC/AHA STEMI Guideline.
 *
 * Public domain — safe per ingo_clinical spec §5.2.1.
 *
 * NOTE: Tier labels are descriptive ONLY (낮음 / 중등도 / 높음 + 30일 사망률%).
 * No action verbs (혈전용해술, PCI 등) per spec §2.2 medical-device avoidance.
 * Users wanting actionable next steps follow `references` to the ACC/AHA guideline.
 *
 * Max possible score = 14 (Age ≥75 = 3, Age 65–74 and ≥75 are mutually exclusive
 * in practice; both items are listed and the clinician selects the applicable one).
 */
export const TIMI_STEMI_DEF: ScoreDef = {
  code: 'timi-stemi',
  nameKo: 'TIMI Risk (STEMI)',
  nameEn: 'TIMI Risk Score for STEMI',
  category: 'cardiovascular',
  categoryKo: '심혈관',
  description: 'STEMI 30일 사망 위험 평가',
  source: 'Morrow DA et al., Circulation 2000 / 2013 ACC/AHA STEMI Guideline',
  reviewedAt: null,
  // MVP default: 대한심장학회 급성심근경색 진료지침 owner. Darren 가 후속에 검수.
  relatedGuidelineUrl: 'https://www.koreanheart.org/',
  references: [
    'Morrow DA, Antman EM, Charlesworth A, et al. TIMI risk score for ST-elevation myocardial infarction: A convenient, bedside, clinical score for risk assessment at presentation. Circulation. 2000;102(17):2031-2037.',
    "O'Gara PT, Kushner FG, Ascheim DD, et al. 2013 ACCF/AHA Guideline for the Management of ST-Elevation Myocardial Infarction. J Am Coll Cardiol. 2013;61(4):e78-e140.",
  ],
  items: [
    {
      key: 'age_75',
      labelKo: '연령 ≥ 75세',
      labelEn: 'Age ≥ 75',
      weight: 3,
    },
    {
      key: 'age_65_74',
      labelKo: '연령 65–74세',
      labelEn: 'Age 65–74',
      weight: 2,
    },
    {
      key: 'dm_htn_angina',
      labelKo: '당뇨·고혈압·협심증 병력',
      labelEn: 'DM, Hypertension, or Angina history',
      weight: 1,
    },
    {
      key: 'sbp_100',
      labelKo: '수축기 혈압 < 100 mmHg',
      labelEn: 'Systolic BP < 100 mmHg',
      weight: 3,
    },
    {
      key: 'hr_100',
      labelKo: '심박수 > 100 회/분',
      labelEn: 'Heart rate > 100 bpm',
      weight: 2,
    },
    {
      key: 'killip_ii_iv',
      labelKo: 'Killip class II–IV',
      labelEn: 'Killip class II–IV',
      detailKo: 'Killip II: 폐저류음, III: 폐부종, IV: 심인성 쇼크',
      weight: 2,
    },
    {
      key: 'weight_67',
      labelKo: '체중 < 67 kg',
      labelEn: 'Weight < 67 kg',
      weight: 1,
    },
    {
      key: 'anterior_st_lbbb',
      labelKo: '전벽 ST 상승 또는 LBBB',
      labelEn: 'Anterior ST elevation or LBBB',
      weight: 1,
    },
    {
      key: 'time_to_treatment_4h',
      labelKo: '재관류 시간 > 4시간',
      labelEn: 'Time to treatment > 4 hours',
      weight: 1,
    },
  ],
  tiers: [
    {
      range: [0, 3],
      severity: 'low',
      probabilityPct: 2,
      labelKo: '낮음',
    },
    {
      range: [4, 6],
      severity: 'medium',
      probabilityPct: 12,
      labelKo: '중등도',
    },
    {
      range: [7, 14],
      severity: 'high',
      probabilityPct: 36,
      labelKo: '높음',
    },
  ],
};
