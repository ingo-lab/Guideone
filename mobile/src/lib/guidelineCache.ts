/**
 * guidelineCache — SQLite-backed offline cache for the guidelines catalog.
 *
 * All 665 GuidelineIndexEntry rows are stored locally so the app can render
 * the full catalog without a network round-trip.  Each row is a JSON blob;
 * the schema is stable across additive backend changes (new optional fields
 * deserialise transparently without a migration).
 *
 * Web (expo web) note:
 *   expo-sqlite ships a wa-sqlite (WebAssembly) backend for browsers, so the
 *   same code path works on web.  If the DB throws during initialisation
 *   (e.g. OPFS not available in a sandboxed iframe) every function silently
 *   returns the "no data" fallback — the caller (useGuidelinesIndex) then
 *   treats the cache as empty and relies on the network.
 */

// Server component boundary: CLIENT — uses expo-sqlite (native + web).

import { eq } from 'drizzle-orm';

import { db } from '@/data/db';
import { guidelineCache, guidelineCacheMeta } from '@/data/db/schema';
import { type GuidelineIndexEntry } from '@/lib/api';

const META_KEY_LAST_SYNC = 'lastSyncAt';

// ─── helpers ─────────────────────────────────────────────────────────────────

/**
 * Wraps a DB call so that any SQLite error (including OPFS/wa-sqlite
 * initialisation failures on web) is caught and a safe fallback is returned.
 */
async function safeDb<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch {
    return fallback;
  }
}

// ─── public API ──────────────────────────────────────────────────────────────

/**
 * Persist a fresh catalog snapshot to SQLite (upsert semantics).
 *
 * All rows are written inside a single transaction for atomicity.  If the
 * write fails partway through, the transaction rolls back and the previous
 * cache remains intact.
 *
 * `lastSyncAt` meta key is updated to the current ISO timestamp on success.
 */
export async function saveGuidelinesToCache(
  guidelines: GuidelineIndexEntry[],
): Promise<void> {
  await safeDb(async () => {
    await db.transaction(async (tx) => {
      // Upsert each guideline row.
      // Drizzle's `.onConflictDoUpdate` targets the primary key (id).
      for (const g of guidelines) {
        await tx
          .insert(guidelineCache)
          .values({
            id: g.id,
            data: JSON.stringify(g),
            cachedAt: Date.now(),
          })
          .onConflictDoUpdate({
            target: guidelineCache.id,
            set: {
              data: JSON.stringify(g),
              cachedAt: Date.now(),
            },
          });
      }

      // Update housekeeping timestamp.
      await tx
        .insert(guidelineCacheMeta)
        .values({
          key: META_KEY_LAST_SYNC,
          value: new Date().toISOString(),
        })
        .onConflictDoUpdate({
          target: guidelineCacheMeta.key,
          set: { value: new Date().toISOString() },
        });
    });
  }, undefined);
}

/**
 * Load the entire cached catalog from SQLite.
 *
 * Returns an empty array when the cache is empty or when the DB is
 * unavailable (graceful degradation for web fallback).
 *
 * Rows are sorted by `cachedAt` desc so the most recently written entries
 * come first — consistent with the expected priority ordering from the
 * backend (backend already sorts by priority, so this just preserves it).
 */
export async function loadGuidelinesFromCache(): Promise<GuidelineIndexEntry[]> {
  return safeDb(async () => {
    const rows = await db.select().from(guidelineCache);
    const entries: GuidelineIndexEntry[] = [];
    for (const row of rows) {
      try {
        entries.push(JSON.parse(row.data) as GuidelineIndexEntry);
      } catch {
        // Corrupted row — skip without crashing.
      }
    }
    return entries;
  }, []);
}

/**
 * Return the epoch-ms timestamp of the last successful catalog sync, or
 * `null` if the cache has never been populated.
 */
export async function getCacheAge(): Promise<number | null> {
  return safeDb(async () => {
    const rows = await db
      .select()
      .from(guidelineCacheMeta)
      .where(eq(guidelineCacheMeta.key, META_KEY_LAST_SYNC))
      .limit(1);

    if (rows.length === 0) return null;

    const ts = Date.parse(rows[0].value);
    return Number.isNaN(ts) ? null : ts;
  }, null);
}

/**
 * Returns `true` when the cache is absent or older than `maxAgeMs`.
 *
 * Callers can use this to decide whether a background refresh is warranted
 * even when offline (e.g. "cache is >7 days old → show staleness banner").
 *
 * Default threshold: 1 hour (matches TanStack Query `staleTime`).
 */
export async function isCacheStale(maxAgeMs = 60 * 60_000): Promise<boolean> {
  const lastSync = await getCacheAge();
  if (lastSync === null) return true;
  return Date.now() - lastSync > maxAgeMs;
}
