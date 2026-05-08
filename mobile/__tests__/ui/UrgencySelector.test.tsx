/**
 * PG01 — UrgencySelector tests
 *
 * Since @testing-library/react-native has a react-test-renderer peer dep
 * version conflict in this project (all existing tests are pure TypeScript),
 * we test the observable contract via exported helpers — no JSX rendering.
 *
 * What we verify:
 *   - urgencyLabel() returns correct bilingual label for each tier
 *   - urgencyTextClass() returns a non-empty CSS class for each tier
 *   - urgencyBgClass() returns a non-empty CSS class for each tier
 *   - All 4 tiers are handled (no unknown tier falls through silently)
 *   - UrgencySelector and its helpers are exported from the module
 */

import {
  urgencyBgClass,
  urgencyLabel,
  urgencyTextClass,
  UrgencySelector,
} from '../../src/ui/molecules/UrgencySelector';
import type { Urgency } from '../../src/stores/paging';

const ALL_TIERS: Urgency[] = ['stat', 'urgent', 'callback', 'fyi'];

// ---------------------------------------------------------------------------
// Module exports
// ---------------------------------------------------------------------------

describe('UrgencySelector module exports', () => {
  it('exports UrgencySelector component', () => {
    expect(typeof UrgencySelector).toBe('function');
  });

  it('exports urgencyLabel helper', () => {
    expect(typeof urgencyLabel).toBe('function');
  });

  it('exports urgencyTextClass helper', () => {
    expect(typeof urgencyTextClass).toBe('function');
  });

  it('exports urgencyBgClass helper', () => {
    expect(typeof urgencyBgClass).toBe('function');
  });
});

// ---------------------------------------------------------------------------
// urgencyLabel()
// ---------------------------------------------------------------------------

describe('urgencyLabel()', () => {
  it('returns a label containing "STAT" for stat tier', () => {
    expect(urgencyLabel('stat')).toContain('STAT');
  });

  it('returns a label containing "긴급" for urgent tier', () => {
    expect(urgencyLabel('urgent')).toContain('긴급');
  });

  it('returns a label containing "콜부탁" for callback tier', () => {
    expect(urgencyLabel('callback')).toContain('콜부탁');
  });

  it('returns a label containing "FYI" for fyi tier', () => {
    expect(urgencyLabel('fyi')).toContain('FYI');
  });

  it('returns a non-empty string for all 4 tiers', () => {
    for (const tier of ALL_TIERS) {
      const label = urgencyLabel(tier);
      expect(typeof label).toBe('string');
      expect(label.trim().length).toBeGreaterThan(0);
    }
  });
});

// ---------------------------------------------------------------------------
// urgencyTextClass()
// ---------------------------------------------------------------------------

describe('urgencyTextClass()', () => {
  it('returns red text class for stat', () => {
    expect(urgencyTextClass('stat')).toContain('red');
  });

  it('returns orange text class for urgent', () => {
    expect(urgencyTextClass('urgent')).toContain('orange');
  });

  it('returns blue text class for callback', () => {
    expect(urgencyTextClass('callback')).toContain('blue');
  });

  it('returns gray text class for fyi', () => {
    expect(urgencyTextClass('fyi')).toContain('gray');
  });

  it('returns non-empty class for all 4 tiers', () => {
    for (const tier of ALL_TIERS) {
      const cls = urgencyTextClass(tier);
      expect(cls.trim().length).toBeGreaterThan(0);
    }
  });
});

// ---------------------------------------------------------------------------
// urgencyBgClass()
// ---------------------------------------------------------------------------

describe('urgencyBgClass()', () => {
  it('returns red bg class for stat', () => {
    expect(urgencyBgClass('stat')).toContain('red');
  });

  it('returns orange bg class for urgent', () => {
    expect(urgencyBgClass('urgent')).toContain('orange');
  });

  it('returns blue bg class for callback', () => {
    expect(urgencyBgClass('callback')).toContain('blue');
  });

  it('returns gray bg class for fyi', () => {
    expect(urgencyBgClass('fyi')).toContain('gray');
  });

  it('returns non-empty bg class for all 4 tiers', () => {
    for (const tier of ALL_TIERS) {
      const cls = urgencyBgClass(tier);
      expect(cls.trim().length).toBeGreaterThan(0);
    }
  });
});

// ---------------------------------------------------------------------------
// 4-tier completeness
// ---------------------------------------------------------------------------

describe('4-tier completeness', () => {
  it('all 4 tiers produce distinct labels', () => {
    const labels = ALL_TIERS.map(urgencyLabel);
    const unique = new Set(labels);
    expect(unique.size).toBe(4);
  });

  it('all 4 tiers produce distinct text classes', () => {
    const classes = ALL_TIERS.map(urgencyTextClass);
    const unique = new Set(classes);
    expect(unique.size).toBe(4);
  });

  it('all 4 tiers produce distinct bg classes', () => {
    const classes = ALL_TIERS.map(urgencyBgClass);
    const unique = new Set(classes);
    expect(unique.size).toBe(4);
  });
});
