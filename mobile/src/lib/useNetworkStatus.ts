/**
 * useNetworkStatus — lightweight online/offline detector.
 *
 * Strategy:
 *   Web  : `navigator.onLine` + `window` 'online'/'offline' events.
 *           These are synchronous and fire immediately on connectivity
 *           changes in all modern browsers.
 *   Native (iOS / Android):
 *           expo-network-information / @react-native-community/netinfo are
 *           not in the current dependency list (avoided to keep the bundle
 *           small in Phase 0).  Instead we maintain a boolean updated by
 *           the outcome of the most recent fetch attempt.  The hook starts
 *           as `isOnline: true` (optimistic) and flips to false only once a
 *           fetch actually fails — this avoids false negatives on first
 *           render before any request has gone out.
 *
 * Callers receive `{ isOnline: boolean }`.  The value updates reactively;
 * no polling.
 *
 * Server component boundary: CLIENT — uses window events / useState.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';

// ─── internal types ───────────────────────────────────────────────────────────

export interface NetworkStatus {
  /** `true` when a network connection appears to be available. */
  isOnline: boolean;
  /**
   * Call this after a fetch **failure** to signal that the device is offline.
   * The hook flips `isOnline` to `false` until the next time a fetch succeeds
   * and `markOnline()` is called.
   */
  markOffline: () => void;
  /**
   * Call this after a fetch **success** to signal that connectivity has been
   * restored.
   */
  markOnline: () => void;
}

// ─── module-level singleton for native ───────────────────────────────────────
// Shared mutable state so multiple hook instances stay in sync on native
// without requiring a context provider.

let _nativeIsOnline = true;
const _nativeListeners = new Set<(online: boolean) => void>();

function setNativeOnline(online: boolean) {
  if (_nativeIsOnline === online) return;
  _nativeIsOnline = online;
  _nativeListeners.forEach((fn) => fn(online));
}

// ─── hook ─────────────────────────────────────────────────────────────────────

/**
 * @example
 * ```tsx
 * const { isOnline } = useNetworkStatus();
 * ```
 */
export function useNetworkStatus(): NetworkStatus {
  // ── web path ──────────────────────────────────────────────────────────────
  const isWeb = Platform.OS === 'web';

  const getWebOnline = useCallback(
    () => (isWeb && typeof navigator !== 'undefined' ? navigator.onLine : true),
    [isWeb],
  );

  const [isOnline, setIsOnline] = useState<boolean>(() =>
    isWeb ? getWebOnline() : _nativeIsOnline,
  );

  // Keep a stable ref so event listeners always see the latest setter without
  // needing to be re-registered.
  const setIsOnlineRef = useRef(setIsOnline);
  setIsOnlineRef.current = setIsOnline;

  useEffect(() => {
    if (isWeb) {
      // ── web: native browser events ─────────────────────────────────────
      const handleOnline = () => setIsOnlineRef.current(true);
      const handleOffline = () => setIsOnlineRef.current(false);
      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);
      // Sync in case value changed between render and effect.
      setIsOnlineRef.current(navigator.onLine);
      return () => {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
      };
    } else {
      // ── native: subscribe to singleton ────────────────────────────────
      const listener = (online: boolean) => setIsOnlineRef.current(online);
      _nativeListeners.add(listener);
      // Sync with current value.
      setIsOnlineRef.current(_nativeIsOnline);
      return () => {
        _nativeListeners.delete(listener);
      };
    }
  }, [isWeb]);

  // ── control surface ───────────────────────────────────────────────────────

  const markOffline = useCallback(() => {
    if (isWeb) {
      // On web the browser's own events are authoritative; we don't force-set.
      // But during a fetch failure we still update local state for immediacy.
      setIsOnline(false);
    } else {
      setNativeOnline(false);
    }
  }, [isWeb]);

  const markOnline = useCallback(() => {
    if (isWeb) {
      setIsOnline(true);
    } else {
      setNativeOnline(true);
    }
  }, [isWeb]);

  return { isOnline, markOffline, markOnline };
}
