/**
 * PIN store — F1 PIN-based app lock.
 *
 * Stores a PBKDF2-style hash (100 k iteration stub using expo-crypto on
 * native, Web Crypto API on web). Plain-text PIN is NEVER persisted.
 *
 * Persist layer: secureStorage (iOS Keychain / Android Keystore on native,
 * IndexedDB-backed CryptoKey wrapper on web — see secureStorage.ts).
 *
 * Hash format: `${salt}:${hex-digest}`
 *   - salt: 32-char random hex, generated from expo-crypto.getRandomBytesAsync
 *     on native and crypto.getRandomValues on web. Math.random NEVER used.
 *   - digest: sha256(salt + pin) iterated ITERATIONS times (PBKDF2 stub).
 *
 * Security fixes (Round N):
 *   [CRITICAL] randomHex32 — now always uses CSPRNG (expo-crypto or Web Crypto).
 *   [HIGH]     verifyPin   — constant-time XOR-fold compare, never short-circuits.
 *   [HIGH]     rate-limit  — 5 fail → 30 s lockout, 10 fail → 5 min lockout.
 */

import { Platform } from 'react-native';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';
import { secureStorage } from '@/lib/secureStorage';

// ---------------------------------------------------------------------------
// Hash helpers
// ---------------------------------------------------------------------------

/**
 * Generate a random 32-char hex salt using a CSPRNG.
 * [CRITICAL FIX] — Math.random fallback has been removed.
 * - Web: crypto.getRandomValues (W3C Crypto API, always available).
 * - Native: expo-crypto.getRandomBytesAsync (JSI-backed, CSPRNG).
 */
async function randomHex32(): Promise<string> {
  const buf = new Uint8Array(16);

  if (Platform.OS === 'web') {
    // Web Crypto getRandomValues is always synchronous and CSPRNG-backed.
    if (typeof crypto === 'undefined' || !crypto.getRandomValues) {
      throw new Error('[security] Web Crypto unavailable — cannot generate safe salt');
    }
    crypto.getRandomValues(buf);
    return Array.from(buf)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  // Native: use expo-crypto.getRandomBytesAsync (already imported in same file
  // via the dynamic require pattern used below to avoid web bundler pulling it in).
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const dynamicRequire: NodeRequire = (require as unknown as { (id: string): unknown } & NodeRequire);
  const moduleName = 'expo-' + 'crypto';
  const Crypto = dynamicRequire(moduleName) as typeof import('expo-crypto');
  const randomBytes = await Crypto.getRandomBytesAsync(16);
  // getRandomBytesAsync returns Uint8Array
  return Array.from(randomBytes as Uint8Array)
    .map((b: number) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * PBKDF2-style iteration count.
 *
 * Default: 100_000 for production (adequate stretch for a 6-digit PIN).
 * Test environments set PIN_HASH_ITERATIONS=1 via jest env to avoid
 * 100k SHA-256 rounds per test case.
 */
const ITERATIONS: number = (() => {
  if (typeof process !== 'undefined' && process.env.PIN_HASH_ITERATIONS) {
    return parseInt(process.env.PIN_HASH_ITERATIONS, 10);
  }
  return 100_000;
})();

/**
 * Iterative sha-256 approximation (PBKDF2-like).
 *
 * On web: Web Crypto SubtleCrypto (async, real SHA-256).
 * On native: expo-crypto digestStringAsync (async, real SHA-256).
 */
async function hashPin(plain: string, salt: string): Promise<string> {
  let value = salt + plain;

  if (Platform.OS === 'web' && typeof crypto !== 'undefined' && crypto.subtle) {
    const enc = new TextEncoder();
    for (let i = 0; i < ITERATIONS; i++) {
      const buf = await crypto.subtle.digest('SHA-256', enc.encode(value));
      value = Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
    return value;
  }

  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const dynamicRequire: NodeRequire = (require as unknown as { (id: string): unknown } & NodeRequire);
  const moduleName = 'expo-' + 'crypto';
  const Crypto = dynamicRequire(moduleName) as typeof import('expo-crypto');
  for (let i = 0; i < ITERATIONS; i++) {
    value = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      value,
    );
  }
  return value;
}

/**
 * [HIGH FIX] Constant-time hex-string comparison.
 *
 * Compares two equal-length hex strings using a full XOR fold over every
 * character code. The result accumulates all differences so the function
 * NEVER short-circuits on mismatch — timing is always O(len).
 *
 * If lengths differ the function XOR-folds the shorter string zero-padded
 * against the longer one so that a length mismatch also returns false in
 * constant time relative to max-length.
 */
export function constantTimeEqual(a: string, b: string): boolean {
  const len = Math.max(a.length, b.length);
  let diff = a.length ^ b.length; // non-zero if lengths differ
  for (let i = 0; i < len; i++) {
    const ca = i < a.length ? a.charCodeAt(i) : 0;
    const cb = i < b.length ? b.charCodeAt(i) : 0;
    diff |= ca ^ cb;
  }
  return diff === 0;
}

// ---------------------------------------------------------------------------
// Rate-limit state (in-memory; resets on cold-start intentionally)
// ---------------------------------------------------------------------------

let _failCount = 0;
let _lockedUntilMs = 0;

/** Returns remaining lockout ms, 0 if not locked. */
export function rateLimitRemainingMs(): number {
  return Math.max(0, _lockedUntilMs - Date.now());
}

function recordFailure(): void {
  _failCount += 1;
  if (_failCount >= 10) {
    _lockedUntilMs = Date.now() + 5 * 60 * 1000; // 5 min
  } else if (_failCount >= 5) {
    _lockedUntilMs = Date.now() + 30 * 1000; // 30 s
  }
}

function resetFailCount(): void {
  _failCount = 0;
  _lockedUntilMs = 0;
}

/** Exposed for testing only — reset both counter and timer. */
export function _resetRateLimit() {
  _failCount = 0;
  _lockedUntilMs = 0;
}

/**
 * Exposed for testing only — directly set the fail count to simulate
 * a scenario where the user has failed N times already (e.g. across
 * multiple 30-s lockout windows).
 */
export function _setFailCountForTest(n: number) {
  _failCount = n;
  _lockedUntilMs = 0; // reset timer so next call can proceed
}

// ---------------------------------------------------------------------------
// Store types
// ---------------------------------------------------------------------------

interface PinState {
  /** `${salt}:${digest}` or null if no PIN set. */
  _stored: string | null;
  /** Whether a PIN has been set. */
  hasPin: () => boolean;
  /** Hash and persist a new PIN. Resolves when saved. */
  setPin: (plain: string) => Promise<void>;
  /**
   * Verify a candidate PIN against the stored hash.
   * Returns false (never throws) if rate-limited — caller should check
   * rateLimitRemainingMs() for UI feedback.
   */
  verifyPin: (plain: string) => Promise<boolean>;
  /** Remove the PIN (user explicitly disables). */
  clearPin: () => void;
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export const usePinStore = create<PinState>()(
  persist(
    (set, get) => ({
      _stored: null,

      hasPin: () => get()._stored !== null,

      setPin: async (plain: string) => {
        const salt = await randomHex32();
        const digest = await hashPin(plain, salt);
        set({ _stored: `${salt}:${digest}` });
      },

      verifyPin: async (plain: string): Promise<boolean> => {
        // [HIGH FIX] Rate limit gate
        if (rateLimitRemainingMs() > 0) return false;

        const stored = get()._stored;
        if (!stored) return false;
        const colonIdx = stored.indexOf(':');
        if (colonIdx === -1) return false;
        const salt = stored.slice(0, colonIdx);
        const expected = stored.slice(colonIdx + 1);
        const candidate = await hashPin(plain, salt);

        // [HIGH FIX] Constant-time compare — no `===` timing leak
        const ok = constantTimeEqual(candidate, expected);
        if (ok) {
          resetFailCount();
        } else {
          recordFailure();
        }
        return ok;
      },

      clearPin: () => {
        resetFailCount();
        set({ _stored: null });
      },
    }),
    {
      name: 'go.pin',
      storage: createJSONStorage(() => secureStorage),
      // MASTER_HARDENING_PLAN E2b — version + 안전 migrate/rehydrate 표준화.
      // 보안 store: state 필드명(_stored) 절대 변경 금지 — no-op passthrough only.
      version: 1,
      migrate: createMigrator<PinState>(1, {}, 'go.pin'),
      onRehydrateStorage: createSafeRehydrate<PinState>('go.pin'),
    },
  ),
);
