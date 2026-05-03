/**
 * Lockout — F2 auto-lockout (Toss security pattern).
 *
 * Two independent timers:
 *   - Memo lockout:  5 min (default) → blur memo content, show "다시 보려면 탭" overlay
 *   - App lockout:  30 min (default) → redirect to PIN stub screen
 *
 * Usage in a screen:
 *   import { useActivityPing } from '@/lib/lockout';
 *   useActivityPing(); // call on mount + meaningful user interactions
 *
 * [FIX] appLocked is now persisted to secureStorage so cold-start after a
 * forced lock is correctly restored (user sees lock screen, not the app).
 * memoLocked intentionally stays in-memory (reset on restart is acceptable).
 */

import { useEffect } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { secureStorage } from '@/lib/secureStorage';

// ---- Persisted slice (appLocked) ----

interface PersistedLockState {
  appLocked: boolean;
  setAppLocked: (v: boolean) => void;
}

export const usePersistedLockStore = create<PersistedLockState>()(
  persist(
    (set) => ({
      appLocked: false,
      setAppLocked: (v) => set({ appLocked: v }),
    }),
    {
      name: 'go.lockstate',
      storage: createJSONStorage(() => secureStorage),
    },
  ),
);

// ---- Ephemeral state ----

interface LockoutState {
  /** ISO timestamp of the last recorded user activity. */
  lastActiveAt: string;
  /** Whether the memo overlay is currently locked. */
  memoLocked: boolean;
  /** Whether the full-app lock is active (read from persisted store as source of truth). */
  appLocked: boolean;
  /** Record a new activity ping — resets both timers. */
  ping: () => void;
  /** Manually trigger memo lock (e.g. background event). */
  lockMemo: () => void;
  /** Manually trigger app lock — also persists. */
  lockApp: () => void;
  /** Unlock memo (user tapped overlay). */
  unlockMemo: () => void;
  /** Unlock app (user passed PIN/biometrics) — also clears persist. */
  unlockApp: () => void;
}

export const useLockoutStore = create<LockoutState>()((set) => ({
  lastActiveAt: new Date().toISOString(),
  memoLocked: false,
  appLocked: false,
  ping: () =>
    set({ lastActiveAt: new Date().toISOString(), memoLocked: false }),
  lockMemo: () => set({ memoLocked: true }),
  lockApp: () => {
    usePersistedLockStore.getState().setAppLocked(true);
    set({ appLocked: true });
  },
  unlockMemo: () => set({ memoLocked: false }),
  unlockApp: () => {
    usePersistedLockStore.getState().setAppLocked(false);
    set({ appLocked: false, memoLocked: false });
  },
}));

// ---- Hook: useActivityPing ----
// Call at the top of every screen that should count as "activity".

export function useActivityPing(deps: unknown[] = []) {
  const ping = useLockoutStore((s) => s.ping);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { ping(); }, deps);
}

// ---- Hook: useLockoutTimer ----
// Mount once at app root (app/_layout.tsx).

interface LockoutTimerOptions {
  memoMinutes: number;
  appMinutes: number;
  onAppLock: () => void;
}

export function useLockoutTimer({
  memoMinutes,
  appMinutes,
  onAppLock,
}: LockoutTimerOptions) {
  const lastActiveAt = useLockoutStore((s) => s.lastActiveAt);
  const memoLocked = useLockoutStore((s) => s.memoLocked);
  const appLocked = useLockoutStore((s) => s.appLocked);
  const lockMemo = useLockoutStore((s) => s.lockMemo);
  const lockApp = useLockoutStore((s) => s.lockApp);

  useEffect(() => {
    const interval = setInterval(() => {
      const lastMs = new Date(lastActiveAt).getTime();
      const idleMs = Date.now() - lastMs;
      const idleMin = idleMs / 60000;

      if (!appLocked && idleMin >= appMinutes) {
        lockApp();
        onAppLock();
        return;
      }
      if (!memoLocked && idleMin >= memoMinutes) {
        lockMemo();
      }
    }, 30_000);

    return () => clearInterval(interval);
  }, [lastActiveAt, memoLocked, appLocked, memoMinutes, appMinutes, lockMemo, lockApp, onAppLock]);
}
