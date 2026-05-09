/**
 * HO04 — Symptom → Guideline overlap matcher.
 *
 * Given the sender's `reason` text + `briefStatus` + `complaintTags`,
 * find which guidelines (out of 665 indexed) overlap.
 *
 * Algorithm (offline, deterministic):
 *   1. Tokenize reason+briefStatus by Korean+English boundaries
 *   2. Expand via 388 medical synonyms (round-75 F210 synonyms.ts)
 *   3. For each guideline, score:
 *        keywords_ko hit:    +3.0 weight per match
 *        title_ko hit:       +2.0
 *        ICD-10 in reason:   +1.5
 *        complaintTag match: +2.5
 *   4. Normalize by max possible score for the guideline → 0.0-1.0
 *   5. Return top 5 with score ≥ 0.4 (filter weak matches)
 *
 * Why keyword-based (not embedding):
 *   - guidelines-index.json already has hand-curated keywords_ko per guideline
 *   - 388 synonyms (medical KR↔EN) cover most clinical terms
 *   - Deterministic + offline = compatible with F240 cache (round-79)
 *   - No external API call → no PHI leakage risk
 *
 * NOT a diagnostic tool — F250 SaMD avoidance:
 *   - Returns overlapping reference material, not diagnosis
 *   - "matchReason" labels are noun-form only (no 권고/처방/시행)
 */

// Round 109 fix — relative path (alias didn't resolve in production Metro bundle).
import guidelinesData from '../../../../../content/samples/guidelines-index.json';
import { synonymExpand } from '@/features/search/synonyms';

import type { SymptomMatch } from './types';

interface GuidelineEntry {
  id: string;
  title_ko: string;
  title_en?: string;
  society: { code: string; name_ko: string; name_en?: string };
  specialty?: string;
  specialty_ko?: string;
  publication_year: number;
  official_url: string;
  icd10_codes?: string[];
  keywords_ko?: string[];
}

const GUIDELINES = (guidelinesData as { guidelines: GuidelineEntry[] }).guidelines;

/**
 * Tokenize Korean+English text for medical keyword extraction.
 *
 * Splits on:
 *   - whitespace
 *   - Korean particle boundaries (·、,/)
 *   - parens/brackets
 *
 * Filters tokens that are:
 *   - Length ≥ 2 (single chars too noisy)
 *   - Not pure numbers (unless 4+ digits, e.g., year)
 */
function tokenize(text: string): string[] {
  if (!text) return [];
  // Strip parens content first ("CHA2DS2-VASc 점수 (3점)" → "CHA2DS2-VASc 점수 ")
  const cleaned = text.replace(/[(){}[\]]/g, ' ');
  const raw = cleaned.split(/[\s,、·／/、]+/);
  return raw
    .map((t) => t.trim())
    .filter((t) => {
      if (t.length < 2) return false;
      if (/^\d+$/.test(t) && t.length < 4) return false;
      return true;
    });
}

/**
 * Extract ICD-10 codes from text.
 * Pattern: letter + 2-3 digits, optionally + decimal + 1-2 digits.
 * Examples: I10, I10.5, J45, J45.0, R07.0
 */
function extractIcd10(text: string): string[] {
  const matches = text.match(/[A-TV-Z]\d{2}(?:\.\d{1,2})?/gi) ?? [];
  return matches.map((m) => m.toUpperCase());
}

/**
 * Score one guideline against a symptom token set.
 *
 * Returns a tuple: [rawScore, matchedKeywords[]].
 * rawScore is summed weights; normalized later by caller.
 */
function scoreGuideline(
  g: GuidelineEntry,
  tokens: Set<string>,
  expandedTokens: Set<string>,
  icd10Tokens: Set<string>,
  complaintTags: Set<string>,
): { score: number; matched: string[]; reason: string } {
  let score = 0;
  const matched: string[] = [];
  const reasons: string[] = [];

  // Keywords match (3x weight)
  for (const kw of g.keywords_ko ?? []) {
    const kwLower = kw.toLowerCase();
    if (tokens.has(kw) || expandedTokens.has(kwLower)) {
      score += 3.0;
      matched.push(kw);
    }
  }
  if (matched.length) {
    reasons.push(`keywords (${matched.length})`);
  }

  // Title match (2x weight) — split title into words
  const titleTokens = tokenize(g.title_ko);
  let titleHits = 0;
  for (const tt of titleTokens) {
    if (tokens.has(tt) || expandedTokens.has(tt.toLowerCase())) {
      titleHits++;
    }
  }
  if (titleHits) {
    score += 2.0 * titleHits;
    reasons.push(`title (${titleHits})`);
  }

  // ICD-10 match (1.5x weight)
  for (const code of g.icd10_codes ?? []) {
    if (icd10Tokens.has(code)) {
      score += 1.5;
      reasons.push(`ICD10 ${code}`);
    }
  }

  // Complaint tag match (2.5x weight) — categorical, strong signal
  // Check both keywords_ko and specialty_ko
  for (const tag of complaintTags) {
    const tagLower = tag.toLowerCase();
    if ((g.keywords_ko ?? []).some((k) => k.toLowerCase() === tagLower)) {
      score += 2.5;
      reasons.push(`tag ${tag}`);
    } else if (g.specialty_ko && g.specialty_ko === tag) {
      score += 1.5;
      reasons.push(`specialty ${tag}`);
    }
  }

  return { score, matched, reason: reasons.join(' · ') };
}

/**
 * Match symptoms (extracted from reason+briefStatus+complaintTags)
 * against the 665-guideline catalog.
 *
 * Returns top 5 with score ≥ 0.4 (normalized).
 */
export function matchToGuidelines(input: {
  reason: string;
  briefStatus: string;
  complaintTags: string[];
}): SymptomMatch[] {
  const fullText = `${input.reason}\n${input.briefStatus}`;
  const rawTokens = tokenize(fullText);

  // Build token set + synonym-expanded set for matching
  const tokens = new Set(rawTokens);
  const expandedTokens = new Set<string>();
  for (const t of rawTokens) {
    const expansions = synonymExpand(t);
    for (const exp of expansions) {
      expandedTokens.add(exp.toLowerCase());
    }
    expandedTokens.add(t.toLowerCase());
  }

  const icd10Tokens = new Set(extractIcd10(fullText));
  const complaintTags = new Set(input.complaintTags);

  // Score every guideline
  const scored: Array<{ g: GuidelineEntry; raw: number; matched: string[]; reason: string }> = [];
  for (const g of GUIDELINES) {
    const s = scoreGuideline(g, tokens, expandedTokens, icd10Tokens, complaintTags);
    if (s.score > 0) {
      scored.push({ g, raw: s.score, matched: s.matched, reason: s.reason });
    }
  }

  if (scored.length === 0) return [];

  // Normalize: divide by the highest raw score to get 0.0-1.0
  const maxRaw = Math.max(...scored.map((s) => s.raw));
  const normalized: SymptomMatch[] = scored
    .map((s) => ({
      guidelineId: s.g.id,
      titleKo: s.g.title_ko,
      societyNameKo: s.g.society.name_ko,
      publicationYear: s.g.publication_year,
      officialUrl: s.g.official_url,
      score: s.raw / maxRaw,
      matchedKeywords: s.matched.slice(0, 8), // cap visible keywords
      matchReason: s.reason,
    }))
    .filter((m) => m.score >= 0.4)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  return normalized;
}

/**
 * Pure-function exposed for tests + UI explainer text.
 * Returns top symptom-like keywords from text, with synonym expansion.
 */
export function extractSymptomKeywords(text: string): string[] {
  const raw = tokenize(text);
  const expanded = new Set<string>();
  for (const t of raw) {
    expanded.add(t);
    for (const e of synonymExpand(t)) {
      expanded.add(e);
    }
  }
  // Return original tokens in input order (de-duplicated)
  const seen = new Set<string>();
  const result: string[] = [];
  for (const t of raw) {
    if (!seen.has(t)) {
      seen.add(t);
      result.push(t);
    }
  }
  return result.slice(0, 12);
}
