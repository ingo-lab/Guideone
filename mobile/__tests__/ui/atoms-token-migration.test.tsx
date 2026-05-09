/**
 * DS01 — Atom component token migration tests
 *
 * Verifies that the 5 migrated components use DS01 token-based class names.
 * These tests inspect module source / exported interfaces — no JSX render
 * needed (same pattern as existing UrgencySelector.test.tsx).
 *
 * Components under test:
 *   1. DisclaimerFooter — bg-token-surface-elevated, text-token-text-secondary
 *   2. UrgencySelector  — urgencyTokenTextClass / urgencyTokenBgClass return token classes
 *   3. HospitalTimerBadge — source uses token classes (file-content check)
 *   4. BookmarkButton — token color constants for active/inactive star
 *   5. PagingBanner — source uses bg-token-urgency-fyi/10 (file-content check)
 */

import * as fs from 'fs';
import * as path from 'path';

import type { Urgency } from '../../src/stores/paging';
import {
  UrgencySelector,
  urgencyBgClass,
  urgencyLabel,
  urgencyTextClass,
  urgencyTokenBgClass,
  urgencyTokenTextClass,
} from '../../src/ui/molecules/UrgencySelector';

const ALL_TIERS: Urgency[] = ['stat', 'urgent', 'callback', 'fyi'];

// ---------------------------------------------------------------------------
// Source file helpers
// ---------------------------------------------------------------------------

function readSource(relativePath: string): string {
  return fs.readFileSync(
    path.resolve(__dirname, '../../src/ui/molecules', relativePath),
    'utf-8',
  );
}

// ---------------------------------------------------------------------------
// 1. DisclaimerFooter — token class presence
// ---------------------------------------------------------------------------

describe('DisclaimerFooter — DS01 token migration', () => {
  let src: string;
  beforeAll(() => { src = readSource('DisclaimerFooter.tsx'); });

  it('uses bg-token-surface-elevated (not bg-white)', () => {
    expect(src).toContain('bg-token-surface-elevated');
  });

  it('uses text-token-text-secondary (not text-fg-tertiary)', () => {
    expect(src).toContain('text-token-text-secondary');
  });

  it('uses border-token-border (not border-bg-tertiary)', () => {
    expect(src).toContain('border-token-border');
  });

  it('still exports DisclaimerFooter function', () => {
    // Structural check — import succeeds implicitly via Jest module resolution
    expect(src).toContain('export function DisclaimerFooter');
  });
});

// ---------------------------------------------------------------------------
// 2. UrgencySelector — DS01 token helpers + backwards compat
// ---------------------------------------------------------------------------

describe('UrgencySelector — DS01 token helpers', () => {
  it('exports urgencyTokenTextClass (new DS01 helper)', () => {
    expect(typeof urgencyTokenTextClass).toBe('function');
  });

  it('exports urgencyTokenBgClass (new DS01 helper)', () => {
    expect(typeof urgencyTokenBgClass).toBe('function');
  });

  it('urgencyTokenTextClass returns token class for each tier', () => {
    for (const tier of ALL_TIERS) {
      const cls = urgencyTokenTextClass(tier);
      expect(cls).toContain('token-urgency');
    }
  });

  it('urgencyTokenBgClass returns token class for each tier', () => {
    for (const tier of ALL_TIERS) {
      const cls = urgencyTokenBgClass(tier);
      expect(cls).toContain('token-urgency');
    }
  });

  it('urgencyTokenTextClass returns distinct classes for all 4 tiers', () => {
    const classes = ALL_TIERS.map(urgencyTokenTextClass);
    const unique = new Set(classes);
    expect(unique.size).toBe(4);
  });

  it('urgencyTokenBgClass returns distinct classes for all 4 tiers', () => {
    const classes = ALL_TIERS.map(urgencyTokenBgClass);
    const unique = new Set(classes);
    expect(unique.size).toBe(4);
  });

  // stat urgency uses the stat token
  it('urgencyTokenTextClass stat → contains urgency-stat', () => {
    expect(urgencyTokenTextClass('stat')).toContain('urgency-stat');
  });

  it('urgencyTokenBgClass urgent → contains urgency-urgent', () => {
    expect(urgencyTokenBgClass('urgent')).toContain('urgency-urgent');
  });

  it('urgencyTokenTextClass callback → contains urgency-callback', () => {
    expect(urgencyTokenTextClass('callback')).toContain('urgency-callback');
  });

  it('urgencyTokenBgClass fyi → contains urgency-fyi', () => {
    expect(urgencyTokenBgClass('fyi')).toContain('urgency-fyi');
  });
});

// ---------------------------------------------------------------------------
// 2b. UrgencySelector — backward compatibility (existing tests must still pass)
// ---------------------------------------------------------------------------

describe('UrgencySelector — backward compatibility (legacy helpers)', () => {
  it('urgencyLabel still returns STAT for stat', () => {
    expect(urgencyLabel('stat')).toContain('STAT');
  });

  it('urgencyTextClass still returns red for stat', () => {
    expect(urgencyTextClass('stat')).toContain('red');
  });

  it('urgencyTextClass still returns orange for urgent', () => {
    expect(urgencyTextClass('urgent')).toContain('orange');
  });

  it('urgencyTextClass still returns blue for callback', () => {
    expect(urgencyTextClass('callback')).toContain('blue');
  });

  it('urgencyTextClass still returns gray for fyi', () => {
    expect(urgencyTextClass('fyi')).toContain('gray');
  });

  it('urgencyBgClass still returns red for stat', () => {
    expect(urgencyBgClass('stat')).toContain('red');
  });

  it('UrgencySelector component is still a function', () => {
    expect(typeof UrgencySelector).toBe('function');
  });
});

// ---------------------------------------------------------------------------
// 3. HospitalTimerBadge — token class presence
// ---------------------------------------------------------------------------

describe('HospitalTimerBadge — DS01 token migration', () => {
  let src: string;
  beforeAll(() => { src = readSource('HospitalTimerBadge.tsx'); });

  it('uses bg-token-surface-elevated (not bg-brand-50)', () => {
    expect(src).toContain('bg-token-surface-elevated');
  });

  it('uses border-token-border (not border-brand-100)', () => {
    expect(src).toContain('border-token-border');
  });

  it('uses text-token-text-primary (not text-brand-800)', () => {
    expect(src).toContain('text-token-text-primary');
  });

  it('uses text-token-text-secondary (not text-brand-500)', () => {
    expect(src).toContain('text-token-text-secondary');
  });

  it('defines ICON_COLOR constant for lucide props', () => {
    expect(src).toContain('ICON_COLOR');
  });
});

// ---------------------------------------------------------------------------
// 4. BookmarkButton — token-mapped color constants
// ---------------------------------------------------------------------------

describe('BookmarkButton — DS01 token migration', () => {
  let src: string;
  beforeAll(() => { src = readSource('BookmarkButton.tsx'); });

  it('defines STAR_COLOR_ACTIVE constant (token: warning)', () => {
    expect(src).toContain('STAR_COLOR_ACTIVE');
  });

  it('defines STAR_COLOR_INACTIVE constant (token: text-disabled)', () => {
    expect(src).toContain('STAR_COLOR_INACTIVE');
  });

  it('documents token mapping in comments', () => {
    expect(src).toContain('--color-warning');
    expect(src).toContain('--color-text-disabled');
  });

  it('no longer uses anonymous hex literals for star colors', () => {
    // The hex values should only appear in the constant declarations, not in JSX
    // i.e. the component uses STAR_COLOR_ACTIVE not '#F59E0B' inline in JSX
    const jsxSection = src.slice(src.indexOf('return ('));
    // Hex values should NOT appear inline in the return block
    expect(jsxSection).not.toContain('#F59E0B');
    expect(jsxSection).not.toContain('#8B95A1');
  });
});

// ---------------------------------------------------------------------------
// 5. PagingBanner — token class presence
// ---------------------------------------------------------------------------

describe('PagingBanner — DS01 token migration', () => {
  let src: string;
  beforeAll(() => { src = readSource('PagingBanner.tsx'); });

  it('uses bg-token-urgency-fyi/10 (not bg-gray-100)', () => {
    expect(src).toContain('bg-token-urgency-fyi/10');
  });

  it('uses text-token-text-secondary (not text-gray-600)', () => {
    expect(src).toContain('text-token-text-secondary');
  });

  it('no longer uses bg-gray-100 raw class', () => {
    expect(src).not.toContain('bg-gray-100');
  });

  it('no longer uses text-gray-600 raw class', () => {
    expect(src).not.toContain('text-gray-600');
  });
});
