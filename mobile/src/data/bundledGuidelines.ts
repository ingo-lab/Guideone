/**
 * Bundled guidelines catalog — third-level fallback when network and SQLite
 * cache are both empty (fresh install, offline mode).
 *
 * Source: content/samples/guidelines-index.json (665 entries, ~700KB compressed
 * after Metro bundling the JSON as a JS module).
 *
 * Demo mode UX: this is what users see on first launch when backend is offline.
 * The data is metadata-only per copyright strategy — no body content.
 *
 * Metro: The repo root content/ directory is declared in metro.config.js
 * watchFolders so Metro resolves this relative import correctly in both
 * dev and export modes.
 *
 * Jest: moduleNameMapper maps `@/` → src/ but this file uses a direct
 * relative import (no alias), so no additional mapper entry is needed.
 *
 * Round 121: Added to power 3rd-level fallback in useGuidelinesIndex.
 */

// resolveJsonModule is enabled in expo/tsconfig.base — direct JSON import works.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const bundledIndex = require('../../../content/samples/guidelines-index.json') as {
  _comment?: string;
  _status?: string;
  _revised_at?: string;
  _total?: number;
  _builder?: string;
  guidelines: import('@/lib/api').GuidelineIndexEntry[];
};

/**
 * All 665 entries from the bundled catalog.
 *
 * This array is identical in shape to what the backend returns under
 * `{ guidelines: [...] }`.  Callers treat it exactly like the network
 * or SQLite result.
 */
export const BUNDLED_GUIDELINES: import('@/lib/api').GuidelineIndexEntry[] =
  Array.isArray(bundledIndex.guidelines) ? bundledIndex.guidelines : [];

/**
 * Convenience constant — avoids `.length` calls at call sites.
 * Guaranteed to be 665 for the shipped catalog.
 */
export const BUNDLED_GUIDELINES_COUNT = BUNDLED_GUIDELINES.length;
