/**
 * Round 196 — DR01 당직 모드 데이터 테스트
 */

import {
  NIGHT_SHIFT_DEPT_CONFIGS,
  NIGHT_SHIFT_DEPT_LIST,
  NIGHT_SHIFT_DEPT_ORDER,
  type NightShiftDeptCode,
} from '../nightShiftMode';

// F250 banned action verbs
const BANNED_VERBS = ['처방', '투여', '시행', '권고', '처치'];

function scanF250(text: string): string | null {
  for (const verb of BANNED_VERBS) {
    if (text.includes(verb)) return verb;
  }
  return null;
}

const ALL_DEPT_CODES: NightShiftDeptCode[] = [
  'im', 'sx', 'er', 'peds', 'obgyn', 'psych', 'neuro', 'ortho', 'anes',
];

// ---------------------------------------------------------------------------
// Structure tests
// ---------------------------------------------------------------------------

describe('nightShiftMode data', () => {
  test('all 9 departments are present in DEPT_LIST', () => {
    expect(NIGHT_SHIFT_DEPT_LIST).toHaveLength(9);
  });

  test('all 9 departments are present in DEPT_CONFIGS', () => {
    for (const code of ALL_DEPT_CODES) {
      expect(NIGHT_SHIFT_DEPT_CONFIGS[code]).toBeDefined();
    }
  });

  test('NIGHT_SHIFT_DEPT_ORDER contains all 9 departments', () => {
    expect(NIGHT_SHIFT_DEPT_ORDER).toHaveLength(9);
    for (const code of ALL_DEPT_CODES) {
      expect(NIGHT_SHIFT_DEPT_ORDER).toContain(code);
    }
  });

  test.each(ALL_DEPT_CODES)(
    '%s has ≥5 emergency drugs',
    (code) => {
      const config = NIGHT_SHIFT_DEPT_CONFIGS[code];
      expect(config.emergencyDrugs.length).toBeGreaterThanOrEqual(5);
    },
  );

  test.each(ALL_DEPT_CODES)(
    '%s has ≥5 critical protocols',
    (code) => {
      const config = NIGHT_SHIFT_DEPT_CONFIGS[code];
      expect(config.criticalProtocols.length).toBeGreaterThanOrEqual(5);
    },
  );

  test.each(ALL_DEPT_CODES)(
    '%s has ≥3 quick calcs',
    (code) => {
      const config = NIGHT_SHIFT_DEPT_CONFIGS[code];
      expect(config.quickCalcs.length).toBeGreaterThanOrEqual(3);
    },
  );

  test.each(ALL_DEPT_CODES)(
    '%s has ≥4 escalation triggers',
    (code) => {
      const config = NIGHT_SHIFT_DEPT_CONFIGS[code];
      expect(config.escalationTriggers.length).toBeGreaterThanOrEqual(4);
    },
  );

  test.each(ALL_DEPT_CODES)(
    '%s has no duplicate emergency drug IDs',
    (code) => {
      const { emergencyDrugs } = NIGHT_SHIFT_DEPT_CONFIGS[code];
      const unique = new Set(emergencyDrugs);
      expect(unique.size).toBe(emergencyDrugs.length);
    },
  );

  test.each(ALL_DEPT_CODES)(
    '%s has no duplicate protocol IDs',
    (code) => {
      const { criticalProtocols } = NIGHT_SHIFT_DEPT_CONFIGS[code];
      const unique = new Set(criticalProtocols);
      expect(unique.size).toBe(criticalProtocols.length);
    },
  );

  test.each(ALL_DEPT_CODES)(
    '%s has non-empty nameKo',
    (code) => {
      const { nameKo } = NIGHT_SHIFT_DEPT_CONFIGS[code];
      expect(typeof nameKo).toBe('string');
      expect(nameKo.length).toBeGreaterThan(0);
    },
  );
});

// ---------------------------------------------------------------------------
// F250 compliance tests
// ---------------------------------------------------------------------------

describe('F250 — banned action verbs in nightShiftMode', () => {
  test.each(ALL_DEPT_CODES)(
    '%s escalationTriggers have no banned action verbs',
    (code) => {
      const { escalationTriggers } = NIGHT_SHIFT_DEPT_CONFIGS[code];
      for (const trigger of escalationTriggers) {
        const found = scanF250(trigger);
        expect(found).toBeNull();
        if (found) {
          throw new Error(
            `F250 violation in ${code} escalationTriggers: "${found}" in "${trigger}"`,
          );
        }
      }
    },
  );

  test('nameKo and nameEn fields have no banned verbs', () => {
    for (const code of ALL_DEPT_CODES) {
      const { nameKo, nameEn } = NIGHT_SHIFT_DEPT_CONFIGS[code];
      expect(scanF250(nameKo)).toBeNull();
      expect(scanF250(nameEn)).toBeNull();
    }
  });
});
