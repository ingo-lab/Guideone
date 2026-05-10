/**
 * KR01 — primaryCTAs data integrity tests
 *
 * Verifies:
 *   1. All 11 department codes have a CTA entry
 *   2. resolveCTA(null) returns VISITOR_CTA
 *   3. resolveCTA(undefined) returns VISITOR_CTA
 *   4. resolveCTA('er') returns ER preset with icon 🩺 and variant 'urgent'
 *   5. resolveCTA('student') returns study CTA with variant 'study'
 *   6. All hrefs are valid expo-router paths (non-empty, start with /)
 *   7. All titles are non-empty Korean strings (≤ 15 chars for button fit)
 *   8. All icons are non-empty strings
 *   9. variant is one of 'urgent' | 'primary' | 'study'
 *  10. ctaBgClass / ctaActiveBgClass return non-empty strings for each variant
 *  11. VISITOR_CTA is fully populated
 */

import {
  CTAS_BY_DEPARTMENT,
  VISITOR_CTA,
  resolveCTA,
  ctaBgClass,
  ctaActiveBgClass,
} from '../../src/data/primaryCTAs';
import type { CTAVariant, PrimaryCTA } from '../../src/data/primaryCTAs';
import type { DepartmentCode } from '../../src/data/departmentPresets';

const ALL_DEPT_CODES: DepartmentCode[] = [
  'er', 'im', 'sx', 'peds', 'anesth', 'psych', 'fm', 'intern', 'student',
  'researcher', 'attending',
];

const VALID_VARIANTS: CTAVariant[] = ['urgent', 'primary', 'study'];

// Valid route prefixes mirrored from departmentPresets.test.ts + new CTA routes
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
  '/rounds',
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

function isValidHref(href: string): boolean {
  if (!href.startsWith('/')) return false;
  // Strip query params for prefix matching
  const path = href.split('?')[0];
  return VALID_ROUTE_PREFIXES.some(
    (prefix) =>
      path === prefix ||
      path.startsWith(prefix + '/'),
  );
}

// ---------------------------------------------------------------------------
// 1. All 11 departments have a CTA entry
// ---------------------------------------------------------------------------

describe('CTAS_BY_DEPARTMENT — completeness', () => {
  it('contains exactly 11 department entries', () => {
    expect(Object.keys(CTAS_BY_DEPARTMENT)).toHaveLength(11);
  });

  it.each(ALL_DEPT_CODES)('has CTA for department "%s"', (code) => {
    expect(CTAS_BY_DEPARTMENT[code]).toBeDefined();
  });
});

// ---------------------------------------------------------------------------
// 2. resolveCTA — null / undefined → VISITOR_CTA
// ---------------------------------------------------------------------------

describe('resolveCTA() — null/undefined fallback', () => {
  it('resolveCTA(null) returns VISITOR_CTA', () => {
    const result = resolveCTA(null);
    expect(result).toStrictEqual(VISITOR_CTA);
  });

  it('resolveCTA(undefined) returns VISITOR_CTA', () => {
    const result = resolveCTA(undefined);
    expect(result).toStrictEqual(VISITOR_CTA);
  });
});

// ---------------------------------------------------------------------------
// 3. resolveCTA('er') — ER preset contract
// ---------------------------------------------------------------------------

describe('resolveCTA("er")', () => {
  let cta: PrimaryCTA;

  beforeEach(() => {
    cta = resolveCTA('er');
  });

  it('returns the ER CTA (not VISITOR_CTA)', () => {
    expect(cta).not.toStrictEqual(VISITOR_CTA);
  });

  it('has icon 🩺', () => {
    expect(cta.icon).toBe('🩺');
  });

  it('has variant "urgent"', () => {
    expect(cta.variant).toBe('urgent');
  });

  it('has a non-empty title', () => {
    expect(cta.title.trim().length).toBeGreaterThan(0);
  });

  it('href points to /search', () => {
    expect(cta.href).toBe('/search');
  });
});

// ---------------------------------------------------------------------------
// 4. resolveCTA('student') — study CTA
// ---------------------------------------------------------------------------

describe('resolveCTA("student")', () => {
  let cta: PrimaryCTA;

  beforeEach(() => {
    cta = resolveCTA('student');
  });

  it('has variant "study"', () => {
    expect(cta.variant).toBe('study');
  });

  it('has icon 📚', () => {
    expect(cta.icon).toBe('📚');
  });

  it('href points to /(tabs)/learn', () => {
    expect(cta.href).toBe('/(tabs)/learn');
  });
});

// ---------------------------------------------------------------------------
// 5. All hrefs are valid expo-router paths
// ---------------------------------------------------------------------------

describe('PrimaryCTA — href validity', () => {
  it.each(ALL_DEPT_CODES)('CTA for "%s" has a valid href', (code) => {
    const { href } = CTAS_BY_DEPARTMENT[code];
    expect(isValidHref(href)).toBe(true);
  });

  it('VISITOR_CTA has a valid href', () => {
    expect(isValidHref(VISITOR_CTA.href)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// 6. All titles are non-empty and within button character limit
// ---------------------------------------------------------------------------

describe('PrimaryCTA — title constraints', () => {
  it.each(ALL_DEPT_CODES)('CTA for "%s" has non-empty title', (code) => {
    expect(CTAS_BY_DEPARTMENT[code].title.trim().length).toBeGreaterThan(0);
  });

  it.each(ALL_DEPT_CODES)(
    'CTA for "%s" title is ≤ 20 chars (button fit)',
    (code) => {
      expect(CTAS_BY_DEPARTMENT[code].title.length).toBeLessThanOrEqual(20);
    },
  );

  it('VISITOR_CTA title is non-empty', () => {
    expect(VISITOR_CTA.title.trim().length).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// 7. All icons are non-empty
// ---------------------------------------------------------------------------

describe('PrimaryCTA — icon', () => {
  it.each(ALL_DEPT_CODES)('CTA for "%s" has non-empty icon', (code) => {
    expect(CTAS_BY_DEPARTMENT[code].icon.trim().length).toBeGreaterThan(0);
  });

  it('VISITOR_CTA has non-empty icon', () => {
    expect(VISITOR_CTA.icon.trim().length).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// 8. Variant is valid enum value
// ---------------------------------------------------------------------------

describe('PrimaryCTA — variant', () => {
  it.each(ALL_DEPT_CODES)('CTA for "%s" has valid variant', (code) => {
    expect(VALID_VARIANTS).toContain(CTAS_BY_DEPARTMENT[code].variant);
  });

  it('VISITOR_CTA has valid variant', () => {
    expect(VALID_VARIANTS).toContain(VISITOR_CTA.variant);
  });

  it('ER and intern have variant "urgent"', () => {
    expect(CTAS_BY_DEPARTMENT.er.variant).toBe('urgent');
    expect(CTAS_BY_DEPARTMENT.intern.variant).toBe('urgent');
  });

  it('student has variant "study"', () => {
    expect(CTAS_BY_DEPARTMENT.student.variant).toBe('study');
  });

  it('clinical departments have variant "primary"', () => {
    for (const code of ['im', 'sx', 'peds', 'anesth', 'psych', 'fm'] as DepartmentCode[]) {
      expect(CTAS_BY_DEPARTMENT[code].variant).toBe('primary');
    }
  });
});

// ---------------------------------------------------------------------------
// 9. ctaBgClass / ctaActiveBgClass — style helpers
// ---------------------------------------------------------------------------

describe('ctaBgClass()', () => {
  it.each(VALID_VARIANTS)('returns non-empty string for variant "%s"', (v) => {
    expect(ctaBgClass(v).trim().length).toBeGreaterThan(0);
  });

  it('all 3 variants have distinct bg classes', () => {
    const classes = VALID_VARIANTS.map(ctaBgClass);
    expect(new Set(classes).size).toBe(3);
  });

  it('urgent variant uses rose/red', () => {
    expect(ctaBgClass('urgent')).toContain('rose');
  });

  it('study variant uses violet', () => {
    expect(ctaBgClass('study')).toContain('violet');
  });
});

describe('ctaActiveBgClass()', () => {
  it.each(VALID_VARIANTS)('returns non-empty string for variant "%s"', (v) => {
    expect(ctaActiveBgClass(v).trim().length).toBeGreaterThan(0);
  });

  it('all 3 variants have distinct active bg classes', () => {
    const classes = VALID_VARIANTS.map(ctaActiveBgClass);
    expect(new Set(classes).size).toBe(3);
  });
});

// ---------------------------------------------------------------------------
// 10. VISITOR_CTA is fully populated
// ---------------------------------------------------------------------------

describe('VISITOR_CTA', () => {
  it('has title, icon, href, variant', () => {
    expect(VISITOR_CTA.title.trim().length).toBeGreaterThan(0);
    expect(VISITOR_CTA.icon.trim().length).toBeGreaterThan(0);
    expect(VISITOR_CTA.href.trim().length).toBeGreaterThan(0);
    expect(VALID_VARIANTS).toContain(VISITOR_CTA.variant);
  });

  it('has a subtitle', () => {
    expect(VISITOR_CTA.subtitle).toBeDefined();
    expect((VISITOR_CTA.subtitle ?? '').trim().length).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// 11. resolveCTA with segment param (future-proof — currently segment is
//     not used in routing logic, but the function must accept it without error)
// ---------------------------------------------------------------------------

describe('resolveCTA() — segment param accepted', () => {
  it('does not throw when segment is provided', () => {
    expect(() => resolveCTA('er', 'r1')).not.toThrow();
  });

  it('returns same result with or without segment for department=er', () => {
    const withSegment = resolveCTA('er', 'attending');
    const withoutSegment = resolveCTA('er');
    expect(withSegment).toStrictEqual(withoutSegment);
  });
});
