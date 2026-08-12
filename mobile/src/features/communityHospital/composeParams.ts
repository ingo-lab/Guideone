/**
 * composeParams — pure helpers for guideline-anchored compose routing.
 * Round 335 — parse URL params → compose mode + constants.
 *
 * No side effects. Importable from both screen and tests.
 */

import type { DivergenceKind, ThreadKind } from './types';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** CM03 — patient context axes for caveat threads. */
export const CAVEAT_AXES = [
  { key: 'elderly75', labelKo: '고령 75+', labelEn: '≥75 yo' },
  { key: 'underweight', labelKo: '저체중', labelEn: 'Underweight' },
  { key: 'ckd', labelKo: 'CKD/투석', labelEn: 'CKD/Dialysis' },
  { key: 'pregnancy', labelKo: '임신', labelEn: 'Pregnancy' },
  { key: 'pediatric', labelKo: '소아', labelEn: 'Pediatric' },
  { key: 'anticoag', labelKo: '항응고 병용', labelEn: 'Anticoagulant use' },
  { key: 'primary_care', labelKo: '1차의료 세팅', labelEn: 'Primary care setting' },
  { key: 'night_shift', labelKo: '야간/당직', labelEn: 'Night/On-call' },
] as const;

export type CaveatAxisKey = (typeof CAVEAT_AXES)[number]['key'];

/** Divergence chips for adaptation compose. */
export const DIVERGENCE_OPTIONS: ReadonlyArray<{
  key: DivergenceKind;
  labelKo: string;
  labelEn: string;
}> = [
  { key: 'aligned', labelKo: '지침과 일치', labelEn: 'Aligned' },
  { key: 'narrower', labelKo: '적용 범위 좁음', labelEn: 'Narrower scope' },
  { key: 'broader', labelKo: '적용 범위 넓음', labelEn: 'Broader scope' },
  { key: 'differs', labelKo: '내용 차이 있음', labelEn: 'Differs' },
  { key: 'unspecified', labelKo: '미지정', labelEn: 'Unspecified' },
];

// ---------------------------------------------------------------------------
// Mappings
// ---------------------------------------------------------------------------

/** Valid ThreadKind values. */
const THREAD_KINDS: ReadonlySet<string> = new Set([
  'discussion',
  'caveat',
  'case',
  'focus',
]);

/** Legacy CommunityNote kind → new ThreadKind. */
const LEGACY_KIND_MAP: Record<string, ThreadKind> = {
  tip: 'discussion',
  warning: 'caveat',
  experience: 'case',
  protocol: 'focus',
};

/**
 * Map a legacy CommunityNote kind (tip/warning/experience/protocol)
 * or an already-valid ThreadKind string to ThreadKind.
 * Falls back to 'discussion' for unknown values.
 */
export function mapLegacyKindToThreadKind(kind: string): ThreadKind {
  if (THREAD_KINDS.has(kind)) return kind as ThreadKind;
  return LEGACY_KIND_MAP[kind] ?? 'discussion';
}

// ---------------------------------------------------------------------------
// Mode parser
// ---------------------------------------------------------------------------

export type ComposeMode =
  | { mode: 'legacy' }
  | {
      mode: 'thread';
      guidelineId: string;
      pointKey: string | null;
      threadKind: ThreadKind;
    }
  | {
      mode: 'adaptation';
      guidelineId: string;
      pointKey: string | null;
    };

/** Raw URL search params passed to the compose screen. */
export interface RawComposeParams {
  category?: string;
  guidelineId?: string;
  pointKey?: string;
  type?: string;
  kind?: string;
}

/**
 * Parse raw URL search params from the compose screen into a typed mode.
 * Pure function — no side effects.
 *
 * Rules:
 *   - No guidelineId → legacy
 *   - guidelineId + type==='adaptation' → adaptation
 *   - guidelineId otherwise → thread (kind defaulting to 'discussion')
 */
export function parseComposeMode(params: RawComposeParams): ComposeMode {
  const { guidelineId, pointKey, type, kind } = params;

  if (!guidelineId) {
    return { mode: 'legacy' };
  }

  const normalizedPointKey =
    typeof pointKey === 'string' && pointKey.length > 0 ? pointKey : null;

  if (type === 'adaptation') {
    return {
      mode: 'adaptation',
      guidelineId,
      pointKey: normalizedPointKey,
    };
  }

  const threadKind: ThreadKind = kind
    ? mapLegacyKindToThreadKind(kind)
    : 'discussion';

  return {
    mode: 'thread',
    guidelineId,
    pointKey: normalizedPointKey,
    threadKind,
  };
}
