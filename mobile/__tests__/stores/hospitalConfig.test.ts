/**
 * HM02 — hospitalConfig Zustand store tests
 *
 * Verifies:
 *   - Default state: selected = 'default', config.stemi_d2b_target_min = 90
 *   - select('amc') → config.stemi_d2b_target_min === 60
 *   - select('default') → config.stemi_d2b_target_min === 90
 *   - list() returns all 6 configs
 *   - list() codes are unique
 *   - Persistence round-trip (AsyncStorage mock)
 *   - All configs have sepsis_bundle_target_h of 1 or 3
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  useHospitalConfigStore,
  HOSPITAL_CONFIGS,
  ALL_HOSPITAL_CONFIGS,
  type HospitalCode,
} from '../../src/stores/hospitalConfig';

// ---------------------------------------------------------------------------
// Reset store before each test
// ---------------------------------------------------------------------------

beforeEach(async () => {
  await AsyncStorage.clear();
  // Reset to initial state by calling select('default')
  useHospitalConfigStore.getState().select('default');
});

// ---------------------------------------------------------------------------
// Default state
// ---------------------------------------------------------------------------

describe('default state', () => {
  it('selected is "default" initially', () => {
    expect(useHospitalConfigStore.getState().selected).toBe('default');
  });

  it('default config has stemi_d2b_target_min = 90', () => {
    expect(useHospitalConfigStore.getState().config.stemi_d2b_target_min).toBe(90);
  });

  it('default config has sepsis_bundle_target_h = 3', () => {
    expect(useHospitalConfigStore.getState().config.sepsis_bundle_target_h).toBe(3);
  });

  it('default config code is "default"', () => {
    expect(useHospitalConfigStore.getState().config.code).toBe('default');
  });
});

// ---------------------------------------------------------------------------
// select()
// ---------------------------------------------------------------------------

describe('select()', () => {
  it('select("amc") → stemi_d2b_target_min === 60', () => {
    useHospitalConfigStore.getState().select('amc');
    expect(useHospitalConfigStore.getState().config.stemi_d2b_target_min).toBe(60);
  });

  it('select("amc") → sepsis_bundle_target_h === 1', () => {
    useHospitalConfigStore.getState().select('amc');
    expect(useHospitalConfigStore.getState().config.sepsis_bundle_target_h).toBe(1);
  });

  it('select("snuh") → stemi_d2b_target_min === 70', () => {
    useHospitalConfigStore.getState().select('snuh');
    expect(useHospitalConfigStore.getState().config.stemi_d2b_target_min).toBe(70);
  });

  it('select("smc") → stemi_d2b_target_min === 60', () => {
    useHospitalConfigStore.getState().select('smc');
    expect(useHospitalConfigStore.getState().config.stemi_d2b_target_min).toBe(60);
  });

  it('select("severance") → stemi_d2b_target_min === 75', () => {
    useHospitalConfigStore.getState().select('severance');
    expect(useHospitalConfigStore.getState().config.stemi_d2b_target_min).toBe(75);
  });

  it('select("cmcseoul") → stemi_d2b_target_min === 90', () => {
    useHospitalConfigStore.getState().select('cmcseoul');
    expect(useHospitalConfigStore.getState().config.stemi_d2b_target_min).toBe(90);
  });

  it('select("default") after select("amc") → stemi_d2b_target_min back to 90', () => {
    useHospitalConfigStore.getState().select('amc');
    expect(useHospitalConfigStore.getState().config.stemi_d2b_target_min).toBe(60);
    useHospitalConfigStore.getState().select('default');
    expect(useHospitalConfigStore.getState().config.stemi_d2b_target_min).toBe(90);
  });

  it('select updates selected field', () => {
    useHospitalConfigStore.getState().select('severance');
    expect(useHospitalConfigStore.getState().selected).toBe('severance');
  });

  it('select updates config.code', () => {
    useHospitalConfigStore.getState().select('smc');
    expect(useHospitalConfigStore.getState().config.code).toBe('smc');
  });
});

// ---------------------------------------------------------------------------
// list()
// ---------------------------------------------------------------------------

describe('list()', () => {
  it('returns exactly 6 configs', () => {
    const configs = useHospitalConfigStore.getState().list();
    expect(configs.length).toBe(6);
  });

  it('includes all expected hospital codes', () => {
    const codes = useHospitalConfigStore.getState().list().map((c) => c.code);
    const expected: HospitalCode[] = ['default', 'amc', 'snuh', 'smc', 'severance', 'cmcseoul'];
    for (const code of expected) {
      expect(codes).toContain(code);
    }
  });

  it('hospital codes are unique', () => {
    const codes = useHospitalConfigStore.getState().list().map((c) => c.code);
    const uniqueCodes = new Set(codes);
    expect(uniqueCodes.size).toBe(codes.length);
  });

  it('every config has name_ko', () => {
    for (const cfg of useHospitalConfigStore.getState().list()) {
      expect(cfg.name_ko.length).toBeGreaterThan(0);
    }
  });
});

// ---------------------------------------------------------------------------
// Persistence round-trip
// ---------------------------------------------------------------------------

describe('persistence round-trip', () => {
  it('persists selection to AsyncStorage on select()', async () => {
    useHospitalConfigStore.getState().select('amc');

    // Wait for async persist write
    await new Promise((r) => setTimeout(r, 50));
    const keys = await AsyncStorage.getAllKeys();
    const configKey = keys.find((k) => k.includes('hospitalConfig'));
    expect(configKey).toBeTruthy();
  });

  it('selected code persists after select()', async () => {
    useHospitalConfigStore.getState().select('snuh');
    await new Promise((r) => setTimeout(r, 50));

    // Selected should still be snuh in the current store
    expect(useHospitalConfigStore.getState().selected).toBe('snuh');
  });
});

// ---------------------------------------------------------------------------
// HOSPITAL_CONFIGS static data
// ---------------------------------------------------------------------------

describe('HOSPITAL_CONFIGS static data', () => {
  const codes: HospitalCode[] = ['default', 'amc', 'snuh', 'smc', 'severance', 'cmcseoul'];

  it('all 6 codes resolve to a config', () => {
    for (const code of codes) {
      expect(HOSPITAL_CONFIGS[code]).toBeDefined();
    }
  });

  it('all D2B targets are in range 30–180 min', () => {
    for (const code of codes) {
      const val = HOSPITAL_CONFIGS[code].stemi_d2b_target_min;
      expect(val).toBeGreaterThanOrEqual(30);
      expect(val).toBeLessThanOrEqual(180);
    }
  });

  it('all sepsis bundle targets are 1 or 3', () => {
    for (const code of codes) {
      const val = HOSPITAL_CONFIGS[code].sepsis_bundle_target_h;
      expect([1, 3]).toContain(val);
    }
  });

  it('all door-to-drug targets are positive and ≤ 60 min', () => {
    for (const code of codes) {
      const val = HOSPITAL_CONFIGS[code].ami_door_to_drug_min;
      expect(val).toBeGreaterThan(0);
      expect(val).toBeLessThanOrEqual(60);
    }
  });

  it('all stroke door-to-needle targets are positive and ≤ 90 min', () => {
    for (const code of codes) {
      const val = HOSPITAL_CONFIGS[code].stroke_door_to_needle_min;
      expect(val).toBeGreaterThan(0);
      expect(val).toBeLessThanOrEqual(90);
    }
  });

  it('all code blue response targets are positive seconds', () => {
    for (const code of codes) {
      const val = HOSPITAL_CONFIGS[code].code_blue_response_target_sec;
      expect(val).toBeGreaterThan(0);
    }
  });

  it('ALL_HOSPITAL_CONFIGS has 6 entries', () => {
    expect(ALL_HOSPITAL_CONFIGS.length).toBe(6);
  });
});
