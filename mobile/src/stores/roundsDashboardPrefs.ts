/**
 * R169d — 회진 대시보드 customization Layer 3: user preference store.
 *
 * 3-layer model role:
 *   Layer 1+2 = catalog + resolver (roundsDashboardBlocks.ts / roundsDashboardResolver.ts)
 *   Layer 3 = this store = user toggles persisted to AsyncStorage.
 *
 * Soft-merge (Decision 1c):
 *   Dept change ADDS newly-relevant blocks at default ON without touching
 *   existing user-explicit OFF entries. This is naturally achieved because
 *   resolver's fall-through reads: missing key in `enabled` → use default.
 *   This store does NOT rewrite `enabled` on dept change. It only tracks
 *   `lastSeededSegment` / `lastSeededDept` so the settings UI can surface
 *   a "N개 새 추천 블록" affordance via `countNewlyRelevant`.
 *
 * Phase 1 = toggle only. Reorder is Phase 2 — no reorder functions here.
 *
 * Toggle semantics (3-state):
 *   undefined (key absent) → false (user pressed OFF on a default-ON block)
 *   false → true (user pressed ON)
 *   true  → false (user pressed OFF)
 *
 * Persist key: 'go.rounds.dashboardPrefs.v1' (AsyncStorage, non-sensitive).
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { DepartmentCode } from '@/data/departmentPresets';
import type { BlockId, EnabledMap, RoundsDashboardPrefs } from '@/data/roundsDashboardTypes';
import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';
import type { Segment } from '@/stores/auth';

// ---------------------------------------------------------------------------
// Store interface
// ---------------------------------------------------------------------------

export interface RoundsDashboardPrefsStore extends RoundsDashboardPrefs {
  /**
   * Toggle a single block.
   * Cycle: undefined → false → true → false → ...
   * (undefined = "using default"; pressing OFF = stores explicit false)
   */
  toggleBlock: (id: BlockId) => void;

  /** Explicitly set a block's enabled state. */
  setBlockEnabled: (id: BlockId, value: boolean) => void;

  /**
   * Clear user override for a block, reverting to segment/dept default.
   * Settings UI "되돌리기" per-block action.
   */
  clearBlockOverride: (id: BlockId) => void;

  /**
   * Reset ALL overrides to empty (= full revert to defaults).
   * Settings UI "기본값으로 복원" button.
   */
  resetToDefault: () => void;

  /**
   * Record the segment+dept at the time of last seed application.
   * Called by hook whenever auth segment or department changes.
   */
  markSeeded: (segment: Segment | null, department: DepartmentCode | null) => void;

  /**
   * Count blocks that are currently default-ON in `currentDefaults` but have
   * no explicit entry in `enabled` (= newly relevant since the user last
   * explicitly interacted with them). Used by settings UI affordance.
   *
   * @param currentDefaults EnabledMap from the resolver for current (seg, dept).
   */
  countNewlyRelevant: (currentDefaults: EnabledMap) => number;
}

// ---------------------------------------------------------------------------
// Store implementation
// ---------------------------------------------------------------------------

export const useRoundsDashboardPrefs = create<RoundsDashboardPrefsStore>()(
  persist(
    (set, get) => ({
      // --- initial state ---
      enabled: {},
      lastSeededSegment: null,
      lastSeededDept: null,

      // --- actions ---

      toggleBlock: (id) => {
        set((s) => {
          const current = s.enabled[id];
          const next: EnabledMap = { ...s.enabled };
          if (current === undefined) {
            // No override → user pressed toggle → store explicit false
            next[id] = false;
          } else {
            // Already explicit → flip
            next[id] = !current;
          }
          return { enabled: next };
        });
      },

      setBlockEnabled: (id, value) => {
        set((s) => ({ enabled: { ...s.enabled, [id]: value } }));
      },

      clearBlockOverride: (id) => {
        set((s) => {
          const next: EnabledMap = { ...s.enabled };
          delete next[id];
          return { enabled: next };
        });
      },

      resetToDefault: () => {
        set({ enabled: {} });
      },

      markSeeded: (segment, department) => {
        set({ lastSeededSegment: segment, lastSeededDept: department });
      },

      countNewlyRelevant: (currentDefaults) => {
        const { enabled } = get();
        let count = 0;
        for (const key in currentDefaults) {
          const blockId = key as BlockId;
          if (currentDefaults[blockId] === true && !(blockId in enabled)) {
            count++;
          }
        }
        return count;
      },
    }),
    {
      name: 'go.rounds.dashboardPrefs.v1',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      migrate: createMigrator<RoundsDashboardPrefsStore>(1, {}, 'go.rounds.dashboardPrefs.v1'),
      onRehydrateStorage: createSafeRehydrate<RoundsDashboardPrefsStore>(
        'go.rounds.dashboardPrefs.v1',
      ),
    },
  ),
);

// ---------------------------------------------------------------------------
// Lightweight per-block selector — avoids re-rendering on unrelated changes
// ---------------------------------------------------------------------------

/**
 * Returns the explicit user override for a block, or `undefined` if the block
 * is using the resolver default (no override stored).
 */
export function useBlockEnabled(id: BlockId): boolean | undefined {
  return useRoundsDashboardPrefs((s) => s.enabled[id]);
}
