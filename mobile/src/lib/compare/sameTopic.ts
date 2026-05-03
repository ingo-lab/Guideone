/**
 * sameTopic — Pattern B sibling detection.
 *
 * Finds comparison candidates for a given guideline: same specialty, ≥1
 * ICD-10 code overlap, and either a different region OR ≥2 years apart.
 *
 * Algorithm (pure functions, no I/O):
 *   1. Filter by same specialty string (exact match).
 *   2. Filter by ICD-10 intersection ≥ 1 OR keywords_ko intersection ≥ 2
 *      (fallback for guidelines that lack icd10_codes).
 *   3. Filter: different region OR |year_delta| ≥ 2.
 *   4. Exclude self, archived entries, and exact same society+year combos.
 *   5. Sort by recency (latest year first), take up to MAX_SIBLINGS = 5.
 *
 * No fabrication: only uses structured fields already in GuidelineIndexEntry.
 *
 * Server component: no — pure utility, no RN primitives.
 */

import type { GuidelineIndexEntry } from '@/lib/api';

const MAX_SIBLINGS = 5;

// ─── helpers ─────────────────────────────────────────────────────────────────

function icdSet(g: GuidelineIndexEntry): Set<string> {
  return new Set(g.icd10_codes ?? []);
}

function icdOverlap(a: GuidelineIndexEntry, b: GuidelineIndexEntry): number {
  const sa = icdSet(a);
  if (sa.size === 0) return 0;
  let count = 0;
  for (const code of b.icd10_codes ?? []) {
    if (sa.has(code)) count++;
  }
  return count;
}

function keywordOverlap(a: GuidelineIndexEntry, b: GuidelineIndexEntry): number {
  const ka = new Set(a.keywords_ko ?? []);
  if (ka.size === 0) return 0;
  let count = 0;
  for (const kw of b.keywords_ko ?? []) {
    if (ka.has(kw)) count++;
  }
  return count;
}

// ─── main export ─────────────────────────────────────────────────────────────

/**
 * Returns up to 5 sibling guidelines for `target` sorted by recency.
 *
 * Match criteria (all must pass):
 *   - same `specialty`
 *   - ICD-10 overlap ≥ 1 OR keywords_ko overlap ≥ 2
 *   - different region OR |year − target.year| ≥ 2
 *   - not the same guideline (id !== target.id)
 *   - not archived (version_status !== 'archived')
 *
 * @example
 * // C01 (KSH HTN 2022, kr, I10/I11/I12) → should return ACC/AHA HTN, NICE, JSH
 * findSiblings(c01, allGuidelines)
 * // INT_C05 (ESC HF 2023) → should return ACC HF 2022, KSC HF 2022
 */
export function findSiblings(
  target: GuidelineIndexEntry,
  all: GuidelineIndexEntry[],
): GuidelineIndexEntry[] {
  const candidates: GuidelineIndexEntry[] = [];

  for (const g of all) {
    // exclude self
    if (g.id === target.id) continue;

    // exclude archived versions
    if (g.version_status === 'archived') continue;

    // must share specialty
    if (g.specialty !== target.specialty) continue;

    // must have content similarity
    const icd = icdOverlap(target, g);
    const kw = keywordOverlap(target, g);
    if (icd === 0 && kw < 2) continue;

    // must differ in region or year (otherwise it's the same guideline reissued)
    const sameRegion = g.region === target.region;
    const yearDelta = Math.abs((g.publication_year ?? 0) - (target.publication_year ?? 0));
    if (sameRegion && yearDelta < 2) continue;

    candidates.push(g);
  }

  // sort by recency desc, then by ICD overlap desc as tiebreaker
  candidates.sort((a, b) => {
    const yearDiff = (b.publication_year ?? 0) - (a.publication_year ?? 0);
    if (yearDiff !== 0) return yearDiff;
    return icdOverlap(target, b) - icdOverlap(target, a);
  });

  return candidates.slice(0, MAX_SIBLINGS);
}

// ─── URL helpers ─────────────────────────────────────────────────────────────

/**
 * Builds the /compare route URL for up to 3 guideline IDs.
 * IDs are comma-joined — matches the route `?ids=C01,INT_ACC01,INT_NICE01`.
 */
export function buildCompareUrl(ids: string[]): string {
  const unique = Array.from(new Set(ids)).slice(0, 3);
  return `/compare?ids=${encodeURIComponent(unique.join(','))}`;
}
