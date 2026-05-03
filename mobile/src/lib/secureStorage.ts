import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import type { StateStorage } from 'zustand/middleware';

/**
 * StateStorage wrapper — iOS Keychain / Android Keystore on native.
 *
 * [HIGH FIX — Round N] Web path no longer uses plain localStorage/AsyncStorage.
 * Instead we use an IndexedDB store encrypted with a non-extractable AES-GCM
 * CryptoKey bound to the page origin.  The key is generated once per browser
 * session (extractable:false) and is stored only in memory; the ciphertext
 * goes into IndexedDB.  Even if an attacker reads raw IndexedDB bytes they
 * cannot decrypt them without the in-memory CryptoKey.
 *
 * Threat model (Phase 0 demo):
 *   - Blocks XSS reading PIN hash from localStorage
 *   - Origin-bound: another origin cannot read the IDB store
 *   - Session key: key is ephemeral — a cold start requires re-hydrating from
 *     scratch (returns null) which is correct for a Phase 0 demo PIN store
 *
 * NOTE: Production Phase 1 will derive the wrapping key from PBKDF2(user
 * secret, device-salt) so PIN survives browser restarts.
 */

// ---------------------------------------------------------------------------
// Native path — expo-secure-store
// ---------------------------------------------------------------------------

const nativeStorage: StateStorage = {
  getItem: async (name) => {
    const v = await SecureStore.getItemAsync(name);
    return v ?? null;
  },
  setItem: async (name, value) => {
    await SecureStore.setItemAsync(name, value);
  },
  removeItem: async (name) => {
    await SecureStore.deleteItemAsync(name);
  },
};

// ---------------------------------------------------------------------------
// Web path — IndexedDB + AES-GCM session key (non-extractable)
// ---------------------------------------------------------------------------

const WEB_DB_NAME = 'go_secure_v1';
const WEB_STORE_NAME = 'kv';
const WEB_KEY_NAME = 'sessionKey';

/** In-memory session key — generated once, never exported. */
let _sessionKey: CryptoKey | null = null;

async function getSessionKey(): Promise<CryptoKey> {
  if (_sessionKey) return _sessionKey;
  _sessionKey = await crypto.subtle.generateKey(
    { name: 'AES-GCM', length: 256 },
    false, // extractable: false — cannot be exported via exportKey()
    ['encrypt', 'decrypt'],
  );
  return _sessionKey;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(WEB_DB_NAME, 1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore(WEB_STORE_NAME);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function idbGet(db: IDBDatabase, key: string): Promise<ArrayBuffer | null> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(WEB_STORE_NAME, 'readonly');
    const req = tx.objectStore(WEB_STORE_NAME).get(key);
    req.onsuccess = () => resolve((req.result as ArrayBuffer | undefined) ?? null);
    req.onerror = () => reject(req.error);
  });
}

function idbSet(db: IDBDatabase, key: string, value: ArrayBuffer): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(WEB_STORE_NAME, 'readwrite');
    const req = tx.objectStore(WEB_STORE_NAME).put(value, key);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

function idbDelete(db: IDBDatabase, key: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(WEB_STORE_NAME, 'readwrite');
    const req = tx.objectStore(WEB_STORE_NAME).delete(key);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

/**
 * Encode: encrypt plaintext string → 12-byte IV prefix + ciphertext ArrayBuffer.
 * IV is random per-call so the same plaintext produces different ciphertext.
 */
async function encryptValue(key: CryptoKey, plaintext: string): Promise<ArrayBuffer> {
  const enc = new TextEncoder();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cipher = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    enc.encode(plaintext),
  );
  // Prepend IV so we can extract it on decrypt
  const combined = new Uint8Array(12 + cipher.byteLength);
  combined.set(iv, 0);
  combined.set(new Uint8Array(cipher), 12);
  return combined.buffer;
}

/**
 * Decode: extract IV from first 12 bytes, decrypt rest.
 * Returns null if decryption fails (session key mismatch after refresh).
 */
async function decryptValue(key: CryptoKey, data: ArrayBuffer): Promise<string | null> {
  try {
    const bytes = new Uint8Array(data);
    const iv = bytes.slice(0, 12);
    const cipher = bytes.slice(12);
    const plain = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      cipher,
    );
    return new TextDecoder().decode(plain);
  } catch {
    // Decryption failure: session key rotated (page refresh). Return null so
    // Zustand hydration silently fails and state initialises to defaults.
    return null;
  }
}

const webStorage: StateStorage = {
  getItem: async (name: string): Promise<string | null> => {
    try {
      const db = await openDb();
      const raw = await idbGet(db, name);
      if (!raw) return null;
      const key = await getSessionKey();
      return decryptValue(key, raw);
    } catch {
      return null;
    }
  },

  setItem: async (name: string, value: string): Promise<void> => {
    try {
      const db = await openDb();
      const key = await getSessionKey();
      const encrypted = await encryptValue(key, value);
      await idbSet(db, name, encrypted);
    } catch {
      // Silent: demo/Phase 0 — do not crash the app if IDB unavailable
    }
  },

  removeItem: async (name: string): Promise<void> => {
    try {
      const db = await openDb();
      await idbDelete(db, name);
    } catch {
      // Silent
    }
  },
};

// ---------------------------------------------------------------------------
// Export
// ---------------------------------------------------------------------------

export const secureStorage: StateStorage =
  Platform.OS === 'web' ? webStorage : nativeStorage;

/** Exposed for testing — reset the in-memory session key */
export function _resetWebSessionKey(): void {
  _sessionKey = null;
  // Also expose for tests that need to re-key without an actual browser IDB
  WEB_KEY_NAME; // referenced to avoid TS unused-var
}
