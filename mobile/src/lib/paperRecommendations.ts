/**
 * PP01 — Paper Recommendations Service
 *
 * Builds PubMed queries from specialty MeSH terms and returns enriched
 * RecommendedPaper records with Korean relevance reasons.
 *
 * Uses the existing searchPubMed() client — no new fetch logic.
 * Date window: recent 3 months by default (minDateMs / maxDateMs calculated
 * from the current date, then mapped to recentYears=1 as a proxy because
 * PubMed E-utilities [dp] field only accepts full years).
 *
 * F250: relevanceReason is descriptive / informational — no action verbs.
 */

import { getMeshMapping } from '@/data/specialtyMeshTerms';
import { searchPubMed, type PubMedPaper } from './pubmed';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface RecommendedPaper extends PubMedPaper {
  /** Korean explanation of why this paper was included */
  relevanceReason: string;
  /** PP01 specialty code the paper belongs to */
  specialtyCode: string;
}

export interface GetRecommendedPapersOptions {
  /**
   * Filter to papers from the last N months.
   * Converted to a year range for the PubMed [dp] filter.
   * Default: 3.
   */
  recentMonths?: number;
  /** Max papers to return. Default: 10. */
  limit?: number;
}

// ---------------------------------------------------------------------------
// Segment → specialty code mapping
// ---------------------------------------------------------------------------

/**
 * Maps auth.user.segment values and DepartmentCode values to PP01 specialty
 * codes. Returns 'im' (내과) as a safe default for unmapped segments.
 */
export function segmentToSpecialtyCode(segment: string | undefined): string {
  switch (segment) {
    case 'er':
      return 'er';
    case 'im':
      return 'im';
    case 'sx':
      return 'sx';
    case 'peds':
      return 'peds';
    case 'obgy':
      return 'obgy';
    case 'psych':
      return 'psych';
    case 'neuro':
    case 'neurology':
      return 'neuro';
    case 'ortho':
    case 'orthopedics':
      return 'ortho';
    case 'anesth':
    case 'anes':
      return 'anes';
    // Non-specialty segments fall back to 내과 as a broad default
    case 'intern':
    case 'r1':
    case 'r2':
    case 'r3':
    case 'r4':
    case 'attending':
    case 'fellow':
    case 'student':
    case 'researcher':
    case 'private':
    default:
      return 'im';
  }
}

// ---------------------------------------------------------------------------
// Year range helper
// ---------------------------------------------------------------------------

/**
 * Converts a "recent N months" window to a {from, to} year range.
 * PubMed [dp] only supports full-year granularity, so we span from
 * (current year - floor(months/12)) to (current year).
 */
function monthsToYearRange(recentMonths: number): { from: number; to: number } {
  const now = new Date();
  const cutoff = new Date(now);
  cutoff.setMonth(cutoff.getMonth() - recentMonths);
  const from = cutoff.getFullYear();
  const to = now.getFullYear();
  return { from, to };
}

// ---------------------------------------------------------------------------
// Relevance reason builder
// ---------------------------------------------------------------------------

/**
 * Builds a Korean relevance-reason string for a paper.
 * Pattern: "<분과> 최신 문헌 — <Journal> <Year>"
 * F250: descriptive noun phrases only, no action verbs.
 */
function buildRelevanceReason(
  paper: PubMedPaper,
  nameKo: string,
  journalFilters: string[],
): string {
  const journalLabel = paper.journal || '';
  const yearLabel = paper.year ? String(paper.year) : '';

  const isHighlightedJournal = journalFilters.some(
    (j) => j.toLowerCase() === journalLabel.toLowerCase(),
  );

  const suffix = isHighlightedJournal
    ? `${journalLabel}${yearLabel ? ` ${yearLabel}` : ''} (주요 저널)`
    : journalLabel
      ? `${journalLabel}${yearLabel ? ` ${yearLabel}` : ''}`
      : yearLabel;

  return `${nameKo} 최신 문헌${suffix ? ` — ${suffix}` : ''}`;
}

// ---------------------------------------------------------------------------
// Main export
// ---------------------------------------------------------------------------

/**
 * Fetch recommended papers for a given specialty code.
 *
 * @param specialtyCode - One of the PP01 codes: im, sx, peds, obgy, er, psych, neuro, ortho, anes
 * @param options - { recentMonths?, limit? }
 * @param signal - AbortSignal for cancellation (e.g. from useQuery)
 * @returns Array of RecommendedPaper. Returns [] on network failure.
 */
export async function getRecommendedPapers(
  specialtyCode: string,
  options?: GetRecommendedPapersOptions,
  signal?: AbortSignal,
): Promise<RecommendedPaper[]> {
  const mapping = getMeshMapping(specialtyCode);
  if (!mapping) return [];

  const recentMonths = options?.recentMonths ?? 3;
  const limit = options?.limit ?? 10;

  // Build OR-joined MeSH term query
  const meshQuery = mapping.meshTerms
    .map((t) => `"${t}"[MeSH Terms]`)
    .join(' OR ');

  const { from, to } = monthsToYearRange(recentMonths);

  try {
    const papers = await searchPubMed(
      {
        term: `(${meshQuery})`,
        retmax: limit,
        from,
        to,
        sort: 'pub_date',
      },
      signal,
    );

    return papers.map((paper) => ({
      ...paper,
      relevanceReason: buildRelevanceReason(
        paper,
        mapping.nameKo,
        mapping.journalFilters,
      ),
      specialtyCode,
    }));
  } catch (error) {
    // Propagate AbortError so useQuery can handle cancellation cleanly
    if (error instanceof Error && error.name === 'AbortError') {
      throw error;
    }
    // All other network failures return empty array — screen shows empty state
    return [];
  }
}
