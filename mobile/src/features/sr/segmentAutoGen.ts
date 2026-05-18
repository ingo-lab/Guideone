/**
 * F090 — Segment-based SR deck auto-generation
 *
 * Generates a seed deck of FSRS flashcards tailored to a user segment.
 * Phase 0: 'student' segment only (KMLE-priority scores, 10 cards).
 * Phase 1: intern / r1-r4 / fellow / attending / researcher (returns []).
 *
 * Daily cap: 30 cards for student/intern. This file generates the initial
 * seed deck; the daily cap is enforced by useSrCardsStore.dailyLimit().
 *
 * Anonymization: all cards use the score's own item labels — no PHI.
 * F250: no action verbs in generated front text (enforced by autoGenerate.ts).
 *
 * Idempotency: seedSegmentDeck() checks card count before seeding
 * so calling twice does not duplicate cards.
 */

import { calculate } from '@/features/score/calculate';
import { SCORE_REGISTRY } from '@/features/score/registry';
import type { ScoreDef, ScoreInputs } from '@/features/score/types';
import { generateCardFromScore } from '@/features/sr/autoGenerate';
import type { AutoGenCard } from '@/features/sr/autoGenerate';
import { useSrCardsStore } from '@/stores/srCards';

// ---------------------------------------------------------------------------
// KMLE-priority score codes (hardcoded Phase 0 — sourced from Phase 1 backend)
// ---------------------------------------------------------------------------

/**
 * Top 10 KMLE-출제 빈도 high scores for student segment.
 * Registry codes must match SCORE_REGISTRY keys exactly.
 * Note: task spec lists 'cha2ds2-vasc' but registry key is 'chads-vasc'.
 */
const KMLE_PRIORITY_CODES: readonly string[] = [
  'chads-vasc',
  'wells-dvt',
  'curb-65',
  'qsofa',
  'gcs',
  'nihss',
  'killip',
  'has-bled',
  'timi-stemi',
  'grace',
];

// ---------------------------------------------------------------------------
// Default input sets per score (generic case — no PHI)
// ---------------------------------------------------------------------------

/**
 * Build a default, anonymized input set for a score definition.
 * Selects the first positive-weight item only — creates a minimal,
 * non-zero case scenario without requiring patient data.
 *
 * If no positive-weight item exists, returns an empty inputs object
 * (resulting in a "0점" card — valid edge case).
 */
function buildDefaultInputs(def: ScoreDef): ScoreInputs {
  const inputs: ScoreInputs = {};
  const firstPositive = def.items.find((item) => item.weight > 0);
  if (firstPositive) {
    inputs[firstPositive.key] = true;
  }
  return inputs;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Generate a segment-appropriate deck of AutoGenCards.
 *
 * Phase 0: 'student' → up to 10 cards (one per KMLE-priority score).
 * All other segments: [] (Phase 1 expansion planned).
 *
 * @param segment  User segment string (from auth store)
 * @returns        Array of AutoGenCard ready for addCard() / seedCards()
 */
export function generateSegmentDeck(segment: string): AutoGenCard[] {
  if (segment !== 'student') {
    return [];
  }

  const cards: AutoGenCard[] = [];

  for (const code of KMLE_PRIORITY_CODES) {
    const def = SCORE_REGISTRY[code];
    if (!def) {
      // Registry miss — skip gracefully (future-proof for code mismatches)
      continue;
    }

    const inputs = buildDefaultInputs(def);
    const result = calculate(def, inputs);
    const card = generateCardFromScore({ scoreDef: def, inputs, result });
    cards.push(card);
  }

  return cards;
}

// ---------------------------------------------------------------------------
// Seeding helper (called from onboarding completion)
// ---------------------------------------------------------------------------

/**
 * Seed the SR card store with segment-appropriate cards.
 *
 * Idempotent: skips seeding if the store already has > 10 cards
 * (preserves user progress on re-onboarding).
 *
 * @param segment  User segment string
 */
export function seedSegmentDeck(segment: string): void {
  const store = useSrCardsStore.getState();
  const existingCount = Object.keys(store.cards).length;

  // Preserve user progress — only seed into an empty/near-empty store
  if (existingCount > 10) {
    return;
  }

  const newCards = generateSegmentDeck(segment);
  if (newCards.length === 0) {
    return;
  }

  for (const card of newCards) {
    store.addCard({
      cardType: card.cardType,
      refId: card.refId,
      front: card.front,
      back: card.back,
    });
  }
}
