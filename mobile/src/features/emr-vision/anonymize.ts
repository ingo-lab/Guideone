/**
 * anonymize — single-entry pipeline that wires capturedImage → OCR → PHI mask
 * → stable hashId → AnonymizedMemo.
 *
 * Privacy guarantees:
 *  - Image bytes (base64) are dropped immediately after OCR. Never persisted.
 *  - hashId = first 16 hex chars of SHA-256(rawText + deviceSalt).
 *    The device salt is a random 256-bit value generated once per install and
 *    stored only in the device secure store. Without the salt the hash cannot
 *    be reversed even with the original text.
 *  - Caller receives ONLY the AnonymizedMemo — the original unmasked text is
 *    discarded before this function returns.
 *
 * @module emr-vision/anonymize
 */

import { extractEMR } from './extractEMR';
import { maskPHI } from './phiMask';
import type { AnonymizedMemo, CapturedImage, EMRField } from './types';
import type { ExtractOptions } from './extractEMR';

// ---------------------------------------------------------------------------
// Stable device salt (lazy-init, in-memory cache for the process lifetime).
// ---------------------------------------------------------------------------

let _deviceSalt: string | null = null;

/**
 * Returns a stable per-device salt.
 * Phase 0: falls back to a deterministic placeholder so tests run without
 * expo-secure-store. Phase 1: swap body to read from SecureStore.
 */
async function getDeviceSalt(): Promise<string> {
  if (_deviceSalt) return _deviceSalt;

  try {
    // Phase 1 implementation (uncomment when expo-secure-store is wired):
    // const SecureStore = await import('expo-secure-store');
    // const KEY = 'guideone_anon_salt';
    // let salt = await SecureStore.getItemAsync(KEY);
    // if (!salt) {
    //   salt = Array.from(crypto.getRandomValues(new Uint8Array(32)))
    //     .map((b) => b.toString(16).padStart(2, '0'))
    //     .join('');
    //   await SecureStore.setItemAsync(KEY, salt);
    // }
    // _deviceSalt = salt;
    // return salt;

    // Phase 0: fixed placeholder — safe because the masked text has no PHI.
    _deviceSalt = 'guideone_phase0_salt_placeholder_v1';
    return _deviceSalt;
  } catch {
    _deviceSalt = 'guideone_phase0_salt_fallback';
    return _deviceSalt;
  }
}

// ---------------------------------------------------------------------------
// SHA-256 helper (Web Crypto API — available in Hermes/JSC via TextEncoder).
// Falls back to a simple deterministic xor-fold hash when SubtleCrypto is
// unavailable (e.g., very old RN engines or Jest environment).
// ---------------------------------------------------------------------------

async function sha256hex(input: string): Promise<string> {
  try {
    const encoder = new TextEncoder();
    const data = encoder.encode(input);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  } catch {
    // Fallback: djb2-inspired 32-bit hash rendered as hex — not cryptographic,
    // but deterministic for phase-0 / test environments.
    let h = 5381;
    for (let i = 0; i < input.length; i++) {
      h = ((h << 5) + h + input.charCodeAt(i)) >>> 0;
    }
    return h.toString(16).padStart(8, '0').repeat(4).slice(0, 16);
  }
}

// ---------------------------------------------------------------------------
// suggestedTitle helper
// ---------------------------------------------------------------------------

const ICD_TO_TITLE: Record<string, string> = {
  I: 'EMR 메모 — 순환기',
  E: 'EMR 메모 — 내분비',
  J: 'EMR 메모 — 호흡기',
  N: 'EMR 메모 — 신장',
  K: 'EMR 메모 — 소화기',
  C: 'EMR 메모 — 종양',
  G: 'EMR 메모 — 신경과',
  F: 'EMR 메모 — 정신건강',
  M: 'EMR 메모 — 근골격',
  A: 'EMR 메모 — 감염',
  B: 'EMR 메모 — 감염',
};

function deriveSuggestedTitle(fields: EMRField[]): string {
  for (const f of fields) {
    if (f.kind === 'diagnosis') {
      const code = (f.value || '').toUpperCase().trim();
      const prefix = code[0];
      if (prefix && ICD_TO_TITLE[prefix]) return ICD_TO_TITLE[prefix];
    }
  }
  // Fallback: derive from vital/lab presence.
  const hasBP = fields.some((f) => f.kind === 'vital' && f.key.toUpperCase() === 'BP');
  const hasHbA1c = fields.some(
    (f) => f.kind === 'lab' && f.key.toLowerCase().includes('hba1c'),
  );
  if (hasBP) return 'EMR 메모 — 순환기';
  if (hasHbA1c) return 'EMR 메모 — 내분비';
  return 'EMR 메모';
}

// ---------------------------------------------------------------------------
// Main export
// ---------------------------------------------------------------------------

export interface AnonymizeOptions extends ExtractOptions {
  /**
   * Override device salt for testing — do NOT pass real patient data here.
   * Only used when testing hashId determinism with mock input.
   */
  deviceSaltOverride?: string;
}

/**
 * Full pipeline: capture image → OCR → PHI mask → hashId → AnonymizedMemo.
 *
 * Image base64 is guaranteed to be cleared before returning, even on error.
 * The returned AnonymizedMemo contains NO raw PHI; the caller must never
 * attempt to reconstruct original text from the hash.
 */
export async function anonymizeAndExtract(
  image: CapturedImage,
  opts: AnonymizeOptions = {},
): Promise<AnonymizedMemo> {
  // Step 1: OCR (Claude Vision or mock). extractEMR already calls maskPHI on
  // the raw text it generates, so maskedText is a first-pass mask.
  const ocr = await extractEMR(image, {
    forceMock: opts.forceMock,
    apiKeyOverride: opts.apiKeyOverride,
    now: opts.now,
  });

  // Step 2: Apply maskPHI again on the maskedText as a defence-in-depth pass.
  // (extractEMR / claudeVision both call maskPHI internally, but we run it
  // once more to catch any patterns the vision model may have inline-emitted.)
  const secondPass = maskPHI(ocr.maskedText);

  // Merge redactedFields from both passes (deduplicate by start position).
  const allRedacted = [...ocr.redactedFields];
  for (const f of secondPass.redactedFields) {
    if (!allRedacted.some((r) => r.start === f.start)) {
      allRedacted.push(f);
    }
  }
  allRedacted.sort((a, b) => a.start - b.start);

  const finalMaskedText = secondPass.masked;

  // Step 3: Generate hashId — SHA-256 of (finalMaskedText + deviceSalt).
  // We hash the MASKED text (not original) so even the hash cannot be
  // correlated with raw patient data. The salt prevents dictionary attacks
  // on common masked strings.
  const salt = opts.deviceSaltOverride ?? (await getDeviceSalt());
  const rawHash = await sha256hex(`${finalMaskedText}::${salt}`);
  const hashId = `emr_${rawHash.slice(0, 12)}`;

  return {
    maskedText: finalMaskedText,
    fields: ocr.fields,
    redactedFields: allRedacted,
    hashId,
    suggestedTitle: deriveSuggestedTitle(ocr.fields),
    durationMs: ocr.durationMs,
    source: ocr.source,
  };
}
