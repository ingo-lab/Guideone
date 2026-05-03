/**
 * matchGuidelines — pure function that ranks the catalog against an
 * already-masked Korean EMR memo. PHI MUST be stripped before calling.
 *
 * Phase 0 strategy: keyword overlap + ICD-10 lookup, no network. Returns
 * the top 5 entries with score breakdown so the UI can explain "왜 매칭됐는가".
 *
 * See: docs/SPEC_EMR_MATCH.md §매칭 알고리즘.
 */

import type { GuidelineIndexEntry } from '@/lib/api';

export interface MatchResult {
  guideline: GuidelineIndexEntry;
  score: number;
  matchedTerms: string[];
}

export interface MatchOptions {
  /** Cap returned entries (default 5). */
  topK?: number;
  /** Optional specialty hint from extractEMR (e.g. 'cardiology'). */
  specialtyHint?: string;
  /** Optional explicit ICD-10 codes (already extracted upstream). */
  icd10Hints?: string[];
}

/**
 * Korean medical-memo stopwords. Common scaffold tokens that carry no
 * matching value. Conservative — only obvious ones.
 */
const STOPWORDS_KO = new Set<string>([
  '환자', '내원', '병원', '확인', '진료', '외래', '응급실', '병동', '입원', '퇴원',
  '오늘', '어제', '전일', '금일', '경과', '추적', '관찰', '문진', '시행', '예정',
  '처방', '검사', '결과', '소견', '특이', '없음', '있음', '양성', '음성',
  '주소', '나이', '성별', '남', '여', '세', '회', '세요',
  'NAD', 'WNL', 'no', 'yes', 'pt', 'patient',
  // Single-char Korean particles aren't tokens we keep, but guard anyway.
  '의', '를', '을', '이', '가', '은', '는', '에', '와', '과',
]);

const STOPWORDS_EN = new Set<string>([
  'the', 'and', 'for', 'with', 'without', 'mg', 'mcg', 'iu', 'po', 'iv', 'im',
  'bid', 'tid', 'qid', 'qd', 'prn', 'stat', 'history', 'exam', 'plan',
]);

const ICD10_RE = /\b[A-Z]\d{2}(?:\.\d{1,2})?\b/g;

/**
 * Tokenize a masked Korean memo into searchable tokens.
 *
 * - Splits on whitespace + common punctuation.
 * - Lowercases ASCII tokens.
 * - Drops stopwords + 1-char tokens.
 * - Returns deduped Set.
 */
export function tokenizeMemo(memo: string): Set<string> {
  if (!memo) return new Set();
  // Strip mask placeholders so they don't pollute matches.
  const cleaned = memo.replace(
    /\[(?:RRN|PHONE|EMAIL|PATIENT_ID|NAME|ADDRESS|WARD|RX_ID|INST_CODE|PHYSICIAN|DATETIME)\]/g,
    ' ',
  );

  const tokens = cleaned
    .split(/[\s,.;:/()\[\]{}<>"'`~!?@#$%^&*+=|\\]+/u)
    .map((t) => t.trim())
    .filter(Boolean);

  const out = new Set<string>();
  for (const raw of tokens) {
    const isAscii = /^[\x00-\x7F]+$/.test(raw);
    const norm = isAscii ? raw.toLowerCase() : raw;
    if (norm.length < 2) continue;
    if (isAscii && STOPWORDS_EN.has(norm)) continue;
    if (!isAscii && STOPWORDS_KO.has(norm)) continue;
    out.add(norm);
  }
  return out;
}

/** Extract uppercase ICD-10-like codes from raw memo. */
export function extractICD10(memo: string): string[] {
  if (!memo) return [];
  const set = new Set<string>();
  const matches = memo.match(ICD10_RE);
  if (matches) for (const m of matches) set.add(m.toUpperCase());
  return Array.from(set);
}

/**
 * Score a single guideline against a tokenized memo + ICD codes.
 * Returns {score, matchedTerms} so caller can render explanation chips.
 */
function scoreGuideline(
  g: GuidelineIndexEntry,
  tokens: Set<string>,
  icdCodes: Set<string>,
  specialtyHint?: string,
): { score: number; matchedTerms: string[] } {
  let score = 0;
  const matched = new Set<string>();

  // 1. ICD-10 exact match (+5 each)
  if (g.icd10_codes) {
    for (const code of g.icd10_codes) {
      const up = code.toUpperCase();
      if (icdCodes.has(up)) {
        score += 5;
        matched.add(up);
      } else {
        // Allow prefix (E11 catalog vs E11.9 memo, or vice versa).
        for (const seen of icdCodes) {
          if (seen.startsWith(up) || up.startsWith(seen)) {
            score += 4;
            matched.add(seen);
            break;
          }
        }
      }
    }
  }

  // 2. keywords_ko overlap (+3 each)
  if (g.keywords_ko) {
    for (const kw of g.keywords_ko) {
      const norm = /^[\x00-\x7F]+$/.test(kw) ? kw.toLowerCase() : kw;
      if (tokens.has(norm)) {
        score += 3;
        matched.add(kw);
        continue;
      }
      // Substring: e.g. memo token "고혈압약" should match keyword "고혈압".
      for (const tok of tokens) {
        if (tok.length >= 2 && (tok.includes(norm) || norm.includes(tok))) {
          score += 2;
          matched.add(kw);
          break;
        }
      }
    }
  }

  // 3. title_ko substring (+2 each meaningful token)
  if (g.title_ko) {
    for (const tok of tokens) {
      if (tok.length < 2) continue;
      if (g.title_ko.includes(tok)) {
        score += 2;
        matched.add(tok);
      }
    }
  }

  // 4. specialty hint (+1)
  if (specialtyHint && g.specialty === specialtyHint) {
    score += 1;
    matched.add(`#${specialtyHint}`);
  }

  return { score, matchedTerms: Array.from(matched) };
}

/**
 * Match a masked memo against the guideline catalog. Pure function — no I/O.
 *
 * @param memo  Already-PHI-masked text. Caller MUST run maskPHI first.
 * @param catalog GuidelineIndexEntry[] from GET /api/v1/guidelines.
 * @param opts  Optional specialty / explicit ICD hints.
 */
export function matchGuidelines(
  memo: string,
  catalog: GuidelineIndexEntry[],
  opts: MatchOptions = {},
): MatchResult[] {
  if (!memo || !catalog || catalog.length === 0) return [];

  const tokens = tokenizeMemo(memo);
  const icdCodes = new Set<string>([
    ...extractICD10(memo),
    ...(opts.icd10Hints ?? []).map((c) => c.toUpperCase()),
  ]);

  const scored: MatchResult[] = [];
  for (const g of catalog) {
    const { score, matchedTerms } = scoreGuideline(g, tokens, icdCodes, opts.specialtyHint);
    if (score > 0) {
      scored.push({ guideline: g, score, matchedTerms });
    }
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    // Tie-break: prefer KR > others, newer publication.
    const regionRank = (r?: string) => (r === 'kr' ? 0 : 1);
    const rr = regionRank(a.guideline.region) - regionRank(b.guideline.region);
    if (rr !== 0) return rr;
    return (b.guideline.publication_year ?? 0) - (a.guideline.publication_year ?? 0);
  });

  // TODO Phase 2: if top.score < threshold or ties >3, send masked memo +
  // top-20 candidate titles to Anthropic Claude Haiku for re-rank. Use
  // zero-retention header. Cap daily call count.

  return scored.slice(0, opts.topK ?? 5);
}
