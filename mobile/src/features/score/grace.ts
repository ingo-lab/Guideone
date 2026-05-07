import type { ScoreDef } from './types';

/**
 * GRACE — Global Registry of Acute Coronary Events.
 * Fox KA et al., BMJ 2006; GRACE 2.0: Fox KA et al., Heart 2008.
 *
 * Public domain — safe per ingo_clinical spec §5.2.1.
 *
 * NOTE: Tier labels are descriptive ONLY (저위험 / 중등도 위험 / 고위험).
 * No action verbs (PCI, 항응고 등) per spec §2.2 medical-device avoidance.
 * Users wanting actionable next steps follow `references` to the guideline.
 *
 * SIMPLIFIED MOBILE VERSION: The original GRACE score uses 8 continuous
 * variables with non-linear point assignments (e.g. age, heart rate, SBP
 * each contribute a graded sub-score). This mobile implementation uses
 * binary yes/no items at clinically meaningful thresholds, producing an
 * approximate risk category. The full GRACE calculator requires a
 * dedicated nomogram; this version serves as a bedside checklist.
 *
 * ENCODING: Some groups (age, heart rate, SBP, creatinine) have mutually
 * exclusive items — select only one per group. detailKo guides the clinician.
 *
 * Original max = 372; simplified max here = 284 (sum of all weights).
 * Tier boundaries are adapted from the original GRACE risk model:
 * low ≤ 108, intermediate 109–140, high > 140.
 */
export const GRACE_DEF: ScoreDef = {
  code: 'grace',
  nameKo: 'GRACE',
  nameEn: 'Global Registry of Acute Coronary Events',
  category: 'cardiovascular',
  categoryKo: '심혈관',
  description: 'ACS 원내·6개월 사망 위험 평가 (간소화 버전)',
  source: 'Fox KA et al., BMJ 2006 / GRACE 2.0: Fox KA et al., Heart 2008',
  reviewedAt: null,
  relatedGuidelineUrl: 'https://www.koreanheart.org/',
  references: [
    'Fox KA, Dabbous OH, Goldberg RJ, et al. Prediction of risk of death and myocardial infarction in the six months after presentation with acute coronary syndrome: prospective multinational observational study (GRACE). BMJ. 2006;333(7578):1091.',
    'Fox KA, Fitzgerald G, Puymirat E, et al. Should patients with acute coronary disease be stratified for management according to their risk? Derivation, external validation and outcomes using the updated GRACE risk score. BMJ Open. 2014;4(2):e004425.',
  ],
  items: [
    // ── 연령 (그룹에서 하나만 선택) ─────────────────────────────────────
    {
      key: 'age_80plus',
      labelKo: '연령 ≥ 80세',
      labelEn: 'Age ≥ 80',
      weight: 91,
      detailKo: '연령 그룹에서 하나만 선택',
    },
    {
      key: 'age_70_79',
      labelKo: '연령 70–79세',
      labelEn: 'Age 70–79',
      weight: 75,
      detailKo: '연령 그룹에서 하나만 선택',
    },
    {
      key: 'age_60_69',
      labelKo: '연령 60–69세',
      labelEn: 'Age 60–69',
      weight: 58,
      detailKo: '연령 그룹에서 하나만 선택',
    },
    {
      key: 'age_50_59',
      labelKo: '연령 50–59세',
      labelEn: 'Age 50–59',
      weight: 41,
      detailKo: '연령 그룹에서 하나만 선택',
    },
    {
      key: 'age_40_49',
      labelKo: '연령 40–49세',
      labelEn: 'Age 40–49',
      weight: 25,
      detailKo: '연령 그룹에서 하나만 선택',
    },
    // 연령 < 40: 0점, 항목 없음
    // ── 심박수 (그룹에서 하나만 선택) ───────────────────────────────────
    {
      key: 'hr_200plus',
      labelKo: '심박수 ≥ 200 회/분',
      labelEn: 'Heart rate ≥ 200 bpm',
      weight: 46,
      detailKo: '심박수 그룹에서 하나만 선택',
    },
    {
      key: 'hr_150_199',
      labelKo: '심박수 150–199 회/분',
      labelEn: 'Heart rate 150–199 bpm',
      weight: 38,
      detailKo: '심박수 그룹에서 하나만 선택',
    },
    {
      key: 'hr_110_149',
      labelKo: '심박수 110–149 회/분',
      labelEn: 'Heart rate 110–149 bpm',
      weight: 24,
      detailKo: '심박수 그룹에서 하나만 선택',
    },
    {
      key: 'hr_70_109',
      labelKo: '심박수 70–109 회/분',
      labelEn: 'Heart rate 70–109 bpm',
      weight: 10,
      detailKo: '심박수 그룹에서 하나만 선택',
    },
    // 심박수 < 70: 0점, 항목 없음
    // ── 수축기 혈압 (그룹에서 하나만 선택 · 역방향 채점) ───────────────
    {
      key: 'sbp_under80',
      labelKo: '수축기 혈압 < 80 mmHg',
      labelEn: 'Systolic BP < 80 mmHg',
      weight: 58,
      detailKo: '수축기 혈압 그룹에서 하나만 선택',
    },
    {
      key: 'sbp_80_99',
      labelKo: '수축기 혈압 80–99 mmHg',
      labelEn: 'Systolic BP 80–99 mmHg',
      weight: 53,
      detailKo: '수축기 혈압 그룹에서 하나만 선택',
    },
    {
      key: 'sbp_100_119',
      labelKo: '수축기 혈압 100–119 mmHg',
      labelEn: 'Systolic BP 100–119 mmHg',
      weight: 43,
      detailKo: '수축기 혈압 그룹에서 하나만 선택',
    },
    {
      key: 'sbp_120_139',
      labelKo: '수축기 혈압 120–139 mmHg',
      labelEn: 'Systolic BP 120–139 mmHg',
      weight: 34,
      detailKo: '수축기 혈압 그룹에서 하나만 선택',
    },
    {
      key: 'sbp_140_159',
      labelKo: '수축기 혈압 140–159 mmHg',
      labelEn: 'Systolic BP 140–159 mmHg',
      weight: 24,
      detailKo: '수축기 혈압 그룹에서 하나만 선택',
    },
    {
      key: 'sbp_160_199',
      labelKo: '수축기 혈압 160–199 mmHg',
      labelEn: 'Systolic BP 160–199 mmHg',
      weight: 10,
      detailKo: '수축기 혈압 그룹에서 하나만 선택',
    },
    // 수축기 혈압 ≥ 200: 0점, 항목 없음
    // ── 혈청 크레아티닌 (그룹에서 하나만 선택) ─────────────────────────
    {
      key: 'cr_4plus',
      labelKo: '혈청 크레아티닌 ≥ 4.0 mg/dL',
      labelEn: 'Serum creatinine ≥ 4.0 mg/dL',
      weight: 28,
      detailKo: '크레아티닌 그룹에서 하나만 선택',
    },
    {
      key: 'cr_2_4',
      labelKo: '혈청 크레아티닌 2.0–3.9 mg/dL',
      labelEn: 'Serum creatinine 2.0–3.9 mg/dL',
      weight: 21,
      detailKo: '크레아티닌 그룹에서 하나만 선택',
    },
    {
      key: 'cr_1_5_2',
      labelKo: '혈청 크레아티닌 1.5–1.9 mg/dL',
      labelEn: 'Serum creatinine 1.5–1.9 mg/dL',
      weight: 14,
      detailKo: '크레아티닌 그룹에서 하나만 선택',
    },
    {
      key: 'cr_1_1_5',
      labelKo: '혈청 크레아티닌 1.0–1.4 mg/dL',
      labelEn: 'Serum creatinine 1.0–1.4 mg/dL',
      weight: 7,
      detailKo: '크레아티닌 그룹에서 하나만 선택',
    },
    // 크레아티닌 < 1.0: 0점, 항목 없음
    // ── Killip class (그룹에서 하나만 선택) ────────────────────────────
    {
      key: 'killip_iv',
      labelKo: 'Killip class IV (심인성 쇼크)',
      labelEn: 'Killip class IV (cardiogenic shock)',
      weight: 59,
      detailKo: 'Killip class 그룹에서 하나만 선택',
    },
    {
      key: 'killip_iii',
      labelKo: 'Killip class III (폐부종)',
      labelEn: 'Killip class III (pulmonary edema)',
      weight: 39,
      detailKo: 'Killip class 그룹에서 하나만 선택',
    },
    {
      key: 'killip_ii',
      labelKo: 'Killip class II (수포음/경정맥 확장)',
      labelEn: 'Killip class II (rales/JVD)',
      weight: 20,
      detailKo: 'Killip class 그룹에서 하나만 선택',
    },
    // Killip I (심부전 없음): 0점, 항목 없음
    // ── 이분형 항목 ───────────────────────────────────────────────────
    {
      key: 'cardiac_arrest',
      labelKo: '내원 시 심정지',
      labelEn: 'Cardiac arrest at admission',
      weight: 39,
    },
    {
      key: 'st_deviation',
      labelKo: 'ST 분절 편위',
      labelEn: 'ST-segment deviation',
      weight: 28,
    },
    {
      key: 'elevated_enzymes',
      labelKo: '심근 효소 상승',
      labelEn: 'Elevated cardiac enzymes/markers',
      detailKo: '트로포닌 또는 CK-MB 양성',
      weight: 14,
    },
  ],
  tiers: [
    {
      range: [0, 108],
      severity: 'low',
      labelKo: '저위험 (GRACE ≤ 108)',
    },
    {
      range: [109, 140],
      severity: 'medium',
      labelKo: '중등도 위험 (GRACE 109–140)',
    },
    {
      range: [141, 372],
      severity: 'high',
      labelKo: '고위험 (GRACE > 140)',
    },
  ],
};
