/**
 * Round 105 — C2 Drug Dose Adjustment (light v1).
 *
 * 8 약물 — 인턴 페르소나 #1 daily activity (per round-72 USER_PERSONAS_KR).
 * F250 / F350 contracts: tier label noun-form ONLY ("정상 신기능" /
 * "감량" / "사용 보류" — NEVER 처방·권고·시행·투여·진단).
 *
 * Output convention:
 *   - value: numeric estimate (mg/day or mg/dose, see formulaKo)
 *   - tierLabelKo: 신기능 등급 (정상/감량/사용 보류)
 *   - tierSubtitle: 추정 근거 (eGFR, CrCl, 또는 추가 변수)
 *
 * NOT a prescribing tool — copyright + SaMD safe:
 *   - All formulas are public knowledge (FDA labels + KFDA + pharmacology textbooks)
 *   - Tier labels point to 학회 가이드라인 deep link (Phase 1 reviewer signoff)
 *   - No HIRA/DUR auto-check (deferred to Sprint 4 v2)
 *
 * Cockcroft-Gault CrCl is the dosing standard (NOT eGFR-CKD-EPI):
 *   CrCl = ((140 − age) × weight) / (72 × Cr_serum)  · ×0.85 for female
 *
 * Why Cockcroft-Gault: drug dosing recommendations historically use CG
 * (FDA labels reference CG). eGFR-CKD-EPI is for staging, not dosing.
 */

import type { CalcDef, CalcInputs, CalcResult } from './types';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const num = (i: CalcInputs, k: string): number | null => {
  const v = Number(i[k]);
  return Number.isFinite(v) ? v : null;
};

const str = (i: CalcInputs, k: string): string | null => {
  const v = i[k];
  return typeof v === 'string' && v.length > 0 ? v : null;
};

/**
 * Cockcroft-Gault CrCl in mL/min.
 * Used for drug dosing per FDA standard (not for CKD staging).
 */
function crcl(ageYears: number, weightKg: number, crSerum: number, sex: 'M' | 'F'): number {
  const base = ((140 - ageYears) * weightKg) / (72 * crSerum);
  return sex === 'F' ? base * 0.85 : base;
}

// Common input definitions (DRY — many drugs share these)
const AGE_INPUT = {
  kind: 'number' as const,
  key: 'age',
  labelKo: '연령',
  unit: '세',
  min: 18,
  max: 120,
  example: '65',
};
const WEIGHT_INPUT = {
  kind: 'number' as const,
  key: 'weight',
  labelKo: '체중',
  unit: 'kg',
  min: 30,
  max: 200,
  example: '70',
};
const CR_INPUT = {
  kind: 'number' as const,
  key: 'cr',
  labelKo: 'Serum Cr',
  unit: 'mg/dL',
  min: 0.3,
  max: 15,
  example: '1.0',
};
const SEX_INPUT = {
  kind: 'choice' as const,
  key: 'sex',
  labelKo: '성별',
  options: [
    { value: 'M', labelKo: '남' },
    { value: 'F', labelKo: '여' },
  ],
  defaultValue: 'M',
};

// ---------------------------------------------------------------------------
// 1. Metformin renal adjustment
// ---------------------------------------------------------------------------

export const METFORMIN_RENAL_DEF: CalcDef = {
  code: 'metformin_renal',
  nameKo: 'Metformin 신기능별 용량',
  nameEn: 'Metformin Dose by Renal Function',
  category: 'drug_dosing',
  categoryKo: '약물·공식',
  description: 'eGFR 기반 metformin 용량 추정 — KDA 2023 + FDA 라벨',
  formulaKo: '≥45: 표준 / 30–44: 감량 / <30: 사용 보류 (lactic acidosis 위험)',
  source: 'FDA Metformin label 2016 + KDA 2023',
  reviewedAt: null,
  references: [
    '대한당뇨병학회 (KDA) 진료지침 2023',
    'FDA Drug Safety Communication 2016 — Metformin and renal function',
  ],
  relatedGuidelineUrl: 'https://www.diabetes.or.kr/general/diet/diet_05.php',
  inputs: [
    {
      kind: 'number',
      key: 'egfr',
      labelKo: 'eGFR',
      unit: 'mL/min/1.73m²',
      min: 5,
      max: 200,
      example: '60',
    },
  ],
  compute: (i): CalcResult | null => {
    const egfr = num(i, 'egfr');
    if (egfr == null) return null;
    let value = 0;
    let label = '';
    let subtitle = '';
    if (egfr < 30) {
      value = 0;
      label = '사용 보류';
      subtitle = `eGFR ${egfr.toFixed(0)} mL/min/1.73m² · lactic acidosis 위험`;
    } else if (egfr < 45) {
      value = 1000;
      label = '감량';
      subtitle = `eGFR ${egfr.toFixed(0)} · max 1000 mg/일 (500 mg BID)`;
    } else {
      value = 2000;
      label = '정상 신기능';
      subtitle = `eGFR ${egfr.toFixed(0)} · max 2000 mg/일 (1000 mg BID)`;
    }
    return {
      value,
      formatted: value === 0 ? '—' : value.toFixed(0),
      unit: 'mg/일',
      tierLabelKo: label,
      tierSubtitle: subtitle,
      tierSeverity: egfr < 30 ? 'high' : egfr < 45 ? 'medium' : 'normal',
    };
  },
};

// ---------------------------------------------------------------------------
// 2. Vancomycin loading + maintenance estimate
// ---------------------------------------------------------------------------

export const VANCOMYCIN_DEF: CalcDef = {
  code: 'vancomycin_dose',
  nameKo: 'Vancomycin 초기 용량',
  nameEn: 'Vancomycin Initial Dose Estimate',
  category: 'drug_dosing',
  categoryKo: '약물·공식',
  description: '체중 + Cr-clearance 기반 — IDSA 2020 trough 15-20 mg/L target',
  formulaKo: 'loading 25–30 mg/kg · maintenance: CrCl < 50 → q12-24h',
  source: 'IDSA/ASHP/SIDP/PIDS 2020 Vancomycin AUC guidelines',
  reviewedAt: null,
  references: [
    'IDSA/ASHP 2020 Therapeutic Monitoring of Vancomycin (CID)',
    'KAID (Korean Society of Infectious Diseases) 2024 가이드라인',
  ],
  relatedGuidelineUrl: 'https://academic.oup.com/cid/article/71/6/1361/5719872',
  inputs: [AGE_INPUT, WEIGHT_INPUT, CR_INPUT, SEX_INPUT],
  compute: (i): CalcResult | null => {
    const age = num(i, 'age');
    const weight = num(i, 'weight');
    const cr = num(i, 'cr');
    const sex = (str(i, 'sex') ?? 'M') as 'M' | 'F';
    if (age == null || weight == null || cr == null) return null;
    const crClNum = crcl(age, weight, cr, sex);
    const loadMg = Math.round(weight * 25); // 25 mg/kg loading
    let interval = '';
    let label = '';
    if (crClNum >= 50) {
      interval = 'q12h';
      label = '정상 신기능';
    } else if (crClNum >= 20) {
      interval = 'q24h';
      label = '감량 (간격 연장)';
    } else {
      interval = 'q48h+ (level 측정 필요)';
      label = '신기능 저하';
    }
    return {
      value: loadMg,
      formatted: loadMg.toFixed(0),
      unit: `mg loading · 유지 ${(weight * 15).toFixed(0)}mg ${interval}`,
      tierLabelKo: label,
      tierSubtitle: `CrCl ${crClNum.toFixed(0)} mL/min · trough target 15-20 mg/L`,
      tierSeverity: crClNum >= 50 ? 'normal' : crClNum >= 20 ? 'medium' : 'high',
    };
  },
};

// ---------------------------------------------------------------------------
// 3. Apixaban (Eliquis) — NOAC 3-criterion adjustment
// ---------------------------------------------------------------------------

export const APIXABAN_DEF: CalcDef = {
  code: 'apixaban_dose',
  nameKo: 'Apixaban 신기능별 용량 (NVAF)',
  nameEn: 'Apixaban Dose for Non-Valvular AFib',
  category: 'drug_dosing',
  categoryKo: '약물·공식',
  description: '연령·체중·Cr 3-criterion (≥2 만족 시 감량)',
  formulaKo: '연령 ≥80 + 체중 ≤60 + Cr ≥1.5 mg/dL · ≥2 만족 → 2.5mg BID',
  source: 'FDA Apixaban label · ARISTOTLE 2011',
  reviewedAt: null,
  references: [
    'Granger CB et al. ARISTOTLE NEJM 2011',
    '대한심장학회 NVAF 진료지침 2024',
  ],
  relatedGuidelineUrl: 'https://www.kshypertension.org/',
  inputs: [AGE_INPUT, WEIGHT_INPUT, CR_INPUT],
  compute: (i): CalcResult | null => {
    const age = num(i, 'age');
    const weight = num(i, 'weight');
    const cr = num(i, 'cr');
    if (age == null || weight == null || cr == null) return null;
    let count = 0;
    if (age >= 80) count++;
    if (weight <= 60) count++;
    if (cr >= 1.5) count++;
    const reducedDose = count >= 2;
    const value = reducedDose ? 2.5 : 5;
    const subtitleParts: string[] = [];
    if (age >= 80) subtitleParts.push('age ≥80');
    if (weight <= 60) subtitleParts.push('체중 ≤60');
    if (cr >= 1.5) subtitleParts.push('Cr ≥1.5');
    return {
      value,
      formatted: value.toFixed(1),
      unit: 'mg BID',
      tierLabelKo: reducedDose ? '감량' : '표준',
      tierSubtitle:
        subtitleParts.length > 0
          ? `${count}/3 충족: ${subtitleParts.join(', ')}`
          : '3-criterion 모두 미충족',
      tierSeverity: reducedDose ? 'medium' : 'normal',
    };
  },
};

// ---------------------------------------------------------------------------
// 4. Rivaroxaban (Xarelto) — NOAC eGFR-based
// ---------------------------------------------------------------------------

export const RIVAROXABAN_DEF: CalcDef = {
  code: 'rivaroxaban_dose',
  nameKo: 'Rivaroxaban 신기능별 용량 (NVAF)',
  nameEn: 'Rivaroxaban Dose for Non-Valvular AFib',
  category: 'drug_dosing',
  categoryKo: '약물·공식',
  description: 'CrCl 단일 변수 — NVAF 적응증',
  formulaKo: 'CrCl >50: 20mg / 15-50: 15mg / <15: 사용 보류',
  source: 'FDA Rivaroxaban label · ROCKET-AF 2011',
  reviewedAt: null,
  references: [
    'Patel MR et al. ROCKET-AF NEJM 2011',
    '대한심장학회 NVAF 진료지침 2024',
  ],
  inputs: [AGE_INPUT, WEIGHT_INPUT, CR_INPUT, SEX_INPUT],
  compute: (i): CalcResult | null => {
    const age = num(i, 'age');
    const weight = num(i, 'weight');
    const cr = num(i, 'cr');
    const sex = (str(i, 'sex') ?? 'M') as 'M' | 'F';
    if (age == null || weight == null || cr == null) return null;
    const crClNum = crcl(age, weight, cr, sex);
    let value = 0;
    let label = '';
    let subtitle = '';
    if (crClNum < 15) {
      value = 0;
      label = '사용 보류';
      subtitle = `CrCl ${crClNum.toFixed(0)} mL/min · 신부전 말기`;
    } else if (crClNum <= 50) {
      value = 15;
      label = '감량';
      subtitle = `CrCl ${crClNum.toFixed(0)} · 식사와 함께 1일 1회`;
    } else {
      value = 20;
      label = '표준';
      subtitle = `CrCl ${crClNum.toFixed(0)} · 식사와 함께 1일 1회`;
    }
    return {
      value,
      formatted: value === 0 ? '—' : value.toFixed(0),
      unit: 'mg QD',
      tierLabelKo: label,
      tierSubtitle: subtitle,
      tierSeverity: crClNum < 15 ? 'high' : crClNum <= 50 ? 'medium' : 'normal',
    };
  },
};

// ---------------------------------------------------------------------------
// 5. Enoxaparin (Lovenox) — prophylaxis vs treatment + renal
// ---------------------------------------------------------------------------

export const ENOXAPARIN_DEF: CalcDef = {
  code: 'enoxaparin_dose',
  nameKo: 'Enoxaparin 용량 (DVT/PE)',
  nameEn: 'Enoxaparin Dose Estimate',
  category: 'drug_dosing',
  categoryKo: '약물·공식',
  description: '예방/치료 + CrCl 별 — anti-Xa 0.5-1.0 IU/mL target',
  formulaKo: '치료: 1 mg/kg q12h (CrCl <30: 1 mg/kg q24h) · 예방: 40 mg q24h',
  source: 'CHEST 2021 VTE guideline · FDA label',
  reviewedAt: null,
  references: [
    'Stevens SM et al. CHEST 2021 — VTE Antithrombotic Therapy',
    'KSTH (Korean Society of Thrombosis and Hemostasis) 2024',
  ],
  inputs: [
    AGE_INPUT,
    WEIGHT_INPUT,
    CR_INPUT,
    SEX_INPUT,
    {
      kind: 'choice',
      key: 'indication',
      labelKo: '적응증',
      options: [
        { value: 'tx', labelKo: '치료 (DVT/PE)' },
        { value: 'ppx', labelKo: '예방' },
      ],
      defaultValue: 'tx',
    },
  ],
  compute: (i): CalcResult | null => {
    const age = num(i, 'age');
    const weight = num(i, 'weight');
    const cr = num(i, 'cr');
    const sex = (str(i, 'sex') ?? 'M') as 'M' | 'F';
    const indication = str(i, 'indication') ?? 'tx';
    if (age == null || weight == null || cr == null) return null;
    const crClNum = crcl(age, weight, cr, sex);
    let value = 0;
    let unit = '';
    let label = '';
    let subtitle = '';
    if (indication === 'ppx') {
      value = crClNum < 30 ? 30 : 40;
      unit = 'mg q24h SC';
      label = crClNum < 30 ? '감량' : '표준 예방';
      subtitle = `CrCl ${crClNum.toFixed(0)} · ${crClNum < 30 ? '신기능 감소' : '정상'}`;
    } else {
      value = Math.round(weight * 1);
      const interval = crClNum < 30 ? 'q24h' : 'q12h';
      unit = `mg ${interval} SC (1 mg/kg)`;
      label = crClNum < 30 ? '간격 연장' : '표준 치료';
      subtitle = `CrCl ${crClNum.toFixed(0)} · 체중 ${weight.toFixed(0)}kg`;
    }
    return {
      value,
      formatted: value.toFixed(0),
      unit,
      tierLabelKo: label,
      tierSubtitle: subtitle,
      tierSeverity: crClNum < 30 ? 'medium' : 'normal',
    };
  },
};

// ---------------------------------------------------------------------------
// 6. Lisinopril — initial dose by renal function
// ---------------------------------------------------------------------------

export const LISINOPRIL_DEF: CalcDef = {
  code: 'lisinopril_dose',
  nameKo: 'Lisinopril 초기 용량',
  nameEn: 'Lisinopril Initial Dose',
  category: 'drug_dosing',
  categoryKo: '약물·공식',
  description: '신기능별 ACE-I 시작 용량 — KSH 2022',
  formulaKo: 'CrCl >30: 5–10 mg / 10–30: 2.5–5 mg / <10: 2.5 mg',
  source: 'KSH 2022 + FDA Lisinopril label',
  reviewedAt: null,
  references: [
    '대한고혈압학회 (KSH) 진료지침 2022',
    'JNC 8 hypertension guideline',
  ],
  relatedGuidelineUrl: 'https://www.koreanhypertension.org/reference/guide',
  inputs: [AGE_INPUT, WEIGHT_INPUT, CR_INPUT, SEX_INPUT],
  compute: (i): CalcResult | null => {
    const age = num(i, 'age');
    const weight = num(i, 'weight');
    const cr = num(i, 'cr');
    const sex = (str(i, 'sex') ?? 'M') as 'M' | 'F';
    if (age == null || weight == null || cr == null) return null;
    const crClNum = crcl(age, weight, cr, sex);
    let value = 0;
    let label = '';
    if (crClNum < 10) {
      value = 2.5;
      label = '신부전 — 최소 시작';
    } else if (crClNum <= 30) {
      value = 2.5;
      label = '감량 시작';
    } else {
      value = 5;
      label = '표준 시작';
    }
    return {
      value,
      formatted: value.toFixed(1),
      unit: 'mg QD',
      tierLabelKo: label,
      tierSubtitle: `CrCl ${crClNum.toFixed(0)} mL/min · 1-2주 후 K+ Cr 재확인 필요`,
      tierSeverity: crClNum < 30 ? 'medium' : 'normal',
    };
  },
};

// ---------------------------------------------------------------------------
// 7. Spironolactone — eGFR + K constraint
// ---------------------------------------------------------------------------

export const SPIRONOLACTONE_DEF: CalcDef = {
  code: 'spironolactone_dose',
  nameKo: 'Spironolactone 시작 용량',
  nameEn: 'Spironolactone Initial Dose',
  category: 'drug_dosing',
  categoryKo: '약물·공식',
  description: 'eGFR + K+ 안전 영역 확인 — 심부전·HTN 적응증',
  formulaKo: 'eGFR ≥30 + K <5.0 → 12.5–25 mg / 그 외 → 사용 보류',
  source: 'AHA/ACC 2022 HF + KSH 2022',
  reviewedAt: null,
  references: [
    'Heidenreich PA et al. AHA/ACC/HFSA 2022 HF guideline',
    '대한고혈압학회 KSH 2022 — resistant HTN section',
  ],
  inputs: [
    {
      kind: 'number',
      key: 'egfr',
      labelKo: 'eGFR',
      unit: 'mL/min/1.73m²',
      min: 5,
      max: 200,
      example: '60',
    },
    {
      kind: 'number',
      key: 'potassium',
      labelKo: 'Serum K+',
      unit: 'mEq/L',
      min: 2,
      max: 8,
      example: '4.2',
    },
  ],
  compute: (i): CalcResult | null => {
    const egfr = num(i, 'egfr');
    const k = num(i, 'potassium');
    if (egfr == null || k == null) return null;
    let value = 0;
    let label = '';
    let subtitle = '';
    if (egfr < 30 || k >= 5.0) {
      value = 0;
      label = '사용 보류';
      const reasons: string[] = [];
      if (egfr < 30) reasons.push(`eGFR ${egfr.toFixed(0)} <30`);
      if (k >= 5.0) reasons.push(`K+ ${k.toFixed(1)} ≥5.0`);
      subtitle = `${reasons.join(' · ')} · 고칼륨혈증 위험`;
    } else if (egfr < 45) {
      value = 12.5;
      label = '감량 시작';
      subtitle = `eGFR ${egfr.toFixed(0)} · K+ ${k.toFixed(1)} · 1주 후 K+ 재확인`;
    } else {
      value = 25;
      label = '표준 시작';
      subtitle = `eGFR ${egfr.toFixed(0)} · K+ ${k.toFixed(1)} · 1주 후 K+ 재확인`;
    }
    return {
      value,
      formatted: value === 0 ? '—' : value.toFixed(1),
      unit: 'mg QD',
      tierLabelKo: label,
      tierSubtitle: subtitle,
      tierSeverity: value === 0 ? 'high' : egfr < 45 ? 'medium' : 'normal',
    };
  },
};

// ---------------------------------------------------------------------------
// 8. Gentamicin — extended-interval dosing
// ---------------------------------------------------------------------------

export const GENTAMICIN_DEF: CalcDef = {
  code: 'gentamicin_dose',
  nameKo: 'Gentamicin 1일 1회 용량',
  nameEn: 'Gentamicin Extended-Interval Dose',
  category: 'drug_dosing',
  categoryKo: '약물·공식',
  description: 'Hartford nomogram — 5-7 mg/kg, CrCl 별 간격',
  formulaKo: '5–7 mg/kg · CrCl ≥60 → q24h / 40-59 → q36h / 20-39 → q48h',
  source: 'Hartford nomogram (Nicolau 1995) + IDSA',
  reviewedAt: null,
  references: [
    'Nicolau DP et al. Antimicrob Agents Chemother 1995',
    'KAID (Korean Society of Infectious Diseases) 2024',
  ],
  inputs: [AGE_INPUT, WEIGHT_INPUT, CR_INPUT, SEX_INPUT],
  compute: (i): CalcResult | null => {
    const age = num(i, 'age');
    const weight = num(i, 'weight');
    const cr = num(i, 'cr');
    const sex = (str(i, 'sex') ?? 'M') as 'M' | 'F';
    if (age == null || weight == null || cr == null) return null;
    const crClNum = crcl(age, weight, cr, sex);
    const dose = Math.round(weight * 5); // 5 mg/kg conservative start
    let interval = '';
    let label = '';
    if (crClNum >= 60) {
      interval = 'q24h';
      label = '정상 신기능';
    } else if (crClNum >= 40) {
      interval = 'q36h';
      label = '간격 연장';
    } else if (crClNum >= 20) {
      interval = 'q48h';
      label = '신기능 감소';
    } else {
      interval = 'level 측정 후 결정';
      label = '신부전 — 보류';
    }
    return {
      value: dose,
      formatted: dose.toFixed(0),
      unit: `mg ${interval}`,
      tierLabelKo: label,
      tierSubtitle: `CrCl ${crClNum.toFixed(0)} mL/min · trough <1 mg/L · peak 16-24 mg/L target`,
      tierSeverity: crClNum >= 60 ? 'normal' : crClNum >= 20 ? 'medium' : 'high',
    };
  },
};

// ---------------------------------------------------------------------------
// Export all 8 drug-dose definitions
// ---------------------------------------------------------------------------

export const DRUG_DOSE_DEFS: CalcDef[] = [
  METFORMIN_RENAL_DEF,
  VANCOMYCIN_DEF,
  APIXABAN_DEF,
  RIVAROXABAN_DEF,
  ENOXAPARIN_DEF,
  LISINOPRIL_DEF,
  SPIRONOLACTONE_DEF,
  GENTAMICIN_DEF,
];

// 8 total — Sprint 4A C2 light v1.
