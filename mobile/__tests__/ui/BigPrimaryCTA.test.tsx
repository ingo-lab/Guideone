/**
 * KR01 — BigPrimaryCTA tests
 *
 * Following project convention (see UrgencySelector.test.tsx): pure-TypeScript
 * contract tests — no JSX rendering. We verify exported constants and the
 * module surface without invoking @testing-library/react-native, which has a
 * peer dependency conflict in this project.
 *
 * What we verify:
 *   - BigPrimaryCTA is exported as a function (component)
 *   - BIG_CTA_TITLE_SIZE meets Apple HIG ≥ 17sp for primary text
 *   - BIG_CTA_SUBTITLE_SIZE is > 0 and < BIG_CTA_TITLE_SIZE
 *   - BIG_CTA_HEIGHT meets Apple HIG 44dp minimum touch target
 *   - All 3 variant style classes (via ctaBgClass) are distinct
 *   - Urgent variant produces a red/rose class
 *   - Study variant produces a violet class
 *   - Primary variant produces a teal/accent class
 */

import {
  BigPrimaryCTA,
  BIG_CTA_TITLE_SIZE,
  BIG_CTA_SUBTITLE_SIZE,
  BIG_CTA_HEIGHT,
} from '../../src/ui/molecules/BigPrimaryCTA';

import {
  ctaBgClass,
  ctaActiveBgClass,
  CTAS_BY_DEPARTMENT,
  VISITOR_CTA,
  resolveCTA,
} from '../../src/data/primaryCTAs';
import type { CTAVariant } from '../../src/data/primaryCTAs';

const ALL_VARIANTS: CTAVariant[] = ['urgent', 'primary', 'study'];

// ---------------------------------------------------------------------------
// Module export check
// ---------------------------------------------------------------------------

describe('BigPrimaryCTA module exports', () => {
  it('exports BigPrimaryCTA as a function (component)', () => {
    expect(typeof BigPrimaryCTA).toBe('function');
  });

  it('exports BIG_CTA_TITLE_SIZE as a number', () => {
    expect(typeof BIG_CTA_TITLE_SIZE).toBe('number');
  });

  it('exports BIG_CTA_SUBTITLE_SIZE as a number', () => {
    expect(typeof BIG_CTA_SUBTITLE_SIZE).toBe('number');
  });

  it('exports BIG_CTA_HEIGHT as a number', () => {
    expect(typeof BIG_CTA_HEIGHT).toBe('number');
  });
});

// ---------------------------------------------------------------------------
// Touch target size requirements (Apple HIG + WCAG 2.1 SC 2.5.5)
// ---------------------------------------------------------------------------

describe('BigPrimaryCTA — touch target compliance', () => {
  it('BIG_CTA_HEIGHT is ≥ 44dp (Apple HIG minimum touch target)', () => {
    expect(BIG_CTA_HEIGHT).toBeGreaterThanOrEqual(44);
  });

  it('BIG_CTA_HEIGHT is exactly 64dp as specified in KR01 design', () => {
    expect(BIG_CTA_HEIGHT).toBe(64);
  });
});

// ---------------------------------------------------------------------------
// Typography sizes
// ---------------------------------------------------------------------------

describe('BigPrimaryCTA — typography sizes', () => {
  it('BIG_CTA_TITLE_SIZE meets Apple HIG primary text (≥ 17sp)', () => {
    expect(BIG_CTA_TITLE_SIZE).toBeGreaterThanOrEqual(17);
  });

  it('BIG_CTA_TITLE_SIZE is 18sp as specified in KR01 design', () => {
    expect(BIG_CTA_TITLE_SIZE).toBe(18);
  });

  it('BIG_CTA_SUBTITLE_SIZE is > 0', () => {
    expect(BIG_CTA_SUBTITLE_SIZE).toBeGreaterThan(0);
  });

  it('BIG_CTA_SUBTITLE_SIZE is 13sp as specified in KR01 design', () => {
    expect(BIG_CTA_SUBTITLE_SIZE).toBe(13);
  });

  it('subtitle size is smaller than title size', () => {
    expect(BIG_CTA_SUBTITLE_SIZE).toBeLessThan(BIG_CTA_TITLE_SIZE);
  });
});

// ---------------------------------------------------------------------------
// Variant → background class mapping
// ---------------------------------------------------------------------------

describe('ctaBgClass() — variant styles', () => {
  it.each(ALL_VARIANTS)('returns non-empty class for variant "%s"', (v) => {
    expect(ctaBgClass(v).trim().length).toBeGreaterThan(0);
  });

  it('all 3 variants have distinct background classes', () => {
    const classes = ALL_VARIANTS.map(ctaBgClass);
    expect(new Set(classes).size).toBe(3);
  });

  it('urgent variant class contains "rose" (red-family color)', () => {
    expect(ctaBgClass('urgent')).toContain('rose');
  });

  it('study variant class contains "violet"', () => {
    expect(ctaBgClass('study')).toContain('violet');
  });

  it('primary variant class contains "accent"', () => {
    expect(ctaBgClass('primary')).toContain('accent');
  });
});

describe('ctaActiveBgClass() — pressed state', () => {
  it.each(ALL_VARIANTS)('returns non-empty class for variant "%s"', (v) => {
    expect(ctaActiveBgClass(v).trim().length).toBeGreaterThan(0);
  });

  it('all 3 variants have distinct active classes', () => {
    const classes = ALL_VARIANTS.map(ctaActiveBgClass);
    expect(new Set(classes).size).toBe(3);
  });

  it('active classes contain "active:" prefix (NativeWind convention)', () => {
    for (const v of ALL_VARIANTS) {
      expect(ctaActiveBgClass(v)).toContain('active:');
    }
  });
});

// ---------------------------------------------------------------------------
// CTA data contract as seen by BigPrimaryCTA
// ---------------------------------------------------------------------------

describe('BigPrimaryCTA — CTA data contract', () => {
  it('ER CTA has title (non-empty) renderable as text', () => {
    const cta = resolveCTA('er');
    expect(typeof cta.title).toBe('string');
    expect(cta.title.trim().length).toBeGreaterThan(0);
  });

  it('ER CTA has subtitle (non-empty) renderable as text', () => {
    const cta = resolveCTA('er');
    expect(typeof cta.subtitle).toBe('string');
    expect((cta.subtitle ?? '').trim().length).toBeGreaterThan(0);
  });

  it('ER CTA icon is a non-empty string renderable as Text', () => {
    const cta = resolveCTA('er');
    expect(typeof cta.icon).toBe('string');
    expect(cta.icon.trim().length).toBeGreaterThan(0);
  });

  it('VISITOR_CTA renders without subtitle undefined issue', () => {
    // subtitle is optional — component checks cta.subtitle before rendering
    expect(VISITOR_CTA.subtitle).toBeDefined();
  });

  it('student CTA renders with study variant styles', () => {
    const cta = resolveCTA('student');
    const bgCls = ctaBgClass(cta.variant);
    expect(bgCls).toContain('violet');
  });

  it('intern CTA renders with urgent variant styles', () => {
    const cta = resolveCTA('intern');
    const bgCls = ctaBgClass(cta.variant);
    expect(bgCls).toContain('rose');
  });

  it('all 9 department CTAs produce a non-empty bg class', () => {
    for (const code of Object.keys(CTAS_BY_DEPARTMENT) as Array<keyof typeof CTAS_BY_DEPARTMENT>) {
      const cta = CTAS_BY_DEPARTMENT[code];
      expect(ctaBgClass(cta.variant).trim().length).toBeGreaterThan(0);
    }
  });
});
