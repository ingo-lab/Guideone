/**
 * R169d — 회진 대시보드 Resolver (Layer 2).
 *
 * Pure functions — no I/O, no React imports, no side effects.
 *
 * Resolve rules (in order):
 *   1. segment === null → visitor → empty (not signed in).
 *   2. dep unavailable → skip entirely (not even in togglableBlocks).
 *   3. relevantDepts mismatch OR irrelevantDepts hit → dimmed
 *      (in dimmedBlocks, NOT in visibleBlocks or togglableBlocks).
 *   4. user pref prefs.enabled[id] if defined → that value.
 *      Else seed default: block.defaultOnFor.includes(segment).
 *   5. ON → push to visibleBlocks; OFF → push to togglableBlocks.
 *   6. visibleBlocks ordered by CATEGORY_ORDER then catalog array order.
 *
 * Soft merge (Decision 1c): resolveDashboard does NOT mutate prefs.enabled.
 * Newly-relevant blocks (dept change) become visible via fall-through:
 *   missing key → seed default → ON. Explicit user OFF (false) is preserved.
 */

import {
  DASHBOARD_BLOCKS,
  ALL_BLOCK_IDS,
} from '@/data/roundsDashboardBlocks';
import {
  CATEGORY_ORDER,
  type BlockId,
  type DashboardBlock,
  type ResolvedDashboard,
  type RoundsDashboardPrefs,
} from '@/data/roundsDashboardTypes';
import type { DepartmentCode } from '@/data/departmentPresets';
import type { Segment } from '@/stores/auth';

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

export interface DepAvailability {
  'rounds-active-session'?: boolean;
  'r170-symptoms'?: boolean;
  'r166-guideline-changes'?: boolean;
  'r165-score-history'?: boolean;
  'r168-study-cards'?: boolean;
}

export interface ResolveArgs {
  segment: Segment | null;
  department: DepartmentCode | null;
  prefs: RoundsDashboardPrefs;
  /**
   * Optional signal: which data deps are available at runtime.
   * Default = all deps assumed available (undefined key → true).
   */
  depAvailability?: DepAvailability;
}

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

/** Returns true if the block's data dependency is available. */
function isDepAvailable(
  block: DashboardBlock,
  depAvailability: DepAvailability | undefined,
): boolean {
  if (block.dependsOn === null) return true;
  if (depAvailability === undefined) return true;
  // undefined key in the map → treat as available (opt-in unavailability)
  const avail = depAvailability[block.dependsOn];
  return avail !== false;
}

/**
 * Returns true if the block is dimmed for the given department.
 * Dimmed = relevant to other depts but unlikely for current dept.
 * A block is dimmed when:
 *   - relevantDepts is NOT 'all' AND department is set AND dept NOT in relevantDepts
 *   - OR irrelevantDepts is set AND department is in that list.
 */
function isDimmed(
  block: DashboardBlock,
  department: DepartmentCode | null,
): boolean {
  if (department === null) return false;

  if (
    block.relevantDepts !== 'all' &&
    !(block.relevantDepts as readonly DepartmentCode[]).includes(department)
  ) {
    return true;
  }

  if (block.irrelevantDepts?.includes(department)) {
    return true;
  }

  return false;
}

// ---------------------------------------------------------------------------
// Public functions
// ---------------------------------------------------------------------------

/**
 * Compute the seed enabled map for (segment, dept).
 * Used by the Zustand store (Layer 3) for initial seeding and dept-change
 * soft-merge: only newly-relevant blocks are seeded; existing user entries
 * are not touched by the caller.
 *
 * A block is seed-ON when:
 *   - dep is available
 *   - not dimmed for dept
 *   - segment is in defaultOnFor
 */
export function computeSeedEnabled(
  segment: Segment | null,
  department: DepartmentCode | null,
  depAvailability?: DepAvailability,
): Partial<Record<BlockId, boolean>> {
  if (segment === null) return {};

  const result: Partial<Record<BlockId, boolean>> = {};
  for (const block of DASHBOARD_BLOCKS) {
    if (!isDepAvailable(block, depAvailability)) continue;
    if (isDimmed(block, department)) {
      result[block.id] = false;
      continue;
    }
    result[block.id] = (block.defaultOnFor as readonly Segment[]).includes(segment);
  }
  return result;
}

/**
 * Effective visibility for a single block.
 * Soft merge: prefs.enabled[id] is used when present; otherwise falls
 * through to seed default. Explicit user false is always respected.
 */
export function isBlockVisible(
  block: DashboardBlock,
  segment: Segment | null,
  department: DepartmentCode | null,
  prefs: RoundsDashboardPrefs,
  depAvailability?: DepAvailability,
): boolean {
  if (segment === null) return false;
  if (!isDepAvailable(block, depAvailability)) return false;
  if (isDimmed(block, department)) return false;

  const userPref = prefs.enabled[block.id];
  if (userPref !== undefined) return userPref;
  return (block.defaultOnFor as readonly Segment[]).includes(segment);
}

/**
 * Resolve the full dashboard layout for (segment, dept, prefs).
 *
 * Returns:
 *   visibleBlocks   — IDs to render, ordered by CATEGORY_ORDER then catalog
 *   togglableBlocks — IDs the user can enable (dep OK, not dimmed) but OFF
 *   dimmedBlocks    — IDs that failed dept relevance; shown greyed in settings
 */
export function resolveDashboard(args: ResolveArgs): ResolvedDashboard {
  const { segment, department, prefs, depAvailability } = args;

  if (segment === null) {
    return { visibleBlocks: [], togglableBlocks: [], dimmedBlocks: [] };
  }

  const visibleIds: BlockId[] = [];
  const togglableIds: BlockId[] = [];
  const dimmedIds: BlockId[] = [];

  for (const block of DASHBOARD_BLOCKS) {
    // Step 1: dep check — unavailable dep → skip entirely
    if (!isDepAvailable(block, depAvailability)) continue;

    // Step 2: dept relevance check — dimmed blocks go to dimmedBlocks only
    if (isDimmed(block, department)) {
      dimmedIds.push(block.id);
      continue;
    }

    // Step 3: effective visibility (soft merge fall-through)
    const userPref = prefs.enabled[block.id];
    const on =
      userPref !== undefined
        ? userPref
        : (block.defaultOnFor as readonly Segment[]).includes(segment);

    if (on) {
      visibleIds.push(block.id);
    } else {
      togglableIds.push(block.id);
    }
  }

  // Order visibleBlocks by CATEGORY_ORDER, then by catalog array index within
  // each category (catalog order is the intended display order).
  const categoryRank = new Map<string, number>(
    CATEGORY_ORDER.map((cat, i) => [cat, i]),
  );

  const blockRankMap = new Map<BlockId, number>(
    ALL_BLOCK_IDS.map((id, catalogIndex) => {
      const block = DASHBOARD_BLOCKS.find((b) => b.id === id)!;
      const catRank = categoryRank.get(block.category) ?? 99;
      return [id, catRank * 100 + catalogIndex];
    }),
  );

  const sortedVisible = [...visibleIds].sort(
    (a, b) => (blockRankMap.get(a) ?? 9999) - (blockRankMap.get(b) ?? 9999),
  );

  return {
    visibleBlocks: sortedVisible,
    togglableBlocks: togglableIds,
    dimmedBlocks: dimmedIds,
  };
}
