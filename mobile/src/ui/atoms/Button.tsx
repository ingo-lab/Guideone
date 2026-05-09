/**
 * DS02 — Button atom
 *
 * Primary interactive element. Supports 4 variants, 3 sizes, loading state,
 * optional flanking icons, and full-width layout.
 *
 * Token classes used (DS01):
 *   bg-token-primary / text-token-surface — primary CTA
 *   bg-token-surface-elevated / text-token-text-primary / border-token-border — secondary
 *   text-token-primary — ghost (no background)
 *   bg-token-danger / text-token-surface — danger
 *
 * Animated: scale-down on press via Reanimated withTiming (80ms).
 * Haptic: ImpactFeedbackStyle.Light on every press.
 * F350 compliant: no action verbs in the component itself.
 */

import * as Haptics from 'expo-haptics';
import { type ReactNode, useCallback } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { Pressable } from 'react-native';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps {
  /** Content rendered inside the button. */
  children: ReactNode;
  /** Visual style preset. Default: 'primary'. */
  variant?: ButtonVariant;
  /** Height/padding scale. Default: 'md'. */
  size?: ButtonSize;
  /** Shows a spinner and disables interaction. */
  loading?: boolean;
  /** Prevents press and renders in muted style. */
  disabled?: boolean;
  /** Element rendered before the label (e.g. lucide icon). */
  iconLeft?: ReactNode;
  /** Element rendered after the label. */
  iconRight?: ReactNode;
  /** Called on confirmed press. */
  onPress?: () => void;
  /** Stretches button to fill parent width. */
  fullWidth?: boolean;
  /** Override the default accessibilityLabel. */
  accessibilityLabel?: string;
}

// ---------------------------------------------------------------------------
// Style maps
// ---------------------------------------------------------------------------

const CONTAINER_VARIANT: Record<ButtonVariant, string> = {
  primary: 'bg-token-primary',
  secondary: 'bg-token-surface-elevated border border-token-border',
  ghost: 'bg-transparent',
  danger: 'bg-token-danger',
};

const CONTAINER_VARIANT_DISABLED: Record<ButtonVariant, string> = {
  primary: 'bg-token-text-disabled',
  secondary: 'bg-token-surface-elevated border border-token-border opacity-50',
  ghost: 'bg-transparent opacity-40',
  danger: 'bg-token-text-disabled',
};

const TEXT_VARIANT: Record<ButtonVariant, string> = {
  primary: 'text-token-surface',
  secondary: 'text-token-text-primary',
  ghost: 'text-token-primary',
  danger: 'text-token-surface',
};

const CONTAINER_SIZE: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 rounded-md gap-1',
  md: 'px-4 py-2.5 rounded-lg gap-1.5',
  lg: 'px-6 py-3.5 rounded-xl gap-2',
};

const TEXT_SIZE: Record<ButtonSize, string> = {
  sm: 'text-xs font-bold',
  md: 'text-sm font-extrabold',
  lg: 'text-base font-extrabold',
};

const SPINNER_SIZE: Record<ButtonSize, 'small' | 'large'> = {
  sm: 'small',
  md: 'small',
  lg: 'large',
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  iconLeft,
  iconRight,
  onPress,
  fullWidth = false,
  accessibilityLabel,
}: ButtonProps) {
  const isInteractive = !loading && !disabled;
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = useCallback(() => {
    if (!isInteractive || !onPress) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    scale.value = withSequence(
      withTiming(0.97, { duration: 60 }),
      withTiming(1, { duration: 80 }),
    );
    onPress();
  }, [isInteractive, onPress, scale]);

  const containerClass = [
    'flex-row items-center justify-center',
    CONTAINER_SIZE[size],
    isInteractive ? CONTAINER_VARIANT[variant] : CONTAINER_VARIANT_DISABLED[variant],
    fullWidth ? 'self-stretch' : 'self-start',
  ].join(' ');

  const textClass = [TEXT_VARIANT[variant], TEXT_SIZE[size]].join(' ');

  return (
    <Animated.View style={animatedStyle} className={fullWidth ? 'self-stretch' : 'self-start'}>
      <Pressable
        onPress={handlePress}
        disabled={!isInteractive}
        className={containerClass}
        accessibilityRole="button"
        accessibilityLabel={
          accessibilityLabel ??
          (typeof children === 'string' ? children : undefined)
        }
        accessibilityState={{ disabled: !isInteractive, busy: loading }}
      >
        {loading ? (
          <ActivityIndicator
            size={SPINNER_SIZE[size]}
            color={variant === 'secondary' || variant === 'ghost' ? undefined : '#FFFFFF'}
          />
        ) : (
          <>
            {iconLeft ? <View>{iconLeft}</View> : null}
            <Text className={textClass} allowFontScaling>
              {children}
            </Text>
            {iconRight ? <View>{iconRight}</View> : null}
          </>
        )}
      </Pressable>
    </Animated.View>
  );
}
