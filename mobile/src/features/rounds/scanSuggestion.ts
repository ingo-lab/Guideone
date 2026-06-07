/**
 * Round 215 — Rounds chart-scan → alias-only suggestion.
 *
 * Pure logic that turns an anonymized EMR scan result (`AnonymizedMemo`) into a
 * SUGGESTED, PHI-zero `{ alias, diagnosis, room? }` for the rounds pending list.
 *
 * Hard guarantees:
 *  - The alias is built from NON-PHI tokens only: a diagnosis hashtag (derived
 *    from the structured `diagnosis` field key/value). It NEVER reads a name,
 *    RRN, MRN, or free-text PHI.
 *  - The output is a *suggestion*. The scan screen renders it in editable
 *    TextInputs and re-runs `isPhiSafeAlias` before any write. This module does
 *    not store anything.
 *  - F250: no action verbs. Only informational phrasing.
 *
 * The param round-trip helpers (`encodeScanParams` / `decodeScanParams`) keep
 * the start-screen handoff string-safe for expo-router params.
 *
 * @module features/rounds/scanSuggestion
 */

import type { AnonymizedMemo, EMRField } from '@/features/emr-vision';
import { isPhiSafeAlias } from './aliasGuard';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ScanSuggestion {
  /** PHI-safe alias built from a diagnosis tag (or neutral fallback). */
  alias: string;
  /** Diagnosis label derived from the diagnosis field, or a safe fallback. */
  diagnosis: string;
  /** Room number (digits only) when one was supplied; otherwise empty. */
  room: string;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Fallback diagnosis label when no diagnosis field is present (F250-safe). */
export const SCAN_DIAGNOSIS_FALLBACK = '진단 미설정';

/** Neutral, non-identifying alias used when no diagnosis token can be derived. */
export const SCAN_ALIAS_FALLBACK = '차트';

/** Max length kept for a derived diagnosis label (avoids long-hangul PHI risk). */
const MAX_DIAGNOSIS_LEN = 24;

/** Max length for the diagnosis hashtag token inside the alias. */
const MAX_TAG_LEN = 16;

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

/**
 * Picks the diagnosis field (if any) from the structured EMR fields.
 * Only the structured `diagnosis` kind is consulted — never free text.
 */
function findDiagnosisField(fields: readonly EMRField[]): EMRField | undefined {
  return fields.find((f) => f.kind === 'diagnosis');
}

/**
 * Derives a human-readable diagnosis label from the diagnosis field.
 * Prefers the `key` (e.g. "HTN") and appends the `value` (e.g. ICD "I10")
 * only when it adds signal. Falls back to the safe placeholder.
 */
function deriveDiagnosisLabel(field: EMRField | undefined): string {
  if (!field) return SCAN_DIAGNOSIS_FALLBACK;
  const key = (field.key ?? '').trim();
  const value = (field.value ?? '').trim();
  const label =
    key && value && key !== value ? `${key} (${value})` : key || value;
  const trimmed = label.slice(0, MAX_DIAGNOSIS_LEN).trim();
  return trimmed.length > 0 ? trimmed : SCAN_DIAGNOSIS_FALLBACK;
}

/**
 * Builds a hashtag token for the alias from the diagnosis field.
 * Uses the diagnosis `key` (short clinical abbreviation) when available, else a
 * sanitized slice of the value. Strips spaces/# so the alias stays compact.
 */
function deriveDiagnosisTag(field: EMRField | undefined): string {
  if (!field) return '';
  const base = (field.key || field.value || '').trim();
  if (!base) return '';
  // Keep alphanumerics + Hangul; drop separators/punctuation.
  const cleaned = base.replace(/[^0-9A-Za-z가-힣]/g, '').slice(0, MAX_TAG_LEN);
  return cleaned ? `#${cleaned}` : '';
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Derives a PHI-safe `{ alias, diagnosis, room }` suggestion from an anonymized
 * scan result.
 *
 * Alias derivation rule (deterministic, name-free):
 *   1. Start with the diagnosis hashtag token (e.g. "#HTN") when a diagnosis
 *      field exists.
 *   2. If no diagnosis token is available, fall back to a fixed neutral marker
 *      ("차트") so the alias is never empty (still PHI-safe).
 *   3. The final alias is the diagnosis tag alone — a deliberately minimal,
 *      non-identifying string the clinician then edits (e.g. adds bed number).
 *
 * Room stays empty: ward/room values are redacted upstream (MaskedFieldKind
 * 'ward'), so there is no PHI-safe room to recover from the anonymized memo.
 * The clinician fills it in manually on the suggestion screen.
 *
 * The returned alias is guaranteed to pass `isPhiSafeAlias`; if a derived value
 * unexpectedly fails the guard, it is replaced with the safe fallback.
 */
export function deriveScanSuggestion(memo: AnonymizedMemo): ScanSuggestion {
  const dxField = findDiagnosisField(memo.fields);
  const diagnosis = deriveDiagnosisLabel(dxField);

  const tag = deriveDiagnosisTag(dxField);
  const aliasCandidate = tag || SCAN_ALIAS_FALLBACK;

  // Defence-in-depth: the candidate is built from non-PHI tokens, but verify.
  const alias = isPhiSafeAlias(aliasCandidate) ? aliasCandidate : SCAN_ALIAS_FALLBACK;

  return { alias, diagnosis, room: '' };
}

// ---------------------------------------------------------------------------
// Param round-trip (expo-router string params)
// ---------------------------------------------------------------------------

/**
 * Encodes a confirmed suggestion into string params for `router.replace`.
 * All values are strings (expo-router params are string | string[]).
 */
export function encodeScanParams(s: ScanSuggestion): {
  scannedAlias: string;
  scannedDiagnosis: string;
  scannedRoom: string;
} {
  return {
    scannedAlias: s.alias,
    scannedDiagnosis: s.diagnosis,
    scannedRoom: s.room,
  };
}

/**
 * Decodes incoming start-screen params back into a `ScanSuggestion`, or returns
 * null when no scan payload is present.
 *
 * Tolerant of expo-router's `string | string[] | undefined` shape: arrays are
 * collapsed to their first element. A missing/blank `scannedAlias` means "no
 * scan handoff".
 */
export function decodeScanParams(params: {
  scannedAlias?: string | string[];
  scannedDiagnosis?: string | string[];
  scannedRoom?: string | string[];
}): ScanSuggestion | null {
  const alias = firstParam(params.scannedAlias).trim();
  if (!alias) return null;
  return {
    alias,
    diagnosis:
      firstParam(params.scannedDiagnosis).trim() || SCAN_DIAGNOSIS_FALLBACK,
    room: firstParam(params.scannedRoom).trim(),
  };
}

function firstParam(v: string | string[] | undefined): string {
  if (Array.isArray(v)) return v[0] ?? '';
  return v ?? '';
}
