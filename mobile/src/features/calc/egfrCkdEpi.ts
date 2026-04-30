import type { CalcDef, CalcInputs, CalcResult } from './types';

/**
 * eGFR — CKD-EPI 2021 (race-free formula).
 *
 * Inker LA et al., NEJM 2021 — supersedes 2009 CKD-EPI by removing
 * the race coefficient. Endorsed by KDIGO 2024.
 *
 * Formula:
 *   eGFR = 142 × min(Scr/κ, 1)^α × max(Scr/κ, 1)^(-1.200) × 0.9938^age × (1.012 if female)
 *   where κ = 0.7 (female) or 0.9 (male)
 *         α = -0.241 (female) or -0.302 (male)
 *
 * Output: mL/min/1.73m². Tier per KDIGO CKD G stages.
 */
export const EGFR_CKD_EPI_DEF: CalcDef = {
  code: 'egfr-ckd-epi',
  nameKo: 'eGFR (CKD-EPI 2021)',
  nameEn: 'eGFR (CKD-EPI 2021, race-free)',
  category: 'drug_dosing',
  categoryKo: '약물·공식',
  description: '신기능 평가 — 사구체여과율 추정 (race-free)',
  formulaKo: 'CKD-EPI 2021: 142 × min(Scr/κ,1)^α × max(Scr/κ,1)^-1.2 × 0.9938^age × (1.012 if F)',
  source: 'Inker LA et al., NEJM 2021',
  reviewedAt: null,
  references: [
    'Inker LA, Eneanya ND, Coresh J, et al. New Creatinine- and Cystatin C-Based Equations to Estimate GFR without Race. N Engl J Med. 2021;385(19):1737-1749.',
    'KDIGO 2024 Clinical Practice Guideline for the Evaluation and Management of Chronic Kidney Disease.',
  ],
  inputs: [
    { kind: 'number', key: 'scr', labelKo: '혈청 크레아티닌 (Scr)', unit: 'mg/dL', min: 0.1, max: 20, example: '1.0' },
    { kind: 'number', key: 'age', labelKo: '나이', unit: '세', min: 18, max: 120, example: '60' },
    {
      kind: 'choice',
      key: 'sex',
      labelKo: '성별',
      defaultValue: 'M',
      options: [
        { value: 'M', labelKo: '남성' },
        { value: 'F', labelKo: '여성' },
      ],
    },
  ],
  compute: (i: CalcInputs): CalcResult | null => {
    const scr = Number(i.scr);
    const age = Number(i.age);
    const sex = String(i.sex ?? 'M');
    if (!Number.isFinite(scr) || !Number.isFinite(age) || scr <= 0 || age <= 0) return null;

    const isFemale = sex === 'F';
    const kappa = isFemale ? 0.7 : 0.9;
    const alpha = isFemale ? -0.241 : -0.302;
    const sexFactor = isFemale ? 1.012 : 1.0;

    const ratio = scr / kappa;
    const minTerm = Math.pow(Math.min(ratio, 1), alpha);
    const maxTerm = Math.pow(Math.max(ratio, 1), -1.2);
    const ageTerm = Math.pow(0.9938, age);

    const egfr = 142 * minTerm * maxTerm * ageTerm * sexFactor;

    let tierLabelKo: string;
    let tierSeverity: CalcResult['tierSeverity'];
    let stage: string;
    if (egfr >= 90) {
      stage = 'G1';
      tierLabelKo = '정상 또는 ↑';
      tierSeverity = 'normal';
    } else if (egfr >= 60) {
      stage = 'G2';
      tierLabelKo = '경도 ↓';
      tierSeverity = 'normal';
    } else if (egfr >= 45) {
      stage = 'G3a';
      tierLabelKo = '경증-중등도 ↓';
      tierSeverity = 'medium';
    } else if (egfr >= 30) {
      stage = 'G3b';
      tierLabelKo = '중등도-중증 ↓';
      tierSeverity = 'medium';
    } else if (egfr >= 15) {
      stage = 'G4';
      tierLabelKo = '중증 ↓';
      tierSeverity = 'high';
    } else {
      stage = 'G5';
      tierLabelKo = '말기 신부전';
      tierSeverity = 'high';
    }

    return {
      value: egfr,
      formatted: egfr.toFixed(1),
      unit: 'mL/min/1.73m²',
      tierLabelKo: `CKD ${stage} · ${tierLabelKo}`,
      tierSeverity,
      tierSubtitle: 'KDIGO 2024 stage',
    };
  },
  relatedGuidelineUrl: 'https://kdigo.org/guidelines/ckd-evaluation-and-management/',
};
