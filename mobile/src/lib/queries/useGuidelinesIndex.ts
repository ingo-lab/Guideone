/**
 * useGuidelinesIndex — shared TanStack Query hook for the guidelines catalog.
 *
 * Round 51 perf — multiple screens (home, explore, profile, search, compare,
 * guidelines list, guideline detail, algorithm, EMR match) all need the same
 * 665-entry catalog.  Without a shared hook each call site set its own
 * staleTime / gcTime, which led to inconsistent re-fetches even though the
 * queryKey was the same.
 *
 * This hook centralises the query so:
 *   - One source of truth for staleTime / gcTime / retry policy.
 *   - TanStack dedupes in-flight requests via shared queryKey.
 *   - Catalog reads from cache for the remaining lifetime of the app session
 *     unless a manual invalidate is fired.
 *
 * Offline / SQLite cache strategy (added alongside guidelineCache.ts):
 *   1. `initialData` — if the SQLite cache was populated in a previous
 *      session, the query mounts with data immediately (zero loading flash).
 *      `initialDataUpdatedAt` is set from the cache's `lastSyncAt` so
 *      TanStack knows whether the data is still fresh (staleTime 1 h).
 *   2. `queryFn` — attempts a network fetch first:
 *        a. On success  → writes the fresh snapshot to SQLite + returns data.
 *        b. On failure  → falls back to SQLite cache; returns whatever is
 *           stored.  Throws only when *both* network and cache are empty.
 *   3. The existing public interface (return type, queryKey constant) is
 *      unchanged so every caller remains unaffected.
 *
 * Server component boundary: CLIENT — uses TanStack Query hooks + SQLite.
 *
 * Catalog rows are ~1 KB each → 665 KB hot in memory.  Acceptable; the
 * alternative (refetch per-screen) would dominate first-paint cost on every
 * tab switch.
 */

import { useEffect, useState } from 'react';
import { useQuery, type UseQueryOptions } from '@tanstack/react-query';

import { fetchGuidelinesIndex, type GuidelineIndexEntry } from '@/lib/api';
import {
  BUNDLED_GUIDELINES,
} from '@/data/bundledGuidelines';
import {
  loadGuidelinesFromCache,
  saveGuidelinesToCache,
  getCacheAge,
} from '@/lib/guidelineCache';

export const GUIDELINES_INDEX_QUERY_KEY = ['guidelines-index'] as const;

/**
 * Indicates where the returned catalog data originated.
 *   'network'  — fresh fetch from the backend API.
 *   'cache'    — loaded from the local SQLite cache (offline / stale session).
 *   'bundled'  — served from the JS-bundled JSON (fresh install + offline).
 */
export type GuidelinesDataSource = 'network' | 'cache' | 'bundled';

type Result = { guidelines: GuidelineIndexEntry[]; source: GuidelinesDataSource };

// ─── initial data bootstrap ──────────────────────────────────────────────────

/**
 * Reads the SQLite cache synchronously before the first render so TanStack
 * can mount with `initialData` already populated.  Returns `undefined` while
 * the async load is in-flight (React will re-render once it resolves).
 *
 * Kept outside the hook to avoid re-running on every render.
 */
function useInitialCacheData(): {
  data: Result | undefined;
  updatedAt: number | undefined;
} {
  const [data, setData] = useState<Result | undefined>(undefined);
  const [updatedAt, setUpdatedAt] = useState<number | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;
    async function bootstrap() {
      const [cached, age] = await Promise.all([
        loadGuidelinesFromCache(),
        getCacheAge(),
      ]);
      if (cancelled) return;
      if (cached.length > 0) {
        setData({ guidelines: cached, source: 'cache' });
        setUpdatedAt(age ?? Date.now());
        return;
      }
      // Round 121: 3rd-level fallback — no SQLite cache yet (fresh install).
      // Provide bundled data immediately so the first paint shows a full
      // catalog rather than a loading spinner with no data.
      if (BUNDLED_GUIDELINES.length > 0) {
        setData({ guidelines: BUNDLED_GUIDELINES, source: 'bundled' });
        // Mark the "updated at" as epoch 0 so TanStack Query treats this as
        // maximally stale and always runs a background network fetch to
        // populate fresh data + write SQLite cache on first connectivity.
        setUpdatedAt(0);
      }
    }
    void bootstrap();
    return () => {
      cancelled = true;
    };
  }, []);

  return { data, updatedAt };
}

// ─── query function with SQLite fallback ─────────────────────────────────────

/**
 * Network-first, SQLite-fallback query function.
 *
 * TanStack passes this as `queryFn`; the function is called only when the
 * in-memory cache is stale or absent.
 */
async function fetchWithCacheFallback(): Promise<Result> {
  try {
    const result = await fetchGuidelinesIndex();
    // Persist the fresh snapshot asynchronously — we don't await so the
    // return is immediate and the UI isn't blocked by the write.
    void saveGuidelinesToCache(result.guidelines);
    return { guidelines: result.guidelines, source: 'network' };
  } catch (networkError) {
    // Network unavailable or backend down — try the SQLite cache.
    const cached = await loadGuidelinesFromCache();
    if (cached.length > 0) {
      return { guidelines: cached, source: 'cache' };
    }
    // Round 121: 3rd-level fallback to bundled JSON.
    // Ensures fresh install + offline mode shows the full 665-entry catalog
    // instead of throwing and showing the error screen.
    if (BUNDLED_GUIDELINES.length > 0) {
      // Async write to SQLite for the next launch (don't await — don't block
      // the return, and DB may not be ready yet on first install).
      void saveGuidelinesToCache(BUNDLED_GUIDELINES);
      return { guidelines: BUNDLED_GUIDELINES, source: 'bundled' };
    }
    // All three levels failed — propagate the original network error.
    throw networkError;
  }
}

// ─── hook ─────────────────────────────────────────────────────────────────────

/**
 * Fetch the full guidelines catalog with sensible defaults.
 *
 * @param overrides — Optional per-screen overrides for staleTime, enabled, etc.
 *                    Use sparingly; the defaults already match the slowest
 *                    refresh cadence callers want.
 *
 * @example
 * ```tsx
 * const { data, isLoading, isError } = useGuidelinesIndex();
 * const guidelines = data?.guidelines ?? [];
 * ```
 */
export function useGuidelinesIndex(
  overrides?: Partial<UseQueryOptions<Result, Error, Result, readonly string[]>>,
) {
  const { data: initialData, updatedAt: initialDataUpdatedAt } =
    useInitialCacheData();

  return useQuery<Result, Error, Result, readonly string[]>({
    queryKey: GUIDELINES_INDEX_QUERY_KEY,
    queryFn: fetchWithCacheFallback,
    // Catalog rarely changes within a session — 1 hour stale window keeps the
    // cache hot across tab switches without forcing refetch.
    staleTime: 60 * 60_000,
    // Keep in memory cache for 24 h so navigating back from a deep route is instant.
    gcTime: 24 * 60 * 60_000,
    retry: 1,
    // SQLite bootstrap — if we have a cached snapshot, show it immediately
    // while TanStack decides whether to run a background refetch.
    // `initialDataUpdatedAt` lets TanStack compare the cache age against
    // `staleTime`: if the cache is < 1 h old, no refetch; if older, the
    // query runs in the background and silently updates.
    ...(initialData !== undefined
      ? {
          initialData,
          initialDataUpdatedAt,
        }
      : {}),
    ...overrides,
  });
}
