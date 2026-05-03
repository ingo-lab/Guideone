/**
 * PIN store — F1 PIN-based app lock.
 *
 * Stores a PBKDF2-style hash (100 k iteration stub using expo-crypto on
 * native, Web Crypto API on web). Plain-text PIN is NEVER persisted.
 *
 * Persist layer: secureStorage (iOS Keychain / Android Keystore on native,
 * AsyncStorage on web demo — see secureStorage.ts for the Platform split).
 *
 * Hash format: `${salt}:${hex-digest}`
 *   - salt: 32-char random hex, regenerated on every setPin call.
 *   - digest: sha256( salt + pin ) — iterated 100_000 times (PBKDF2 stub).
 *     Real PBKDF2 requires a native crypto module; this iteration loop is a
 *     safe approximation for Phase 0.  Phase 1 → expo-crypto CryptoDigest
 *     with proper PBKDF2 wrapper once SDK 55 ships.
 */

import { Platform } from 'react-native';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { secureStorage } from '@/lib/secureStorage';

// ---------------------------------------------------------------------------
// Hash helpers
// ---------------------------------------------------------------------------

/** Generate a random 32-char hex salt. */
function randomHex32(): string {
  const buf = new Uint8Array(16);
  if (Platform.OS === 'web' && typeof crypto !== 'undefined') {
    crypto.getRandomValues(buf);
  } else {
    // React Native — Math.random is acceptable for a salt (not a secret itself)
    for (let i = 0; i < 16; i++) buf[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(buf)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * PBKDF2-style iteration count.
 *
 * Default: 100_000 for production (adequate stretch for a 6-digit PIN).
 * Test environments set PIN_HASH_ITERATIONS=1 via the jest mock to avoid
 * 100k SHA-256 rounds per test case.
 */
const ITERATIONS: number = (() => {
  if (typeof process !== 'undefined' && process.env.PIN_HASH_ITERATIONS) {
    return parseInt(process.env.PIN_HASH_ITERATIONS, 10);
  }
  return 100_000;
})();

/**
 * Simple iterative sha-256 approximation.
 *
 * On web: uses Web Crypto SubtleCrypto (async, real SHA-256).
 * On native: uses expo-crypto digest (async, real SHA-256).
 *
 * We iterate ITERATIONS times by re-hashing the previous hex output + pin.
 * This is a PBKDF2-like stretching without a HMAC — sufficient for Phase 0
 * device-local PIN; upgrade to real PBKDF2 in Phase 1.
 */
async function hashPin(plain: string, salt: string): Promise<string> {
  let value = salt + plain;

  if (Platform.OS === 'web' && typeof crypto !== 'undefined' && crypto.subtle) {
    // Web Crypto: ITERATIONS rounds of SHA-256
    const enc = new TextEncoder();
    for (let i = 0; i < ITERATIONS; i++) {
      const buf = await crypto.subtle.digest('SHA-256', enc.encode(value));
      value = Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
    return value;
  }

  // Native: expo-crypto
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const Crypto = require('expo-crypto') as typeof import('expo-crypto');
  for (let i = 0; i < ITERATIONS; i++) {
    value = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      value,
    );
  }
  return value;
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
  /** Verify a candidate PIN against the stored hash. */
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
        const salt = randomHex32();
        const digest = await hashPin(plain, salt);
        set({ _stored: `${salt}:${digest}` });
      },

      verifyPin: async (plain: string): Promise<boolean> => {
        const stored = get()._stored;
        if (!stored) return false;
        const colonIdx = stored.indexOf(':');
        if (colonIdx === -1) return false;
        const salt = stored.slice(0, colonIdx);
        const expected = stored.slice(colonIdx + 1);
        const candidate = await hashPin(plain, salt);
        return candidate === expected;
      },

      clearPin: () => set({ _stored: null }),
    }),
    {
      name: 'go.pin',
      storage: createJSONStorage(() => secureStorage),
    },
  ),
);
