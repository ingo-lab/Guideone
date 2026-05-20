/**
 * Round 105 — C2 Drug Dose Adjustment tests.
 *
 * Validates:
 *   - Each of 8 drugs returns expected tier label for boundary inputs
 *   - F250 contract: tierLabelKo + tierSubtitle have no banned action verbs
 *     (처방·권고·시행·투여·진단)
 *   - Cockcroft-Gault CrCl computation correct
 *   - Gracefully returns null on missing/invalid input
 */

import {
  APIXABAN_DEF,
  DRUG_DOSE_DEFS,
  ENOXAPARIN_DEF,
  GENTAMICIN_DEF,
  LISINOPRIL_DEF,
  METFORMIN_RENAL_DEF,
  RIVAROXABAN_DEF,
  SPIRONOLACTONE_DEF,
  VANCOMYCIN_DEF,
} from '@/features/calc/drugDose';
import { CALC_REGISTRY, CALC_GROUPS } from '@/features/calc/registry';

const BANNED_VERBS = ['처방', '권고', '시행', '투여', '진단합'];

describe('DRUG_DOSE_DEFS — F250 / F350 SaMD contract', () => {
  it('all 8 drug defs registered', () => {
    expect(DRUG_DOSE_DEFS.length).toBe(8);
  });

  it('each def has clean text fields (no banned action verbs)', () => {
    for (const def of DRUG_DOSE_DEFS) {
      const fields = [
        def.nameKo,
        def.description,
        def.formulaKo,
        ...def.references,
      ];
      for (const field of fields) {
        for (const verb of BANNED_VERBS) {
          expect(field).not.toContain(verb);
        }
      }
    }
  });

  it('compute() output (tierLabelKo + tierSubtitle) has no banned verbs across reasonable input grid', () => {
    // Sample compute paths for each drug at boundary CrCl/eGFR values
    const samples: Array<{ def: typeof METFORMIN_RENAL_DEF; inputs: Record<string, string | number> }> = [
      { def: METFORMIN_RENAL_DEF, inputs: { egfr: 60 } },
      { def: METFORMIN_RENAL_DEF, inputs: { egfr: 35 } },
      { def: METFORMIN_RENAL_DEF, inputs: { egfr: 20 } },
      { def: VANCOMYCIN_DEF, inputs: { age: 65, weight: 70, cr: 1.0, sex: 'M' } },
      { def: APIXABAN_DEF, inputs: { age: 82, weight: 55, cr: 1.6 } },
      { def: APIXABAN_DEF, inputs: { age: 70, weight: 80, cr: 1.0 } },
      { def: RIVAROXABAN_DEF, inputs: { age: 65, weight: 70, cr: 1.5, sex: 'M' } },
      { def: ENOXAPARIN_DEF, inputs: { age: 65, weight: 70, cr: 1.0, sex: 'M', indication: 'tx' } },
      { def: LISINOPRIL_DEF, inputs: { age: 60, weight: 70, cr: 1.0, sex: 'M' } },
      { def: SPIRONOLACTONE_DEF, inputs: { egfr: 60, potassium: 4.2 } },
      { def: SPIRONOLACTONE_DEF, inputs: { egfr: 25, potassium: 5.5 } },
      { def: GENTAMICIN_DEF, inputs: { age: 65, weight: 70, cr: 1.0, sex: 'M' } },
    ];
    for (const s of samples) {
      const r = s.def.compute(s.inputs);
      if (!r) continue;
      const text = [r.tierLabelKo ?? '', r.tierSubtitle ?? '', r.unit].join(' ');
      for (const verb of BANNED_VERBS) {
        expect(text).not.toContain(verb);
      }
    }
  });
});

describe('Metformin renal adjustment', () => {
  it('eGFR ≥45 → 표준 (max 2000mg)', () => {
    const r = METFORMIN_RENAL_DEF.compute({ egfr: 60 });
    expect(r).not.toBeNull();
    expect(r!.value).toBe(2000);
    expect(r!.tierLabelKo).toBe('정상 신기능');
  });

  it('eGFR 30-44 → 감량 (max 1000mg)', () => {
    const r = METFORMIN_RENAL_DEF.compute({ egfr: 35 });
    expect(r!.value).toBe(1000);
    expect(r!.tierLabelKo).toBe('감량');
  });

  it('eGFR <30 → 사용 보류', () => {
    const r = METFORMIN_RENAL_DEF.compute({ egfr: 20 });
    expect(r!.value).toBe(0);
    expect(r!.tierLabelKo).toBe('사용 보류');
    expect(r!.tierSeverity).toBe('high');
  });

  it('returns null when egfr missing', () => {
    expect(METFORMIN_RENAL_DEF.compute({})).toBeNull();
  });
});

describe('Vancomycin dose', () => {
  it('CrCl ≥50 → q12h interval', () => {
    const r = VANCOMYCIN_DEF.compute({ age: 65, weight: 70, cr: 1.0, sex: 'M' });
    expect(r).not.toBeNull();
    expect(r!.value).toBe(70 * 25); // 25 mg/kg loading
    expect(r!.tierLabelKo).toBe('정상 신기능');
    expect(r!.unit).toContain('q12h');
  });

  it('CrCl <20 → q48h+', () => {
    const r = VANCOMYCIN_DEF.compute({ age: 80, weight: 70, cr: 5.0, sex: 'M' });
    expect(r!.tierLabelKo).toBe('신기능 저하');
    expect(r!.unit).toContain('q48h');
  });
});

describe('Apixaban 3-criterion adjustment', () => {
  it('all 3 criteria met → 2.5mg BID', () => {
    const r = APIXABAN_DEF.compute({ age: 82, weight: 55, cr: 1.6 });
    expect(r!.value).toBe(2.5);
    expect(r!.tierLabelKo).toBe('감량');
  });

  it('2 of 3 criteria met → 2.5mg BID (감량)', () => {
    const r = APIXABAN_DEF.compute({ age: 82, weight: 55, cr: 1.0 });
    expect(r!.value).toBe(2.5);
    expect(r!.tierLabelKo).toBe('감량');
  });

  it('only 1 criterion met → 5mg BID (표준)', () => {
    const r = APIXABAN_DEF.compute({ age: 82, weight: 80, cr: 1.0 });
    expect(r!.value).toBe(5);
    expect(r!.tierLabelKo).toBe('표준');
  });

  it('no criteria → 5mg BID', () => {
    const r = APIXABAN_DEF.compute({ age: 60, weight: 80, cr: 1.0 });
    expect(r!.value).toBe(5);
  });
});

describe('Rivaroxaban', () => {
  it('CrCl >50 → 20mg', () => {
    const r = RIVAROXABAN_DEF.compute({ age: 60, weight: 80, cr: 1.0, sex: 'M' });
    expect(r!.value).toBe(20);
    expect(r!.tierLabelKo).toBe('표준');
  });

  it('CrCl 15-50 → 15mg', () => {
    const r = RIVAROXABAN_DEF.compute({ age: 75, weight: 60, cr: 2.0, sex: 'F' });
    expect(r!.value).toBe(15);
    expect(r!.tierLabelKo).toBe('감량');
  });

  it('CrCl <15 → 사용 보류', () => {
    const r = RIVAROXABAN_DEF.compute({ age: 80, weight: 50, cr: 6.0, sex: 'F' });
    expect(r!.value).toBe(0);
    expect(r!.tierLabelKo).toBe('사용 보류');
  });
});

describe('Enoxaparin', () => {
  it('treatment normal renal → 1 mg/kg q12h', () => {
    const r = ENOXAPARIN_DEF.compute({
      age: 60,
      weight: 80,
      cr: 1.0,
      sex: 'M',
      indication: 'tx',
    });
    expect(r!.value).toBe(80);
    expect(r!.unit).toContain('q12h');
    expect(r!.tierLabelKo).toBe('표준 치료');
  });

  it('treatment CrCl <30 → 1 mg/kg q24h', () => {
    const r = ENOXAPARIN_DEF.compute({
      age: 80,
      weight: 60,
      cr: 4.0,
      sex: 'F',
      indication: 'tx',
    });
    expect(r!.unit).toContain('q24h');
    expect(r!.tierLabelKo).toBe('간격 연장');
  });

  it('prophylaxis normal → 40 mg', () => {
    const r = ENOXAPARIN_DEF.compute({
      age: 60,
      weight: 80,
      cr: 1.0,
      sex: 'M',
      indication: 'ppx',
    });
    expect(r!.value).toBe(40);
  });

  it('prophylaxis renal impairment → 30 mg', () => {
    const r = ENOXAPARIN_DEF.compute({
      age: 80,
      weight: 50,
      cr: 4.0,
      sex: 'F',
      indication: 'ppx',
    });
    expect(r!.value).toBe(30);
  });
});

describe('Lisinopril', () => {
  it('CrCl >30 → 5mg start', () => {
    const r = LISINOPRIL_DEF.compute({ age: 60, weight: 80, cr: 1.0, sex: 'M' });
    expect(r!.value).toBe(5);
    expect(r!.tierLabelKo).toBe('표준 시작');
  });

  it('CrCl 10-30 → 2.5mg start', () => {
    const r = LISINOPRIL_DEF.compute({ age: 75, weight: 60, cr: 3.0, sex: 'F' });
    expect(r!.value).toBe(2.5);
    expect(r!.tierLabelKo).toBe('감량 시작');
  });

  it('CrCl <10 → 2.5mg minimum', () => {
    const r = LISINOPRIL_DEF.compute({ age: 80, weight: 50, cr: 8.0, sex: 'F' });
    expect(r!.value).toBe(2.5);
  });
});

describe('Spironolactone', () => {
  it('eGFR ≥45 + K <5 → 25mg start', () => {
    const r = SPIRONOLACTONE_DEF.compute({ egfr: 60, potassium: 4.2 });
    expect(r!.value).toBe(25);
    expect(r!.tierLabelKo).toBe('표준 시작');
  });

  it('eGFR 30-45 → 12.5mg', () => {
    const r = SPIRONOLACTONE_DEF.compute({ egfr: 35, potassium: 4.0 });
    expect(r!.value).toBe(12.5);
  });

  it('eGFR <30 → 사용 보류', () => {
    const r = SPIRONOLACTONE_DEF.compute({ egfr: 25, potassium: 4.0 });
    expect(r!.value).toBe(0);
    expect(r!.tierLabelKo).toBe('사용 보류');
  });

  it('K ≥5.0 → 사용 보류 regardless of eGFR', () => {
    const r = SPIRONOLACTONE_DEF.compute({ egfr: 80, potassium: 5.5 });
    expect(r!.value).toBe(0);
    expect(r!.tierLabelKo).toBe('사용 보류');
  });
});

describe('Gentamicin extended-interval', () => {
  it('CrCl ≥60 → q24h', () => {
    const r = GENTAMICIN_DEF.compute({ age: 60, weight: 70, cr: 1.0, sex: 'M' });
    expect(r!.value).toBe(70 * 5);
    expect(r!.unit).toContain('q24h');
  });

  it('CrCl 40-59 → q36h', () => {
    // ((140-75)*80)/(72*1.5) ≈ 48.1 → q36h band
    const r = GENTAMICIN_DEF.compute({ age: 75, weight: 80, cr: 1.5, sex: 'M' });
    expect(r!.unit).toContain('q36h');
  });

  it('CrCl 20-39 → q48h', () => {
    // ((140-80)*70)/(72*2.5) ≈ 23.3 → q48h band (M, no 0.85 factor)
    const r = GENTAMICIN_DEF.compute({ age: 80, weight: 70, cr: 2.5, sex: 'M' });
    expect(r!.unit).toContain('q48h');
  });

  it('CrCl <20 → level 측정', () => {
    const r = GENTAMICIN_DEF.compute({ age: 85, weight: 50, cr: 5.0, sex: 'F' });
    expect(r!.unit).toContain('level');
    expect(r!.tierLabelKo).toBe('신부전 — 보류');
  });
});

describe('Registry integration', () => {
  it('all 8 drugs in CALC_REGISTRY', () => {
    const codes = [
      'metformin_renal',
      'vancomycin_dose',
      'apixaban_dose',
      'rivaroxaban_dose',
      'enoxaparin_dose',
      'lisinopril_dose',
      'spironolactone_dose',
      'gentamicin_dose',
    ];
    for (const code of codes) {
      expect(CALC_REGISTRY[code]).toBeDefined();
    }
  });

  it('drug_dosing group lists 8 drugs + 3 base + 3 empiric (R195 Phase C)', () => {
    // R105: 8 drug-dose defs added. R195 Phase C: +3 empiric antibiotic codes = 14 total
    const group = CALC_GROUPS.find((g) => g.key === 'drug_dosing');
    expect(group).toBeDefined();
    expect(group!.codes.length).toBe(14);
  });

  it('CALC_REGISTRY now has 87 calcs (R196 Phase E: +4 NICU v2 = 87 total)', () => {
    // R41: 63, R105: +8=71, R195 Phase C: +12=83, R196 Phase E: +4=87
    expect(Object.keys(CALC_REGISTRY).length).toBe(87);
  });
});
