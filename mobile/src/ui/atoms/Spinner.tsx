/**
 * DS02 — Spinner atom
 *
 * Loading indicator with optional accessible label.
 * Wraps RN ActivityIndicator with token-based sizing and color defaults.
 *
 * Token color default: --color-primary (clinical blue).
 * Size presets map to RN ActivityIndicator sizes + consistent outer padding.
 *
 * F350 compliant: no medical action verbs.
 */

import { ActivityIndicator, Text, View } from 'react-native';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type SpinnerSize = 'sm' | 'md' | 'lg';

export interface SpinnerProps {
  /** Size preset. Default: 'md'. */
  size?: SpinnerSize;
  /** Optional text label shown below the spinner. */
  label?: string;
  /**
   * Override spinner color.
   * Defaults to token-primary (clinical blue).
   * Accepts any valid color string (hex, rgb, named).
   */
  color?: string;
}

// ---------------------------------------------------------------------------
// Style maps
// ---------------------------------------------------------------------------

/** Map to RN ActivityIndicator size prop (only 'small' | 'large' supported natively). */
const RN_SIZE: Record<SpinnerSize, 'small' | 'large'> = {
  sm: 'small',
  md: 'small',
  lg: 'large',
};

/** Outer container padding to keep touch area comfortable. */
const CONTAINER_PADDING: Record<SpinnerSize, string> = {
  sm: 'p-2',
  md: 'p-3',
  lg: 'p-4',
};

const LABEL_SIZE: Record<SpinnerSize, string> = {
  sm: 'text-2xs',
  md: 'text-xs',
  lg: 'text-sm',
};

/** Token-primary color as best sRGB approximation. */
const DEFAULT_COLOR = 'var(--color-primary)';

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function Spinner({
  size = 'md',
  label,
  color,
}: SpinnerProps) {
  return (
    <View
      className={`items-center justify-center ${CONTAINER_PADDING[size]}`}
      accessibilityRole="progressbar"
      accessibilityLabel={label ?? '로딩 중'}
      importantForAccessibility="yes"
    >
      <ActivityIndicator
        size={RN_SIZE[size]}
        color={color ?? DEFAULT_COLOR}
      />
      {label ? (
        <Text
          className={`text-token-text-secondary mt-2 text-center ${LABEL_SIZE[size]}`}
          allowFontScaling
        >
          {label}
        </Text>
      ) : null}
    </View>
  );
}
