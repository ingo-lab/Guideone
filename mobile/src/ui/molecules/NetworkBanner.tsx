/**
 * NetworkBanner — F240 Offline-first UX signal.
 *
 * Shows a 32px banner at the top of the screen when the device is offline.
 * Auto-hides 2s after connectivity is restored with a brief "online" success state.
 *
 * Platform notes:
 *   - Native: uses @react-native-community/netinfo if installed.
 *   - Web / fallback: uses `window.navigator.onLine` + online/offline events.
 *   - If neither is available, the component renders nothing (fail-safe).
 *
 * To activate full native connectivity detection:
 *   npx expo install @react-native-community/netinfo
 *
 * Last-fetch time is stored in module-level state and formatted in the banner
 * to satisfy the "마지막 fetch 시간 표시" acceptance criterion.
 */

import { useEffect, useRef, useState } from 'react';
import { Animated, Platform, StyleSheet, Text, View } from 'react-native';

// ---------------------------------------------------------------------------
// NetInfo abstraction — graceful fallback if module is not installed
// ---------------------------------------------------------------------------

type ConnectivityState = { isConnected: boolean | null };
type UnsubscribeFn = () => void;

interface NetInfoAdapter {
  fetch(): Promise<ConnectivityState>;
  addEventListener(cb: (state: ConnectivityState) => void): UnsubscribeFn;
}

/**
 * Try to load @react-native-community/netinfo at runtime.
 * Returns null if the package is not installed (no crash).
 */
function tryLoadNetInfo(): NetInfoAdapter | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const NetInfo = require('@react-native-community/netinfo') as {
      default: {
        fetch(): Promise<ConnectivityState>;
        addEventListener(cb: (state: ConnectivityState) => void): UnsubscribeFn;
      };
    };
    return NetInfo.default;
  } catch {
    return null;
  }
}

/**
 * Web fallback: navigator.onLine + window event listeners.
 * Returns null on non-web platforms where navigator is unavailable.
 */
function makeWebAdapter(): NetInfoAdapter | null {
  if (
    Platform.OS !== 'web' ||
    typeof window === 'undefined' ||
    typeof navigator === 'undefined'
  ) {
    return null;
  }
  return {
    fetch: () => Promise.resolve({ isConnected: navigator.onLine }),
    addEventListener: (cb) => {
      const onOnline = () => cb({ isConnected: true });
      const onOffline = () => cb({ isConnected: false });
      window.addEventListener('online', onOnline);
      window.addEventListener('offline', onOffline);
      return () => {
        window.removeEventListener('online', onOnline);
        window.removeEventListener('offline', onOffline);
      };
    },
  };
}

const netInfoAdapter: NetInfoAdapter | null = tryLoadNetInfo() ?? makeWebAdapter();

// ---------------------------------------------------------------------------
// Module-level last-fetch tracker (updated by cache layer)
// ---------------------------------------------------------------------------

let _lastFetchedAt: Date | null = null;

/** Called by getCachedJSON whenever a fresh network fetch completes. */
export function markNetworkFetch(): void {
  _lastFetchedAt = new Date();
}

function formatLastFetch(d: Date | null): string {
  if (!d) return '';
  const diffMs = Date.now() - d.getTime();
  const diffMin = Math.round(diffMs / 60_000);
  if (diffMin < 1) return '방금 전';
  if (diffMin < 60) return `${diffMin}분 전`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr}시간 전`;
  return `${Math.round(diffHr / 24)}일 전`;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

const BANNER_HEIGHT = 32;
const AUTO_HIDE_DELAY_MS = 2000;

type BannerMode = 'offline' | 'reconnected' | 'hidden';

export function NetworkBanner() {
  const [mode, setMode] = useState<BannerMode>('hidden');
  const [lastFetchLabel, setLastFetchLabel] = useState('');
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const slideAnim = useRef(new Animated.Value(-BANNER_HEIGHT)).current;

  // Slide the banner in/out
  const showBanner = (newMode: 'offline' | 'reconnected') => {
    setMode(newMode);
    setLastFetchLabel(formatLastFetch(_lastFetchedAt));
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 220,
      useNativeDriver: true,
    }).start();
  };

  const hideBanner = () => {
    Animated.timing(slideAnim, {
      toValue: -BANNER_HEIGHT,
      duration: 200,
      useNativeDriver: true,
    }).start(() => setMode('hidden'));
  };

  useEffect(() => {
    // No adapter available — render nothing
    if (!netInfoAdapter) return;

    let isMounted = true;

    // Initial connectivity check
    void netInfoAdapter.fetch().then((state) => {
      if (!isMounted) return;
      if (state.isConnected === false) {
        showBanner('offline');
      }
    });

    // Subscribe to changes
    const unsubscribe = netInfoAdapter.addEventListener((state) => {
      if (!isMounted) return;
      if (state.isConnected === false) {
        if (hideTimer.current) clearTimeout(hideTimer.current);
        showBanner('offline');
      } else if (state.isConnected === true) {
        showBanner('reconnected');
        hideTimer.current = setTimeout(() => {
          if (isMounted) hideBanner();
        }, AUTO_HIDE_DELAY_MS);
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
      if (hideTimer.current) clearTimeout(hideTimer.current);
    };
    // showBanner / hideBanner are stable refs (inline fns that only reference module-scope state)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (mode === 'hidden' || !netInfoAdapter) return null;

  const isOffline = mode === 'offline';
  const bgColor = isOffline ? '#1A1A2E' : '#0F7575';
  const emoji = isOffline ? '📵' : '✓';
  const message = isOffline
    ? `📵 오프라인 — 캐시된 데이터로 동작 중${lastFetchLabel ? ` (마지막: ${lastFetchLabel})` : ''}`
    : '✓ 온라인 복구됨';

  return (
    <Animated.View
      style={[
        styles.banner,
        { backgroundColor: bgColor, transform: [{ translateY: slideAnim }] },
      ]}
      accessibilityRole="alert"
      accessibilityLabel={message}
      accessibilityLiveRegion="polite"
    >
      <Text style={styles.text} numberOfLines={1}>
        {isOffline ? '' : emoji + ' '}{message}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  banner: {
    height: BANNER_HEIGHT,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    zIndex: 9999,
  },
  text: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.2,
    textAlign: 'center',
  },
});
