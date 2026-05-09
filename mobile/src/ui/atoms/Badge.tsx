/**
 * DS02 — Badge atom
 *
 * Small inline label for status, categories, urgency tiers, and counts.
 * Non-interactive (no onPress). For interactive pill-style badges use Pill atom.
 *
 * Token classes (DS01):
 *   default        — bg-token-surface-elevated + text-token-text-secondary + border-token-border
 *   info           — bg-token-primary/10 + text-token-primary
 *   success        — bg-token-success/10 + text-token-success
 *   warning        — bg-token-warning/10 + text-token-warning
 *   danger         — bg-token-danger/10 + text-token-danger
 *   urgency-stat   — bg-token-urgency-stat/10 + text-token-urgency-stat
 *   urgency-urgent — bg-token-urgency-urgent/10 + text-token-urgency-urgent
 *   urgency-callback — bg-token-urgency-callback/10 + text-token-urgency-callback
 *   urgency-fyi    — bg-token-urgency-fyi/10 + text-token-urgency-fyi
 *
 * F350 compliant: no medical action verbs.
 */

import { type ReactNode } from 'react';
import { Text, View } from 'react-native';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type BadgeVariant =
  | 'default'
  | 'info'
  | 'success'
  | 'warning'
  | 'danger'
  | 'urgency-stat'
  | 'urgency-urgent'
  | 'urgency-callback'
  | 'urgency-fyi';

export type BadgeSize = 'sm' | 'md';

export interface BadgeProps {
  /** Badge label content. */
  children: ReactNode;
  /** Color scheme. Default: 'default'. */
  variant?: BadgeVariant;
  /** Size preset. Default: 'md'. */
  size?: BadgeSize;
  /** accessibilityLabel override. */
  accessibilityLabel?: string;
}

// ---------------------------------------------------------------------------
// Style maps
// ---------------------------------------------------------------------------

const BG_CLASS: Record<BadgeVariant, string> = {
  default: 'bg-token-surface-elevated border border-token-border',
  info: 'bg-token-primary/10',
  success: 'bg-token-success/10',
  warning: 'bg-token-warning/10',
  danger: 'bg-token-danger/10',
  'urgency-stat': 'bg-token-urgency-stat/10',
  'urgency-urgent': 'bg-token-urgency-urgent/10',
  'urgency-callback': 'bg-token-urgency-callback/10',
  'urgency-fyi': 'bg-token-urgency-fyi/10',
};

const TEXT_CLASS: Record<BadgeVariant, string> = {
  default: 'text-token-text-secondary',
  info: 'text-token-primary',
  success: 'text-token-success',
  warning: 'text-token-warning',
  danger: 'text-token-danger',
  'urgency-stat': 'text-token-urgency-stat',
  'urgency-urgent': 'text-token-urgency-urgent',
  'urgency-callback': 'text-token-urgency-callback',
  'urgency-fyi': 'text-token-urgency-fyi',
};

const CONTAINER_SIZE: Record<BadgeSize, string> = {
  sm: 'px-1.5 py-0.5 rounded-md',
  md: 'px-2 py-1 rounded-lg',
};

const TEXT_SIZE: Record<BadgeSize, string> = {
  sm: 'text-2xs font-bold',
  md: 'text-xs font-bold',
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function Badge({
  children,
  variant = 'default',
  size = 'md',
  accessibilityLabel,
}: BadgeProps) {
  const containerClass = [BG_CLASS[variant], CONTAINER_SIZE[size]].join(' ');
  const textClass = [TEXT_CLASS[variant], TEXT_SIZE[size]].join(' ');

  return (
    <View
      className={containerClass}
      accessibilityLabel={
        accessibilityLabel ??
        (typeof children === 'string' ? children : undefined)
      }
    >
      <Text className={textClass} allowFontScaling>
        {children}
      </Text>
    </View>
  );
}
