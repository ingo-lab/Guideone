/**
 * researchUpdates — pure selector for the 연구 탭 "학회 업데이트" section.
 *
 * Reuses GUIDELINE_UPDATES metadata (society + change summary + deep link).
 * Does NOT store guideline body text (0byte rule — metadata + link only).
 *
 * Research-relevant = 본문 개정('revised') 또는 신규('new') 항목.
 * 메타데이터-only errata('minor') 는 연구 동선에서 우선순위 낮으므로 제외.
 *
 * F250: 명사형 only.
 */

import type { UpdateEntry } from '@/stores/notifications';

/** Default number of entries surfaced on the research tab. */
export const RESEARCH_UPDATE_LIMIT = 4;

/** kinds surfaced to researchers (substantive changes only). */
const RESEARCH_RELEVANT_KINDS: ReadonlySet<UpdateEntry['kind']> = new Set([
  'revised',
  'new',
]);

/**
 * Pick the most recent research-relevant updates, newest first.
 *
 * @param updates source feed (e.g. GUIDELINE_UPDATES)
 * @param limit max entries to return (default RESEARCH_UPDATE_LIMIT)
 */
export function selectResearchUpdates(
  updates: readonly UpdateEntry[],
  limit: number = RESEARCH_UPDATE_LIMIT,
): UpdateEntry[] {
  return updates
    .filter((u) => RESEARCH_RELEVANT_KINDS.has(u.kind))
    .slice()
    .sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    )
    .slice(0, Math.max(0, limit));
}
