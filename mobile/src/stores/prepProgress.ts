import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';

/**
 * 분과별 준비 체크리스트 진행률 — Round 27.
 * 디바이스 로컬. 클라우드 sync X.
 */

interface PrepState {
  /** key: prep item id, value: completed timestamp ISO */
  completedAt: Record<string, string>;
  toggle: (id: string) => void;
  reset: (ids: string[]) => void;
  isDone: (id: string) => boolean;
  countDone: (ids: string[]) => number;
}

export const usePrepProgressStore = create<PrepState>()(
  persist(
    (set, get) => ({
      completedAt: {},
      toggle: (id) =>
        set((s) => {
          const next = { ...s.completedAt };
          if (next[id]) delete next[id];
          else next[id] = new Date().toISOString();
          return { completedAt: next };
        }),
      reset: (ids) =>
        set((s) => {
          const next = { ...s.completedAt };
          for (const id of ids) delete next[id];
          return { completedAt: next };
        }),
      isDone: (id) => Boolean(get().completedAt[id]),
      countDone: (ids) => ids.filter((id) => Boolean(get().completedAt[id])).length,
    }),
    {
      name: 'go.prep-progress',
      storage: createJSONStorage(() => AsyncStorage),
      // MASTER_HARDENING_PLAN E2b — version + 안전 migrate/rehydrate 표준화.
      version: 1,
      migrate: createMigrator<PrepState>(1, {}, 'go.prep-progress'),
      onRehydrateStorage: createSafeRehydrate<PrepState>('go.prep-progress'),
    },
  ),
);
