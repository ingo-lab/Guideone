/**
 * F091 — Anki-compatible TSV export (Phase 0)
 *
 * Builds a Tab-Separated Values string compatible with AnkiWeb import
 * (File → Import → TSV). Binary .apkg format is deferred to Phase 1.
 *
 * TSV columns: front \t back \t tags \t deck \t kind
 *
 * Escaping rules (Anki TSV spec):
 *   - Tab characters in content → single space
 *   - Newlines in content → HTML <br> (Anki renders HTML in fields)
 *
 * F250: no action verbs in generated content — SrCard.front is already
 * validated by autoGenerate.ts at card creation time.
 */

import type { SrCard } from '@/stores/srCards';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const TSV_HEADER = 'front\tback\ttags\tdeck\tkind\n';

const DEFAULT_DECK = 'GuideOne';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Escape a field value for TSV embedding:
 *   - Replace tab characters with a single space (preserves readability)
 *   - Replace newlines with HTML <br> (Anki renders HTML card fields)
 */
function escapeField(value: string): string {
  return value.replace(/\t/g, ' ').replace(/\n/g, '<br>');
}

/**
 * Derive a human-readable tag list from an SrCard.
 * Uses cardType and any metadata.scoreCode if available.
 * Tags are joined with a single space (Anki convention).
 */
function buildTags(card: SrCard): string {
  const tags: string[] = ['guideone'];

  if (card.cardType) {
    // Anki tag convention: no spaces within a tag → use hyphens
    tags.push(card.cardType.replace(/\s+/g, '-'));
  }

  return tags.join(' ');
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Build an Anki-compatible TSV string from an array of SrCards.
 *
 * Usage in AnkiWeb:
 *   File → Import → select the .tsv file → choose deck
 *   Fields separated by Tab.
 *
 * @param cards  Array of SrCard objects from useSrCardsStore
 * @returns      TSV string with header row (UTF-8; caller writes to file)
 */
export function buildAnkiTsv(cards: SrCard[]): string {
  const rows: string[] = [TSV_HEADER];

  for (const card of cards) {
    const front = escapeField(card.front);
    const back = escapeField(card.back);
    const tags = buildTags(card);
    const deck = DEFAULT_DECK;
    const kind = escapeField(card.cardType);

    rows.push(`${front}\t${back}\t${tags}\t${deck}\t${kind}\n`);
  }

  return rows.join('');
}
