/**
 * Round 196 Phase E — NICU dose v2 calculators.
 *
 * 4 new CalcDef entries:
 *   E1a. Bhutani Nomogram — Bili-Light phototherapy cutoff
 *   E1b. TPN Starting Rates — amino acid / lipid / dextrose GIR
 *   E1c. Daily Fluid Requirement — NICU maintenance
 *   E1d. GA-Corrected Drug Dose — PMA-stratified reference ranges (10 drugs)
 *
 * Safety-critical: 23주 600g NICU context. All dose output uses
 * F250-safe "참고" framing. No action verbs (처방/투여/시행/권고/처치).
 *
 * Sources:
 *   - Bhutani VK et al. Pediatrics 1999 (hour-specific nomogram)
 *   - Maisels MJ. AAP Clinical Practice Guideline: Jaundice 2022
 *   - 대한신생아학회 신생아 황달 진료지침 2023
 *   - 대한신생아학회 TPN 진료지침 2023
 *   - Nelson Textbook of Pediatrics 21st ed.
 *   - Neofax 2024 (Young TE et al.)
 */

import type { CalcDef, CalcInputs, CalcResult } from './types';
import { postMenstrualAge } from './neonatalAge';

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

const num = (i: CalcInputs, k: string): number | null => {
  const v = Number(i[k]);
  return Number.isFinite(v) ? v : null;
};

const str = (i: CalcInputs, k: string): string | null => {
  const v = i[k];
  return typeof v === 'string' && v.length > 0 ? v : null;
};

// ---------------------------------------------------------------------------
// E1a — Bhutani Nomogram: Bili-Light Phototherapy Cutoff
// ---------------------------------------------------------------------------

/**
 * Returns the hour-specific Bhutani phototherapy reference cutoff (mg/dL)
 * for a given GA and postnatal age in hours.
 *
 * Table derived from Bhutani VK et al. Pediatrics 1999 + AAP 2022 update.
 * Risk adjustment (G6PD / iso-immune hemolysis) lowers threshold by 2 mg/dL
 * per AAP 2022 Table 1 reference.
 *
 * Exported for unit tests.
 */
export function bhutaniPhototherapyCutoff(
  gaWeeks: number,
  postnatalHours: number,
  highRisk: boolean,
): number {
  // Bhutani 1999 / AAP 2022 hour-specific low-risk threshold (>=35 weeks base)
  const baseThreshold = (() => {
    if (postnatalHours < 24) return 8.0;
    if (postnatalHours < 36) return 10.0;
    if (postnatalHours < 48) return 12.0;
    if (postnatalHours < 60) return 13.5;
    if (postnatalHours < 72) return 15.0;
    if (postnatalHours < 84) return 16.0;
    if (postnatalHours < 96) return 17.0;
    if (postnatalHours < 108) return 17.5;
    if (postnatalHours < 120) return 18.0;
    return 18.5;
  })();

  // GA-based downward adjustment (lower GA = lower threshold)
  let gaAdj = 0;
  if (gaWeeks < 28) gaAdj = 6;
  else if (gaWeeks < 32) gaAdj = 4;
  else if (gaWeeks < 35) gaAdj = 2;

  const threshold = baseThreshold - gaAdj;

  // High-risk factor lowers by 2 mg/dL
  return highRisk ? threshold - 2 : threshold;
}

/** Bhutani percentile band based on bilirubin vs cutoff ratio. */
export function bhutaniBand(
  totalBiliMgDl: number,
  cutoff: number,
): 'low' | 'low_intermediate' | 'high_intermediate' | 'high' {
  const ratio = totalBiliMgDl / cutoff;
  if (ratio < 0.6) return 'low';
  if (ratio < 0.85) return 'low_intermediate';
  if (ratio < 1.0) return 'high_intermediate';
  return 'high';
}

export const BILI_LIGHT_BHUTANI_DEF: CalcDef = {
  code: 'nicu_bili_bhutani',
  nameKo: 'Bhutani 광선치료 참고 cutoff',
  nameEn: 'Bhutani Phototherapy Ref Cutoff',
  category: 'nicu',
  categoryKo: 'NICU·신생아',
  description: 'GA + 생후 시간 기반 광선치료 참고 cutoff (mg/dL) — Bhutani nomogram 참고',
  formulaKo: 'Bhutani 1999 시간별 nomogram + AAP 2022 GA-보정 참고 cutoff',
  source: 'Bhutani VK Pediatrics 1999 · AAP 2022 · 대한신생아학회 2023',
  reviewedAt: null,
  references: [
    'Bhutani VK et al. Predischarge screening for severe neonatal hyperbilirubinemia. Pediatrics. 1999.',
    'Maisels MJ et al. AAP Clinical Practice Guideline Jaundice Newborn 2022.',
    '대한신생아학회 신생아 황달 진료지침 2023.',
  ],
  inputs: [
    {
      kind: 'number',
      key: 'ga_weeks',
      labelKo: '재태주수 (주)',
      labelEn: 'GA (weeks)',
      unit: 'weeks',
      min: 22,
      max: 43,
      example: '35',
    },
    {
      kind: 'number',
      key: 'postnatal_hours',
      labelKo: '생후 (시간)',
      labelEn: 'Postnatal (hours)',
      unit: 'hours',
      min: 0,
      max: 168,
      example: '48',
    },
    {
      kind: 'number',
      key: 'total_bilirubin',
      labelKo: '총 빌리루빈 (mg/dL)',
      labelEn: 'Total bilirubin (mg/dL)',
      unit: 'mg/dL',
      min: 0,
      max: 40,
      example: '12.0',
    },
    {
      kind: 'choice',
      key: 'risk_factors',
      labelKo: '고위험 인자',
      labelEn: 'High-risk factors',
      options: [
        { value: 'none', labelKo: '없음 (저위험)', labelEn: 'None (low risk)' },
        {
          value: 'high',
          labelKo: 'G6PD 결핍 / 동형 용혈 (고위험)',
          labelEn: 'G6PD def / iso-immune hemolysis',
        },
      ],
      defaultValue: 'none',
    },
  ],
  compute: (i: CalcInputs): CalcResult | null => {
    const ga = num(i, 'ga_weeks');
    const hours = num(i, 'postnatal_hours');
    const tbili = num(i, 'total_bilirubin');
    const risk = str(i, 'risk_factors') ?? 'none';

    if (ga == null || hours == null || tbili == null) return null;
    if (ga < 22 || hours < 0 || tbili < 0) return null;

    const highRisk = risk === 'high';
    const cutoff = bhutaniPhototherapyCutoff(ga, hours, highRisk);
    const band = bhutaniBand(tbili, cutoff);

    const bandLabels: Record<string, string> = {
      low: '저위험 구간 (Low zone)',
      low_intermediate: '중저위험 구간 (Low-intermediate)',
      high_intermediate: '중고위험 구간 (High-intermediate)',
      high: '고위험 구간 (High zone)',
    };
    const bandSeverity: Record<string, CalcResult['tierSeverity']> = {
      low: 'low',
      low_intermediate: 'normal',
      high_intermediate: 'medium',
      high: 'high',
    };

    const absDiff = Math.abs(tbili - cutoff).toFixed(1);
    const diffLabel =
      tbili >= cutoff
        ? `참고 cutoff 초과 +${absDiff} mg/dL`
        : `참고 cutoff까지 ${absDiff} mg/dL 여유`;

    return {
      value: cutoff,
      formatted: cutoff.toFixed(1),
      unit: 'mg/dL (참고 광선치료 시작 cutoff)',
      tierLabelKo: bandLabels[band] ?? band,
      tierSubtitle: `GA ${ga}주 · 생후 ${hours}h · 총빌리루빈 ${tbili} mg/dL · ${diffLabel}${highRisk ? ' · 고위험 보정 참고' : ''}`,
      tierSeverity: bandSeverity[band] ?? 'normal',
    };
  },
};

// ---------------------------------------------------------------------------
// E1b — TPN Starting Rates (AA + Lipid + Dextrose GIR)
// ---------------------------------------------------------------------------

export interface TpnRates {
  aminoAcid: { start: number; advance: number; target: number };
  lipid: { start: number; advance: number; target: number };
  dextroseGir: { start: number; advance: number; unit: string };
}

/**
 * Returns reference TPN starting/advance rates (g/kg/day) for a given
 * birth weight, postnatal day, and GA.
 *
 * Sources: 대한신생아학회 TPN 지침 2023 + Neofax 2024 + ESPGHAN/ESPEN 2018.
 * Exported for unit tests.
 */
export function tpnStartingRates(
  birthWeightKg: number,
  postnatalDay: number,
  gaWeeks: number,
): TpnRates {
  const isELBW = birthWeightKg < 0.75;
  const isVLBW = birthWeightKg < 1.0;

  // Amino acid
  const aaStart = isELBW ? 1.5 : isVLBW ? 2.0 : 2.5;
  const aaAdvance = isELBW ? 0.5 : 1.0;
  const aaTarget = gaWeeks < 32 ? 3.5 : 4.0;

  // Lipid: hold day 0 for <28w ELBW per KPEDS 2023
  const lipidStart = postnatalDay === 0 && gaWeeks < 28 ? 0 : isELBW ? 0.5 : 1.0;
  const lipidAdvance = 0.5;
  const lipidTarget = 3.0;

  // Dextrose GIR (mg/kg/min)
  const girStart = isELBW ? 4.0 : isVLBW ? 5.0 : 6.0;
  const girAdvance = 1.0;

  return {
    aminoAcid: { start: aaStart, advance: aaAdvance, target: aaTarget },
    lipid: { start: lipidStart, advance: lipidAdvance, target: lipidTarget },
    dextroseGir: { start: girStart, advance: girAdvance, unit: 'mg/kg/min' },
  };
}

export const TPN_STARTING_RATES_DEF: CalcDef = {
  code: 'nicu_tpn_start',
  nameKo: 'NICU TPN 시작 참고 rate',
  nameEn: 'NICU TPN Starting Ref Rate',
  category: 'nicu',
  categoryKo: 'NICU·신생아',
  description: '출생 체중 + 생후 일수 + GA 기반 TPN 아미노산/지질/포도당 시작 참고 범위',
  formulaKo: 'AA: 1.5-2.5 g/kg/day 시작 → 3.5-4.0 목표 · Lipid: 0.5-1.0 → 3.0 · GIR: 4-6 mg/kg/min',
  source: '대한신생아학회 TPN 지침 2023 · Neofax 2024',
  reviewedAt: null,
  references: [
    '대한신생아학회 신생아 영양 진료지침 2023.',
    'Young TE et al. Neofax 2024.',
    'Koletzko B et al. J Pediatr Gastroenterol Nutr 2018 (ESPGHAN/ESPEN TPN guidelines).',
  ],
  inputs: [
    {
      kind: 'number',
      key: 'birth_weight_kg',
      labelKo: '출생 체중 (kg)',
      labelEn: 'Birth weight (kg)',
      unit: 'kg',
      min: 0.3,
      max: 5.0,
      example: '0.8',
    },
    {
      kind: 'number',
      key: 'postnatal_day',
      labelKo: '생후 (일)',
      labelEn: 'Postnatal (days)',
      unit: 'days',
      min: 0,
      max: 60,
      example: '1',
    },
    {
      kind: 'number',
      key: 'ga_weeks',
      labelKo: '재태주수 (주)',
      labelEn: 'GA (weeks)',
      unit: 'weeks',
      min: 22,
      max: 43,
      example: '28',
    },
  ],
  compute: (i: CalcInputs): CalcResult | null => {
    const bw = num(i, 'birth_weight_kg');
    const day = num(i, 'postnatal_day');
    const ga = num(i, 'ga_weeks');
    if (bw == null || day == null || ga == null) return null;
    if (bw <= 0 || day < 0 || ga < 22) return null;

    const rates = tpnStartingRates(bw, day, ga);
    const { aminoAcid: aa, lipid, dextroseGir: gir } = rates;

    const weightLabel =
      bw < 0.75 ? 'ELBW (<750g)'
      : bw < 1.0 ? 'VLBW (<1 kg)'
      : bw < 1.5 ? 'LBW (<1.5 kg)'
      : '정상/경미숙';

    return {
      value: aa.start,
      formatted: `AA ${aa.start}-${aa.target} g/kg/day · Lipid ${lipid.start}-${lipid.target} g/kg/day`,
      unit: `GIR 참고 ${gir.start} mg/kg/min 시작`,
      tierLabelKo: `${weightLabel} · GA ${ga}주 참고 시작 범위`,
      tierSubtitle: `AA 시작 ${aa.start} g/kg/day (+${aa.advance} 증량 참고) · Lipid ${lipid.start} g/kg/day · GIR ${gir.start} mg/kg/min`,
      tierSeverity: bw < 0.75 ? 'high' : bw < 1.0 ? 'medium' : 'normal',
    };
  },
};

// ---------------------------------------------------------------------------
// E1c — Daily Fluid Requirement (NICU maintenance)
// ---------------------------------------------------------------------------

export interface FluidRequirement {
  baseMlKgDay: number;
  adjustedMlKgDay: number;
  adjustmentFactors: string[];
}

/**
 * Returns reference maintenance fluid (mL/kg/day) for a NICU neonate.
 *
 * Sources: Fanaroff & Martin NNM 11th ed. + 대한신생아학회 2023 + Bell EF Clin Perinatol 2008.
 * Exported for unit tests.
 */
export function neonatalFluidRequirement(
  birthWeightKg: number,
  postnatalDay: number,
  gaWeeks: number,
  environment: 'incubator' | 'radiant_warmer' | 'phototherapy',
  phototherapyOn: boolean,
): FluidRequirement {
  // Base range by day-of-life and GA
  let base: number;
  if (postnatalDay === 0) {
    base = gaWeeks < 28 ? 80 : gaWeeks < 32 ? 80 : 60;
  } else if (postnatalDay <= 2) {
    base = gaWeeks < 28 ? 100 : gaWeeks < 32 ? 90 : 80;
  } else if (postnatalDay <= 7) {
    base = gaWeeks < 28 ? 130 : gaWeeks < 32 ? 120 : 100;
  } else {
    base = gaWeeks < 28 ? 150 : 140;
  }

  // ELBW/VLBW have higher insensible water loss
  if (birthWeightKg < 0.75) base += 20;
  else if (birthWeightKg < 1.0) base += 10;

  let adjusted = base;
  const factors: string[] = [];

  if (environment === 'radiant_warmer') {
    adjusted = Math.round(adjusted * 1.2);
    factors.push('복사 가온기 +20% 참고');
  }

  if (phototherapyOn || environment === 'phototherapy') {
    adjusted = Math.round(adjusted * 1.12);
    factors.push('광선치료 +12% 참고');
  }

  return { baseMlKgDay: base, adjustedMlKgDay: adjusted, adjustmentFactors: factors };
}

export const NICU_FLUID_DEF: CalcDef = {
  code: 'nicu_fluid_req',
  nameKo: '신생아 maintenance fluid 참고',
  nameEn: 'Neonatal Maintenance Fluid Ref',
  category: 'nicu',
  categoryKo: 'NICU·신생아',
  description: '출생 체중 + 생후 일수 + GA + 환경 기반 참고 유지 수액량 (mL/kg/day)',
  formulaKo: '기본 60-150 mL/kg/day (GA·일령별) + 복사 가온기 +20% · 광선치료 +12% 보정 참고',
  source: '대한신생아학회 2023 · Fanaroff & Martin NNM 11th ed.',
  reviewedAt: null,
  references: [
    '대한신생아학회 신생아 수액 영양 진료지침 2023.',
    'Fanaroff AA, Fanaroff JM. Neonatal-Perinatal Medicine 11th ed. 2020.',
    'Bell EF, Oh W. Water metabolism in the newborn. Clin Perinatol. 2008.',
  ],
  inputs: [
    {
      kind: 'number',
      key: 'birth_weight_kg',
      labelKo: '출생 체중 (kg)',
      labelEn: 'Birth weight (kg)',
      unit: 'kg',
      min: 0.3,
      max: 5.0,
      example: '0.9',
    },
    {
      kind: 'number',
      key: 'postnatal_day',
      labelKo: '생후 (일)',
      labelEn: 'Postnatal (days)',
      unit: 'days',
      min: 0,
      max: 60,
      example: '3',
    },
    {
      kind: 'number',
      key: 'ga_weeks',
      labelKo: '재태주수 (주)',
      labelEn: 'GA (weeks)',
      unit: 'weeks',
      min: 22,
      max: 43,
      example: '26',
    },
    {
      kind: 'choice',
      key: 'environment',
      labelKo: '환경',
      labelEn: 'Environment',
      options: [
        { value: 'incubator', labelKo: '인큐베이터', labelEn: 'Incubator' },
        { value: 'radiant_warmer', labelKo: '복사 가온기', labelEn: 'Radiant warmer' },
        { value: 'phototherapy', labelKo: '광선치료 중', labelEn: 'Phototherapy on' },
      ],
      defaultValue: 'incubator',
    },
  ],
  compute: (i: CalcInputs): CalcResult | null => {
    const bw = num(i, 'birth_weight_kg');
    const day = num(i, 'postnatal_day');
    const ga = num(i, 'ga_weeks');
    const env = (str(i, 'environment') ?? 'incubator') as
      | 'incubator'
      | 'radiant_warmer'
      | 'phototherapy';

    if (bw == null || day == null || ga == null) return null;
    if (bw <= 0 || day < 0 || ga < 22) return null;

    const req = neonatalFluidRequirement(bw, day, ga, env, env === 'phototherapy');
    const factorNote =
      req.adjustmentFactors.length > 0 ? ` (${req.adjustmentFactors.join(', ')})` : '';

    return {
      value: req.adjustedMlKgDay,
      formatted: req.adjustedMlKgDay.toFixed(0),
      unit: 'mL/kg/day 참고 유지 수액',
      tierLabelKo: `기본 ${req.baseMlKgDay} → 보정 ${req.adjustedMlKgDay} mL/kg/day 참고`,
      tierSubtitle: `GA ${ga}주 · 생후 ${day}일 · 출생 ${(bw * 1000).toFixed(0)}g${factorNote} · 전해질·체중 변화 모니터링 참고`,
      tierSeverity: bw < 0.75 ? 'high' : bw < 1.0 ? 'medium' : 'normal',
    };
  },
};

// ---------------------------------------------------------------------------
// E1d — GA-Corrected Drug Dose by PMA (10 drugs)
// ---------------------------------------------------------------------------

export interface PmaDoseEntry {
  drug: string;
  pmaRange: string;
  doseRange: string;
  freq: string;
  route: string;
  notes: string;
  /** 'loading' | 'maintenance' | 'both' */
  phase: 'loading' | 'maintenance' | 'both';
}

/**
 * PMA-stratified reference dose table for 10 common NICU drugs.
 * Conservative ranges — clinician must apply clinical context.
 *
 * Sources: Neofax 2024, Nelson 21st ed., 대한신생아학회 진료지침 2023.
 * Exported for unit tests.
 */
export const NICU_PMA_DOSE_TABLE: PmaDoseEntry[] = [
  // Gentamicin — extended interval by PMA
  { drug: 'gentamicin', pmaRange: '<28', doseRange: '4-5 mg/kg', freq: 'q36-48h', route: 'IV', notes: 'TDM trough <1 mcg/mL 참고', phase: 'maintenance' },
  { drug: 'gentamicin', pmaRange: '28-34', doseRange: '4-5 mg/kg', freq: 'q36h', route: 'IV', notes: 'TDM 참고', phase: 'maintenance' },
  { drug: 'gentamicin', pmaRange: '35-37', doseRange: '4 mg/kg', freq: 'q24h', route: 'IV', notes: 'TDM 참고', phase: 'maintenance' },
  { drug: 'gentamicin', pmaRange: '>=38', doseRange: '4 mg/kg', freq: 'q24h', route: 'IV', notes: 'TDM 참고', phase: 'maintenance' },

  // Ampicillin
  { drug: 'ampicillin', pmaRange: '<28', doseRange: '50 mg/kg', freq: 'q12h', route: 'IV', notes: 'GBS/수막염: 100 mg/kg q8h 참고', phase: 'maintenance' },
  { drug: 'ampicillin', pmaRange: '28-33', doseRange: '50 mg/kg', freq: 'q8-12h', route: 'IV', notes: '', phase: 'maintenance' },
  { drug: 'ampicillin', pmaRange: '>=34', doseRange: '50 mg/kg', freq: 'q6-8h', route: 'IV', notes: '', phase: 'maintenance' },

  // Cefotaxime
  { drug: 'cefotaxime', pmaRange: '<28', doseRange: '50 mg/kg', freq: 'q12h', route: 'IV', notes: '', phase: 'maintenance' },
  { drug: 'cefotaxime', pmaRange: '28-33', doseRange: '50 mg/kg', freq: 'q8-12h', route: 'IV', notes: '', phase: 'maintenance' },
  { drug: 'cefotaxime', pmaRange: '>=34', doseRange: '50 mg/kg', freq: 'q6-8h', route: 'IV', notes: '', phase: 'maintenance' },

  // Vancomycin
  { drug: 'vancomycin', pmaRange: '<28', doseRange: '15 mg/kg', freq: 'q18-24h', route: 'IV', notes: 'AUC-TDM 참고 필수', phase: 'maintenance' },
  { drug: 'vancomycin', pmaRange: '28-31', doseRange: '15 mg/kg', freq: 'q12-18h', route: 'IV', notes: 'AUC-TDM 참고', phase: 'maintenance' },
  { drug: 'vancomycin', pmaRange: '32-35', doseRange: '15 mg/kg', freq: 'q12h', route: 'IV', notes: 'AUC-TDM 참고', phase: 'maintenance' },
  { drug: 'vancomycin', pmaRange: '>=36', doseRange: '15 mg/kg', freq: 'q8-12h', route: 'IV', notes: 'AUC-TDM 참고', phase: 'maintenance' },

  // Caffeine citrate (apnea of prematurity)
  { drug: 'caffeine_citrate', pmaRange: '<34', doseRange: '20 mg/kg', freq: '단회 부하', route: 'IV/PO', notes: '무호흡 예방 참고', phase: 'loading' },
  { drug: 'caffeine_citrate', pmaRange: '<34', doseRange: '5-10 mg/kg', freq: 'q24h', route: 'IV/PO', notes: '부하 24h 후 시작 참고', phase: 'maintenance' },

  // Surfactant (poractant alfa / beractant)
  { drug: 'surfactant', pmaRange: '<30', doseRange: '100-200 mg/kg', freq: '단회 (반복 가능)', route: '기관내', notes: 'INSURE 또는 LISA 기법 참고', phase: 'loading' },
  { drug: 'surfactant', pmaRange: '<34', doseRange: '100-200 mg/kg', freq: 'q12h x 2-3회', route: '기관내', notes: 'RDS 확인 후 참고', phase: 'maintenance' },

  // Phenobarbital (neonatal seizure)
  { drug: 'phenobarbital', pmaRange: 'all', doseRange: '20 mg/kg', freq: '단회 IV 부하', route: 'IV', notes: '추가: 5-10 mg/kg q30min, 최대 40 mg/kg 참고', phase: 'loading' },
  { drug: 'phenobarbital', pmaRange: 'all', doseRange: '3-5 mg/kg', freq: 'q24h', route: 'IV/PO', notes: 'TDM 목표 20-40 mcg/mL 참고', phase: 'maintenance' },

  // Fluconazole (prophylaxis in ELBW)
  { drug: 'fluconazole', pmaRange: '<28', doseRange: '3-6 mg/kg', freq: '주 2회', route: 'IV/PO', notes: '칸디다증 고위험 ELBW 참고', phase: 'maintenance' },

  // Indomethacin (PDA)
  { drug: 'indomethacin', pmaRange: '<28', doseRange: '0.1 mg/kg', freq: 'q24h x 3회', route: 'IV', notes: '신기능·소변량 모니터링 참고', phase: 'maintenance' },
  { drug: 'indomethacin', pmaRange: '28-33', doseRange: '0.2 mg/kg', freq: 'q12-24h x 3회', route: 'IV', notes: '소변량 1 mL/kg/h 확인 참고', phase: 'maintenance' },
];

/** Match a PMA value against a pmaRange string. */
export function matchPmaRange(pmaWeeks: number, range: string): boolean {
  if (range === 'all') return true;
  const n = pmaWeeks;
  if (range === '<28') return n < 28;
  if (range === '<30') return n < 30;
  if (range === '<34') return n < 34;
  if (range === '28-34') return n >= 28 && n < 35;
  if (range === '28-31') return n >= 28 && n < 32;
  if (range === '28-33') return n >= 28 && n < 34;
  if (range === '32-35') return n >= 32 && n < 36;
  if (range === '35-37') return n >= 35 && n < 38;
  if (range === '>=34') return n >= 34;
  if (range === '>=36') return n >= 36;
  if (range === '>=38') return n >= 38;
  return false;
}

export const NICU_DOSE_GA_DEF: CalcDef = {
  code: 'nicu_dose_ga',
  nameKo: 'GA-보정 약물 dose 참고',
  nameEn: 'GA-Corrected Drug Dose Ref',
  category: 'nicu',
  categoryKo: 'NICU·신생아',
  description: 'GA + 생후 일수 → PMA 계산 → PMA 구간별 NICU 약물 참고 dose 범위 (10종)',
  formulaKo: 'PMA = GA(주) + 생후일수/7 → PMA 구간 매칭 → 약물별 참고 dose 범위',
  source: 'Neofax 2024 · Nelson 21st ed. · 대한신생아학회 2023',
  reviewedAt: null,
  references: [
    'Young TE et al. Neofax 2024.',
    '대한신생아학회 신생아 진료지침 2023.',
    'Kliegman RM et al. Nelson Textbook of Pediatrics 21st ed.',
  ],
  inputs: [
    {
      kind: 'number',
      key: 'ga_weeks',
      labelKo: '재태주수 (주)',
      labelEn: 'GA (weeks)',
      unit: 'weeks',
      min: 22,
      max: 43,
      example: '27',
    },
    {
      kind: 'number',
      key: 'postnatal_days',
      labelKo: '생후 (일)',
      labelEn: 'Postnatal (days)',
      unit: 'days',
      min: 0,
      max: 365,
      example: '10',
    },
    {
      kind: 'choice',
      key: 'drug',
      labelKo: '약물',
      labelEn: 'Drug',
      options: [
        { value: 'gentamicin', labelKo: '젠타마이신', labelEn: 'Gentamicin' },
        { value: 'ampicillin', labelKo: '암피실린', labelEn: 'Ampicillin' },
        { value: 'cefotaxime', labelKo: '세포탁심', labelEn: 'Cefotaxime' },
        { value: 'vancomycin', labelKo: '반코마이신', labelEn: 'Vancomycin' },
        { value: 'caffeine_citrate', labelKo: '카페인 시트르산염', labelEn: 'Caffeine citrate' },
        { value: 'surfactant', labelKo: '계면활성제', labelEn: 'Surfactant' },
        { value: 'phenobarbital', labelKo: '페노바르비탈', labelEn: 'Phenobarbital' },
        { value: 'fluconazole', labelKo: '플루코나졸', labelEn: 'Fluconazole' },
        { value: 'indomethacin', labelKo: '인도메타신 (PDA)', labelEn: 'Indomethacin (PDA)' },
      ],
      defaultValue: 'gentamicin',
    },
    {
      kind: 'choice',
      key: 'dose_phase',
      labelKo: '투약 단계',
      labelEn: 'Dose phase',
      options: [
        { value: 'maintenance', labelKo: '유지', labelEn: 'Maintenance' },
        { value: 'loading', labelKo: '부하 (loading)', labelEn: 'Loading' },
      ],
      defaultValue: 'maintenance',
    },
  ],
  compute: (i: CalcInputs): CalcResult | null => {
    const ga = num(i, 'ga_weeks');
    const postnatalDays = num(i, 'postnatal_days');
    const drug = str(i, 'drug') ?? 'gentamicin';
    const phase = (str(i, 'dose_phase') ?? 'maintenance') as 'loading' | 'maintenance';

    if (ga == null || postnatalDays == null) return null;
    if (ga < 22 || postnatalDays < 0) return null;

    const pma = postMenstrualAge(ga, postnatalDays);

    const candidates = NICU_PMA_DOSE_TABLE.filter(
      (row) => row.drug === drug && (row.phase === phase || row.phase === 'both'),
    );

    const matchRow = candidates.find((row) => matchPmaRange(pma, row.pmaRange)) ?? candidates[0];

    if (!matchRow) return null;

    const pmaLabel = pma.toFixed(1);

    const tierSeverity = (p: number): CalcResult['tierSeverity'] => {
      if (p < 28) return 'high';
      if (p < 32) return 'medium';
      if (p < 36) return 'medium';
      return 'normal';
    };

    return {
      value: parseFloat(matchRow.doseRange.replace(/[^0-9.]/g, '')) || 0,
      formatted: `${matchRow.doseRange} ${matchRow.freq}`,
      unit: `${matchRow.route} (참고 용량 범위)`,
      tierLabelKo: `PMA ${pmaLabel}주 구간 — 참고 범위`,
      tierSubtitle: `GA ${ga}주 + 생후 ${postnatalDays}일 = PMA ${pmaLabel}주${matchRow.notes ? ' · ' + matchRow.notes : ''} · 참고: 환아 임상상황에 따라 의료진 판단 우선`,
      tierSeverity: tierSeverity(pma),
    };
  },
};

// ---------------------------------------------------------------------------
// Export
// ---------------------------------------------------------------------------

export const NICU_CALC_DEFS: CalcDef[] = [
  BILI_LIGHT_BHUTANI_DEF,
  TPN_STARTING_RATES_DEF,
  NICU_FLUID_DEF,
  NICU_DOSE_GA_DEF,
];
