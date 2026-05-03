/**
 * useResponsive — breakpoint-aware hook for GuideOne tablet/wide layout.
 *
 * Breakpoints (mirrors Tailwind sm/lg defaults):
 *   mobile  < 640px    — current single-column layout
 *   tablet  640–1023px — 2-column grids
 *   wide    ≥ 1024px   — centered max-width container, 3-column grids
 *
 * Safe to use on native (iOS/Android): columns/maxWidth values are also
 * meaningful there on large-screen Android tablets.
 *
 * Usage:
 *   const { isMobile, isTablet, isWide, columns, contentMaxWidth } = useResponsive();
 */

import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';

export type ResponsiveColumns = 1 | 2 | 3;

export interface ResponsiveState {
  /** width < 640 */
  isMobile: boolean;
  /** 640 ≤ width < 1024 */
  isTablet: boolean;
  /** width ≥ 1024 */
  isWide: boolean;
  /** 1 on mobile, 2 on tablet, 3 on wide */
  columns: ResponsiveColumns;
  /**
   * On wide screens, constrain content to this max-width (px) and centre it.
   * undefined on mobile/tablet — no constraint.
   */
  contentMaxWidth: number | undefined;
  /** Raw window width — use sparingly; prefer the booleans above */
  width: number;
}

const BREAKPOINT_TABLET = 640;
const BREAKPOINT_WIDE = 1024;
const WIDE_MAX_CONTENT_WIDTH = 1280;

export function useResponsive(): ResponsiveState {
  const { width } = useWindowDimensions();

  return useMemo<ResponsiveState>(() => {
    const isWide = width >= BREAKPOINT_WIDE;
    const isTablet = !isWide && width >= BREAKPOINT_TABLET;
    const isMobile = !isTablet && !isWide;

    const columns: ResponsiveColumns = isWide ? 3 : isTablet ? 2 : 1;
    const contentMaxWidth = isWide ? WIDE_MAX_CONTENT_WIDTH : undefined;

    return { isMobile, isTablet, isWide, columns, contentMaxWidth, width };
  }, [width]);
}
