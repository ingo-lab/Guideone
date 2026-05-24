/**
 * guidelineRevision.ts — R195
 *
 * Helper functions for F080: "가이드라인 개정 알림 + Recently Changed 배지".
 *
 * Rules:
 *  - "최근 개정" = published_date OR last_revised_date within 6 months of now.
 *  - Whichever date is MORE RECENT takes precedence.
 *  - If neither field is present → not recently changed.
 *  - All comparisons are pure (accept optional nowMs for deterministic tests).
 *
 * Copyright safety: no guideline body stored here — metadata only.
 */

import type { GuidelineIndexEntry } from './api';

/** 6 months in milliseconds */
const SIX_MONTHS_MS = 6 * 30 * 24 * 60 * 60 * 1000;

/**
 * Returns the most-recent revision timestamp (ms) for the given entry,
 * or null when neither published_date nor last_revised_date is available.
 */
function latestRevisionMs(entry: GuidelineIndexEntry): number | null {
  const candidates: number[] = [];

  if (entry.published_date) {
    const ms = Date.parse(entry.published_date);
    if (!Number.isNaN(ms)) candidates.push(ms);
  }

  if (entry.last_revised_date) {
    const ms = Date.parse(entry.last_revised_date);
    if (!Number.isNaN(ms)) candidates.push(ms);
  }

  if (candidates.length === 0) return null;
  return Math.max(...candidates);
}

/**
 * Returns true when the guideline was published or revised within 6 months
 * of `nowMs` (defaults to `Date.now()`).
 *
 * @param entry  - GuidelineIndexEntry (must include published_date or last_revised_date)
 * @param nowMs  - override for deterministic tests (ms since epoch)
 */
export function isRecentlyChanged(
  entry: GuidelineIndexEntry,
  nowMs?: number,
): boolean {
  const latest = latestRevisionMs(entry);
  if (latest === null) return false;

  const now = nowMs ?? Date.now();
  return now - latest <= SIX_MONTHS_MS && latest <= now;
}

/**
 * Returns the number of whole days since the most-recent revision, or null
 * when no date is available.
 *
 * @param entry  - GuidelineIndexEntry
 * @param nowMs  - override for deterministic tests (ms since epoch)
 */
export function daysSinceRevision(
  entry: GuidelineIndexEntry,
  nowMs?: number,
): number | null {
  const latest = latestRevisionMs(entry);
  if (latest === null) return null;

  const now = nowMs ?? Date.now();
  const diffMs = now - latest;
  if (diffMs < 0) return 0; // future dates treated as "today"

  return Math.floor(diffMs / (24 * 60 * 60 * 1000));
}
