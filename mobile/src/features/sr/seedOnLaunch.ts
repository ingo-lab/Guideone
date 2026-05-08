/**
 * EDU01 — SR seed-on-launch helper
 *
 * Call once at app startup (e.g. in the root _layout.tsx effect).
 * Idempotent: seedCards() skips cards that already exist (same refId + front).
 * Only seeds if the store currently has zero cards.
 */

import { useSrCardsStore } from '@/stores/srCards';
import { SR_SEED_CARDS } from '@/features/sr/srSeedData';

/**
 * Seeds the 30 sample cards into the SR store.
 * No-op if any cards already exist (prevents re-seeding on every launch).
 */
export function seedSrCardsIfEmpty(): void {
  const store = useSrCardsStore.getState();
  const existingCount = Object.keys(store.cards).length;
  if (existingCount > 0) return;
  store.seedCards(SR_SEED_CARDS);
}
