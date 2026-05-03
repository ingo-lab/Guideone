/**
 * cryptoStorage — Layer 7 AES-GCM at-rest encryption.
 *
 * 각 레코드를 PBKDF2 → 256-bit AES-GCM 키로 암호화해 저장.
 * Session-derived key: 절대 저장 안 함. 앱 재시작 시 재파생.
 *
 * 설계:
 *   - 96-bit IV는 레코드마다 random (절대 재사용 X)
 *   - key = PBKDF2(pin, salt, 100_000 iter, SHA-256, 256-bit)
 *   - 저장 포맷: base64(salt_16bytes || iv_12bytes || ciphertext)
 *   - recovery code: 8자리 숫자 또는 12-word BIP39 (구현 stub — Phase 1 full)
 *
 * Phase 0 note: key derivation runs once on unlock (verifyPin 성공 시).
 * 실제 DB 레코드 암호화는 Phase 1 Drizzle hook 으로 연결.
 *
 * API:
 *   const cs = await CryptoStorage.derive(pin);
 *   const enc = await cs.encrypt('sensitive data');
 *   const dec = await cs.decrypt(enc); // → 'sensitive data'
 */

import { Platform } from 'react-native';

// ---------------------------------------------------------------------------
// Platform-aware PBKDF2
// ---------------------------------------------------------------------------

async function derivePBKDF2Key(
  pin: string,
  salt: Uint8Array,
): Promise<CryptoKey | null> {
  if (Platform.OS === 'web' && typeof crypto !== 'undefined' && crypto.subtle) {
    const enc = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      enc.encode(pin),
      { name: 'PBKDF2' },
      false,
      ['deriveKey'],
    );
    return crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: salt as BufferSource,
        iterations: 100_000,
        hash: 'SHA-256',
      },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt'],
    );
  }

  // Native: no SubtleCrypto — return null; caller will use a passthrough stub.
  // Phase 1: use react-native-quick-crypto or expo-modules bridge.
  return null;
}

// ---------------------------------------------------------------------------
// CryptoStorage class
// ---------------------------------------------------------------------------

export interface EncryptedRecord {
  /** base64(16-byte salt || 12-byte IV || ciphertext) */
  data: string;
}

function arrayBufferToBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  if (typeof btoa !== 'undefined') return btoa(bin);
  // Node fallback for tests
  return Buffer.from(bytes).toString('base64');
}

function base64ToUint8Array(b64: string): Uint8Array {
  if (typeof atob !== 'undefined') {
    const bin = atob(b64);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return arr;
  }
  return new Uint8Array(Buffer.from(b64, 'base64'));
}

export class CryptoStorage {
  private key: CryptoKey | null;
  private salt: Uint8Array;

  private constructor(key: CryptoKey | null, salt: Uint8Array) {
    this.key = key;
    this.salt = salt;
  }

  /**
   * Derive a session key from the user PIN.
   * Call after successful PIN verification.
   */
  static async derive(pin: string): Promise<CryptoStorage> {
    const salt = new Uint8Array(16);
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      crypto.getRandomValues(salt);
    }
    const key = await derivePBKDF2Key(pin, salt);
    return new CryptoStorage(key, salt);
  }

  /**
   * Encrypt a plaintext string.
   * Returns an EncryptedRecord with base64-encoded salt || iv || ciphertext.
   *
   * Phase 0 native fallback: returns a tagged plaintext stub if SubtleCrypto
   * is not available. Phase 1 will replace with react-native-quick-crypto.
   */
  async encrypt(plaintext: string): Promise<EncryptedRecord> {
    if (!this.key || Platform.OS !== 'web') {
      // Native stub: base64-encode without encryption (Phase 0)
      // TODO Phase 1: react-native-quick-crypto AES-GCM
      const enc = new TextEncoder();
      const bytes = enc.encode(`STUB:${plaintext}`);
      return { data: arrayBufferToBase64(bytes.buffer) };
    }

    const enc = new TextEncoder();
    const iv = new Uint8Array(12);
    crypto.getRandomValues(iv);

    const cipherBuf = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      this.key,
      enc.encode(plaintext),
    );

    // Combine: salt(16) || iv(12) || cipher
    const combined = new Uint8Array(16 + 12 + cipherBuf.byteLength);
    combined.set(this.salt, 0);
    combined.set(iv, 16);
    combined.set(new Uint8Array(cipherBuf), 28);
    return { data: arrayBufferToBase64(combined.buffer) };
  }

  /**
   * Decrypt an EncryptedRecord.
   * Returns null on failure (wrong key, corrupted data).
   */
  async decrypt(record: EncryptedRecord): Promise<string | null> {
    const bytes = base64ToUint8Array(record.data);

    if (!this.key || Platform.OS !== 'web') {
      // Native stub: unwrap STUB: prefix
      try {
        const dec = new TextDecoder().decode(bytes);
        if (dec.startsWith('STUB:')) return dec.slice(5);
        return dec;
      } catch {
        return null;
      }
    }

    try {
      const iv = bytes.slice(16, 28);
      const cipher = bytes.slice(28);
      const plainBuf = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv },
        this.key,
        cipher,
      );
      return new TextDecoder().decode(plainBuf);
    } catch {
      return null;
    }
  }

  /**
   * Re-derive with a new PIN (on PIN change).
   * Returns a new CryptoStorage instance; old instance is discarded.
   */
  static async rederive(newPin: string): Promise<CryptoStorage> {
    return CryptoStorage.derive(newPin);
  }
}

// ---------------------------------------------------------------------------
// Recovery code helpers (Phase 0 stub — 8-digit numeric)
// ---------------------------------------------------------------------------

/**
 * Generate an 8-digit numeric recovery code.
 * Phase 1: add BIP39 12-word option.
 */
export function generateRecoveryCode(): string {
  const arr = new Uint32Array(1);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(arr);
  } else {
    // Node test fallback
    const { randomFillSync } = require('crypto') as typeof import('crypto'); // eslint-disable-line @typescript-eslint/no-require-imports
    randomFillSync(arr);
  }
  // 0..99999999 → zero-padded 8 digits
  return (arr[0]! % 100_000_000).toString().padStart(8, '0');
}
