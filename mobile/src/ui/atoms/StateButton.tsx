/**
 * DS02 — StateButton atom (R188)
 *
 * Extends Button with:
 *   - `disabledReason` prop: shows helper text below when disabled
 *   - Disabled style uses border + muted text instead of opacity
 *     (more visible in low-light; satisfies R188 Tier-1 #1)
 *
 * Token mapping:
 *   enabled   → bg-token-primary text-token-surface
 *   disabled  → bg-bg-secondary text-fg-tertiary border-2 border-bg-tertiary
 *
 * F250 compliant — no action verb labels on the component itself.
 * Haptic: Light impact on enabled press (matches Button atom).
 */

import * as Haptics from 'expo-haptics';
import { type ReactNode, useCallback } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { Pressable } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type StateButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type StateButtonSize = 'sm' | 'md' | 'lg';

export interface StateButtonProps {
  /** Content rendered inside the button. */
  children: ReactNode;
  /** Visual style preset. Default: 'primary'. */
  variant?: StateButtonVariant;
  /** Height/padding scale. Default: 'md'. */
  size?: StateButtonSize;
  /** Shows a spinner and disables interaction. */
  loading?: boolean;
  /** Prevents press and renders with border-based disabled style (NOT opacity). */
  disabled?: boolean;
  /**
   * Optional reason shown below the button when disabled.
   * Example: "검색어를 입력해 주세요"
   */
  disabledReason?: string;
  /** Element rendered before the label. */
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

const CONTAINER_VARIANT: Record<StateButtonVariant, string> = {
  primary: 'bg-token-primary',
  secondary: 'bg-token-surface-elevated border border-token-border',
  ghost: 'bg-transparent',
  danger: 'bg-token-danger',
};

// R188: border + muted bg instead of opacity for disabled
const CONTAINER_VARIANT_DISABLED: Record<StateButtonVariant, string> = {
  primary:   'bg-bg-secondary border-2 border-bg-tertiary',
  secondary: 'bg-bg-secondary border-2 border-bg-tertiary',
  ghost:     'bg-transparent border-2 border-bg-tertiary',
  danger:    'bg-bg-secondary border-2 border-bg-tertiary',
};

const TEXT_VARIANT: Record<StateButtonVariant, string> = {
  primary: 'text-token-surface',
  secondary: 'text-token-text-primary',
  ghost: 'text-token-primary',
  danger: 'text-token-surface',
};

const TEXT_VARIANT_DISABLED = 'text-fg-tertiary';

const CONTAINER_SIZE: Record<StateButtonSize, string> = {
  sm: 'px-3 py-1.5 rounded-md gap-1',
  md: 'px-4 py-2.5 rounded-lg gap-1.5',
  lg: 'px-6 py-3.5 rounded-xl gap-2',
};

const TEXT_SIZE: Record<StateButtonSize, string> = {
  sm: 'text-xs font-bold',
  md: 'text-sm font-extrabold',
  lg: 'text-base font-extrabold',
};

const REASON_TEXT_SIZE: Record<StateButtonSize, string> = {
  sm: 'text-2xs',
  md: 'text-xs',
  lg: 'text-xs',
};

const SPINNER_SIZE: Record<StateButtonSize, 'small' | 'large'> = {
  sm: 'small',
  md: 'small',
  lg: 'large',
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function StateButton({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  disabledReason,
  iconLeft,
  iconRight,
  onPress,
  fullWidth = false,
  accessibilityLabel,
}: StateButtonProps) {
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

  const textClass = isInteractive
    ? [TEXT_VARIANT[variant], TEXT_SIZE[size]].join(' ')
    : [TEXT_VARIANT_DISABLED, TEXT_SIZE[size]].join(' ');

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
      {disabled && disabledReason ? (
        <Text
          className={`${REASON_TEXT_SIZE[size]} text-fg-tertiary mt-1 text-center`}
          allowFontScaling
        >
          {disabledReason}
        </Text>
      ) : null}
    </Animated.View>
  );
}
