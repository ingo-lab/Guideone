/**
 * DS02 — Pill atom
 *
 * Selectable pill-shaped toggle. Larger than Badge; used in filter rows,
 * urgency selectors, tag pickers. Supports haptic feedback and scale animation.
 *
 * Token classes (DS01):
 *   Unselected: bg-token-surface-elevated + border-token-border + text-token-text-secondary
 *   Selected default:   bg-token-primary/15 + border-token-primary + text-token-primary
 *   Selected success:   bg-token-success/15 + border-token-success + text-token-success
 *   Selected warning:   bg-token-warning/15 + border-token-warning + text-token-warning
 *   Selected danger:    bg-token-danger/15  + border-token-danger  + text-token-danger
 *
 * F350 compliant: no medical action verbs.
 */

import * as Haptics from 'expo-haptics';
import { type ReactNode, useCallback } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type PillVariant = 'default' | 'success' | 'warning' | 'danger';

export interface PillProps {
  /** Pill label content. */
  children: ReactNode;
  /** Whether this pill is currently selected. */
  selected?: boolean;
  /** Called when the pill is pressed. */
  onPress?: () => void;
  /** Color scheme applied when selected. Default: 'default'. */
  variant?: PillVariant;
  /** Optional icon placed before the label. */
  iconLeft?: ReactNode;
  /** accessibilityLabel override. */
  accessibilityLabel?: string;
  /** accessibilityHint shown to screen reader users. */
  accessibilityHint?: string;
  /** When true, disables press interaction. */
  disabled?: boolean;
}

// ---------------------------------------------------------------------------
// Style maps
// ---------------------------------------------------------------------------

const SELECTED_BG: Record<PillVariant, string> = {
  default: 'bg-token-primary/15',
  success: 'bg-token-success/15',
  warning: 'bg-token-warning/15',
  danger: 'bg-token-danger/15',
};

const SELECTED_BORDER: Record<PillVariant, string> = {
  default: 'border-token-primary',
  success: 'border-token-success',
  warning: 'border-token-warning',
  danger: 'border-token-danger',
};

const SELECTED_TEXT: Record<PillVariant, string> = {
  default: 'text-token-primary',
  success: 'text-token-success',
  warning: 'text-token-warning',
  danger: 'text-token-danger',
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function Pill({
  children,
  selected = false,
  onPress,
  variant = 'default',
  iconLeft,
  accessibilityLabel,
  accessibilityHint,
  disabled = false,
}: PillProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = useCallback(() => {
    if (disabled || !onPress) return;
    Haptics.selectionAsync().catch(() => {});
    scale.value = withSequence(
      withTiming(0.95, { duration: 60 }),
      withTiming(1, { duration: 80 }),
    );
    onPress();
  }, [disabled, onPress, scale]);

  const containerClass = [
    'flex-row items-center px-3 py-2 rounded-full border-2',
    selected
      ? `${SELECTED_BG[variant]} ${SELECTED_BORDER[variant]}`
      : 'bg-token-surface-elevated border-token-border',
    disabled ? 'opacity-40' : '',
  ].join(' ');

  const textClass = [
    'text-sm',
    selected ? `font-extrabold ${SELECTED_TEXT[variant]}` : 'font-semibold text-token-text-secondary',
  ].join(' ');

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        onPress={handlePress}
        disabled={disabled}
        className={containerClass}
        accessibilityRole="radio"
        accessibilityLabel={
          accessibilityLabel ??
          (typeof children === 'string' ? children : undefined)
        }
        accessibilityHint={accessibilityHint}
        accessibilityState={{ checked: selected, disabled }}
      >
        {iconLeft ? <View className="mr-1.5">{iconLeft}</View> : null}
        <Text className={textClass} allowFontScaling>
          {children}
        </Text>
      </Pressable>
    </Animated.View>
  );
}
