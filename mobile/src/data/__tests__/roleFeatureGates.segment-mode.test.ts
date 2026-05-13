/**
 * R171 — roleFeatureGates.segment-mode.test.ts
 *
 * Verifies the three new fields added to RoleFeatureGate:
 *   roundsLayout, notesDefaultFilter, dashboardBanner
 *
 * All 10 segments are covered.
 *
 * Note: the original spec states "실습생 roundsLayout 첫 widget = 'study-cards'"
 * but the final design places roundsLayout = undefined for student (회진 탭 hidden).
 * The test reflects the implemented spec: student roundsLayout is undefined,
 * so there is no "first widget" to assert. The undefined assertion IS the test.
 */

import {
  getRoleFeatureGate,
  ROLE_FEATURE_GATES,
  type RoundsWidgetType,
} from '../roleFeatureGates';
import { ALL_SEGMENTS, type Segment } from '@/stores/auth';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const ALL_ROUNDS_WIDGETS: readonly RoundsWidgetType[] = [
  'active-session',
  'start-cta',
  'study-cards',
  'recent-history',
];

function isValidRoundsLayout(layout: readonly RoundsWidgetType[]): boolean {
  return (
    layout.length > 0 &&
    layout.every((w) => (ALL_ROUNDS_WIDGETS as readonly string[]).includes(w))
  );
}

// ---------------------------------------------------------------------------
// 1. All 10 segments have notesDefaultFilter and dashboardBanner defined
// ---------------------------------------------------------------------------

describe('R171 — all 10 segments have required fields', () => {
  it.each(ALL_SEGMENTS)('%s: notesDefaultFilter is a valid filter value', (segment) => {
    const gate = getRoleFeatureGate(segment);
    expect(['all', 'general', 'rounds', 'study']).toContain(gate.notesDefaultFilter);
  });

  it.each(ALL_SEGMENTS)('%s: dashboardBanner.titleKo is non-empty string', (segment) => {
    const gate = getRoleFeatureGate(segment);
    expect(typeof gate.dashboardBanner.titleKo).toBe('string');
    expect(gate.dashboardBanner.titleKo.length).toBeGreaterThan(0);
  });

  it.each(ALL_SEGMENTS)('%s: dashboardBanner.subtitleKo is non-empty string', (segment) => {
    const gate = getRoleFeatureGate(segment);
    expect(typeof gate.dashboardBanner.subtitleKo).toBe('string');
    expect(gate.dashboardBanner.subtitleKo.length).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// 2. roundsLayout — segments with rounds access have valid layout
// ---------------------------------------------------------------------------

describe('R171 — roundsLayout for segments with rounds: true', () => {
  const ROUNDS_SEGMENTS: Segment[] = ['intern', 'r1', 'r2', 'r3', 'r4', 'fellow', 'attending'];

  it.each(ROUNDS_SEGMENTS)('%s: roundsLayout is defined and contains valid widget types', (segment) => {
    const gate = getRoleFeatureGate(segment);
    expect(gate.roundsLayout).toBeDefined();
    expect(isValidRoundsLayout(gate.roundsLayout!)).toBe(true);
  });

  it.each(ROUNDS_SEGMENTS)('%s: roundsLayout has all 4 distinct widgets', (segment) => {
    const layout = getRoleFeatureGate(segment).roundsLayout!;
    expect(layout.length).toBe(4);
    expect(new Set(layout).size).toBe(4);
  });
});

// ---------------------------------------------------------------------------
// 3. roundsLayout = undefined for non-rounds segments (spec §6)
// ---------------------------------------------------------------------------

describe('R171 — roundsLayout is undefined for non-rounds segments', () => {
  it('student: roundsLayout is undefined (회진 탭 hidden)', () => {
    expect(getRoleFeatureGate('student').roundsLayout).toBeUndefined();
  });

  it('개원의 (private): roundsLayout is undefined', () => {
    expect(getRoleFeatureGate('private').roundsLayout).toBeUndefined();
  });

  it('연구자 (researcher): roundsLayout is undefined', () => {
    expect(getRoleFeatureGate('researcher').roundsLayout).toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// 4. Widget ordering assertions per spec
// ---------------------------------------------------------------------------

describe('R171 — roundsLayout widget ordering', () => {
  // 인턴/R1-R4: start-cta before recent-history (학습/시작 강조)
  const RESIDENT_SEGMENTS: Segment[] = ['intern', 'r1', 'r2', 'r3', 'r4'];

  it.each(RESIDENT_SEGMENTS)('%s: start-cta appears before recent-history', (segment) => {
    const layout = getRoleFeatureGate(segment).roundsLayout!;
    expect(layout.indexOf('start-cta')).toBeLessThan(layout.indexOf('recent-history'));
  });

  // 펠로우/교수: recent-history before start-cta (히스토리 우선)
  it('fellow: recent-history appears before start-cta', () => {
    const layout = getRoleFeatureGate('fellow').roundsLayout!;
    expect(layout.indexOf('recent-history')).toBeLessThan(layout.indexOf('start-cta'));
  });

  it('attending: recent-history appears before start-cta', () => {
    const layout = getRoleFeatureGate('attending').roundsLayout!;
    expect(layout.indexOf('recent-history')).toBeLessThan(layout.indexOf('start-cta'));
  });

  // active-session is always first for segments that have rounds
  it.each(['intern', 'r1', 'r2', 'r3', 'r4', 'fellow', 'attending'] as Segment[])(
    '%s: active-session is the first widget',
    (segment) => {
      const layout = getRoleFeatureGate(segment).roundsLayout!;
      expect(layout[0]).toBe('active-session');
    },
  );
});

// ---------------------------------------------------------------------------
// 5. notesDefaultFilter per segment
// ---------------------------------------------------------------------------

describe('R171 — notesDefaultFilter per segment', () => {
  it('student: notesDefaultFilter is study (학습 카드 우선)', () => {
    expect(getRoleFeatureGate('student').notesDefaultFilter).toBe('study');
  });

  it('researcher: notesDefaultFilter is general (논문 정리 우선)', () => {
    expect(getRoleFeatureGate('researcher').notesDefaultFilter).toBe('general');
  });

  const ALL_FILTER_SEGMENTS: Segment[] = ['intern', 'r1', 'r2', 'r3', 'r4', 'fellow', 'attending', 'private'];
  it.each(ALL_FILTER_SEGMENTS)('%s: notesDefaultFilter is all', (segment) => {
    expect(getRoleFeatureGate(segment).notesDefaultFilter).toBe('all');
  });
});

// ---------------------------------------------------------------------------
// 6. dashboardBanner F250 audit — no action verbs in banner copy
// ---------------------------------------------------------------------------

describe('R171 — dashboardBanner F250 audit', () => {
  const BANNED_VERBS = ['처방', '투여', '권고', '시행', '진단', '수술', '치료'];

  it.each(ALL_SEGMENTS)('%s: dashboardBanner contains no banned action verbs', (segment) => {
    const { titleKo, subtitleKo } = getRoleFeatureGate(segment).dashboardBanner;
    const combined = `${titleKo} ${subtitleKo}`;
    for (const verb of BANNED_VERBS) {
      expect(combined).not.toContain(verb);
    }
  });
});

// ---------------------------------------------------------------------------
// 7. Registry completeness
// ---------------------------------------------------------------------------

describe('R171 — ROLE_FEATURE_GATES registry completeness', () => {
  it('registry contains exactly 10 segments', () => {
    expect(Object.keys(ROLE_FEATURE_GATES)).toHaveLength(10);
  });

  it.each(ALL_SEGMENTS)('%s is present in ROLE_FEATURE_GATES', (segment) => {
    expect(ROLE_FEATURE_GATES[segment]).toBeDefined();
  });
});
