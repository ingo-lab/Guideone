/**
 * Personal Library — Zustand store (F011)
 *
 * Round 191 — persisted via secureStorage (expo-secure-store on native,
 * IndexedDB+AES-GCM on web). Hydration pattern matches useAuthStore.
 *
 * Persist key: 'go.library.v1'
 *
 * Copyright safety: PDFs stay on device. Store contains only metadata.
 *
 * F250 — no action verbs in string literals.
 * PIPA: no PHI stored (IDs and filenames only).
 */

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { secureStorage } from '@/lib/secureStorage';

import type { LibraryEntry } from './types';

// ---------------------------------------------------------------------------
// State shape
// ---------------------------------------------------------------------------

interface LibraryState {
  /** All library entries, newest first */
  entries: LibraryEntry[];
  /** True once the persisted state has been hydrated from storage */
  _hasHydrated: boolean;
}

// ---------------------------------------------------------------------------
// Actions shape
// ---------------------------------------------------------------------------

interface LibraryActions {
  /** Add a new entry (prepend so newest appears first). */
  addEntry: (entry: LibraryEntry) => void;
  /** Remove entry by id. Does NOT delete the underlying file — caller handles that. */
  removeEntry: (id: string) => void;
  /** Partial-update an entry by id (immutable patch). */
  updateEntry: (id: string, patch: Partial<Omit<LibraryEntry, 'id'>>) => void;
  /** Look up a single entry by linked guidelineId. Returns null if not found. */
  findByGuidelineId: (guidelineId: string) => LibraryEntry | null;
  /** Return all entries (shallow copy). */
  getAll: () => LibraryEntry[];
  /** Internal — called by onFinishHydration. */
  _setHasHydrated: (value: boolean) => void;
}

export type LibraryStore = LibraryState & LibraryActions;

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export const useLibraryStore = create<LibraryStore>()(
  persist(
    (set, get) => ({
      // -----------------------------------------------------------------------
      // Initial state
      // -----------------------------------------------------------------------
      entries: [],
      _hasHydrated: false,

      // -----------------------------------------------------------------------
      // Actions
      // -----------------------------------------------------------------------

      addEntry(entry) {
        set((state) => ({
          entries: [entry, ...state.entries],
        }));
      },

      removeEntry(id) {
        set((state) => ({
          entries: state.entries.filter((e) => e.id !== id),
        }));
      },

      updateEntry(id, patch) {
        set((state) => ({
          entries: state.entries.map((e) =>
            e.id === id ? { ...e, ...patch } : e,
          ),
        }));
      },

      findByGuidelineId(guidelineId) {
        return get().entries.find((e) => e.guidelineId === guidelineId) ?? null;
      },

      getAll() {
        return [...get().entries];
      },

      _setHasHydrated(value) {
        set({ _hasHydrated: value });
      },
    }),
    {
      name: 'go.library.v1',
      storage: createJSONStorage(() => secureStorage),
      onRehydrateStorage: () => (state) => {
        state?._setHasHydrated(true);
      },
      partialize: (state) => ({
        entries: state.entries,
      }),
    },
  ),
);
