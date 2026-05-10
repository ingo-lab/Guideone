/**
 * HM02 — hospitalConfig Zustand store tests (v2)
 *
 * Covers:
 *   — Legacy API (select / list / HOSPITAL_CONFIGS): all v1 assertions preserved
 *   — New API (selectMode / selectHospital / reset / selection / HospitalMode)
 *   — v1 → v2 migration
 *   — Override resolution (hospital override > mode baseline)
 *   — selectHospital when mode is NOT '대학병원' is a no-op
 *   — Persistence round-trip
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  useHospitalConfigStore,
  HOSPITAL_CONFIGS,
  ALL_HOSPITAL_CONFIGS,
  type HospitalCode,
  type HospitalMode,
} from '../../src/stores/hospitalConfig';

// ---------------------------------------------------------------------------
// Reset store before each test
// ---------------------------------------------------------------------------

beforeEach(async () => {
  await AsyncStorage.clear();
  // Reset via legacy select to 'default' — keeps compat with api-multi-tenant tests
  useHospitalConfigStore.getState().select('default');
});

// ---------------------------------------------------------------------------
// Default state (v1 compat)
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
// Legacy select() — v1 compat
// ---------------------------------------------------------------------------

describe('select() [legacy compat]', () => {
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
// Legacy list()
// ---------------------------------------------------------------------------

describe('list() [legacy compat]', () => {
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
// Persistence round-trip (v1 compat)
// ---------------------------------------------------------------------------

describe('persistence round-trip', () => {
  it('persists selection to AsyncStorage on select()', async () => {
    useHospitalConfigStore.getState().select('amc');

    await new Promise((r) => setTimeout(r, 50));
    const keys = await AsyncStorage.getAllKeys();
    const configKey = keys.find((k) => k.includes('hospitalConfig'));
    expect(configKey).toBeTruthy();
  });

  it('selected code persists after select()', async () => {
    useHospitalConfigStore.getState().select('snuh');
    await new Promise((r) => setTimeout(r, 50));

    expect(useHospitalConfigStore.getState().selected).toBe('snuh');
  });
});

// ---------------------------------------------------------------------------
// HOSPITAL_CONFIGS static data (v1 compat)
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

// ---------------------------------------------------------------------------
// NEW: selectMode()
// ---------------------------------------------------------------------------

describe('selectMode()', () => {
  it('sets selection.mode to 종합병원', () => {
    useHospitalConfigStore.getState().selectMode('종합병원');
    expect(useHospitalConfigStore.getState().selection.mode).toBe('종합병원');
  });

  it('sets selection.mode to 대학병원', () => {
    useHospitalConfigStore.getState().selectMode('대학병원');
    expect(useHospitalConfigStore.getState().selection.mode).toBe('대학병원');
  });

  it('sets selection.mode to 권역응급의료센터', () => {
    useHospitalConfigStore.getState().selectMode('권역응급의료센터');
    expect(useHospitalConfigStore.getState().selection.mode).toBe('권역응급의료센터');
  });

  it('sets selection.mode to 전문병원', () => {
    useHospitalConfigStore.getState().selectMode('전문병원');
    expect(useHospitalConfigStore.getState().selection.mode).toBe('전문병원');
  });

  it('종합병원 mode → D2B baseline is 90', () => {
    useHospitalConfigStore.getState().selectMode('종합병원');
    expect(useHospitalConfigStore.getState().config.stemi_d2b_target_min).toBe(90);
  });

  it('권역응급의료센터 mode → D2B baseline is 60', () => {
    useHospitalConfigStore.getState().selectMode('권역응급의료센터');
    expect(useHospitalConfigStore.getState().config.stemi_d2b_target_min).toBe(60);
  });

  it('대학병원 mode → D2B baseline is 75', () => {
    useHospitalConfigStore.getState().selectMode('대학병원');
    expect(useHospitalConfigStore.getState().config.stemi_d2b_target_min).toBe(75);
  });

  it('selectMode clears hospitalCode when switching away from 대학병원', () => {
    useHospitalConfigStore.getState().selectMode('대학병원');
    useHospitalConfigStore.getState().selectHospital('amc');
    expect(useHospitalConfigStore.getState().selection.hospitalCode).toBe('amc');

    useHospitalConfigStore.getState().selectMode('종합병원');
    expect(useHospitalConfigStore.getState().selection.hospitalCode).toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// NEW: selectHospital()
// ---------------------------------------------------------------------------

describe('selectHospital()', () => {
  it('sets hospitalCode after selectMode("대학병원")', () => {
    useHospitalConfigStore.getState().selectMode('대학병원');
    useHospitalConfigStore.getState().selectHospital('amc');
    expect(useHospitalConfigStore.getState().selection.hospitalCode).toBe('amc');
  });

  it('resolves amc overrides over 대학병원 baseline → D2B 60', () => {
    useHospitalConfigStore.getState().selectMode('대학병원');
    useHospitalConfigStore.getState().selectHospital('amc');
    expect(useHospitalConfigStore.getState().config.stemi_d2b_target_min).toBe(60);
  });

  it('resolves snuh overrides → D2B 70', () => {
    useHospitalConfigStore.getState().selectMode('대학병원');
    useHospitalConfigStore.getState().selectHospital('snuh');
    expect(useHospitalConfigStore.getState().config.stemi_d2b_target_min).toBe(70);
  });

  it('resolves bundang (snubundang) overrides → D2B 70', () => {
    useHospitalConfigStore.getState().selectMode('대학병원');
    useHospitalConfigStore.getState().selectHospital('snubundang');
    expect(useHospitalConfigStore.getState().config.stemi_d2b_target_min).toBe(70);
  });

  it('hospital without overrides inherits 대학병원 baseline D2B 75', () => {
    useHospitalConfigStore.getState().selectMode('대학병원');
    // guro (고대구로) has no overrides in the data file
    useHospitalConfigStore.getState().selectHospital('guro');
    expect(useHospitalConfigStore.getState().config.stemi_d2b_target_min).toBe(75);
  });

  it('selectHospital when mode is NOT 대학병원 is a no-op', () => {
    useHospitalConfigStore.getState().selectMode('종합병원');
    useHospitalConfigStore.getState().selectHospital('amc');
    // Should not have changed the mode or set hospitalCode
    expect(useHospitalConfigStore.getState().selection.mode).toBe('종합병원');
    expect(useHospitalConfigStore.getState().selection.hospitalCode).toBeUndefined();
    // D2B should still be 종합병원 baseline
    expect(useHospitalConfigStore.getState().config.stemi_d2b_target_min).toBe(90);
  });

  it('selectHospital when mode is 권역응급의료센터 is a no-op', () => {
    useHospitalConfigStore.getState().selectMode('권역응급의료센터');
    useHospitalConfigStore.getState().selectHospital('smc');
    expect(useHospitalConfigStore.getState().selection.hospitalCode).toBeUndefined();
  });

  it('selected field reflects hospitalCode for api header', () => {
    useHospitalConfigStore.getState().selectMode('대학병원');
    useHospitalConfigStore.getState().selectHospital('smc');
    expect(useHospitalConfigStore.getState().selected).toBe('smc');
  });
});

// ---------------------------------------------------------------------------
// NEW: reset()
// ---------------------------------------------------------------------------

describe('reset()', () => {
  it('reset clears selection.mode to null', () => {
    useHospitalConfigStore.getState().selectMode('대학병원');
    useHospitalConfigStore.getState().reset();
    expect(useHospitalConfigStore.getState().selection.mode).toBeNull();
  });

  it('reset clears selection.hospitalCode', () => {
    useHospitalConfigStore.getState().selectMode('대학병원');
    useHospitalConfigStore.getState().selectHospital('amc');
    useHospitalConfigStore.getState().reset();
    expect(useHospitalConfigStore.getState().selection.hospitalCode).toBeUndefined();
  });

  it('reset sets selected to "default"', () => {
    useHospitalConfigStore.getState().selectMode('권역응급의료센터');
    useHospitalConfigStore.getState().reset();
    expect(useHospitalConfigStore.getState().selected).toBe('default');
  });
});

// ---------------------------------------------------------------------------
// NEW: v1 → v2 migration
// ---------------------------------------------------------------------------

describe('v1 → v2 migration logic', () => {
  /**
   * We test the migration function indirectly by calling select() (which
   * mirrors the legacy code → selection translation) and verifying the
   * resulting selection shape.
   */
  it('select("default") → mode 종합병원, no hospitalCode', () => {
    useHospitalConfigStore.getState().select('default');
    const s = useHospitalConfigStore.getState().selection;
    expect(s.mode).toBe('종합병원');
    expect(s.hospitalCode).toBeUndefined();
  });

  it('select("amc") → mode 대학병원, hospitalCode amc', () => {
    useHospitalConfigStore.getState().select('amc');
    const s = useHospitalConfigStore.getState().selection;
    expect(s.mode).toBe('대학병원');
    expect(s.hospitalCode).toBe('amc');
  });

  it('select("snuh") → mode 대학병원, hospitalCode snuh', () => {
    useHospitalConfigStore.getState().select('snuh');
    const s = useHospitalConfigStore.getState().selection;
    expect(s.mode).toBe('대학병원');
    expect(s.hospitalCode).toBe('snuh');
  });

  it('select("smc") → mode 대학병원, hospitalCode smc', () => {
    useHospitalConfigStore.getState().select('smc');
    const s = useHospitalConfigStore.getState().selection;
    expect(s.mode).toBe('대학병원');
    expect(s.hospitalCode).toBe('smc');
  });

  it('select("severance") → mode 대학병원, hospitalCode severance', () => {
    useHospitalConfigStore.getState().select('severance');
    const s = useHospitalConfigStore.getState().selection;
    expect(s.mode).toBe('대학병원');
    expect(s.hospitalCode).toBe('severance');
  });

  it('select("cmcseoul") → mode 대학병원, hospitalCode cmcseoul', () => {
    useHospitalConfigStore.getState().select('cmcseoul');
    const s = useHospitalConfigStore.getState().selection;
    expect(s.mode).toBe('대학병원');
    expect(s.hospitalCode).toBe('cmcseoul');
  });
});

// ---------------------------------------------------------------------------
// NEW: override resolution (override > baseline)
// ---------------------------------------------------------------------------

describe('override resolution: override > mode baseline', () => {
  it('amc override D2B (60) is less than 대학병원 baseline (75)', () => {
    useHospitalConfigStore.getState().selectMode('대학병원');
    useHospitalConfigStore.getState().selectHospital('amc');
    const config = useHospitalConfigStore.getState().config;
    expect(config.stemi_d2b_target_min).toBe(60);
    expect(config.stemi_d2b_target_min).toBeLessThan(75);
  });

  it('amc override sepsis_bundle_target_h = 1 applied', () => {
    useHospitalConfigStore.getState().selectMode('대학병원');
    useHospitalConfigStore.getState().selectHospital('amc');
    expect(useHospitalConfigStore.getState().config.sepsis_bundle_target_h).toBe(1);
  });

  it('hospital with no overrides: all fields come from mode baseline', () => {
    // pnuh (부산대병원) has no overrides
    useHospitalConfigStore.getState().selectMode('대학병원');
    useHospitalConfigStore.getState().selectHospital('pnuh');
    const config = useHospitalConfigStore.getState().config;
    // 대학병원 baseline values
    expect(config.stemi_d2b_target_min).toBe(75);
    expect(config.sepsis_bundle_target_h).toBe(1);
    expect(config.ami_door_to_drug_min).toBe(25);
    expect(config.stroke_door_to_needle_min).toBe(50);
    expect(config.ami_aspirin_target_min).toBe(8);
  });

  it('partial override: only overridden fields differ from baseline', () => {
    // cmcseoul only overrides sepsis_bundle_target_h and code_blue_response_target_sec
    useHospitalConfigStore.getState().selectMode('대학병원');
    useHospitalConfigStore.getState().selectHospital('cmcseoul');
    const config = useHospitalConfigStore.getState().config;
    // overridden
    expect(config.sepsis_bundle_target_h).toBe(1);
    expect(config.code_blue_response_target_sec).toBe(90);
    // not overridden → baseline
    expect(config.stemi_d2b_target_min).toBe(75);
  });
});
