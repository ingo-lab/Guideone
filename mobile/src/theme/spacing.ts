/**
 * spacing.ts — touch-target constants (G3).
 *
 * All interactive Pressable elements must meet these minimums.
 * See docs/A11Y_TOUCH_TARGETS.md for the full audit log.
 *
 * Sources:
 *   - WCAG 2.5.5 (AAA): 44×44 CSS px
 *   - Apple HIG: 44pt minimum
 *   - Android Material: 48dp minimum
 *   - GuideOne medical context: calculator buttons ≥ 56dp (gloves / gestures)
 */

export const TOUCH_TARGET = {
  /** Minimum tap target for all interactive elements (WCAG + Android HIG). */
  min: 48,
  /** Calculator input buttons — larger for gloved / one-handed medical use. */
  calc: 56,
  /** Floating action buttons. */
  fab: 56,
  /** Extra hit-slop on all sides for icon-only buttons (dp). */
  icon_hit_slop: 8,
} as const;

/** Convenience hitSlop object for icon-only Pressables. */
export const ICON_HIT_SLOP = {
  top: TOUCH_TARGET.icon_hit_slop,
  bottom: TOUCH_TARGET.icon_hit_slop,
  left: TOUCH_TARGET.icon_hit_slop,
  right: TOUCH_TARGET.icon_hit_slop,
} as const;

export type TouchTarget = typeof TOUCH_TARGET;
