/**
 * RS01 — Share History Store
 *
 * Tracks what content was shared, via which method, and when.
 * Used for analytics and "최근 공유" feature (Phase 1).
 *
 * State:
 *   history: ShareHistoryEntry[] — capped at MAX_ENTRIES, newest first
 *
 * Actions:
 *   addEntry(payload, method) — prepend + enforce cap
 *   getRecent(limit?)         — return newest-first slice
 *
 * Persisted via AsyncStorage (zustand persist middleware).
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';
import type { SharePayload } from '@/lib/sharing';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ShareHistoryEntry {
  payload: SharePayload;
  method: 'os' | 'clipboard' | 'qr';
  timestamp: number;
}

interface ShareHistoryState {
  history: ShareHistoryEntry[];
}

interface ShareHistoryActions {
  addEntry: (payload: SharePayload, method: ShareHistoryEntry['method']) => void;
  getRecent: (limit?: number) => ShareHistoryEntry[];
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const MAX_ENTRIES = 50;
const STORAGE_KEY = 'share-history-v1';

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export const useShareHistoryStore = create<ShareHistoryState & ShareHistoryActions>()(
  persist(
    (set, get) => ({
      history: [],

      addEntry: (payload, method) => {
        const entry: ShareHistoryEntry = {
          payload,
          method,
          timestamp: Date.now(),
        };

        set((state) => {
          const updated = [entry, ...state.history];
          // Cap at MAX_ENTRIES, newest first
          return { history: updated.slice(0, MAX_ENTRIES) };
        });
      },

      getRecent: (limit?: number) => {
        const { history } = get();
        if (limit === undefined) return history;
        return history.slice(0, limit);
      },
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => AsyncStorage),
      // MASTER_HARDENING_PLAN E2b — version + 안전 migrate/rehydrate 표준화.
      version: 1,
      migrate: createMigrator<ShareHistoryState & ShareHistoryActions>(1, {}, STORAGE_KEY),
      onRehydrateStorage: createSafeRehydrate<ShareHistoryState & ShareHistoryActions>(
        STORAGE_KEY,
      ),
    },
  ),
);
