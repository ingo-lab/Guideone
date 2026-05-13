/**
 * @jest-environment node
 *
 * Round 160 — Tab visibility: rounds tab segment-aware hiding.
 *
 * Tests the `hideRoundsTab` helper exported from `(tabs)/_layout.tsx`.
 * Pure TypeScript contract tests — no JSX rendering, no react-native bridge.
 *
 * Coverage:
 *   - researcher segment  → hidden (rounds: false in RESEARCHER_GATE)
 *   - student segment     → hidden (rounds: false in STUDENT_GATE)
 *   - null segment        → visible (unauthenticated / demo preserves current UX)
 *   - intern segment      → visible (rounds: true in INTERN_GATE)
 *   - r1 / r2 / r3 / r4  → visible
 *   - fellow segment      → visible
 *   - attending segment   → visible
 *   - unknown segment     → hidden (falls back to STUDENT_GATE via getRoleFeatureGate)
 */

// ---------------------------------------------------------------------------
// No mocks needed — tabVisibility.ts is a pure TypeScript module with no
// react-native or JSX imports. It only depends on roleFeatureGates and
// the Segment type from stores/auth (types are erased at runtime).
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Subject under test
// ---------------------------------------------------------------------------

import { hideRoundsTab } from '../../src/data/tabVisibility';
import type { Segment } from '../../src/stores/auth';

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('hideRoundsTab', () => {
  describe('hidden segments (rounds: false in feature gate)', () => {
    it('hides for researcher', () => {
      expect(hideRoundsTab('researcher')).toBe(true);
    });

    it('hides for student', () => {
      expect(hideRoundsTab('student')).toBe(true);
    });
  });

  describe('visible segments (rounds: true in feature gate)', () => {
    it('shows for intern', () => {
      expect(hideRoundsTab('intern')).toBe(false);
    });

    it('shows for r1', () => {
      expect(hideRoundsTab('r1')).toBe(false);
    });

    it('shows for r2', () => {
      expect(hideRoundsTab('r2')).toBe(false);
    });

    it('shows for r3', () => {
      expect(hideRoundsTab('r3')).toBe(false);
    });

    it('shows for r4', () => {
      expect(hideRoundsTab('r4')).toBe(false);
    });

    it('shows for fellow', () => {
      expect(hideRoundsTab('fellow')).toBe(false);
    });

    it('shows for attending', () => {
      expect(hideRoundsTab('attending')).toBe(false);
    });
  });

  describe('null segment (unauthenticated / demo)', () => {
    it('shows when segment is null — preserves existing UX for demo mode', () => {
      expect(hideRoundsTab(null)).toBe(false);
    });
  });

  describe('forward-compatibility: unknown segment falls back to STUDENT_GATE', () => {
    it('hides for private segment (Track 1 addition, not yet in Segment union)', () => {
      // 'private' will be added by Track 1. Until its own RoleFeatureGate is
      // registered, getRoleFeatureGate falls back to STUDENT_GATE (rounds: false),
      // so the tab is correctly hidden without any additional code change.
      expect(hideRoundsTab('private' as Segment)).toBe(true);
    });
  });
});
