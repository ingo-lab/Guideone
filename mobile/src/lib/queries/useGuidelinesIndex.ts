/**
 * useGuidelinesIndex — shared TanStack Query hook for the guidelines catalog.
 *
 * Round 51 perf — multiple screens (home, explore, profile, search, compare,
 * guidelines list, guideline detail, algorithm, EMR match) all need the same
 * 665-entry catalog.  Without a shared hook each call site set its own
 * staleTime / gcTime, which led to inconsistent re-fetches even though the
 * queryKey was the same.
 *
 * This hook centralizes the query so:
 *   - One source of truth for staleTime / gcTime / retry policy.
 *   - TanStack dedupes in-flight requests via shared queryKey.
 *   - Catalog reads from cache for the remaining lifetime of the app session
 *     unless a manual invalidate is fired.
 *
 * Catalog rows are ~1 KB each → 665 KB hot in memory.  Acceptable; the
 * alternative (refetch per-screen) would dominate first-paint cost on every
 * tab switch.
 */

import { useQuery, type UseQueryOptions } from '@tanstack/react-query';

import { fetchGuidelinesIndex, type GuidelineIndexEntry } from '@/lib/api';

export const GUIDELINES_INDEX_QUERY_KEY = ['guidelines-index'] as const;

type Result = { guidelines: GuidelineIndexEntry[] };

/**
 * Fetch the full guidelines catalog with sensible defaults.
 *
 * @param overrides — Optional per-screen overrides for staleTime, enabled, etc.
 *                    Use sparingly; the defaults already match the slowest
 *                    refresh cadence callers want.
 */
export function useGuidelinesIndex(
  overrides?: Partial<UseQueryOptions<Result, Error, Result, readonly string[]>>,
) {
  return useQuery<Result, Error, Result, readonly string[]>({
    queryKey: GUIDELINES_INDEX_QUERY_KEY,
    queryFn: fetchGuidelinesIndex,
    // Catalog rarely changes within a session — 1 hour stale window keeps the
    // cache hot across tab switches without forcing refetch.
    staleTime: 60 * 60_000,
    // Keep in cache for 24 h so navigating back from a deep route is instant.
    gcTime: 24 * 60 * 60_000,
    retry: 1,
    ...overrides,
  });
}
