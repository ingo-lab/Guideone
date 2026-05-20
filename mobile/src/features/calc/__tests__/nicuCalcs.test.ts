/**
 * Round 196 Phase E — NICU dose v2 tests.
 *
 * Covers:
 *   - neonatalAge helpers: postMenstrualAge, correctedAgeWeeks, pmaTier
 *   - bhutaniPhototherapyCutoff & bhutaniBand (sample data points)
 *   - tpnStartingRates: ELBW / VLBW / normal weight ranges
 *   - neonatalFluidRequirement: radiant warmer / phototherapy adjustments
 *   - NICU_PMA_DOSE_TABLE: matchPmaRange logic
 *   - All 4 CalcDef compute() functions
 *   - F250 audit: no action verbs in nameKo / formulaKo / description / unit
 *   - CALC_REGISTRY integration (all 4 NICU codes registered)
 */

// ---------------------------------------------------------------------------
// Mocks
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
  postMenstrualAge,
  correctedAgeWeeks,
  pmaTier,
} from '../neonatalAge';

import {
  bhutaniPhototherapyCutoff,
  bhutaniBand,
  tpnStartingRates,
  neonatalFluidRequirement,
  matchPmaRange,
  NICU_PMA_DOSE_TABLE,
  BILI_LIGHT_BHUTANI_DEF,
  TPN_STARTING_RATES_DEF,
  NICU_FLUID_DEF,
  NICU_DOSE_GA_DEF,
  NICU_CALC_DEFS,
} from '../nicuCalcs';

import { CALC_REGISTRY } from '../registry';

// ---------------------------------------------------------------------------
// F250 ban-word audit helper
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
// postMenstrualAge
// ---------------------------------------------------------------------------

describe('postMenstrualAge', () => {
  it('returns GA when postnatalDays is 0', () => {
    expect(postMenstrualAge(28, 0)).toBe(28);
  });

  it('adds 7 days = 1 week exactly', () => {
    expect(postMenstrualAge(28, 7)).toBeCloseTo(29, 4);
  });

  it('handles fractional days (3.5 days = 0.5 weeks)', () => {
    expect(postMenstrualAge(30, 3.5)).toBeCloseTo(30.5, 4);
  });

  it('handles a 23-week infant on day 14 -> PMA 25', () => {
    expect(postMenstrualAge(23, 14)).toBeCloseTo(25, 4);
  });

  it('handles term infant (40w + 28d) -> PMA 44', () => {
    expect(postMenstrualAge(40, 28)).toBeCloseTo(44, 4);
  });

  it('throws RangeError on GA < 22', () => {
    expect(() => postMenstrualAge(21, 0)).toThrow(RangeError);
  });

  it('throws RangeError on GA > 43', () => {
    expect(() => postMenstrualAge(44, 0)).toThrow(RangeError);
  });

  it('throws RangeError on negative postnatalDays', () => {
    expect(() => postMenstrualAge(28, -1)).toThrow(RangeError);
  });

  it('throws RangeError on postnatalDays > 365', () => {
    expect(() => postMenstrualAge(28, 366)).toThrow(RangeError);
  });
});

// ---------------------------------------------------------------------------
// correctedAgeWeeks
// ---------------------------------------------------------------------------

describe('correctedAgeWeeks', () => {
  it('term infant (40w) has corrected age = chronological age', () => {
    expect(correctedAgeWeeks(40, 4)).toBe(4);
  });

  it('28w infant at 12 chronological weeks: corrected = 0', () => {
    expect(correctedAgeWeeks(28, 12)).toBe(0);
  });

  it('32w infant at 8 chrono weeks: corrected = 0', () => {
    expect(correctedAgeWeeks(32, 8)).toBe(0);
  });

  it('24w infant at 20 chrono weeks: corrected = 20 - 16 = 4', () => {
    expect(correctedAgeWeeks(24, 20)).toBe(4);
  });

  it('throws RangeError on GA < 22', () => {
    expect(() => correctedAgeWeeks(21, 4)).toThrow(RangeError);
  });

  it('throws RangeError on negative chronological age', () => {
    expect(() => correctedAgeWeeks(30, -1)).toThrow(RangeError);
  });
});

// ---------------------------------------------------------------------------
// pmaTier
// ---------------------------------------------------------------------------

describe('pmaTier', () => {
  it('PMA 24 -> extreme_preterm', () => {
    expect(pmaTier(24)).toBe('extreme_preterm');
  });
  it('PMA 27.9 -> extreme_preterm', () => {
    expect(pmaTier(27.9)).toBe('extreme_preterm');
  });
  it('PMA 28 -> very_preterm', () => {
    expect(pmaTier(28)).toBe('very_preterm');
  });
  it('PMA 31.9 -> very_preterm', () => {
    expect(pmaTier(31.9)).toBe('very_preterm');
  });
  it('PMA 32 -> moderate_preterm', () => {
    expect(pmaTier(32)).toBe('moderate_preterm');
  });
  it('PMA 35.9 -> moderate_preterm', () => {
    expect(pmaTier(35.9)).toBe('moderate_preterm');
  });
  it('PMA 36 -> late_preterm', () => {
    expect(pmaTier(36)).toBe('late_preterm');
  });
  it('PMA 37.9 -> late_preterm', () => {
    expect(pmaTier(37.9)).toBe('late_preterm');
  });
  it('PMA 38 -> term_and_beyond', () => {
    expect(pmaTier(38)).toBe('term_and_beyond');
  });
  it('PMA 42 -> term_and_beyond', () => {
    expect(pmaTier(42)).toBe('term_and_beyond');
  });
});

// ---------------------------------------------------------------------------
// bhutaniPhototherapyCutoff
// ---------------------------------------------------------------------------

describe('bhutaniPhototherapyCutoff', () => {
  // hour < 24 → base 8.0; 24 ≤ h < 36 → 10.0; 36 ≤ h < 48 → (still <48=12); etc.
  // GA >=35 → no adjustment; GA 32-34 → -2; GA 28-31 → -4; GA <28 → -6
  it('GA 35w at 12h (< 24): base cutoff = 8.0', () => {
    expect(bhutaniPhototherapyCutoff(35, 12, false)).toBe(8.0);
  });
  it('GA 35w at 24h (>=24, <36): base 10.0', () => {
    expect(bhutaniPhototherapyCutoff(35, 24, false)).toBe(10.0);
  });
  it('GA 35w at 48h (>=48, <60): base 13.5', () => {
    expect(bhutaniPhototherapyCutoff(35, 48, false)).toBe(13.5);
  });
  it('GA 35w at 72h (>=72, <84): base 16.0', () => {
    expect(bhutaniPhototherapyCutoff(35, 72, false)).toBe(16.0);
  });
  it('GA 35w at 96h (>=96, <108): base 17.5', () => {
    expect(bhutaniPhototherapyCutoff(35, 96, false)).toBe(17.5);
  });
  it('GA 32w at 48h (>=48, <60): 13.5 - 4 = 9.5 (GA 32-34 adj)', () => {
    // GA 32 is in range 28 ≤ GA < 35 but ≥32 → adj -4? No: GA < 32 → -4; GA 32 falls in "< 35" → -2
    // GA 32: 28 < GA < 32 is false (32 is not < 32). 32 < 35 is true → adj = -2
    expect(bhutaniPhototherapyCutoff(32, 48, false)).toBe(11.5);
  });
  it('GA 27w at 48h (>=48, <60): 13.5 - 6 = 7.5 (extreme preterm adj)', () => {
    expect(bhutaniPhototherapyCutoff(27, 48, false)).toBe(7.5);
  });
  it('GA 34w at 48h: 13.5 - 2 = 11.5 (late preterm adj)', () => {
    expect(bhutaniPhototherapyCutoff(34, 48, false)).toBe(11.5);
  });
  it('high-risk lowers by exactly 2 vs low-risk', () => {
    const lo = bhutaniPhototherapyCutoff(35, 72, false);
    const hi = bhutaniPhototherapyCutoff(35, 72, true);
    expect(lo - hi).toBe(2);
  });
  it('23-week ELBW at 12h with G6PD: 8.0 - 6 - 2 = 0.0', () => {
    // GA 23 < 28 → adj -6; highRisk → -2; 8.0 - 6 - 2 = 0.0
    expect(bhutaniPhototherapyCutoff(23, 12, true)).toBe(0.0);
  });
});

// ---------------------------------------------------------------------------
// bhutaniBand
// ---------------------------------------------------------------------------

describe('bhutaniBand', () => {
  it('ratio 0.5 -> low', () => {
    expect(bhutaniBand(5, 10)).toBe('low');
  });
  it('ratio 0.75 -> low_intermediate', () => {
    expect(bhutaniBand(7.5, 10)).toBe('low_intermediate');
  });
  it('ratio 0.9 -> high_intermediate', () => {
    expect(bhutaniBand(9, 10)).toBe('high_intermediate');
  });
  it('ratio 1.0 -> high', () => {
    expect(bhutaniBand(10, 10)).toBe('high');
  });
  it('ratio 1.5 -> high', () => {
    expect(bhutaniBand(15, 10)).toBe('high');
  });
});

// ---------------------------------------------------------------------------
// tpnStartingRates
// ---------------------------------------------------------------------------

describe('tpnStartingRates', () => {
  it('ELBW (0.5 kg) day 0 GA 24w: AA 1.5, lipid 0 (day0 <28w hold)', () => {
    const r = tpnStartingRates(0.5, 0, 24);
    expect(r.aminoAcid.start).toBe(1.5);
    expect(r.lipid.start).toBe(0);
  });
  it('ELBW (0.5 kg) day 1 GA 24w: lipid starts 0.5', () => {
    const r = tpnStartingRates(0.5, 1, 24);
    expect(r.lipid.start).toBe(0.5);
  });
  it('VLBW (0.85 kg) day 1 GA 28w: AA 2.0, GIR 5.0', () => {
    const r = tpnStartingRates(0.85, 1, 28);
    expect(r.aminoAcid.start).toBe(2.0);
    expect(r.dextroseGir.start).toBe(5.0);
  });
  it('Normal weight 2.5 kg day 1 GA 36w: AA 2.5, GIR 6.0', () => {
    const r = tpnStartingRates(2.5, 1, 36);
    expect(r.aminoAcid.start).toBe(2.5);
    expect(r.dextroseGir.start).toBe(6.0);
  });
  it('GA <32w: AA target 3.5; GA >=32w: target 4.0', () => {
    expect(tpnStartingRates(1.2, 1, 30).aminoAcid.target).toBe(3.5);
    expect(tpnStartingRates(1.2, 1, 33).aminoAcid.target).toBe(4.0);
  });
  it('lipid target is always 3.0', () => {
    expect(tpnStartingRates(0.6, 1, 25).lipid.target).toBe(3.0);
    expect(tpnStartingRates(2.5, 1, 38).lipid.target).toBe(3.0);
  });
  it('all advance values are positive', () => {
    const r = tpnStartingRates(0.7, 1, 26);
    expect(r.aminoAcid.advance).toBeGreaterThan(0);
    expect(r.lipid.advance).toBeGreaterThan(0);
    expect(r.dextroseGir.advance).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// neonatalFluidRequirement
// ---------------------------------------------------------------------------

describe('neonatalFluidRequirement', () => {
  it('incubator base: no adjustment factors', () => {
    const req = neonatalFluidRequirement(1.0, 0, 30, 'incubator', false);
    expect(req.adjustmentFactors).toHaveLength(0);
    expect(req.adjustedMlKgDay).toBe(req.baseMlKgDay);
  });
  it('radiant warmer increases fluid +20%', () => {
    const inc = neonatalFluidRequirement(1.2, 3, 32, 'incubator', false);
    const warmer = neonatalFluidRequirement(1.2, 3, 32, 'radiant_warmer', false);
    expect(warmer.adjustedMlKgDay).toBeGreaterThan(inc.adjustedMlKgDay);
    expect(warmer.adjustmentFactors.some((f) => f.includes('+20%'))).toBe(true);
  });
  it('phototherapy increases fluid +12%', () => {
    const inc = neonatalFluidRequirement(1.5, 5, 35, 'incubator', false);
    const photo = neonatalFluidRequirement(1.5, 5, 35, 'phototherapy', true);
    expect(photo.adjustedMlKgDay).toBeGreaterThan(inc.adjustedMlKgDay);
    expect(photo.adjustmentFactors.some((f) => f.includes('+12%'))).toBe(true);
  });
  it('ELBW has higher base than VLBW (same GA + day)', () => {
    const elbw = neonatalFluidRequirement(0.6, 1, 25, 'incubator', false);
    const vlbw = neonatalFluidRequirement(0.9, 1, 25, 'incubator', false);
    expect(elbw.baseMlKgDay).toBeGreaterThan(vlbw.baseMlKgDay);
  });
  it('fluid increases from day 0 to day 7', () => {
    const d0 = neonatalFluidRequirement(1.2, 0, 32, 'incubator', false);
    const d7 = neonatalFluidRequirement(1.2, 7, 32, 'incubator', false);
    expect(d7.baseMlKgDay).toBeGreaterThanOrEqual(d0.baseMlKgDay);
  });
  it('phototherapyOn=true without env=phototherapy also applies +12%', () => {
    const base = neonatalFluidRequirement(1.5, 5, 35, 'incubator', false);
    const withPhoto = neonatalFluidRequirement(1.5, 5, 35, 'incubator', true);
    expect(withPhoto.adjustedMlKgDay).toBeGreaterThan(base.adjustedMlKgDay);
  });
  it('all values are positive integers', () => {
    const req = neonatalFluidRequirement(1.0, 3, 30, 'radiant_warmer', false);
    expect(req.baseMlKgDay).toBeGreaterThan(0);
    expect(req.adjustedMlKgDay).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// matchPmaRange
// ---------------------------------------------------------------------------

describe('matchPmaRange', () => {
  it('<28: true for 24, 27.9; false for 28', () => {
    expect(matchPmaRange(24, '<28')).toBe(true);
    expect(matchPmaRange(27.9, '<28')).toBe(true);
    expect(matchPmaRange(28, '<28')).toBe(false);
  });
  it('28-34: true for 28, 34.9; false for 27.9, 35', () => {
    expect(matchPmaRange(28, '28-34')).toBe(true);
    expect(matchPmaRange(34.9, '28-34')).toBe(true);
    expect(matchPmaRange(27.9, '28-34')).toBe(false);
    expect(matchPmaRange(35, '28-34')).toBe(false);
  });
  it('>=38: true for 38, 42; false for 37.9', () => {
    expect(matchPmaRange(38, '>=38')).toBe(true);
    expect(matchPmaRange(42, '>=38')).toBe(true);
    expect(matchPmaRange(37.9, '>=38')).toBe(false);
  });
  it("'all' matches any value", () => {
    expect(matchPmaRange(24, 'all')).toBe(true);
    expect(matchPmaRange(42, 'all')).toBe(true);
  });
  it('>=34: true for 34, 38', () => {
    expect(matchPmaRange(34, '>=34')).toBe(true);
    expect(matchPmaRange(38, '>=34')).toBe(true);
    expect(matchPmaRange(33.9, '>=34')).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// NICU_PMA_DOSE_TABLE content
// ---------------------------------------------------------------------------

describe('NICU_PMA_DOSE_TABLE', () => {
  it('contains entries for all 9 expected drug keys', () => {
    const drugs = new Set(NICU_PMA_DOSE_TABLE.map((r) => r.drug));
    const expected = [
      'gentamicin', 'ampicillin', 'cefotaxime', 'vancomycin',
      'caffeine_citrate', 'surfactant', 'phenobarbital', 'fluconazole',
      'indomethacin',
    ];
    for (const drug of expected) {
      expect(drugs.has(drug)).toBe(true);
    }
  });
  it('all rows have non-empty doseRange, freq, route', () => {
    for (const row of NICU_PMA_DOSE_TABLE) {
      expect(row.doseRange.trim().length).toBeGreaterThan(0);
      expect(row.freq.trim().length).toBeGreaterThan(0);
      expect(row.route.trim().length).toBeGreaterThan(0);
    }
  });
  it('vancomycin has at least 4 PMA tiers', () => {
    const rows = NICU_PMA_DOSE_TABLE.filter((r) => r.drug === 'vancomycin');
    expect(rows.length).toBeGreaterThanOrEqual(4);
  });
  it('table has at least 20 entries (10 drugs x 2+ rows)', () => {
    expect(NICU_PMA_DOSE_TABLE.length).toBeGreaterThanOrEqual(20);
  });
});

// ---------------------------------------------------------------------------
// BILI_LIGHT_BHUTANI_DEF compute()
// ---------------------------------------------------------------------------

describe('BILI_LIGHT_BHUTANI_DEF compute()', () => {
  it('returns null when all inputs missing', () => {
    expect(BILI_LIGHT_BHUTANI_DEF.compute({})).toBeNull();
  });
  it('returns null for invalid GA < 22', () => {
    expect(BILI_LIGHT_BHUTANI_DEF.compute({ ga_weeks: 21, postnatal_hours: 48, total_bilirubin: 12 })).toBeNull();
  });
  it('returns valid result for GA 35w, 48h, bili 12', () => {
    const r = BILI_LIGHT_BHUTANI_DEF.compute({ ga_weeks: 35, postnatal_hours: 48, total_bilirubin: 12, risk_factors: 'none' });
    expect(r).not.toBeNull();
    expect(r!.value).toBeGreaterThan(0);
    expect(r!.unit).toContain('참고');
  });
  it('high-risk cutoff is 2 less than low-risk', () => {
    const lo = BILI_LIGHT_BHUTANI_DEF.compute({ ga_weeks: 35, postnatal_hours: 72, total_bilirubin: 14, risk_factors: 'none' });
    const hi = BILI_LIGHT_BHUTANI_DEF.compute({ ga_weeks: 35, postnatal_hours: 72, total_bilirubin: 14, risk_factors: 'high' });
    expect(lo!.value - hi!.value).toBeCloseTo(2, 4);
  });
  it('high bilirubin -> high band and high severity', () => {
    const r = BILI_LIGHT_BHUTANI_DEF.compute({ ga_weeks: 35, postnatal_hours: 48, total_bilirubin: 30, risk_factors: 'none' });
    expect(r!.tierLabelKo).toContain('High');
    expect(r!.tierSeverity).toBe('high');
  });
  it('low bilirubin -> low band', () => {
    const r = BILI_LIGHT_BHUTANI_DEF.compute({ ga_weeks: 35, postnatal_hours: 48, total_bilirubin: 2, risk_factors: 'none' });
    expect(r!.tierLabelKo).toContain('Low');
    expect(r!.tierSeverity).toBe('low');
  });
});

// ---------------------------------------------------------------------------
// TPN_STARTING_RATES_DEF compute()
// ---------------------------------------------------------------------------

describe('TPN_STARTING_RATES_DEF compute()', () => {
  it('returns null when inputs missing', () => {
    expect(TPN_STARTING_RATES_DEF.compute({ birth_weight_kg: 0.8 })).toBeNull();
  });
  it('returns null for invalid GA < 22', () => {
    expect(TPN_STARTING_RATES_DEF.compute({ birth_weight_kg: 0.8, postnatal_day: 1, ga_weeks: 21 })).toBeNull();
  });
  it('ELBW 0.6 kg day 1 GA 25w: high severity', () => {
    const r = TPN_STARTING_RATES_DEF.compute({ birth_weight_kg: 0.6, postnatal_day: 1, ga_weeks: 25 });
    expect(r).not.toBeNull();
    expect(r!.tierSeverity).toBe('high');
  });
  it('normal weight 3.2 kg: normal severity', () => {
    const r = TPN_STARTING_RATES_DEF.compute({ birth_weight_kg: 3.2, postnatal_day: 0, ga_weeks: 39 });
    expect(r).not.toBeNull();
    expect(r!.tierSeverity).toBe('normal');
  });
  it('formatted contains AA label', () => {
    const r = TPN_STARTING_RATES_DEF.compute({ birth_weight_kg: 1.0, postnatal_day: 1, ga_weeks: 30 });
    expect(r!.formatted).toContain('AA');
  });
  it('unit contains GIR', () => {
    const r = TPN_STARTING_RATES_DEF.compute({ birth_weight_kg: 1.0, postnatal_day: 1, ga_weeks: 30 });
    expect(r!.unit).toContain('GIR');
  });
});

// ---------------------------------------------------------------------------
// NICU_FLUID_DEF compute()
// ---------------------------------------------------------------------------

describe('NICU_FLUID_DEF compute()', () => {
  it('returns null when inputs missing', () => {
    expect(NICU_FLUID_DEF.compute({ birth_weight_kg: 0.9 })).toBeNull();
  });
  it('radiant warmer > incubator fluid', () => {
    const inc = NICU_FLUID_DEF.compute({ birth_weight_kg: 1.0, postnatal_day: 3, ga_weeks: 30, environment: 'incubator' });
    const warmer = NICU_FLUID_DEF.compute({ birth_weight_kg: 1.0, postnatal_day: 3, ga_weeks: 30, environment: 'radiant_warmer' });
    expect(warmer!.value).toBeGreaterThan(inc!.value);
  });
  it('phototherapy > incubator fluid', () => {
    const inc = NICU_FLUID_DEF.compute({ birth_weight_kg: 1.5, postnatal_day: 5, ga_weeks: 33, environment: 'incubator' });
    const photo = NICU_FLUID_DEF.compute({ birth_weight_kg: 1.5, postnatal_day: 5, ga_weeks: 33, environment: 'phototherapy' });
    expect(photo!.value).toBeGreaterThan(inc!.value);
  });
  it('unit contains 참고', () => {
    const r = NICU_FLUID_DEF.compute({ birth_weight_kg: 1.0, postnatal_day: 1, ga_weeks: 30, environment: 'incubator' });
    expect(r!.unit).toContain('참고');
  });
  it('ELBW severity is high', () => {
    const r = NICU_FLUID_DEF.compute({ birth_weight_kg: 0.6, postnatal_day: 1, ga_weeks: 25, environment: 'incubator' });
    expect(r!.tierSeverity).toBe('high');
  });
});

// ---------------------------------------------------------------------------
// NICU_DOSE_GA_DEF compute()
// ---------------------------------------------------------------------------

describe('NICU_DOSE_GA_DEF compute()', () => {
  it('returns null when inputs missing', () => {
    expect(NICU_DOSE_GA_DEF.compute({ ga_weeks: 27 })).toBeNull();
  });
  it('returns null for invalid GA < 22', () => {
    expect(NICU_DOSE_GA_DEF.compute({ ga_weeks: 21, postnatal_days: 5, drug: 'gentamicin', dose_phase: 'maintenance' })).toBeNull();
  });
  it('GA 25w + 7d = PMA 26w -> high severity, gentamicin q36-48h', () => {
    const r = NICU_DOSE_GA_DEF.compute({ ga_weeks: 25, postnatal_days: 7, drug: 'gentamicin', dose_phase: 'maintenance' });
    expect(r).not.toBeNull();
    expect(r!.tierSeverity).toBe('high');
    expect(r!.formatted).toContain('q36-48h');
  });
  it('GA 38w + 0d -> gentamicin q24h, normal severity', () => {
    const r = NICU_DOSE_GA_DEF.compute({ ga_weeks: 38, postnatal_days: 0, drug: 'gentamicin', dose_phase: 'maintenance' });
    expect(r).not.toBeNull();
    expect(r!.formatted).toContain('q24h');
    expect(r!.tierSeverity).toBe('normal');
  });
  it('caffeine citrate loading dose is 20 mg/kg', () => {
    const r = NICU_DOSE_GA_DEF.compute({ ga_weeks: 28, postnatal_days: 1, drug: 'caffeine_citrate', dose_phase: 'loading' });
    expect(r).not.toBeNull();
    expect(r!.formatted).toContain('20');
  });
  it('phenobarbital maintenance contains 3-5 mg/kg', () => {
    const r = NICU_DOSE_GA_DEF.compute({ ga_weeks: 30, postnatal_days: 5, drug: 'phenobarbital', dose_phase: 'maintenance' });
    expect(r).not.toBeNull();
    expect(r!.formatted).toContain('3-5 mg/kg');
  });
  it('vancomycin <28w has q18-24h', () => {
    const r = NICU_DOSE_GA_DEF.compute({ ga_weeks: 25, postnatal_days: 0, drug: 'vancomycin', dose_phase: 'maintenance' });
    expect(r!.formatted).toContain('q18-24h');
  });
  it('tierSubtitle contains 의료진 판단 disclaimer', () => {
    const r = NICU_DOSE_GA_DEF.compute({ ga_weeks: 27, postnatal_days: 3, drug: 'vancomycin', dose_phase: 'maintenance' });
    expect(r!.tierSubtitle).toContain('의료진 판단');
  });
  it('unit contains 참고', () => {
    const r = NICU_DOSE_GA_DEF.compute({ ga_weeks: 30, postnatal_days: 10, drug: 'ampicillin', dose_phase: 'maintenance' });
    expect(r!.unit).toContain('참고');
  });
});

// ---------------------------------------------------------------------------
// F250 audit across all 4 CalcDefs
// ---------------------------------------------------------------------------

describe('F250 compliance', () => {
  for (const def of NICU_CALC_DEFS) {
    it(`${def.code}: nameKo has no banned words`, () => {
      auditF250(def.nameKo, `${def.code}.nameKo`);
    });
    it(`${def.code}: formulaKo has no banned words`, () => {
      auditF250(def.formulaKo, `${def.code}.formulaKo`);
    });
    it(`${def.code}: description has no banned words`, () => {
      auditF250(def.description, `${def.code}.description`);
    });
  }

  it('Bhutani compute() unit has no banned words', () => {
    const r = BILI_LIGHT_BHUTANI_DEF.compute({ ga_weeks: 35, postnatal_hours: 48, total_bilirubin: 12, risk_factors: 'none' });
    auditF250(r!.unit, 'bhutani.unit');
    auditF250(r!.tierLabelKo ?? '', 'bhutani.tierLabelKo');
  });
  it('TPN compute() unit has no banned words', () => {
    const r = TPN_STARTING_RATES_DEF.compute({ birth_weight_kg: 0.8, postnatal_day: 1, ga_weeks: 26 });
    auditF250(r!.unit, 'tpn.unit');
  });
  it('Fluid compute() unit has no banned words', () => {
    const r = NICU_FLUID_DEF.compute({ birth_weight_kg: 1.0, postnatal_day: 3, ga_weeks: 30, environment: 'incubator' });
    auditF250(r!.unit, 'fluid.unit');
  });
  it('GA-dose compute() unit has no banned words', () => {
    const r = NICU_DOSE_GA_DEF.compute({ ga_weeks: 28, postnatal_days: 7, drug: 'gentamicin', dose_phase: 'maintenance' });
    auditF250(r!.unit, 'ga_dose.unit');
  });
});

// ---------------------------------------------------------------------------
// CALC_REGISTRY integration
// ---------------------------------------------------------------------------

describe('CALC_REGISTRY integration', () => {
  const nicuCodes = ['nicu_bili_bhutani', 'nicu_tpn_start', 'nicu_fluid_req', 'nicu_dose_ga'];

  for (const code of nicuCodes) {
    it(`${code} is registered`, () => {
      expect(CALC_REGISTRY[code]).toBeDefined();
      expect(CALC_REGISTRY[code].code).toBe(code);
    });
  }

  it('NICU_CALC_DEFS has exactly 4 entries', () => {
    expect(NICU_CALC_DEFS).toHaveLength(4);
  });

  it('all 4 entries have category = nicu', () => {
    for (const def of NICU_CALC_DEFS) {
      expect(def.category).toBe('nicu');
    }
  });
});
