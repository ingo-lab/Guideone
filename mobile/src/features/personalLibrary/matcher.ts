/**
 * Personal Library — Filename matcher (F011)
 *
 * Round 191 — pure function, no external deps.
 *
 * Strategies (priority order):
 *   1. Filename starts with catalog id → score 1.0
 *   2. Filename contains catalog id in brackets/dashes → score 0.95
 *   3. Bigram Jaccard similarity against title_ko / title_en
 *      with Korean stopword stripping
 *
 * Returns top 3 candidates with score ≥ 0.3, descending.
 *
 * F250 — no action verbs.
 */

import type { GuidelineIndexEntry, MatchCandidate } from './types';

// ---------------------------------------------------------------------------
// Korean stopwords — noise terms that appear in most guideline titles
// ---------------------------------------------------------------------------

const KO_STOPWORDS = new Set([
  '한국',
  '대한',
  '지침',
  '진료지침',
  '진료',
  '학회',
  '가이드라인',
  '임상',
  '의학회',
  '표준',
  '권고',
  '개정판',
  '개정',
  '제',
  '판',
  '년',
  '도',
  '의',
  '및',
  '에',
  '을',
  '를',
  '이',
  '가',
  '과',
  '와',
  '으로',
  '로',
]);

// ---------------------------------------------------------------------------
// Bigram helpers
// ---------------------------------------------------------------------------

/** Return the set of character bigrams from a string. */
function bigrams(text: string): Set<string> {
  const result = new Set<string>();
  for (let i = 0; i < text.length - 1; i++) {
    result.add(text.slice(i, i + 2));
  }
  return result;
}

/** Jaccard similarity between two bigram sets. */
function jaccardBigram(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 && b.size === 0) return 1;
  if (a.size === 0 || b.size === 0) return 0;
  let intersectionCount = 0;
  for (const item of a) {
    if (b.has(item)) intersectionCount++;
  }
  const unionCount = a.size + b.size - intersectionCount;
  return intersectionCount / unionCount;
}

// ---------------------------------------------------------------------------
// Text normalisation
// ---------------------------------------------------------------------------

/** Normalise a string for comparison: lowercase, strip extension, separators, and year digits. */
function normalise(text: string): string {
  return text
    .toLowerCase()
    .replace(/\.pdf$/i, '')
    .replace(/[_\-()[\]{}]/g, ' ')
    .replace(/\b\d{4}\b/g, ' ') // remove 4-digit years (2022 etc.) — pure noise
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Strip Korean stopwords from a tokenised Korean string.
 * Splits on spaces/hyphens/underscores, filters stopwords,
 * returns the remaining tokens joined.
 */
function stripKoreanStopwords(text: string): string {
  return text
    .split(/[\s\-_]+/)
    .filter((tok) => tok.length > 0 && !KO_STOPWORDS.has(tok))
    .join(' ');
}

// ---------------------------------------------------------------------------
// ID presence checks
// ---------------------------------------------------------------------------

/**
 * Check if filename starts with the catalog id (case-insensitive).
 * E.g. "C01_..." → matches id "C01" → score 1.0
 */
function startsWithId(normFilename: string, id: string): boolean {
  const lId = id.toLowerCase();
  return (
    normFilename.startsWith(lId + ' ') ||
    normFilename.startsWith(lId + '_') ||
    normFilename.startsWith(lId + '-') ||
    normFilename === lId
  );
}

/**
 * Check if filename contains id surrounded by word-boundary-like chars.
 * Handles patterns like "...(C01)..." or "...-C01-..." → score 0.95
 */
function containsId(normFilename: string, id: string): boolean {
  const lId = id.toLowerCase();
  const escaped = lId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(
    `(^|[\\s_\\-\\[\\(])${escaped}([\\s_\\-\\]\\)]|$)`,
    'i',
  );
  return pattern.test(normFilename);
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

const MIN_SCORE = 0.3;
const MAX_RESULTS = 3;

/**
 * Match a PDF filename against the guidelines catalog.
 *
 * @param filename - Original filename string (e.g. "C01_심부전진료지침2022.pdf")
 * @param catalog  - Array of GuidelineIndexEntry from the 665-entry catalog
 * @returns Top 3 MatchCandidates with score >= 0.3, descending by score.
 *          Returns [] when no candidate qualifies.
 */
export function matchFilenameToGuidelines(
  filename: string,
  catalog: GuidelineIndexEntry[],
): MatchCandidate[] {
  const norm = normalise(filename);
  // Strip stopwords from the filename as well so that "대한 고혈압 진료지침"
  // yields the meaningful tokens ("고혈압") for bigram comparison.
  const normStripped = stripKoreanStopwords(norm);
  const normBigrams = bigrams(normStripped);

  const scored: MatchCandidate[] = catalog.map((entry) => {
    let score = 0;

    // Strategy 1: filename starts with catalog id
    if (startsWithId(norm, entry.id)) {
      score = 1.0;
    }
    // Strategy 2: filename contains id in brackets/dashes
    else if (containsId(norm, entry.id)) {
      score = 0.95;
    }
    // Strategy 3: bigram Jaccard against title_ko and title_en
    else {
      const koStripped = stripKoreanStopwords(normalise(entry.title_ko ?? ''));
      const koBigrams = bigrams(koStripped);
      const koScore = jaccardBigram(normBigrams, koBigrams);

      let enScore = 0;
      if (entry.title_en) {
        const enNorm = normalise(entry.title_en);
        const enBigrams = bigrams(enNorm);
        enScore = jaccardBigram(normBigrams, enBigrams);
      }

      score = Math.max(koScore, enScore);
    }

    return {
      guidelineId: entry.id,
      titleKo: entry.title_ko ?? '',
      titleEn: entry.title_en ?? '',
      score,
    };
  });

  return scored
    .filter((c) => c.score >= MIN_SCORE)
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_RESULTS);
}
