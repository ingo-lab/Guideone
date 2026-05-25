/**
 * Round 196 — DR02 로테이션 퀵스타트 데이터 테스트
 */

import {
  ROTATION_DEPT_ORDER,
  ROTATION_QUICK_STARTS,
  getRotationByCode,
  type ItemPriority,
} from '../rotationQuickStart';

// F250 banned action verbs
const BANNED_VERBS = ['처방', '투여', '시행', '권고', '처치'];

function scanF250(text: string): string | null {
  for (const verb of BANNED_VERBS) {
    if (text.includes(verb)) return verb;
  }
  return null;
}

const VALID_PRIORITIES: ItemPriority[] = ['must-know', 'helpful', 'nice-to-know'];

const ALL_DEPT_CODES = [
  'im', 'sx', 'er', 'peds', 'obgyn', 'psych', 'neuro', 'ortho', 'anes',
];

// ---------------------------------------------------------------------------
// Structure tests
// ---------------------------------------------------------------------------

describe('rotationQuickStart data', () => {
  test('all 9 departments are present in ROTATION_QUICK_STARTS', () => {
    expect(ROTATION_QUICK_STARTS).toHaveLength(9);
  });

  test('ROTATION_DEPT_ORDER contains all 9 department codes', () => {
    expect(ROTATION_DEPT_ORDER).toHaveLength(9);
    for (const code of ALL_DEPT_CODES) {
      expect(ROTATION_DEPT_ORDER).toContain(code);
    }
  });

  test('getRotationByCode returns the correct guide for each code', () => {
    for (const code of ALL_DEPT_CODES) {
      const guide = getRotationByCode(code);
      expect(guide).toBeDefined();
      expect(guide?.departmentCode).toBe(code);
    }
  });

  test.each(ALL_DEPT_CODES)(
    '%s has 4-5 sections',
    (code) => {
      const guide = getRotationByCode(code)!;
      expect(guide.sections.length).toBeGreaterThanOrEqual(4);
      expect(guide.sections.length).toBeLessThanOrEqual(5);
    },
  );

  test.each(ALL_DEPT_CODES)(
    '%s: every section has ≥3 items',
    (code) => {
      const guide = getRotationByCode(code)!;
      for (const section of guide.sections) {
        expect(section.items.length).toBeGreaterThanOrEqual(3);
      }
    },
  );

  test.each(ALL_DEPT_CODES)(
    '%s: all items have valid priority value',
    (code) => {
      const guide = getRotationByCode(code)!;
      for (const section of guide.sections) {
        for (const it of section.items) {
          expect(VALID_PRIORITIES).toContain(it.priority);
        }
      }
    },
  );

  test.each(ALL_DEPT_CODES)(
    '%s: all items have non-empty text',
    (code) => {
      const guide = getRotationByCode(code)!;
      for (const section of guide.sections) {
        for (const it of section.items) {
          expect(typeof it.text).toBe('string');
          expect(it.text.length).toBeGreaterThan(0);
        }
      }
    },
  );

  test('total item count ≥200 across all departments', () => {
    let total = 0;
    for (const guide of ROTATION_QUICK_STARTS) {
      for (const section of guide.sections) {
        total += section.items.length;
      }
    }
    expect(total).toBeGreaterThanOrEqual(200);
  });

  test('each department has non-empty departmentNameKo', () => {
    for (const guide of ROTATION_QUICK_STARTS) {
      expect(typeof guide.departmentNameKo).toBe('string');
      expect(guide.departmentNameKo.length).toBeGreaterThan(0);
    }
  });

  test('each department has a lucide icon string', () => {
    for (const guide of ROTATION_QUICK_STARTS) {
      expect(typeof guide.icon).toBe('string');
      expect(guide.icon.length).toBeGreaterThan(0);
    }
  });

  test('no duplicate section IDs within any department', () => {
    for (const guide of ROTATION_QUICK_STARTS) {
      const ids = guide.sections.map((s) => s.id);
      const unique = new Set(ids);
      expect(unique.size).toBe(ids.length);
    }
  });

  test('no duplicate item IDs within any section', () => {
    for (const guide of ROTATION_QUICK_STARTS) {
      for (const section of guide.sections) {
        const ids = section.items.map((i) => i.id);
        const unique = new Set(ids);
        expect(unique.size).toBe(ids.length);
      }
    }
  });
});

// ---------------------------------------------------------------------------
// F250 compliance tests
// ---------------------------------------------------------------------------

describe('F250 — banned action verbs in rotationQuickStart', () => {
  test.each(ALL_DEPT_CODES)(
    '%s: no item text contains banned action verbs',
    (code) => {
      const guide = getRotationByCode(code)!;
      for (const section of guide.sections) {
        for (const it of section.items) {
          const found = scanF250(it.text);
          expect(found).toBeNull();
          if (found) {
            throw new Error(
              `F250 violation in ${code}/${section.id}: "${found}" in "${it.text}"`,
            );
          }
        }
      }
    },
  );

  test.each(ALL_DEPT_CODES)(
    '%s: section titles have no banned verbs',
    (code) => {
      const guide = getRotationByCode(code)!;
      for (const section of guide.sections) {
        expect(scanF250(section.titleKo)).toBeNull();
      }
    },
  );
});
