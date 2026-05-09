/**
 * DS02 — Divider atom
 *
 * Horizontal or vertical separator line with optional center label.
 * Token-based: uses --color-border for the line and --color-text-secondary for label.
 *
 * Token classes (DS01):
 *   bg-token-border   — line
 *   text-token-text-secondary — label
 *   bg-token-surface  — label background (masks the line behind text)
 *
 * F350 compliant: no medical action verbs.
 */

import { Text, View } from 'react-native';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type DividerOrientation = 'horizontal' | 'vertical';
export type DividerSpacing = 'sm' | 'md' | 'lg';

export interface DividerProps {
  /** Line direction. Default: 'horizontal'. */
  orientation?: DividerOrientation;
  /** Optional center label (horizontal only). */
  label?: string;
  /** Margin around the divider. Default: 'md'. */
  spacing?: DividerSpacing;
}

// ---------------------------------------------------------------------------
// Style maps
// ---------------------------------------------------------------------------

const MARGIN_H: Record<DividerSpacing, string> = {
  sm: 'my-2',
  md: 'my-4',
  lg: 'my-6',
};

const MARGIN_V: Record<DividerSpacing, string> = {
  sm: 'mx-2',
  md: 'mx-4',
  lg: 'mx-6',
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function Divider({
  orientation = 'horizontal',
  label,
  spacing = 'md',
}: DividerProps) {
  if (orientation === 'vertical') {
    return (
      <View
        className={`w-px self-stretch bg-token-border ${MARGIN_V[spacing]}`}
        accessibilityRole="none"
        importantForAccessibility="no"
      />
    );
  }

  // Horizontal with optional label
  if (label) {
    return (
      <View
        className={`flex-row items-center ${MARGIN_H[spacing]}`}
        accessibilityRole="none"
        importantForAccessibility="no"
      >
        <View className="flex-1 h-px bg-token-border" />
        <Text className="mx-3 text-token-text-secondary text-xs font-semibold bg-token-surface px-1">
          {label}
        </Text>
        <View className="flex-1 h-px bg-token-border" />
      </View>
    );
  }

  return (
    <View
      className={`h-px bg-token-border ${MARGIN_H[spacing]}`}
      accessibilityRole="none"
      importantForAccessibility="no"
    />
  );
}
