/**
 * Federated Search Engine — GuideOne
 *
 * Searches across 6 channels in parallel from local in-memory data:
 *   guidelines / cards / scores / calculators / insurance / communityNotes
 *
 * Each channel has its own scorer that applies:
 *   - Substring match on title (exact > prefix > contains)
 *   - Korean synonym expansion (e.g. 심부전 → HF → heart failure)
 *   - ICD-10 code exact match (guidelines channel)
 *   - Society keyword match (guidelines channel)
 *
 * Results are memoized — same query string returns the cached object
 * on the next call (no setTimeout/debounce — debounce belongs in the UI layer).
 *
 * Performance target: < 50 ms for an index of ~100 guidelines + 63 calcs
 * + 3 scores + ~25 community notes + ~30 insurance cards.
 *
 * No network I/O — everything runs off registries and the stores passed in
 * by the caller. New data lands via `setIndex()`.
 */

import { COMMUNITY_NOTES, type CommunityNote } from '@/data/communityNotes';
import { ALL_CALC_DEFS } from '@/features/calc/registry';
import type { CalcDef } from '@/features/calc/types';
import { ALL_SCORE_DEFS } from '@/features/score/registry';
import type { ScoreDef } from '@/features/score/types';
import { synonymExpand } from '@/features/search/synonyms';
import type { CardDto, GuidelineIndexEntry, InsuranceDto } from '@/lib/api';

// ─── Result shapes ────────────────────────────────────────────────────────────

export interface GuidelineSearchResult {
  channel: 'guideline';
  id: string;
  titleKo: string;
  titleEn?: string;
  societyNameKo: string;
  specialty: string;
  publicationYear?: number;
  officialUrl: string;
  score: number;
}

export interface CardSearchResult {
  channel: 'card';
  id: string;
  titleKo: string;
  titleEn?: string;
  cardType: string;
  recommendation: string | null;
  guidelineId?: string;
  score: number;
}

export interface ScoreSearchResult {
  channel: 'score';
  id: string;
  titleKo: string;
  titleEn: string;
  categoryKo: string;
  description: string;
  score: number;
}

export interface CalcSearchResult {
  channel: 'calc';
  id: string;
  titleKo: string;
  titleEn: string;
  categoryKo: string;
  description: string;
  score: number;
}

export interface InsuranceSearchResult {
  channel: 'insurance';
  id: string;
  titleKo: string;
  titleEn?: string;
  coverageClass: string;
  ediCode?: string | null;
  kdcCode?: string | null;
  score: number;
}

export interface CommunityNoteSearchResult {
  channel: 'communityNote';
  id: string;
  bodyKo: string;
  segment: CommunityNote['segment'];
  kind: CommunityNote['kind'];
  department?: string;
  cardId?: string;
  guidelineId?: string;
  score: number;
}

export interface FederatedSearchResults {
  guidelines: GuidelineSearchResult[];
  cards: CardSearchResult[];
  scores: ScoreSearchResult[];
  calculators: CalcSearchResult[];
  insurance: InsuranceSearchResult[];
  communityNotes: CommunityNoteSearchResult[];
  totalCount: number;
  /** Elapsed time in ms for the search pass. */
  elapsedMs: number;
}

// ─── Index state ─────────────────────────────────────────────────────────────

interface IndexState {
  guidelines: GuidelineIndexEntry[];
  cards: CardDto[];
  insurance: InsuranceDto[];
  /** Always populated from static registries — no setter needed. */
  scores: ScoreDef[];
  calcs: CalcDef[];
  notes: CommunityNote[];
}

let _index: IndexState = {
  guidelines: [],
  cards: [],
  insurance: [],
  scores: ALL_SCORE_DEFS,
  calcs: ALL_CALC_DEFS,
  notes: COMMUNITY_NOTES,
};

/**
 * Call this whenever backend data arrives (cards + insurance + guidelinesIndex).
 * Scores, calcs, and community notes come from static registries and are
 * always available without a network round-trip.
 */
export function setFederatedIndex(input: {
  guidelines?: GuidelineIndexEntry[];
  cards?: CardDto[];
  insurance?: InsuranceDto[];
}) {
  _index = {
    ..._index,
    guidelines: input.guidelines ?? _index.guidelines,
    cards: input.cards ?? _index.cards,
    insurance: input.insurance ?? _index.insurance,
  };
  // Bust memoization whenever index changes.
  _lastQuery = '';
  _lastResult = null;
}

// ─── Memoization ─────────────────────────────────────────────────────────────

let _lastQuery = '';
let _lastResult: FederatedSearchResults | null = null;

// ─── Scoring helpers ─────────────────────────────────────────────────────────

/**
 * Build the set of normalized query tokens after synonym expansion.
 * e.g. "STEMI" → ["stemi", "st분절상승 심근경색", "st elevation mi"]
 */
function buildTokenSet(query: string): string[] {
  const rawTokens = query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
  const expanded = Array.from(new Set(rawTokens.flatMap(synonymExpand)));
  return expanded;
}

/**
 * Score a single text field against the token set.
 * Returns a score in [0, 100]:
 *   100 — exact normalized match (entire string equals a token)
 *    60 — starts-with match
 *    30 — contains match
 *     0 — no match
 *
 * Takes the maximum across all tokens (OR semantics).
 */
function scoreField(text: string | undefined | null, tokens: string[]): number {
  if (!text) return 0;
  const norm = text.toLowerCase();
  let best = 0;
  for (const tok of tokens) {
    if (norm === tok) { best = Math.max(best, 100); break; }
    if (norm.startsWith(tok) || tok.startsWith(norm)) { best = Math.max(best, 60); }
    else if (norm.includes(tok) || tok.includes(norm)) { best = Math.max(best, 30); }
  }
  return best;
}

/** Score an array of text fields, summing contributions with weights. */
function scoreWeighted(
  fields: Array<{ text: string | undefined | null; weight: number }>,
  tokens: string[],
): number {
  return fields.reduce((acc, { text, weight }) => acc + scoreField(text, tokens) * weight, 0);
}

// ─── Per-channel search functions ────────────────────────────────────────────

function searchGuidelines(tokens: string[]): GuidelineSearchResult[] {
  const results: GuidelineSearchResult[] = [];
  for (const g of _index.guidelines) {
    const bodyText = [
      g.specialty_ko,
      g.society.name_ko,
      ...(g.keywords_ko ?? []),
      ...(g.icd10_codes ?? []),
    ].join(' ');

    const s = scoreWeighted(
      [
        { text: g.title_ko, weight: 3 },
        { text: g.title_en, weight: 3 },
        { text: bodyText, weight: 1 },
        { text: g.specialty_ko, weight: 1.5 },
        { text: g.society.name_ko, weight: 1 },
      ],
      tokens,
    );
    if (s > 0) {
      results.push({
        channel: 'guideline',
        id: g.id,
        titleKo: g.title_ko,
        titleEn: g.title_en,
        societyNameKo: g.society.name_ko,
        specialty: g.specialty_ko,
        publicationYear: g.publication_year,
        officialUrl: g.official_url,
        score: s,
      });
    }
  }
  return results.sort((a, b) => b.score - a.score);
}

function searchCards(tokens: string[]): CardSearchResult[] {
  const results: CardSearchResult[] = [];
  for (const c of _index.cards) {
    const linkedText = [
      ...(c.linked_drugs ?? []),
      ...(c.linked_insurance_codes ?? []),
      ...(c.linked_scores ?? []),
    ].join(' ');

    const s = scoreWeighted(
      [
        { text: c.title_ko, weight: 3 },
        { text: c.title_en, weight: 3 },
        { text: c.card_type, weight: 1 },
        { text: linkedText, weight: 0.5 },
      ],
      tokens,
    );
    if (s > 0) {
      results.push({
        channel: 'card',
        id: c.id,
        titleKo: c.title_ko,
        titleEn: c.title_en,
        cardType: c.card_type,
        recommendation: c.recommendation,
        guidelineId: c.guideline_id,
        score: s,
      });
    }
  }
  return results.sort((a, b) => b.score - a.score);
}

function searchScores(tokens: string[]): ScoreSearchResult[] {
  const results: ScoreSearchResult[] = [];
  for (const d of _index.scores) {
    const s = scoreWeighted(
      [
        { text: d.nameKo, weight: 3 },
        { text: d.nameEn, weight: 3 },
        { text: d.categoryKo, weight: 1.5 },
        { text: d.description, weight: 1 },
      ],
      tokens,
    );
    if (s > 0) {
      results.push({
        channel: 'score',
        id: d.code,
        titleKo: d.nameKo,
        titleEn: d.nameEn,
        categoryKo: d.categoryKo,
        description: d.description,
        score: s,
      });
    }
  }
  return results.sort((a, b) => b.score - a.score);
}

function searchCalculators(tokens: string[]): CalcSearchResult[] {
  const results: CalcSearchResult[] = [];
  for (const d of _index.calcs) {
    const s = scoreWeighted(
      [
        { text: d.nameKo, weight: 3 },
        { text: d.nameEn, weight: 3 },
        { text: d.categoryKo, weight: 1.5 },
        { text: d.description, weight: 1 },
        { text: d.formulaKo, weight: 0.5 },
      ],
      tokens,
    );
    if (s > 0) {
      results.push({
        channel: 'calc',
        id: d.code,
        titleKo: d.nameKo,
        titleEn: d.nameEn,
        categoryKo: d.categoryKo,
        description: d.description,
        score: s,
      });
    }
  }
  return results.sort((a, b) => b.score - a.score);
}

function searchInsurance(tokens: string[]): InsuranceSearchResult[] {
  const results: InsuranceSearchResult[] = [];
  for (const ic of _index.insurance) {
    const s = scoreWeighted(
      [
        { text: ic.name_ko, weight: 3 },
        { text: ic.name_en, weight: 3 },
        { text: ic.edi_code, weight: 2 },
        { text: ic.kdc_code, weight: 2 },
        { text: ic.coverage_class, weight: 1 },
        { text: ic.item_type, weight: 0.5 },
      ],
      tokens,
    );
    if (s > 0) {
      results.push({
        channel: 'insurance',
        id: ic.id,
        titleKo: ic.name_ko,
        titleEn: ic.name_en,
        coverageClass: ic.coverage_class,
        ediCode: ic.edi_code,
        kdcCode: ic.kdc_code,
        score: s,
      });
    }
  }
  return results.sort((a, b) => b.score - a.score);
}

function searchCommunityNotes(tokens: string[]): CommunityNoteSearchResult[] {
  const results: CommunityNoteSearchResult[] = [];
  for (const n of _index.notes) {
    const s = scoreWeighted(
      [
        { text: n.bodyKo, weight: 2 },
        { text: n.department, weight: 2 },
        { text: n.kind, weight: 0.5 },
        { text: n.cardId, weight: 1.5 },
        { text: n.guidelineId, weight: 1.5 },
      ],
      tokens,
    );
    if (s > 0) {
      results.push({
        channel: 'communityNote',
        id: n.id,
        bodyKo: n.bodyKo,
        segment: n.segment,
        kind: n.kind,
        department: n.department,
        cardId: n.cardId,
        guidelineId: n.guidelineId,
        score: s,
      });
    }
  }
  return results.sort((a, b) => b.score - a.score);
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Main entry point. Runs all 6 channels synchronously and returns a
 * structured result object.
 *
 * Memoizes the last result — if called again with the same query string the
 * previous object is returned immediately (0 ms). The caller is responsible
 * for debouncing the input (recommended: 300 ms).
 */
export function searchAll(query: string): FederatedSearchResults {
  const trimmed = query.trim();

  // Return empty state immediately for blank queries — no memoization needed.
  if (!trimmed) {
    return {
      guidelines: [], cards: [], scores: [], calculators: [],
      insurance: [], communityNotes: [], totalCount: 0, elapsedMs: 0,
    };
  }

  // Memoize on exact trimmed string.
  if (trimmed === _lastQuery && _lastResult) return _lastResult;

  const t0 = Date.now();
  const tokens = buildTokenSet(trimmed);

  const guidelines = searchGuidelines(tokens);
  const cards = searchCards(tokens);
  const scores = searchScores(tokens);
  const calculators = searchCalculators(tokens);
  const insurance = searchInsurance(tokens);
  const communityNotes = searchCommunityNotes(tokens);

  const totalCount =
    guidelines.length + cards.length + scores.length +
    calculators.length + insurance.length + communityNotes.length;

  const result: FederatedSearchResults = {
    guidelines,
    cards,
    scores,
    calculators,
    insurance,
    communityNotes,
    totalCount,
    elapsedMs: Date.now() - t0,
  };

  _lastQuery = trimmed;
  _lastResult = result;
  return result;
}

/**
 * Returns true if the dynamic channels (guidelines / cards / insurance) have
 * been populated via `setFederatedIndex`. Scores, calcs, and community notes
 * are always available from static registries.
 */
export function isFederatedIndexReady(): boolean {
  return (
    _index.guidelines.length > 0 ||
    _index.cards.length > 0 ||
    _index.insurance.length > 0
  );
}
