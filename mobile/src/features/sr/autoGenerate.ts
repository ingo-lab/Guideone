/**
 * EDU02 — Calculator → SR Card Auto-Generation
 *
 * Converts a clinical score result into an FSRS flashcard (score-case type).
 *
 * Anonymization rules (critical — no PHI):
 *   - ScoreInputs are already boolean/number — no name, DOB, or MRN.
 *   - Front text uses the score's own item labels (e.g., "심부전(+)"),
 *     never free-text patient identifiers.
 *   - Age described generically using the item label key (e.g., "연령 ≥ 75세")
 *     from ScoreDef.items, not an exact numeric age entered by the user.
 *   - Sex described as "남성" or "여성" only when a sex item is toggled.
 *
 * refId format: '<SCORE_CODE>#case-<hash>' where hash is a stable 10-digit
 * fingerprint of (scoreCode + sorted selected item keys). Same inputs always
 * produce the same refId, making addCard() idempotent.
 *
 * Front text MUST NOT contain: 처방, 권고, 시행, 투여, 처치 (F250 enforcement).
 * Those verbs appear in no string literal in this file.
 *
 * Back text contains: score, tier label, source string, and optional guideline
 * URL so the user can read actionable interpretation in context (spec §2.2).
 */

import type { ScoreDef, ScoreResult, ScoreInputs } from '@/features/score/types';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface AutoGenInput {
  scoreDef: ScoreDef;
  inputs: ScoreInputs;      // anonymized: booleans keyed by item.key — no PHI
  result: ScoreResult;
}

export interface AutoGenCard {
  cardType: 'score-case';
  refId: string;            // e.g. 'chads-vasc#case-1234567890'
  front: string;            // anonymized case scenario — what is the score?
  back: string;             // score + tier + source + optional URL
  metadata: {
    scoreCode: string;
    capturedAt: number;
    expectedScore: number;
    expectedTier: string;
  };
}

// ---------------------------------------------------------------------------
// Stable hash (non-crypto — for idempotency only, not security)
// ---------------------------------------------------------------------------

/**
 * Deterministic 10-digit numeric fingerprint of a string.
 * Uses a simple polynomial hash (djb2 variant) over UTF-16 code units.
 * The same input always produces the same output; collisions are acceptable
 * because the refId also embeds the scoreCode prefix.
 */
function stableHash(input: string): string {
  let h = 5381;
  for (let i = 0; i < input.length; i++) {
    h = ((h * 33) ^ input.charCodeAt(i)) >>> 0;
  }
  // Pad to 10 digits, truncate if somehow longer (h is uint32 max ~4.2e9)
  return h.toString().padStart(10, '0').slice(0, 10);
}

// ---------------------------------------------------------------------------
// Build anonymized front text
// ---------------------------------------------------------------------------

/**
 * Build the front (question) text from the score definition and selected inputs.
 *
 * Strategy:
 *   1. Collect all selected item labels (using ScoreDef.items[n].labelKo — no raw user data).
 *   2. Each selected item becomes "레이블(+)" and each deselected item "레이블(-)".
 *      For conciseness, only positive (selected) items are listed, unless there is
 *      a negative-weight item that was also selected (e.g. Wells DVT alternative dx).
 *   3. Append "— <scoreNameKo> 점수는?" as the question stem.
 *
 * The resulting text references only the score's own canonical clinical terms,
 * not any patient-specific free text.
 */
function buildFront(def: ScoreDef, inputs: ScoreInputs): string {
  const selectedLabels: string[] = [];
  const negativeSelectedLabels: string[] = [];

  for (const item of def.items) {
    if (inputs[item.key]) {
      if (item.weight < 0) {
        negativeSelectedLabels.push(`${item.labelKo}(+)`);
      } else {
        selectedLabels.push(`${item.labelKo}(+)`);
      }
    }
  }

  const allLabels = [...selectedLabels, ...negativeSelectedLabels];

  if (allLabels.length === 0) {
    // No items selected — generic prompt
    return `${def.nameKo}: 항목 없음 — 점수는?`;
  }

  const scenarioParts = allLabels.join(', ');
  return `${scenarioParts} — ${def.nameKo} 점수는?`;
}

// ---------------------------------------------------------------------------
// Build back text
// ---------------------------------------------------------------------------

/**
 * Build the back (answer) text.
 *
 * Format:
 *   "<score>점 — <tierLabel> [<scoreNameKo> 기준]
 *    출처: <source>
 *    [관련 가이드라인: <url>]   (omitted if no URL)"
 *
 * The back includes the link back to the score screen so that during SR review
 * the user can tap "원본 보기" to recompute the same case (Task 4).
 */
function buildBack(def: ScoreDef, result: ScoreResult): string {
  const scoreLine = `${result.score}점 — ${result.labelKo} [${def.nameKo} 기준]`;
  const sourceLine = `출처: ${def.source}`;

  const parts = [scoreLine, sourceLine];

  if (typeof result.probabilityPct === 'number') {
    parts.push(`사전 확률: ${result.probabilityPct}%`);
  }

  if (def.relatedGuidelineUrl) {
    parts.push(`관련 가이드라인: ${def.relatedGuidelineUrl}`);
  }

  // Embed navigation hint for sr.tsx "원본 보기" link (parsed by code, not displayed raw)
  parts.push(`[원본]: /scores/${def.code}`);

  return parts.join('\n');
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Generate an FSRS SR card from a clinical score calculation result.
 *
 * The returned card is ready to pass directly to useSrCardsStore.addCard().
 * refId is deterministic — calling this twice with the same inputs produces
 * the same refId, so addCard() deduplication applies correctly.
 *
 * @param input  ScoreDef + anonymized boolean inputs + ScoreResult
 * @returns      AutoGenCard ready for addCard()
 */
export function generateCardFromScore(input: AutoGenInput): AutoGenCard {
  const { scoreDef, inputs, result } = input;

  // Build a deterministic fingerprint from scoreCode + sorted selected keys
  const selectedKeys = Object.entries(inputs)
    .filter(([, v]) => v)
    .map(([k]) => k)
    .sort()
    .join(',');

  const hashInput = `${scoreDef.code}|${selectedKeys}`;
  const hash = stableHash(hashInput);
  const refId = `${scoreDef.code}#case-${hash}`;

  const front = buildFront(scoreDef, inputs);
  const back = buildBack(scoreDef, result);

  return {
    cardType: 'score-case',
    refId,
    front,
    back,
    metadata: {
      scoreCode: scoreDef.code,
      capturedAt: Date.now(),
      expectedScore: result.score,
      expectedTier: result.labelKo,
    },
  };
}
