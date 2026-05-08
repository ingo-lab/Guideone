/**
 * F240 — Offline-first AsyncStorage cache layer.
 *
 * Provides a typed read-through cache backed by AsyncStorage. All keys are
 * namespaced under "cache:" and include a version prefix so bumping
 * CACHE_VERSION invalidates the entire cache on app upgrade.
 *
 * API:
 *   getCachedJSON<T>(key, fetcher, opts?) — read-through with TTL
 *   invalidate(keyPattern)               — remove matching cached keys
 *   getCacheStats()                      — total keys + approximate bytes
 *
 * TTL defaults:
 *   PubMed E-utilities  24 hours (results don't change minute-to-minute)
 *   Guidelines catalog  7 days  (managed separately via guideline_cache table)
 *
 * Storage format per key:
 *   { v: number, fetchedAt: number, data: T }
 *
 * Key naming convention:
 *   cache:v{VERSION}:{caller-provided key}
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

import { markNetworkFetch } from '@/ui/molecules/NetworkBanner';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Bump this to wipe all cached data on app upgrade. */
const CACHE_VERSION = 1;

const KEY_PREFIX = `cache:v${CACHE_VERSION}:`;

const DEFAULT_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

// ---------------------------------------------------------------------------
// Internal types
// ---------------------------------------------------------------------------

interface CacheEnvelope<T> {
  /** Schema version (matches CACHE_VERSION). */
  v: number;
  /** Unix ms when the data was fetched from the network. */
  fetchedAt: number;
  /** The cached payload. */
  data: T;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeStorageKey(key: string): string {
  return `${KEY_PREFIX}${key}`;
}

async function readEnvelope<T>(storageKey: string): Promise<CacheEnvelope<T> | null> {
  try {
    const raw = await AsyncStorage.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheEnvelope<T>;
    // Reject envelopes from previous cache version
    if (parsed.v !== CACHE_VERSION) return null;
    return parsed;
  } catch {
    return null;
  }
}

async function writeEnvelope<T>(storageKey: string, data: T): Promise<void> {
  const envelope: CacheEnvelope<T> = {
    v: CACHE_VERSION,
    fetchedAt: Date.now(),
    data,
  };
  await AsyncStorage.setItem(storageKey, JSON.stringify(envelope));
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export interface GetCachedJsonOptions {
  /**
   * Time-to-live in milliseconds. After this period the fetcher is called
   * again to refresh the cache.
   * Default: 24 hours.
   */
  ttlMs?: number;
}

/**
 * Read-through cache: returns cached data within TTL, otherwise calls
 * `fetcher()` to obtain fresh data, caches it, and returns it.
 *
 * Errors from `fetcher()` propagate to the caller — no silent swallowing.
 * If reading from AsyncStorage fails, falls through to `fetcher()`.
 */
export async function getCachedJSON<T>(
  key: string,
  fetcher: () => Promise<T>,
  opts: GetCachedJsonOptions = {},
): Promise<T> {
  const ttlMs = opts.ttlMs ?? DEFAULT_TTL_MS;
  const storageKey = makeStorageKey(key);

  // Attempt cache read
  const cached = await readEnvelope<T>(storageKey);
  if (cached !== null) {
    const age = Date.now() - cached.fetchedAt;
    if (age < ttlMs) {
      return cached.data;
    }
  }

  // Cache miss or expired — fetch fresh data
  const fresh = await fetcher();

  // Persist to cache (best-effort — don't fail the caller if write fails)
  try {
    await writeEnvelope(storageKey, fresh);
    // Signal to NetworkBanner that a network fetch just completed
    markNetworkFetch();
  } catch {
    // Storage write failure is non-fatal
  }

  return fresh;
}

/**
 * Remove all cache entries whose storage key contains `keyPattern`.
 *
 * Pattern matching is a simple `includes()` check on the full storage key
 * (after the `cache:vN:` prefix). Pass an empty string to clear ALL entries.
 *
 * Example:
 *   await invalidate('pubmed:')        // clears all PubMed results
 *   await invalidate('')               // clears everything
 */
export async function invalidate(keyPattern: string): Promise<void> {
  const allKeys = await AsyncStorage.getAllKeys();
  const cacheKeys = allKeys.filter((k) => k.startsWith(KEY_PREFIX));

  const toRemove = keyPattern
    ? cacheKeys.filter((k) => k.includes(keyPattern))
    : cacheKeys;

  if (toRemove.length > 0) {
    await AsyncStorage.multiRemove(toRemove);
  }
}

/**
 * Returns approximate statistics about the current cache:
 *   keys  — number of entries
 *   bytes — total byte length of all cached values (UTF-16 length approximation)
 */
export async function getCacheStats(): Promise<{ keys: number; bytes: number }> {
  const allKeys = await AsyncStorage.getAllKeys();
  const cacheKeys = allKeys.filter((k) => k.startsWith(KEY_PREFIX));

  if (cacheKeys.length === 0) {
    return { keys: 0, bytes: 0 };
  }

  const pairs = await AsyncStorage.multiGet(cacheKeys);
  let bytes = 0;
  for (const [, value] of pairs) {
    if (value) {
      // Each JS character = 2 bytes in UTF-16; this is a conservative estimate.
      bytes += value.length * 2;
    }
  }

  return { keys: cacheKeys.length, bytes };
}
