/**
 * ICON_COLORS — semantic color map for JS color props that NativeWind
 * `className` cannot reach: lucide-react-native `<Icon color="..." />` and
 * `ActivityIndicator color`.
 *
 * Every value is sourced from the design tokens (`tokens.ts`) so icon tints
 * stay in sync with the Tailwind config and never drift back to raw hex in
 * feature screens. See CLAUDE.md R116 — 디자인 토큰 외 hex 금지.
 *
 * Add a new semantic role here rather than hardcoding a hex in a screen.
 */
import { tokens } from './tokens';

export const ICON_COLORS = {
  // Muted chrome: chevrons, row meta icons, section eyebrows.
  muted: tokens.fg.tertiary,
  // Body-secondary leading icon inside list rows.
  secondary: tokens.fg.secondary,
  // Icon on a colored or dark surface.
  inverse: tokens.fg.inverse,

  // Brand-accent feature icons (+ list spinner).
  accent: tokens.accent[500],
  accentStrong: tokens.accent[600],
  brand: tokens.brand[500],

  // Evidence / recommendation-tinted feature icons.
  recClassI: tokens.rec.classI,
  recLevelA: tokens.rec.levelA,
  recLevelB: tokens.rec.levelB,

  // Muted chevron on the 당직 모드 dark surface (Tailwind neutral palette).
  onDarkMuted: tokens.neutral[500],
} as const;

export type IconColor = (typeof ICON_COLORS)[keyof typeof ICON_COLORS];
