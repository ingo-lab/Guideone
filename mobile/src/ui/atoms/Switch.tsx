/**
 * DS02 — Switch atom
 *
 * Animated toggle with optional inline label. Smooth thumb translate
 * via react-native-reanimated withSpring.
 *
 * Token classes (DS01):
 *   ON:  bg-token-primary track, white thumb
 *   OFF: bg-token-text-disabled track, white thumb
 *
 * Haptics: selectionAsync on each toggle.
 * accessibilityRole="switch" so VoiceOver/TalkBack reads current state.
 *
 * F350 compliant: no medical action verbs.
 */

import * as Haptics from 'expo-haptics';
import { useCallback, useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type SwitchSize = 'sm' | 'md' | 'lg';

export interface SwitchProps {
  /** Current toggle state. */
  value: boolean;
  /** Called with the next state when pressed. */
  onValueChange: (next: boolean) => void;
  /** Prevents interaction. */
  disabled?: boolean;
  /** Size preset. Default: 'md'. */
  size?: SwitchSize;
  /** Optional inline label displayed to the right of the track. */
  label?: string;
  /** accessibilityLabel for screen readers. */
  accessibilityLabel?: string;
}

// ---------------------------------------------------------------------------
// Size constants (px values — RN doesn't support Tailwind for Animated.View width/height)
// ---------------------------------------------------------------------------

const SIZE_CONFIG = {
  sm: { trackW: 36, trackH: 20, thumbD: 14, thumbOff: 3, thumbOn: 19 },
  md: { trackW: 44, trackH: 24, thumbD: 18, thumbOff: 3, thumbOn: 23 },
  lg: { trackW: 52, trackH: 28, thumbD: 22, thumbOff: 3, thumbOn: 27 },
} as const;

const LABEL_SIZE: Record<SwitchSize, string> = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-base',
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function Switch({
  value,
  onValueChange,
  disabled = false,
  size = 'md',
  label,
  accessibilityLabel,
}: SwitchProps) {
  const cfg = SIZE_CONFIG[size];
  const thumbX = useSharedValue(value ? cfg.thumbOn : cfg.thumbOff);

  // Sync animation when value changes externally
  useEffect(() => {
    thumbX.value = withSpring(value ? cfg.thumbOn : cfg.thumbOff, {
      stiffness: 300,
      damping: 22,
    });
  }, [value, cfg.thumbOn, cfg.thumbOff, thumbX]);

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: thumbX.value }],
  }));

  const handlePress = useCallback(() => {
    if (disabled) return;
    Haptics.selectionAsync().catch(() => {});
    onValueChange(!value);
  }, [disabled, value, onValueChange]);

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      className={`flex-row items-center gap-2 ${disabled ? 'opacity-40' : ''}`}
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ checked: value, disabled }}
    >
      {/* Track */}
      <View
        style={{
          width: cfg.trackW,
          height: cfg.trackH,
          borderRadius: cfg.trackH / 2,
        }}
        className={value ? 'bg-token-primary' : 'bg-token-text-disabled'}
      >
        {/* Thumb */}
        <Animated.View
          style={[
            thumbStyle,
            {
              position: 'absolute',
              top: (cfg.trackH - cfg.thumbD) / 2,
              width: cfg.thumbD,
              height: cfg.thumbD,
              borderRadius: cfg.thumbD / 2,
              backgroundColor: '#FFFFFF',
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.18,
              shadowRadius: 2,
              elevation: 2,
            },
          ]}
        />
      </View>

      {label ? (
        <Text
          className={`text-token-text-primary font-medium ${LABEL_SIZE[size]}`}
          allowFontScaling
        >
          {label}
        </Text>
      ) : null}
    </Pressable>
  );
}
