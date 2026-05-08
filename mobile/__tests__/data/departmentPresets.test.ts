/**
 * HM03 — departmentPresets data integrity tests
 *
 * Verifies:
 *   1. All 9 presets exist with complete required fields
 *   2. Each preset has exactly 6 quickActions
 *   3. All quickAction hrefs are in the known valid route set
 *   4. notifProfile values are in the valid enum
 *   5. defaultTab values are in the valid enum
 *   6. DepartmentCode values are unique
 *   7. isDepartmentCode type guard works correctly
 *   8. ALL_DEPARTMENT_CODES contains exactly 9 entries
 */

import {
  DEPARTMENT_PRESETS,
  ALL_DEPARTMENT_CODES,
  DEFAULT_DEPARTMENT_PRESET,
  isDepartmentCode,
} from '../../src/data/departmentPresets';
import type { DepartmentCode, NotifProfile } from '../../src/data/departmentPresets';

// ---------------------------------------------------------------------------
// Known valid routes (subset that covers all quickAction hrefs used)
// Derived from expo-router file structure in mobile/app/
// ---------------------------------------------------------------------------
const VALID_ROUTE_PREFIXES = [
  '/search',
  '/calc',
  '/scores',
  '/match/symptom',
  '/prepare',
  '/bookmarks',
  '/updates',
  '/checklist',
  '/research',
  '/algorithm',
  '/(tabs)/guidelines',
  '/(tabs)/cards',
  '/(tabs)/insurance',
  '/(tabs)/notes',
  '/(tabs)/learn',
  '/(tabs)/community',
  '/learn',
  '/notes',
];

function isValidRoute(href: string): boolean {
  return VALID_ROUTE_PREFIXES.some(
    (prefix) => href === prefix || href.startsWith(prefix + '/') || href.startsWith(prefix + '?'),
  );
}

const VALID_NOTIF_PROFILES: NotifProfile[] = ['urgent', 'priority', 'standard'];
const VALID_DEFAULT_TABS = ['home', 'guidelines', 'learn', 'community'] as const;
const EXPECTED_DEPT_CODES: DepartmentCode[] = [
  'er', 'im', 'sx', 'peds', 'anesth', 'psych', 'fm', 'intern', 'student',
];

// ---------------------------------------------------------------------------
// 1. All 9 presets exist
// ---------------------------------------------------------------------------

describe('DEPARTMENT_PRESETS — completeness', () => {
  it('contains exactly 9 department codes', () => {
    expect(Object.keys(DEPARTMENT_PRESETS)).toHaveLength(9);
  });

  it.each(EXPECTED_DEPT_CODES)(
    'has preset for department code "%s"',
    (code) => {
      expect(DEPARTMENT_PRESETS[code]).toBeDefined();
    },
  );
});

// ---------------------------------------------------------------------------
// 2. Each preset has required fields
// ---------------------------------------------------------------------------

describe('DepartmentPreset — required fields', () => {
  it.each(EXPECTED_DEPT_CODES)(
    'preset "%s" has code, name_ko, name_en, emoji',
    (code) => {
      const p = DEPARTMENT_PRESETS[code];
      expect(p.code).toBe(code);
      expect(typeof p.name_ko).toBe('string');
      expect(p.name_ko.length).toBeGreaterThan(0);
      expect(typeof p.name_en).toBe('string');
      expect(p.name_en.length).toBeGreaterThan(0);
      expect(typeof p.emoji).toBe('string');
      expect(p.emoji.length).toBeGreaterThan(0);
    },
  );

  it.each(EXPECTED_DEPT_CODES)(
    'preset "%s" has non-empty priorityCategories',
    (code) => {
      const p = DEPARTMENT_PRESETS[code];
      expect(Array.isArray(p.priorityCategories)).toBe(true);
      expect(p.priorityCategories.length).toBeGreaterThan(0);
    },
  );
});

// ---------------------------------------------------------------------------
// 3. Each preset has exactly 6 quickActions
// ---------------------------------------------------------------------------

describe('DepartmentPreset — quickActions count', () => {
  it.each(EXPECTED_DEPT_CODES)(
    'preset "%s" has exactly 6 quickActions',
    (code) => {
      const p = DEPARTMENT_PRESETS[code];
      expect(p.quickActions).toHaveLength(6);
    },
  );
});

// ---------------------------------------------------------------------------
// 4. QuickAction field completeness
// ---------------------------------------------------------------------------

describe('QuickAction — field completeness', () => {
  it.each(EXPECTED_DEPT_CODES)(
    'all quickActions in "%s" have icon, title, subtitle, href',
    (code) => {
      const p = DEPARTMENT_PRESETS[code];
      for (const qa of p.quickActions) {
        expect(typeof qa.icon).toBe('string');
        expect(qa.icon.length).toBeGreaterThan(0);
        expect(typeof qa.title).toBe('string');
        expect(qa.title.length).toBeGreaterThan(0);
        expect(typeof qa.subtitle).toBe('string');
        expect(qa.subtitle.length).toBeGreaterThan(0);
        expect(typeof qa.href).toBe('string');
        expect(qa.href.length).toBeGreaterThan(0);
      }
    },
  );
});

// ---------------------------------------------------------------------------
// 5. All quickAction hrefs point to valid routes
// ---------------------------------------------------------------------------

describe('QuickAction — href validity', () => {
  it.each(EXPECTED_DEPT_CODES)(
    'all hrefs in preset "%s" are valid routes',
    (code) => {
      const p = DEPARTMENT_PRESETS[code];
      for (const qa of p.quickActions) {
        expect(isValidRoute(qa.href)).toBe(true);
      }
    },
  );
});

// ---------------------------------------------------------------------------
// 6. notifProfile in valid enum
// ---------------------------------------------------------------------------

describe('DepartmentPreset — notifProfile', () => {
  it.each(EXPECTED_DEPT_CODES)(
    'preset "%s" notifProfile is valid',
    (code) => {
      expect(VALID_NOTIF_PROFILES).toContain(DEPARTMENT_PRESETS[code].notifProfile);
    },
  );

  it('ER has urgent notifProfile', () => {
    expect(DEPARTMENT_PRESETS.er.notifProfile).toBe('urgent');
  });

  it('IM has priority notifProfile', () => {
    expect(DEPARTMENT_PRESETS.im.notifProfile).toBe('priority');
  });

  it('Student has standard notifProfile', () => {
    expect(DEPARTMENT_PRESETS.student.notifProfile).toBe('standard');
  });

  it('FM has standard notifProfile', () => {
    expect(DEPARTMENT_PRESETS.fm.notifProfile).toBe('standard');
  });
});

// ---------------------------------------------------------------------------
// 7. defaultTab in valid enum
// ---------------------------------------------------------------------------

describe('DepartmentPreset — defaultTab', () => {
  it.each(EXPECTED_DEPT_CODES)(
    'preset "%s" defaultTab is valid',
    (code) => {
      expect(VALID_DEFAULT_TABS).toContain(DEPARTMENT_PRESETS[code].defaultTab);
    },
  );

  it('Student defaults to learn tab', () => {
    expect(DEPARTMENT_PRESETS.student.defaultTab).toBe('learn');
  });

  it('ER defaults to home tab', () => {
    expect(DEPARTMENT_PRESETS.er.defaultTab).toBe('home');
  });
});

// ---------------------------------------------------------------------------
// 8. DepartmentCode uniqueness
// ---------------------------------------------------------------------------

describe('ALL_DEPARTMENT_CODES — uniqueness', () => {
  it('contains exactly 9 codes', () => {
    expect(ALL_DEPARTMENT_CODES).toHaveLength(9);
  });

  it('all codes are unique', () => {
    const set = new Set(ALL_DEPARTMENT_CODES);
    expect(set.size).toBe(ALL_DEPARTMENT_CODES.length);
  });

  it('contains all expected codes', () => {
    for (const code of EXPECTED_DEPT_CODES) {
      expect(ALL_DEPARTMENT_CODES).toContain(code);
    }
  });
});

// ---------------------------------------------------------------------------
// 9. isDepartmentCode type guard
// ---------------------------------------------------------------------------

describe('isDepartmentCode()', () => {
  it('returns true for valid codes', () => {
    for (const code of EXPECTED_DEPT_CODES) {
      expect(isDepartmentCode(code)).toBe(true);
    }
  });

  it('returns false for invalid strings', () => {
    expect(isDepartmentCode('cardiology')).toBe(false);
    expect(isDepartmentCode('unknown')).toBe(false);
    expect(isDepartmentCode('')).toBe(false);
  });

  it('returns false for non-string values', () => {
    expect(isDepartmentCode(null)).toBe(false);
    expect(isDepartmentCode(undefined)).toBe(false);
    expect(isDepartmentCode(42)).toBe(false);
    expect(isDepartmentCode({})).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// 10. DEFAULT_DEPARTMENT_PRESET
// ---------------------------------------------------------------------------

describe('DEFAULT_DEPARTMENT_PRESET', () => {
  it('is the student preset', () => {
    expect(DEFAULT_DEPARTMENT_PRESET.code).toBe('student');
  });

  it('has 6 quickActions', () => {
    expect(DEFAULT_DEPARTMENT_PRESET.quickActions).toHaveLength(6);
  });
});

// ---------------------------------------------------------------------------
// 11. ER preset — emergency card ranking
// ---------------------------------------------------------------------------

describe('ER preset — emergency prioritization', () => {
  it('includes emergency in priorityCategories', () => {
    expect(DEPARTMENT_PRESETS.er.priorityCategories).toContain('emergency');
  });

  it('includes cardiology (STEMI/ACS) in priorityCategories', () => {
    expect(DEPARTMENT_PRESETS.er.priorityCategories).toContain('cardiology');
  });

  it('has urgent notifProfile', () => {
    expect(DEPARTMENT_PRESETS.er.notifProfile).toBe('urgent');
  });

  it('first quickAction is search', () => {
    const first = DEPARTMENT_PRESETS.er.quickActions[0];
    expect(first.href).toBe('/search');
  });
});

// ---------------------------------------------------------------------------
// 12. Student preset — KMLE / learn focus
// ---------------------------------------------------------------------------

describe('Student preset — learning focus', () => {
  it('defaultTab is learn', () => {
    expect(DEPARTMENT_PRESETS.student.defaultTab).toBe('learn');
  });

  it('has notifProfile standard', () => {
    expect(DEPARTMENT_PRESETS.student.notifProfile).toBe('standard');
  });

  it('quickActions include learn tab', () => {
    const hrefs = DEPARTMENT_PRESETS.student.quickActions.map((qa) => qa.href);
    expect(hrefs).toContain('/(tabs)/learn');
  });

  it('quickActions include prepare (board exam)', () => {
    const hrefs = DEPARTMENT_PRESETS.student.quickActions.map((qa) => qa.href);
    expect(hrefs).toContain('/prepare');
  });
});
