/**
 * Lockout — F2 auto-lockout (Toss security pattern).
 *
 * Two independent timers:
 *   - Memo lockout:  5 min (default) → blur memo content, show "다시 보려면 탭" overlay
 *   - App lockout:  30 min (default) → redirect to PIN stub screen
 *
 * Usage in a screen:
 *   import { useActivityPing } from '@/lib/lockout';
 *   // In a component body:
 *   useActivityPing(); // call on mount + meaningful user interactions
 *
 * The lockout state is stored in useLockoutStore (Zustand, NOT persisted —
 * resets on process restart intentionally). Settings durations ARE persisted
 * via useSettingsStore (v4).
 */

import { useEffect } from 'react';
import { create } from 'zustand';

// ---- State ----

interface LockoutState {
  /** ISO timestamp of the last recorded user activity. */
  lastActiveAt: string;
  /** Whether the memo overlay is currently locked. */
  memoLocked: boolean;
  /** Whether the full-app lock is active. */
  appLocked: boolean;
  /** Record a new activity ping — resets both timers. */
  ping: () => void;
  /** Manually trigger memo lock (e.g. background event). */
  lockMemo: () => void;
  /** Manually trigger app lock. */
  lockApp: () => void;
  /** Unlock memo (user tapped overlay). */
  unlockMemo: () => void;
  /** Unlock app (user passed PIN/biometrics). */
  unlockApp: () => void;
}

export const useLockoutStore = create<LockoutState>()((set) => ({
  lastActiveAt: new Date().toISOString(),
  memoLocked: false,
  appLocked: false,
  ping: () =>
    set({ lastActiveAt: new Date().toISOString(), memoLocked: false }),
  lockMemo: () => set({ memoLocked: true }),
  lockApp: () => set({ appLocked: true }),
  unlockMemo: () => set({ memoLocked: false }),
  unlockApp: () => set({ appLocked: false, memoLocked: false }),
}));

// ---- Hook: useActivityPing ----
// Call at the top of every screen that should count as "activity".
// Optionally pass extra deps so re-renders from user interactions re-ping.

export function useActivityPing(deps: unknown[] = []) {
  const ping = useLockoutStore((s) => s.ping);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { ping(); }, deps);
}

// ---- Hook: useLockoutTimer ----
// Must be mounted once at the app root (e.g. app/_layout.tsx).
// Reads durations from the settings store.

interface LockoutTimerOptions {
  /** Memo lockout duration in minutes. */
  memoMinutes: number;
  /** App lockout duration in minutes. */
  appMinutes: number;
  /** Called when app lockout triggers — navigate to PIN screen. */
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
    // Poll every 30 s — lightweight enough, avoids drift vs setTimeout.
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
