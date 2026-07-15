/**
 * guidelinesFilter — persisted filter state for the Guidelines tab.
 *
 * BUG-GL02-B fix (Round 124): local useState was destroyed when the tab
 * blurred/focused via expo-router tab stack. Moved to Zustand + secureStorage
 * persist so the selected ContentType survives navigation.
 *
 * BUG-GL02-A fix (Round 124): default activeType is '가이드라인' (not '전체').
 * Acceptance criterion bullet 1 requires the Guidelines tab to open on
 * guidelines content by default.
 *
 * Storage key: 'guidelines-filter-v1'
 * Storage backend: secureStorage (expo-secure-store on native, IndexedDB AES-GCM on web).
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';
import { secureStorage } from '@/lib/secureStorage';
import type { ContentType } from '@/ui/molecules/TypeFilterBar';

interface GuidelinesFilterState {
  activeType: ContentType;
  setActiveType: (t: ContentType) => void;
  /** Round 142 — user dismissed the protocol-discovery banner */
  protocolBannerDismissed: boolean;
  dismissProtocolBanner: () => void;
}

export const useGuidelinesFilterStore = create<GuidelinesFilterState>()(
  persist(
    (set) => ({
      // BUG-GL02-A: default is '가이드라인' not '전체' per acceptance bullet 1.
      activeType: '가이드라인',
      setActiveType: (t) => set({ activeType: t }),
      protocolBannerDismissed: false,
      dismissProtocolBanner: () => set({ protocolBannerDismissed: true }),
    }),
    {
      name: 'guidelines-filter-v1',
      storage: createJSONStorage(() => secureStorage),
      // MASTER_HARDENING_PLAN E2b — version + 안전 migrate/rehydrate 표준화.
      version: 1,
      migrate: createMigrator<GuidelinesFilterState>(1, {}, 'guidelines-filter-v1'),
      onRehydrateStorage: createSafeRehydrate<GuidelinesFilterState>('guidelines-filter-v1'),
    },
  ),
);
