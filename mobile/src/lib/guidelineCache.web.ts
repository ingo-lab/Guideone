/**
 * guidelineCache.web — no-op stubs for the web platform.
 *
 * expo-sqlite's wa-sqlite WASM backend fails to resolve in Metro web builds.
 * On web the app runs network-only (no offline cache), which is fine because
 * the browser itself caches HTTP responses and service workers can be added
 * later if needed.
 *
 * Metro picks `.web.ts` over `.ts` for web bundles automatically.
 */

import { type GuidelineIndexEntry } from '@/lib/api';

export async function saveGuidelinesToCache(
  _guidelines: GuidelineIndexEntry[],
): Promise<void> {}

export async function loadGuidelinesFromCache(): Promise<GuidelineIndexEntry[]> {
  return [];
}

export async function getCacheAge(): Promise<number | null> {
  return null;
}

export async function isCacheStale(_maxAgeMs?: number): Promise<boolean> {
  return true;
}
