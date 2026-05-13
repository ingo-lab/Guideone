/**
 * Round 170 — symptomMatcher
 *
 * Pure function search engine for symptom → guideline matching.
 * No side effects, no I/O, no React dependencies.
 *
 * Algorithm:
 *   1. Normalize query to lowercase.
 *   2. Score each SymptomEntry by counting keyword substring matches.
 *      Longer keywords score higher (more specific signal).
 *   3. Return top MATCH_LIMIT entries sorted by score descending.
 *      Ties resolved by SYMPTOM_GUIDELINE_MAP insertion order.
 */

import {
  SYMPTOM_GUIDELINE_MAP,
  type SymptomEntry,
} from '@/data/symptomGuidelineMap';

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

/** Normalize a string to lowercase for case-insensitive comparison. */
function normalize(s: string): string {
  return s.toLowerCase().trim();
}

/**
 * Score a single entry against a normalized query string.
 * Returns 0 if no keywords match.
 */
function scoreEntry(entry: SymptomEntry, normalizedQuery: string): number {
  let score = 0;

  for (const kw of entry.keywords) {
    if (normalizedQuery.includes(normalize(kw))) {
      // Longer keywords are more specific — reward them proportionally.
      score += kw.length;
    }
  }

  // Bonus: symptomKo exact-contains match (helps Korean input).
  if (entry.symptomKo && normalizedQuery.includes(normalize(entry.symptomKo))) {
    score += entry.symptomKo.length * 2;
  }

  // Bonus: symptomEn exact-contains match.
  if (entry.symptomEn && normalizedQuery.includes(normalize(entry.symptomEn))) {
    score += entry.symptomEn.length;
  }

  return score;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/** Maximum results returned by matchSymptom. */
export const MATCH_LIMIT = 3;

/**
 * Match a free-text query against the symptom guideline catalog.
 *
 * @param query - Free-text input from the user (Korean or English).
 * @returns Top {@link MATCH_LIMIT} matching SymptomEntry objects, sorted by
 *          relevance descending. Returns an empty array for blank queries.
 */
export function matchSymptom(query: string): SymptomEntry[] {
  const trimmed = query.trim();
  if (trimmed.length === 0) return [];

  const normalizedQuery = normalize(trimmed);

  const scored = SYMPTOM_GUIDELINE_MAP.flatMap((entry) => {
    const s = scoreEntry(entry, normalizedQuery);
    return s > 0 ? [{ entry, score: s }] : [];
  });

  scored.sort((a, b) => b.score - a.score);

  return scored.slice(0, MATCH_LIMIT).map((r) => r.entry);
}
