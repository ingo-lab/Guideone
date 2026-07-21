import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';

export interface ScoreCalcRecord {
  id: string;
  scoreCode: string;
  scoreNameKo: string;
  categoryKo: string;
  totalScore: number;
  tierLabelKo: string;
  tierColorHex: string;
  severity: 'low' | 'medium' | 'high';
  selectedItems: string[];
  calculatedAt: string;
  note?: string;
}

interface ScoreHistoryState {
  records: ScoreCalcRecord[];
  addRecord: (record: Omit<ScoreCalcRecord, 'id' | 'calculatedAt'>) => string;
  removeRecord: (id: string) => void;
  clearHistory: () => void;
  getByScore: (scoreCode: string) => ScoreCalcRecord[];
}

const SEVERITY_HEX: Record<'low' | 'medium' | 'high', string> = {
  low: '#10B981',
  medium: '#F59E0B',
  high: '#EF4444',
};

export function severityToHex(severity: 'low' | 'medium' | 'high'): string {
  return SEVERITY_HEX[severity];
}

export const useScoreHistoryStore = create<ScoreHistoryState>()(
  persist(
    (set, get) => ({
      records: [],

      addRecord: (record) => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        const newRecord: ScoreCalcRecord = {
          ...record,
          id,
          calculatedAt: new Date().toISOString(),
        };
        set((state) => ({ records: [newRecord, ...state.records] }));
        return id;
      },

      removeRecord: (id) => {
        set((state) => ({ records: state.records.filter((r) => r.id !== id) }));
      },

      clearHistory: () => set({ records: [] }),

      getByScore: (scoreCode) => get().records.filter((r) => r.scoreCode === scoreCode),
    }),
    {
      name: 'go.scoreHistory',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      migrate: createMigrator<ScoreHistoryState>(1, {}, 'go.scoreHistory'),
      onRehydrateStorage: createSafeRehydrate<ScoreHistoryState>('go.scoreHistory'),
    },
  ),
);
