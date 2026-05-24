/**
 * Personal Library — Core types (F011)
 *
 * Round 191 — local PDF import + in-app viewer.
 *
 * Copyright safety: PDFs reside only on the user's device.
 * We never upload to backend, never share between users,
 * and never read PDF content — only display via PdfViewer.
 *
 * F250 compliant — no action verbs in string literals.
 */

/**
 * Confidence level for the filename→catalog match.
 *   'exact'  — filename starts with catalog id (score 1.0)
 *   'fuzzy'  — bigram Jaccard similarity ≥ 0.3 against title
 *   'manual' — user selected the match themselves via search
 */
export type MatchConfidence = 'manual' | 'exact' | 'fuzzy';

/**
 * Single entry in the user's personal PDF library.
 * Stored via Zustand + secureStorage, never uploaded.
 */
export interface LibraryEntry {
  /** UUID — primary key */
  id: string;
  /**
   * Linked catalog guideline id (e.g. "C01").
   * null when the user skipped matching (unmatched bucket).
   */
  guidelineId: string | null;
  /** Original filename as picked by DocumentPicker */
  filename: string;
  /** file:// URI inside documentDirectory/library/ */
  localUri: string;
  /** File size in bytes */
  fileSize: number;
  /** Unix timestamp (ms) when the entry was added */
  addedAt: number;
  /** Unix timestamp (ms) when the viewer was last opened; null if never */
  lastOpenedAt: number | null;
  /** How the guidelineId was determined */
  matchConfidence: MatchConfidence;
}

/**
 * Candidate returned by the filename matcher.
 * Top 3 ranked by score 0..1 (descending).
 */
export interface MatchCandidate {
  guidelineId: string;
  /** Korean title from the catalog */
  titleKo: string;
  /** English title from the catalog (may be empty) */
  titleEn: string;
  /** Match score 0.0 – 1.0 */
  score: number;
}

/**
 * Minimal catalog entry shape used by the matcher.
 * Mirrors the structure of content/samples/guidelines-index.json items.
 */
export interface GuidelineIndexEntry {
  id: string;
  title_ko: string;
  title_en?: string;
  specialty_ko?: string;
  specialty_en?: string;
}
