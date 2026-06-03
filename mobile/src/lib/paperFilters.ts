/**
 * PP01 — Paper filtering (pure, client-side over the fetched list)
 *
 * The PubMed esummary feed (see pubmed.ts → PubMedPaper) gives us:
 *   title, authors, journal, year, source, doi, impactFactor.
 * There is NO publication-type field and NO abstract. So study-type filtering
 * is a *coarse, informational* heuristic derived from the title text only
 * (e.g. titles containing "randomized" / "meta-analysis" / "systematic review").
 * It is descriptive metadata classification — not a clinical claim. Papers whose
 * type cannot be inferred are kept under 'all' and excluded from a specific type
 * filter rather than mislabeled.
 *
 * F250: no action verbs, no fabricated summaries. We only read existing fields.
 */

import type { RecommendedPaper } from './paperRecommendations';

// ---------------------------------------------------------------------------
// Filter dimensions
// ---------------------------------------------------------------------------

/** Recency window over the paper's publication year. */
export type RecencyFilter = 'all' | '1y' | '5y';

/**
 * Coarse study-type classification inferred from the title.
 * 'all' = no filter; the rest match a title-keyword signature.
 */
export type StudyTypeFilter = 'all' | 'rct' | 'meta' | 'review' | 'observational';

/** Derived (non-'all') study type, or null when nothing can be inferred. */
export type DetectedStudyType = Exclude<StudyTypeFilter, 'all'> | null;

export interface PaperFilters {
  recency: RecencyFilter;
  studyType: StudyTypeFilter;
  /** When true, keep only papers from highlighted/high-IF journals. */
  highIfOnly: boolean;
}

export const DEFAULT_PAPER_FILTERS: PaperFilters = {
  recency: 'all',
  studyType: 'all',
  highIfOnly: false,
};

/** IF at or above this counts as a "주요 저널" for the high-IF toggle. */
export const HIGH_IF_THRESHOLD = 10;

const RECENCY_WINDOW_YEARS: Record<Exclude<RecencyFilter, 'all'>, number> = {
  '1y': 1,
  '5y': 5,
};

// ---------------------------------------------------------------------------
// Study-type detection (title-keyword heuristic, ordered by specificity)
// ---------------------------------------------------------------------------

const STUDY_TYPE_PATTERNS: { type: Exclude<StudyTypeFilter, 'all'>; re: RegExp }[] = [
  // Meta-analysis is the most specific signal — check before generic "review".
  { type: 'meta', re: /\bmeta[-\s]?analy/i },
  {
    type: 'rct',
    re: /\brandomi[sz]ed\b|\bdouble[-\s]?blind\b|\bplacebo[-\s]?controlled\b|\bphase\s*(?:i{1,3}|[123])\s*trial\b/i,
  },
  { type: 'review', re: /\bsystematic review\b|\b(?:narrative |scoping )?review\b|\bguideline[s]?\b/i },
  {
    type: 'observational',
    re: /\bcohort\b|\bcase[-\s]?control\b|\bcross[-\s]?sectional\b|\bobservational\b|\bregistry\b|\bretrospective\b|\bprospective\b/i,
  },
];

/**
 * Infer a coarse study type from a paper title. Returns null when no signature
 * matches (the paper is then treated as untyped and only shown under 'all').
 */
export function detectStudyType(title: string | undefined | null): DetectedStudyType {
  if (!title) return null;
  for (const { type, re } of STUDY_TYPE_PATTERNS) {
    if (re.test(title)) return type;
  }
  return null;
}

// ---------------------------------------------------------------------------
// Predicates
// ---------------------------------------------------------------------------

function passesRecency(
  paper: RecommendedPaper,
  recency: RecencyFilter,
  nowYear: number,
): boolean {
  if (recency === 'all') return true;
  if (paper.year == null) return false;
  const windowYears = RECENCY_WINDOW_YEARS[recency];
  return paper.year >= nowYear - windowYears + 1;
}

function passesStudyType(
  paper: RecommendedPaper,
  studyType: StudyTypeFilter,
): boolean {
  if (studyType === 'all') return true;
  return detectStudyType(paper.title) === studyType;
}

function passesHighIf(paper: RecommendedPaper, highIfOnly: boolean): boolean {
  if (!highIfOnly) return true;
  return (paper.impactFactor ?? 0) >= HIGH_IF_THRESHOLD;
}

// ---------------------------------------------------------------------------
// Main filter
// ---------------------------------------------------------------------------

/**
 * Filter the fetched paper list client-side. Pure — returns a new array and
 * never mutates the input. With DEFAULT_PAPER_FILTERS the original list passes
 * through unchanged (order preserved).
 *
 * @param papers  Papers already fetched for the active specialty.
 * @param filters Active filter selection.
 * @param nowYear Current year for recency math (injectable for tests).
 */
export function filterPapers(
  papers: readonly RecommendedPaper[],
  filters: PaperFilters,
  nowYear: number = new Date().getFullYear(),
): RecommendedPaper[] {
  return papers.filter(
    (paper) =>
      passesRecency(paper, filters.recency, nowYear) &&
      passesStudyType(paper, filters.studyType) &&
      passesHighIf(paper, filters.highIfOnly),
  );
}

/** Korean label for a detected study type, for an informational chip. */
export function studyTypeLabelKo(type: DetectedStudyType): string | null {
  switch (type) {
    case 'rct':
      return 'RCT';
    case 'meta':
      return '메타분석';
    case 'review':
      return '리뷰';
    case 'observational':
      return '관찰연구';
    default:
      return null;
  }
}
