/**
 * Toast atom (R188 — Tier 1 #2)
 *
 * Minimal animated toast overlay for ephemeral feedback.
 * Auto-dismisses after `durationMs` (default 2000 ms).
 *
 * Usage via useToast hook:
 *   const { show } = useToast();
 *   show('즐겨찾기에 저장됐어요');
 *
 * Design:
 *   - Slides up from bottom of screen above safe area
 *   - Dark bg-fg-primary pill, white text
 *   - Does not block touch events (pointerEvents none on overlay)
 *
 * F250 compliant — message strings are caller-supplied nouns.
 */

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

interface ToastContextValue {
  show: (message: string, durationMs?: number) => void;
}

const ToastContext = createContext<ToastContextValue>({
  show: () => {},
});

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

interface ToastProviderProps {
  children: ReactNode;
}

export function ToastProvider({ children }: ToastProviderProps) {
  const [message, setMessage] = useState('');
  const [visible, setVisible] = useState(false);
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(20);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const insets = useSafeAreaInsets();

  const show = useCallback(
    (msg: string, durationMs = 2000) => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      setMessage(msg);
      setVisible(true);

      opacity.value = withTiming(1, { duration: 180 });
      translateY.value = withTiming(0, { duration: 200 });

      timerRef.current = setTimeout(() => {
        opacity.value = withTiming(0, { duration: 250 });
        translateY.value = withTiming(16, { duration: 250 });
        setTimeout(() => setVisible(false), 260);
      }, durationMs);
    },
    [opacity, translateY],
  );

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      {visible ? (
        <Animated.View
          style={[
            animatedStyle,
            {
              position: 'absolute',
              bottom: insets.bottom + 80,
              left: 20,
              right: 20,
              alignItems: 'center',
              zIndex: 9999,
            },
          ]}
          pointerEvents="none"
          accessibilityLiveRegion="polite"
          accessibilityRole="text"
        >
          <View className="bg-fg-primary rounded-full px-5 py-2.5 shadow-lg max-w-xs">
            <Text
              className="text-white text-sm font-semibold text-center"
              allowFontScaling
            >
              {message}
            </Text>
          </View>
        </Animated.View>
      ) : null}
    </ToastContext.Provider>
  );
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useToast(): ToastContextValue {
  return useContext(ToastContext);
}
