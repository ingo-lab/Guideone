/**
 * DS02 — IconButton atom
 *
 * Square/circular pressable that holds a single icon. Common use-cases:
 * back navigation, close sheet, bookmark, refresh, more-options.
 *
 * Token classes (DS01):
 *   ghost   — transparent background, icon inherits parent color
 *   filled  — bg-token-primary, icon in token-surface (white)
 *   outline — border-token-border bg-token-surface-elevated
 *
 * Scale animation + haptic on press (same rhythm as BookmarkButton).
 * accessibilityLabel is REQUIRED to pass F350 a11y audit.
 *
 * F350 compliant: no medical action verbs in the component itself.
 */

import * as Haptics from 'expo-haptics';
import { type ReactNode, useCallback } from 'react';
import { Pressable, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type IconButtonVariant = 'ghost' | 'filled' | 'outline';
export type IconButtonSize = 'sm' | 'md' | 'lg';

export interface IconButtonProps {
  /** Icon element to render (e.g. from lucide-react-native). */
  icon: ReactNode;
  /** Called on press. */
  onPress: () => void;
  /** Visual style preset. Default: 'ghost'. */
  variant?: IconButtonVariant;
  /** Touch target size. Default: 'md'. */
  size?: IconButtonSize;
  /**
   * Screen-reader label — REQUIRED for a11y compliance.
   * Example: "즐겨찾기 추가", "뒤로가기", "초기화"
   */
  accessibilityLabel: string;
  /** When true, disables press interaction. */
  disabled?: boolean;
}

// ---------------------------------------------------------------------------
// Style maps
// ---------------------------------------------------------------------------

const CONTAINER_VARIANT: Record<IconButtonVariant, string> = {
  ghost: 'bg-transparent',
  filled: 'bg-token-primary rounded-full',
  outline: 'bg-token-surface-elevated border border-token-border rounded-full',
};

const CONTAINER_VARIANT_DISABLED: Record<IconButtonVariant, string> = {
  ghost: 'bg-transparent opacity-40',
  filled: 'bg-token-text-disabled rounded-full opacity-60',
  outline: 'bg-token-surface-elevated border border-token-border rounded-full opacity-40',
};

/** Padding applied to the hit target (inner icon area). */
const PADDING_SIZE: Record<IconButtonSize, string> = {
  sm: 'p-1.5',
  md: 'p-2.5',
  lg: 'p-3.5',
};

/** Extra invisible hit slop for small variants. */
const HIT_SLOP: Record<IconButtonSize, { top: number; bottom: number; left: number; right: number }> = {
  sm: { top: 8, bottom: 8, left: 8, right: 8 },
  md: { top: 6, bottom: 6, left: 6, right: 6 },
  lg: { top: 4, bottom: 4, left: 4, right: 4 },
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function IconButton({
  icon,
  onPress,
  variant = 'ghost',
  size = 'md',
  accessibilityLabel,
  disabled = false,
}: IconButtonProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = useCallback(() => {
    if (disabled) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    scale.value = withSequence(
      withTiming(1.25, { duration: 60 }),
      withTiming(1, { duration: 80 }),
    );
    onPress();
  }, [disabled, onPress, scale]);

  const containerClass = [
    PADDING_SIZE[size],
    'items-center justify-center',
    disabled
      ? CONTAINER_VARIANT_DISABLED[variant]
      : CONTAINER_VARIANT[variant],
  ].join(' ');

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        onPress={handlePress}
        disabled={disabled}
        hitSlop={HIT_SLOP[size]}
        className={containerClass}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ disabled }}
      >
        <View>{icon}</View>
      </Pressable>
    </Animated.View>
  );
}
