/**
 * HM02 — hospital-configs.json data validation tests
 *
 * Validates that the static HOSPITAL_CONFIGS data embedded in the store has:
 *   - All 6 required configs (default + Big5)
 *   - All required fields present and non-null
 *   - All numeric values in plausible clinical ranges
 *   - Unique hospital codes
 *   - Korean and English names
 */

import {
  HOSPITAL_CONFIGS,
  ALL_HOSPITAL_CONFIGS,
  type HospitalCode,
  type HospitalConfig,
} from '../../src/stores/hospitalConfig';

const REQUIRED_CODES: HospitalCode[] = ['default', 'amc', 'snuh', 'smc', 'severance', 'cmcseoul'];

const REQUIRED_NUMERIC_FIELDS: (keyof HospitalConfig)[] = [
  'stemi_d2b_target_min',
  'sepsis_bundle_target_h',
  'ami_door_to_drug_min',
  'stroke_door_to_needle_min',
  'ami_aspirin_target_min',
  'code_blue_response_target_sec',
  'trauma_activation_target_min',
];

// ---------------------------------------------------------------------------
// Completeness
// ---------------------------------------------------------------------------

describe('hospital configs completeness', () => {
  it('has exactly 6 configs in ALL_HOSPITAL_CONFIGS', () => {
    expect(ALL_HOSPITAL_CONFIGS.length).toBe(6);
  });

  it('has all required hospital codes', () => {
    for (const code of REQUIRED_CODES) {
      expect(HOSPITAL_CONFIGS[code]).toBeDefined();
      expect(HOSPITAL_CONFIGS[code]).not.toBeNull();
    }
  });

  it('all codes are unique', () => {
    const codes = ALL_HOSPITAL_CONFIGS.map((c) => c.code);
    const unique = new Set(codes);
    expect(unique.size).toBe(REQUIRED_CODES.length);
  });
});

// ---------------------------------------------------------------------------
// Required fields
// ---------------------------------------------------------------------------

describe('required fields present', () => {
  for (const code of REQUIRED_CODES) {
    describe(`config: ${code}`, () => {
      const cfg = HOSPITAL_CONFIGS[code];

      it('has code string matching key', () => {
        expect(cfg.code).toBe(code);
      });

      it('has non-empty name_ko', () => {
        expect(typeof cfg.name_ko).toBe('string');
        expect(cfg.name_ko.length).toBeGreaterThan(0);
      });

      it('has non-empty name_en', () => {
        expect(typeof cfg.name_en).toBe('string');
        expect(cfg.name_en.length).toBeGreaterThan(0);
      });

      for (const field of REQUIRED_NUMERIC_FIELDS) {
        it(`has numeric field: ${field}`, () => {
          expect(typeof cfg[field]).toBe('number');
          expect(cfg[field]).toBeGreaterThan(0);
        });
      }
    });
  }
});

// ---------------------------------------------------------------------------
// Clinical range validation
// ---------------------------------------------------------------------------

describe('clinical value ranges', () => {
  it('D2B targets are between 30 and 180 minutes', () => {
    for (const code of REQUIRED_CODES) {
      const val = HOSPITAL_CONFIGS[code].stemi_d2b_target_min;
      expect(val).toBeGreaterThanOrEqual(30);
      expect(val).toBeLessThanOrEqual(180);
    }
  });

  it('sepsis bundle target is 1 or 3 hours', () => {
    for (const code of REQUIRED_CODES) {
      const val = HOSPITAL_CONFIGS[code].sepsis_bundle_target_h;
      expect([1, 3]).toContain(val);
    }
  });

  it('AMI door-to-drug is between 10 and 60 minutes', () => {
    for (const code of REQUIRED_CODES) {
      const val = HOSPITAL_CONFIGS[code].ami_door_to_drug_min;
      expect(val).toBeGreaterThanOrEqual(10);
      expect(val).toBeLessThanOrEqual(60);
    }
  });

  it('stroke door-to-needle is between 30 and 90 minutes', () => {
    for (const code of REQUIRED_CODES) {
      const val = HOSPITAL_CONFIGS[code].stroke_door_to_needle_min;
      expect(val).toBeGreaterThanOrEqual(30);
      expect(val).toBeLessThanOrEqual(90);
    }
  });

  it('aspirin target is between 1 and 30 minutes', () => {
    for (const code of REQUIRED_CODES) {
      const val = HOSPITAL_CONFIGS[code].ami_aspirin_target_min;
      expect(val).toBeGreaterThanOrEqual(1);
      expect(val).toBeLessThanOrEqual(30);
    }
  });

  it('code blue response target is between 30 and 300 seconds', () => {
    for (const code of REQUIRED_CODES) {
      const val = HOSPITAL_CONFIGS[code].code_blue_response_target_sec;
      expect(val).toBeGreaterThanOrEqual(30);
      expect(val).toBeLessThanOrEqual(300);
    }
  });

  it('trauma activation target is between 5 and 30 minutes', () => {
    for (const code of REQUIRED_CODES) {
      const val = HOSPITAL_CONFIGS[code].trauma_activation_target_min;
      expect(val).toBeGreaterThanOrEqual(5);
      expect(val).toBeLessThanOrEqual(30);
    }
  });
});

// ---------------------------------------------------------------------------
// Specific known values (Big5 vs default)
// ---------------------------------------------------------------------------

describe('specific hospital values', () => {
  it('default D2B is 90min (Korean national standard)', () => {
    expect(HOSPITAL_CONFIGS['default'].stemi_d2b_target_min).toBe(90);
  });

  it('AMC D2B is 60min', () => {
    expect(HOSPITAL_CONFIGS['amc'].stemi_d2b_target_min).toBe(60);
  });

  it('SNUH D2B is 70min', () => {
    expect(HOSPITAL_CONFIGS['snuh'].stemi_d2b_target_min).toBe(70);
  });

  it('SMC D2B is 60min', () => {
    expect(HOSPITAL_CONFIGS['smc'].stemi_d2b_target_min).toBe(60);
  });

  it('Severance D2B is 75min', () => {
    expect(HOSPITAL_CONFIGS['severance'].stemi_d2b_target_min).toBe(75);
  });

  it('CMC Seoul D2B is 90min', () => {
    expect(HOSPITAL_CONFIGS['cmcseoul'].stemi_d2b_target_min).toBe(90);
  });

  it('default sepsis bundle is 3h (national standard)', () => {
    expect(HOSPITAL_CONFIGS['default'].sepsis_bundle_target_h).toBe(3);
  });

  it('all Big5 hospitals have 1h sepsis bundle target', () => {
    const big5: HospitalCode[] = ['amc', 'snuh', 'smc', 'severance', 'cmcseoul'];
    for (const code of big5) {
      expect(HOSPITAL_CONFIGS[code].sepsis_bundle_target_h).toBe(1);
    }
  });
});
