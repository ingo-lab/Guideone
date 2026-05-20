/**
 * Round 195 Phase C — drugDoseExtended unit tests.
 *
 * Covers:
 *   - Helper functions: bsaMosteller, cockcroftGaultCrCl
 *   - All 12 CalcDef shapes (code, F250 compliance, inputs array)
 *   - compute() logic for GA-tiered neonate defs
 *   - compute() for pediatric severity tiers
 *   - compute() for OB gestational-week and indication branching
 *   - compute() for empiric antibiotic eGFR tiers
 *   - Null-guard for missing / invalid inputs
 *   - CALC_REGISTRY integration (all 12 codes registered)
 *
 * F250 audit: NO banned words in nameKo / formulaKo / tierLabelKo / unit.
 * Banned: 처방, 투여, 시행, 권고, 처치
 */

// ---------------------------------------------------------------------------
// Mocks for modules that import RN / Expo
// ---------------------------------------------------------------------------

jest.mock('react-native', () => ({
  Platform: { OS: 'ios' },
}));

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn() }),
}));

// ---------------------------------------------------------------------------
// Subjects under test
// ---------------------------------------------------------------------------

import {
  bsaMosteller,
  cockcroftGaultCrCl,
  DRUG_DOSE_EXTENDED_DEFS,
  NEONATE_ACETAMINOPHEN_DEF,
  PEDS_AMOX_CLAV_DEF,
  PEDS_GENTAMICIN_DEF,
  PEDS_VANCOMYCIN_DEF,
  OB_METHYLDOPA_DEF,
  OB_LABETALOL_DEF,
  OB_MAGNESIUM_DEF,
  OB_BETAMETHASONE_DEF,
  OB_NIFEDIPINE_DEF,
  MEROPENEM_COVERAGE_DEF,
  PIP_TAZO_COVERAGE_DEF,
  CEFTAZIDIME_COVERAGE_DEF,
} from '../drugDoseExtended';

import { CALC_REGISTRY } from '../registry';

// ---------------------------------------------------------------------------
// F250 ban-word list
// ---------------------------------------------------------------------------

const F250_BANNED = ['처방', '투여', '시행', '권고', '처치'] as const;

function auditF250(text: string, location: string): void {
  for (const word of F250_BANNED) {
    if (text.includes(word)) {
      throw new Error(`F250 violation — "${word}" found in ${location}: "${text}"`);
    }
  }
}

// ---------------------------------------------------------------------------
// Helper function tests
// ---------------------------------------------------------------------------

describe('bsaMosteller', () => {
  it('returns correct BSA for 170 cm / 65 kg', () => {
    // sqrt(170*65/3600) = sqrt(3.0694) ≈ 1.752
    const bsa = bsaMosteller(170, 65);
    expect(bsa).toBeCloseTo(1.752, 1);
  });

  it('returns correct BSA for 50 cm / 3.5 kg (neonate)', () => {
    const bsa = bsaMosteller(50, 3.5);
    expect(bsa).toBeCloseTo(0.22, 1);
  });

  it('is monotonically increasing with weight', () => {
    expect(bsaMosteller(160, 80)).toBeGreaterThan(bsaMosteller(160, 60));
  });
});

describe('cockcroftGaultCrCl', () => {
  it('calculates correctly for a 65-year-old male 70 kg Cr 1.0', () => {
    // ((140-65)*70)/(72*1.0) = 5250/72 ≈ 72.9
    const crcl = cockcroftGaultCrCl(65, 70, 1.0, 'M');
    expect(crcl).toBeCloseTo(72.9, 0);
  });

  it('applies 0.85 female factor', () => {
    const male = cockcroftGaultCrCl(65, 70, 1.0, 'M');
    const female = cockcroftGaultCrCl(65, 70, 1.0, 'F');
    expect(female).toBeCloseTo(male * 0.85, 5);
  });

  it('decreases with higher creatinine', () => {
    const low = cockcroftGaultCrCl(60, 70, 1.0, 'M');
    const high = cockcroftGaultCrCl(60, 70, 3.0, 'M');
    expect(high).toBeLessThan(low);
  });
});

// ---------------------------------------------------------------------------
// DRUG_DOSE_EXTENDED_DEFS shape tests
// ---------------------------------------------------------------------------

describe('DRUG_DOSE_EXTENDED_DEFS', () => {
  it('exports exactly 12 definitions', () => {
    expect(DRUG_DOSE_EXTENDED_DEFS).toHaveLength(12);
  });

  it('all definitions have unique codes', () => {
    const codes = DRUG_DOSE_EXTENDED_DEFS.map((d) => d.code);
    expect(new Set(codes).size).toBe(12);
  });

  it('all definitions have compute function', () => {
    for (const def of DRUG_DOSE_EXTENDED_DEFS) {
      expect(typeof def.compute).toBe('function');
    }
  });

  it('all definitions have at least one input', () => {
    for (const def of DRUG_DOSE_EXTENDED_DEFS) {
      expect(def.inputs.length).toBeGreaterThan(0);
    }
  });
});

// ---------------------------------------------------------------------------
// F250 compliance audit — all 12 defs
// ---------------------------------------------------------------------------

describe('F250 compliance', () => {
  for (const def of DRUG_DOSE_EXTENDED_DEFS) {
    it(`no banned words in def "${def.code}"`, () => {
      auditF250(def.nameKo, `${def.code}.nameKo`);
      auditF250(def.formulaKo, `${def.code}.formulaKo`);
      if (def.description) auditF250(def.description, `${def.code}.description`);
    });
  }

  it('no banned words in compute() tierLabelKo / unit (spot-check all defs)', () => {
    // Use representative inputs for each def to trigger compute and audit output
    const testCases: Array<[typeof DRUG_DOSE_EXTENDED_DEFS[0], Record<string, string | number>]> = [
      [NEONATE_ACETAMINOPHEN_DEF, { ga_weeks: 36, postnatal_days: 3, weight_kg: 2.5 }],
      [PEDS_AMOX_CLAV_DEF, { age_months: 24, weight_kg: 12, severity: 'mild' }],
      [PEDS_GENTAMICIN_DEF, { ga_weeks: 37, postnatal_days: 10, weight_kg: 3.5 }],
      [PEDS_VANCOMYCIN_DEF, { patient_type: 'peds', weight_kg: 10, ga_weeks: 36 }],
      [OB_METHYLDOPA_DEF, { gestational_week: 24, phase: 'start' }],
      [OB_LABETALOL_DEF, { gestational_week: 32, sbp: 170 }],
      [OB_MAGNESIUM_DEF, { indication: 'eclampsia', gestational_week: 28 }],
      [OB_BETAMETHASONE_DEF, { gestational_week: 30 }],
      [OB_NIFEDIPINE_DEF, { indication: 'acute_htn', gestational_week: 32 }],
      [MEROPENEM_COVERAGE_DEF, { severity: 'moderate', egfr: 80 }],
      [PIP_TAZO_COVERAGE_DEF, { severity: 'standard', egfr: 80 }],
      [CEFTAZIDIME_COVERAGE_DEF, { indication: 'general', egfr: 80 }],
    ];

    for (const [def, inputs] of testCases) {
      const result = def.compute(inputs);
      expect(result).not.toBeNull();
      if (result) {
        auditF250(result.tierLabelKo ?? '', `${def.code}.result.tierLabelKo`);
        auditF250(result.unit, `${def.code}.result.unit`);
        auditF250(result.formatted, `${def.code}.result.formatted`);
      }
    }
  });
});

// ---------------------------------------------------------------------------
// NEONATE_ACETAMINOPHEN_DEF
// ---------------------------------------------------------------------------

describe('NEONATE_ACETAMINOPHEN_DEF', () => {
  it('GA 36w, postnatal 3d, 2.5 kg — returns 25 mg q6-8h (만삭아)', () => {
    const result = NEONATE_ACETAMINOPHEN_DEF.compute({ ga_weeks: 36, postnatal_days: 3, weight_kg: 2.5 });
    expect(result).not.toBeNull();
    expect(result!.unit).toContain('q6-8h');
    expect(result!.value).toBeCloseTo(25, 1); // 2.5 * 10
    expect(result!.tierLabelKo).toContain('만삭아');
  });

  it('GA 38w, postnatal 15d, 2.5 kg — returns q6h standard (full-term, >10d)', () => {
    const result = NEONATE_ACETAMINOPHEN_DEF.compute({ ga_weeks: 38, postnatal_days: 15, weight_kg: 2.5 });
    expect(result).not.toBeNull();
    expect(result!.unit).toContain('q6h');
    expect(result!.value).toBeCloseTo(37.5, 1); // 2.5 * 15
  });

  it('GA 26w, postnatal 2d, 0.8 kg — 극소 미숙아 q12h', () => {
    const result = NEONATE_ACETAMINOPHEN_DEF.compute({ ga_weeks: 26, postnatal_days: 2, weight_kg: 0.8 });
    expect(result).not.toBeNull();
    expect(result!.unit).toContain('q12h');
    expect(result!.tierLabelKo).toContain('극소 미숙아');
    expect(result!.tierSeverity).toBe('medium');
  });

  it('GA 30w — 미숙아 q8-12h', () => {
    const result = NEONATE_ACETAMINOPHEN_DEF.compute({ ga_weeks: 30, postnatal_days: 5, weight_kg: 1.5 });
    expect(result).not.toBeNull();
    expect(result!.unit).toContain('q8-12h');
  });

  it('returns null for missing weight', () => {
    const result = NEONATE_ACETAMINOPHEN_DEF.compute({ ga_weeks: 36, postnatal_days: 3 });
    expect(result).toBeNull();
  });

  it('returns null for weight = 0', () => {
    const result = NEONATE_ACETAMINOPHEN_DEF.compute({ ga_weeks: 36, postnatal_days: 3, weight_kg: 0 });
    expect(result).toBeNull();
  });

  it('returns null for GA below 23', () => {
    const result = NEONATE_ACETAMINOPHEN_DEF.compute({ ga_weeks: 22, postnatal_days: 0, weight_kg: 0.5 });
    expect(result).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// PEDS_AMOX_CLAV_DEF
// ---------------------------------------------------------------------------

describe('PEDS_AMOX_CLAV_DEF', () => {
  it('24 mo, 12 kg, mild — formatted contains 300-540', () => {
    const result = PEDS_AMOX_CLAV_DEF.compute({ age_months: 24, weight_kg: 12, severity: 'mild' });
    expect(result).not.toBeNull();
    expect(result!.formatted).toContain('300');
    expect(result!.formatted).toContain('540');
  });

  it('24 mo, 12 kg, severe — formatted contains 540-1080', () => {
    const result = PEDS_AMOX_CLAV_DEF.compute({ age_months: 24, weight_kg: 12, severity: 'severe' });
    expect(result).not.toBeNull();
    expect(result!.formatted).toContain('540');
    expect(result!.formatted).toContain('1080');
  });

  it('heavy child (67 kg) — capped at 3000 mg/day', () => {
    const result = PEDS_AMOX_CLAV_DEF.compute({ age_months: 120, weight_kg: 67, severity: 'severe' });
    expect(result).not.toBeNull();
    expect(result!.formatted).toContain('3000');
  });

  it('returns null for age_months < 2', () => {
    const result = PEDS_AMOX_CLAV_DEF.compute({ age_months: 1, weight_kg: 5, severity: 'mild' });
    expect(result).toBeNull();
  });

  it('returns null for missing weight', () => {
    const result = PEDS_AMOX_CLAV_DEF.compute({ age_months: 24, severity: 'mild' });
    expect(result).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// PEDS_GENTAMICIN_DEF
// ---------------------------------------------------------------------------

describe('PEDS_GENTAMICIN_DEF', () => {
  it('GA 37w, postnatal 10d, 3.5 kg — 5 mg/kg q24h', () => {
    const result = PEDS_GENTAMICIN_DEF.compute({ ga_weeks: 37, postnatal_days: 10, weight_kg: 3.5 });
    expect(result).not.toBeNull();
    expect(result!.unit).toContain('q24h');
    expect(result!.value).toBeCloseTo(17.5, 1); // 3.5 * 5
  });

  it('GA 27w, postnatal 3d, 0.9 kg — 극소 미숙아 q36h', () => {
    const result = PEDS_GENTAMICIN_DEF.compute({ ga_weeks: 27, postnatal_days: 3, weight_kg: 0.9 });
    expect(result).not.toBeNull();
    expect(result!.unit).toContain('q36h');
    expect(result!.tierLabelKo).toContain('극소 미숙아');
    expect(result!.value).toBeCloseTo(3.15, 1); // 0.9 * 3.5
  });

  it('GA 32w, postnatal 5d (early) — q36h (미숙아 early)', () => {
    const result = PEDS_GENTAMICIN_DEF.compute({ ga_weeks: 32, postnatal_days: 5, weight_kg: 1.8 });
    expect(result).not.toBeNull();
    expect(result!.unit).toContain('q36h');
  });

  it('GA 32w, postnatal 10d (late) — q24h', () => {
    const result = PEDS_GENTAMICIN_DEF.compute({ ga_weeks: 32, postnatal_days: 10, weight_kg: 1.8 });
    expect(result).not.toBeNull();
    expect(result!.unit).toContain('q24h');
  });

  it('returns null for missing postnatal_days', () => {
    const result = PEDS_GENTAMICIN_DEF.compute({ ga_weeks: 36, weight_kg: 3.0 });
    expect(result).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// PEDS_VANCOMYCIN_DEF
// ---------------------------------------------------------------------------

describe('PEDS_VANCOMYCIN_DEF', () => {
  it('peds 10 kg — 150 mg q6h', () => {
    const result = PEDS_VANCOMYCIN_DEF.compute({ patient_type: 'peds', weight_kg: 10, ga_weeks: 36 });
    expect(result).not.toBeNull();
    expect(result!.value).toBe(150); // 10 * 15
    expect(result!.unit).toContain('q6h');
    expect(result!.tierLabelKo).toContain('소아');
  });

  it('neonate GA 27w — q18-24h', () => {
    const result = PEDS_VANCOMYCIN_DEF.compute({ patient_type: 'neonate', weight_kg: 0.9, ga_weeks: 27 });
    expect(result).not.toBeNull();
    expect(result!.unit).toContain('q18-24h');
    expect(result!.tierLabelKo).toContain('극소 미숙아');
    expect(result!.tierSeverity).toBe('medium');
  });

  it('neonate GA 36w — q8-12h', () => {
    const result = PEDS_VANCOMYCIN_DEF.compute({ patient_type: 'neonate', weight_kg: 3.0, ga_weeks: 36 });
    expect(result).not.toBeNull();
    expect(result!.unit).toContain('q8-12h');
  });

  it('neonate type without ga_weeks — returns null', () => {
    const result = PEDS_VANCOMYCIN_DEF.compute({ patient_type: 'neonate', weight_kg: 3.0 });
    expect(result).toBeNull();
  });

  it('returns null for weight = 0', () => {
    const result = PEDS_VANCOMYCIN_DEF.compute({ patient_type: 'peds', weight_kg: 0, ga_weeks: 36 });
    expect(result).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// OB_METHYLDOPA_DEF
// ---------------------------------------------------------------------------

describe('OB_METHYLDOPA_DEF', () => {
  it('24w, start phase — value 500', () => {
    const result = OB_METHYLDOPA_DEF.compute({ gestational_week: 24, phase: 'start' });
    expect(result).not.toBeNull();
    expect(result!.value).toBe(500);
    expect(result!.tierLabelKo).toContain('24주');
  });

  it('30w, maintenance phase — value 1000', () => {
    const result = OB_METHYLDOPA_DEF.compute({ gestational_week: 30, phase: 'maintenance' });
    expect(result).not.toBeNull();
    expect(result!.value).toBe(1000);
  });

  it('returns null for gestational_week < 1', () => {
    const result = OB_METHYLDOPA_DEF.compute({ gestational_week: 0, phase: 'start' });
    expect(result).toBeNull();
  });

  it('returns null for missing gestational_week', () => {
    const result = OB_METHYLDOPA_DEF.compute({ phase: 'start' });
    expect(result).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// OB_LABETALOL_DEF
// ---------------------------------------------------------------------------

describe('OB_LABETALOL_DEF', () => {
  it('SBP 170 — 중증 고혈압 severity high', () => {
    const result = OB_LABETALOL_DEF.compute({ gestational_week: 32, sbp: 170 });
    expect(result).not.toBeNull();
    expect(result!.tierSeverity).toBe('high');
    expect(result!.tierLabelKo).toContain('중증 고혈압');
  });

  it('SBP 150 — 고혈압 severity medium', () => {
    const result = OB_LABETALOL_DEF.compute({ gestational_week: 32, sbp: 150 });
    expect(result).not.toBeNull();
    expect(result!.tierSeverity).toBe('medium');
  });

  it('returns null for missing sbp', () => {
    const result = OB_LABETALOL_DEF.compute({ gestational_week: 32 });
    expect(result).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// OB_MAGNESIUM_DEF
// ---------------------------------------------------------------------------

describe('OB_MAGNESIUM_DEF', () => {
  it('eclampsia indication — 자간 예방 label', () => {
    const result = OB_MAGNESIUM_DEF.compute({ indication: 'eclampsia', gestational_week: 28 });
    expect(result).not.toBeNull();
    expect(result!.tierLabelKo).toContain('자간 예방');
  });

  it('neuroprotection indication — 태아 신경 보호 label', () => {
    const result = OB_MAGNESIUM_DEF.compute({ indication: 'neuroprotection', gestational_week: 28 });
    expect(result).not.toBeNull();
    expect(result!.tierLabelKo).toContain('태아 신경 보호');
  });

  it('tocolysis indication — 조기진통 억제 label', () => {
    const result = OB_MAGNESIUM_DEF.compute({ indication: 'tocolysis', gestational_week: 28 });
    expect(result).not.toBeNull();
    expect(result!.tierLabelKo).toContain('조기진통 억제');
  });

  it('returns null for missing gestational_week', () => {
    const result = OB_MAGNESIUM_DEF.compute({ indication: 'eclampsia' });
    expect(result).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// OB_BETAMETHASONE_DEF
// ---------------------------------------------------------------------------

describe('OB_BETAMETHASONE_DEF', () => {
  it('30w — 표준 적응 참고 범위 (normal severity)', () => {
    const result = OB_BETAMETHASONE_DEF.compute({ gestational_week: 30 });
    expect(result).not.toBeNull();
    expect(result!.tierSeverity).toBe('normal');
    expect(result!.tierLabelKo).toContain('표준');
  });

  it('23w — 개별 판단 (high severity)', () => {
    const result = OB_BETAMETHASONE_DEF.compute({ gestational_week: 23 });
    expect(result).not.toBeNull();
    expect(result!.tierSeverity).toBe('high');
  });

  it('35w — 선택적 참고 범위 (medium severity)', () => {
    const result = OB_BETAMETHASONE_DEF.compute({ gestational_week: 35 });
    expect(result).not.toBeNull();
    expect(result!.tierSeverity).toBe('medium');
  });

  it('38w — 일반적 적응 외 (high severity)', () => {
    const result = OB_BETAMETHASONE_DEF.compute({ gestational_week: 38 });
    expect(result).not.toBeNull();
    expect(result!.tierSeverity).toBe('high');
  });

  it('returns null for missing gestational_week', () => {
    const result = OB_BETAMETHASONE_DEF.compute({});
    expect(result).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// OB_NIFEDIPINE_DEF
// ---------------------------------------------------------------------------

describe('OB_NIFEDIPINE_DEF', () => {
  it('acute_htn — 급성 중증 고혈압 label', () => {
    const result = OB_NIFEDIPINE_DEF.compute({ indication: 'acute_htn', gestational_week: 32 });
    expect(result).not.toBeNull();
    expect(result!.tierLabelKo).toContain('급성 중증 고혈압');
  });

  it('tocolysis — 조기진통 억제 label', () => {
    const result = OB_NIFEDIPINE_DEF.compute({ indication: 'tocolysis', gestational_week: 28 });
    expect(result).not.toBeNull();
    expect(result!.tierLabelKo).toContain('조기진통 억제');
  });

  it('returns null for missing gestational_week', () => {
    const result = OB_NIFEDIPINE_DEF.compute({ indication: 'acute_htn' });
    expect(result).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// MEROPENEM_COVERAGE_DEF
// ---------------------------------------------------------------------------

describe('MEROPENEM_COVERAGE_DEF', () => {
  it('eGFR 80, moderate — value 1000, normal severity', () => {
    const result = MEROPENEM_COVERAGE_DEF.compute({ severity: 'moderate', egfr: 80 });
    expect(result).not.toBeNull();
    expect(result!.value).toBe(1000);
    expect(result!.tierSeverity).toBe('normal');
  });

  it('eGFR 80, severe — value 2000', () => {
    const result = MEROPENEM_COVERAGE_DEF.compute({ severity: 'severe', egfr: 80 });
    expect(result).not.toBeNull();
    expect(result!.value).toBe(2000);
  });

  it('eGFR 5 — high severity renal note', () => {
    const result = MEROPENEM_COVERAGE_DEF.compute({ severity: 'moderate', egfr: 5 });
    expect(result).not.toBeNull();
    expect(result!.tierSeverity).toBe('high');
    expect(result!.tierSubtitle).toContain('참고');
  });

  it('eGFR 15 — medium severity renal note', () => {
    const result = MEROPENEM_COVERAGE_DEF.compute({ severity: 'moderate', egfr: 15 });
    expect(result).not.toBeNull();
    expect(result!.tierSeverity).toBe('medium');
  });

  it('returns null for missing egfr', () => {
    const result = MEROPENEM_COVERAGE_DEF.compute({ severity: 'moderate' });
    expect(result).toBeNull();
  });

  it('coverage tags contain 그람음성', () => {
    const result = MEROPENEM_COVERAGE_DEF.compute({ severity: 'moderate', egfr: 80 });
    expect(result).not.toBeNull();
    expect(result!.tierLabelKo).toContain('그람음성');
  });
});

// ---------------------------------------------------------------------------
// PIP_TAZO_COVERAGE_DEF
// ---------------------------------------------------------------------------

describe('PIP_TAZO_COVERAGE_DEF', () => {
  it('eGFR 80, standard — value 3375', () => {
    const result = PIP_TAZO_COVERAGE_DEF.compute({ severity: 'standard', egfr: 80 });
    expect(result).not.toBeNull();
    expect(result!.value).toBe(3375);
    expect(result!.tierSeverity).toBe('normal');
  });

  it('eGFR 80, severe — value 4500', () => {
    const result = PIP_TAZO_COVERAGE_DEF.compute({ severity: 'severe', egfr: 80 });
    expect(result).not.toBeNull();
    expect(result!.value).toBe(4500);
  });

  it('eGFR 15 — high severity renal note', () => {
    const result = PIP_TAZO_COVERAGE_DEF.compute({ severity: 'standard', egfr: 15 });
    expect(result).not.toBeNull();
    expect(result!.tierSeverity).toBe('high');
  });

  it('returns null for missing egfr', () => {
    const result = PIP_TAZO_COVERAGE_DEF.compute({ severity: 'standard' });
    expect(result).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// CEFTAZIDIME_COVERAGE_DEF
// ---------------------------------------------------------------------------

describe('CEFTAZIDIME_COVERAGE_DEF', () => {
  it('eGFR 80, general — value 1500', () => {
    const result = CEFTAZIDIME_COVERAGE_DEF.compute({ indication: 'general', egfr: 80 });
    expect(result).not.toBeNull();
    expect(result!.value).toBe(1500);
    expect(result!.tierSeverity).toBe('normal');
  });

  it('meningitis — value 2000', () => {
    const result = CEFTAZIDIME_COVERAGE_DEF.compute({ indication: 'meningitis', egfr: 80 });
    expect(result).not.toBeNull();
    expect(result!.value).toBe(2000);
  });

  it('eGFR 10 — high severity renal note', () => {
    const result = CEFTAZIDIME_COVERAGE_DEF.compute({ indication: 'general', egfr: 10 });
    expect(result).not.toBeNull();
    expect(result!.tierSeverity).toBe('high');
  });

  it('eGFR 25 — medium severity renal note', () => {
    const result = CEFTAZIDIME_COVERAGE_DEF.compute({ indication: 'general', egfr: 25 });
    expect(result).not.toBeNull();
    expect(result!.tierSeverity).toBe('medium');
  });

  it('returns null for missing egfr', () => {
    const result = CEFTAZIDIME_COVERAGE_DEF.compute({ indication: 'general' });
    expect(result).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// CALC_REGISTRY integration
// ---------------------------------------------------------------------------

describe('CALC_REGISTRY integration', () => {
  const expectedCodes = [
    'neonate_acetaminophen',
    'peds_amox_clav',
    'peds_gentamicin',
    'peds_vancomycin',
    'ob_methyldopa',
    'ob_labetalol',
    'ob_magnesium',
    'ob_betamethasone',
    'ob_nifedipine',
    'meropenem_coverage',
    'pip_tazo_coverage',
    'ceftazidime_coverage',
  ];

  for (const code of expectedCodes) {
    it(`CALC_REGISTRY contains "${code}"`, () => {
      expect(CALC_REGISTRY[code]).toBeDefined();
      expect(CALC_REGISTRY[code].code).toBe(code);
    });
  }
});
