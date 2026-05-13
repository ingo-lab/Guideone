/**
 * Round 160 — Tab visibility helpers.
 *
 * Pure TypeScript module — no React, no JSX, no react-native imports.
 * Safe to import in Jest node environment without any mocking overhead.
 *
 * Used by `(tabs)/_layout.tsx` to control which tabs appear in the tab bar
 * based on the authenticated user's segment.
 */

import { isFeatureEnabled } from '@/data/roleFeatureGates';
import type { Segment } from '@/stores/auth';

/**
 * Returns true when the rounds tab should be hidden from the tab bar.
 *
 * Rules:
 *  - null segment (unauthenticated / demo): show — preserves current UX
 *    where demo users can access rounds from the home widget.
 *  - any segment where isFeatureEnabled(segment, 'rounds') === false: hide.
 *    Currently: 'student', 'researcher'.
 *  - Forward-compatible with 'private' (Track 1): getRoleFeatureGate falls
 *    back to STUDENT_GATE (rounds: false) for unknown segments, so 'private'
 *    is hidden automatically before its own gate is registered.
 */
export function hideRoundsTab(segment: Segment | null): boolean {
  if (segment === null) return false;
  return !isFeatureEnabled(segment, 'rounds');
}
