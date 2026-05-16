/**
 * F340 — Bookmarks Store (v3)
 *
 * Supports multi-type bookmarks: card | score | calc | insurance | guideline | note
 *
 * Backward-compat shim:
 *   - isBookmarked(cardId)  → checks target_type='card'
 *   - toggle(legacyEntry)   → delegates to add/remove for type='card'
 *   - list()                → returns card-type entries as BookmarkEntry (legacy shape)
 *
 * New API:
 *   - add({ targetType, targetId, titleSnapshot?, categorySnapshot? })
 *   - remove(id)
 *   - toggleV2({ targetType, targetId, ... })  → returns boolean (added = true)
 *   - recordAccess(id)        → bumps lastAccessedAt + accessCount++
 *   - top20()                 → top 20 by accessCount in last 7 days
 *   - getByType(type)         → filter by target_type
 *   - search(query)           → in-memory fuzzy filter on titleSnapshot + targetId
 *   - setMemo(id, memo)       → set / clear the freeform memo field (max 500 chars)
 *
 * Persistence: AsyncStorage via zustand/middleware persist (device-local, no login required).
 * Drizzle write (bookmark_v2 table) happens lazily when DB is available; the in-memory
 * Zustand state is always the source of truth for the UI.
 *
 * v2 → v3: added optional `memo` field to BookmarkV2Entry. Existing entries get memo: undefined.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type BookmarkTargetType =
  | 'card'
  | 'score'
  | 'calc'
  | 'insurance'
  | 'guideline'
  | 'note'
  | 'checklist';

export interface BookmarkV2Entry {
  /** UUID — unique per row */
  id: string;
  targetType: BookmarkTargetType;
  targetId: string;
  /** Cached display title — avoids re-fetch on bookmarks list */
  titleSnapshot?: string;
  /** Cached category badge — avoids re-fetch on bookmarks list */
  categorySnapshot?: string;
  createdAt: number; // unix ms
  lastAccessedAt: number; // unix ms
  accessCount: number;
  /**
   * v3 — Optional freeform memo. Device-local only (Phase 0).
   * Supabase sync / RLS deferred to Phase 1 backend.
   * UI enforces max 500 chars.
   */
  memo?: string;
}

/** Legacy shape kept for backward-compat with cards/[id].tsx and bookmarks.tsx */
export interface BookmarkEntry {
  cardId: string;
  titleKo: string;
  guidelineTitleKo: string;
  societyCode: string;
  recommendation: string | null;
  reviewedAt?: string | null;
  createdAt: string; // ISO string (legacy)
}

interface AddPayload {
  targetType: BookmarkTargetType;
  targetId: string;
  titleSnapshot?: string;
  categorySnapshot?: string;
}

interface BookmarksState {
  /** v2 entries keyed by id */
  entriesById: Record<string, BookmarkV2Entry>;

  // ---- v2 API ----
  /** Insert a bookmark. No-op if (targetType, targetId) already exists. Returns the id. */
  add: (payload: AddPayload) => string;
  /** Delete by bookmark id. */
  remove: (id: string) => void;
  /** Toggle by (targetType, targetId). Returns true if just added, false if removed. */
  toggleV2: (payload: AddPayload) => boolean;
  /** Bump lastAccessedAt and increment accessCount. */
  recordAccess: (id: string) => void;
  /** Top 20 by accessCount among entries accessed in the last 7 days. */
  top20: () => BookmarkV2Entry[];
  /** All entries of a given type, sorted by createdAt desc. */
  getByType: (type: BookmarkTargetType) => BookmarkV2Entry[];
  /** In-memory fuzzy filter over titleSnapshot + targetId. p95 < 50ms for 1000 entries. */
  search: (query: string) => BookmarkV2Entry[];
  /**
   * Set or clear the freeform memo on a bookmark.
   * Passing an empty string clears the memo (sets to undefined).
   * No-op if the id does not exist.
   * UI enforces max 500 chars before calling this.
   */
  setMemo: (id: string, memo: string) => void;

  // ---- legacy API (backward compat with cards/[id].tsx + old bookmarks.tsx) ----
  isBookmarked: (cardId: string) => boolean;
  /** v2 version: checks any target_type + target_id pair */
  isBookmarkedV2: (targetType: BookmarkTargetType, targetId: string) => boolean;
  /** Legacy toggle accepting the old BookmarkEntry shape minus createdAt. */
  toggle: (entry: Omit<BookmarkEntry, 'createdAt'>) => boolean;
  /** Returns card-type entries as legacy BookmarkEntry shape. */
  list: () => BookmarkEntry[];
  clear: () => void;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function findByTypeAndId(
  entriesById: Record<string, BookmarkV2Entry>,
  targetType: BookmarkTargetType,
  targetId: string,
): BookmarkV2Entry | undefined {
  return Object.values(entriesById).find(
    (e) => e.targetType === targetType && e.targetId === targetId,
  );
}

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export const useBookmarksStore = create<BookmarksState>()(
  persist(
    (set, get) => ({
      entriesById: {},

      // ---- v2 API ----

      add: ({ targetType, targetId, titleSnapshot, categorySnapshot }) => {
        const existing = findByTypeAndId(get().entriesById, targetType, targetId);
        if (existing) return existing.id;

        const id = makeId();
        const now = Date.now();
        const entry: BookmarkV2Entry = {
          id,
          targetType,
          targetId,
          titleSnapshot,
          categorySnapshot,
          createdAt: now,
          lastAccessedAt: now,
          accessCount: 0,
        };
        set((s) => ({ entriesById: { ...s.entriesById, [id]: entry } }));
        return id;
      },

      remove: (id) => {
        set((s) => {
          const next = { ...s.entriesById };
          delete next[id];
          return { entriesById: next };
        });
      },

      toggleV2: (payload) => {
        const existing = findByTypeAndId(
          get().entriesById,
          payload.targetType,
          payload.targetId,
        );
        if (existing) {
          get().remove(existing.id);
          return false;
        }
        get().add(payload);
        return true;
      },

      recordAccess: (id) => {
        const entry = get().entriesById[id];
        if (!entry) return;
        set((s) => ({
          entriesById: {
            ...s.entriesById,
            [id]: {
              ...entry,
              lastAccessedAt: Date.now(),
              accessCount: entry.accessCount + 1,
            },
          },
        }));
      },

      top20: () => {
        const cutoff = Date.now() - SEVEN_DAYS_MS;
        return Object.values(get().entriesById)
          .filter((e) => e.lastAccessedAt >= cutoff)
          .sort((a, b) => b.accessCount - a.accessCount)
          .slice(0, 20);
      },

      getByType: (type) =>
        Object.values(get().entriesById)
          .filter((e) => e.targetType === type)
          .sort((a, b) => b.createdAt - a.createdAt),

      search: (query) => {
        if (!query.trim()) return Object.values(get().entriesById).sort((a, b) => b.createdAt - a.createdAt);
        const q = query.toLowerCase();
        return Object.values(get().entriesById)
          .filter(
            (e) =>
              e.targetId.toLowerCase().includes(q) ||
              (e.titleSnapshot ?? '').toLowerCase().includes(q) ||
              (e.categorySnapshot ?? '').toLowerCase().includes(q),
          )
          .sort((a, b) => b.createdAt - a.createdAt);
      },

      setMemo: (id, memo) => {
        const entry = get().entriesById[id];
        if (!entry) return;
        const trimmed = memo.trim();
        set((s) => ({
          entriesById: {
            ...s.entriesById,
            [id]: {
              ...entry,
              memo: trimmed.length > 0 ? trimmed : undefined,
            },
          },
        }));
      },

      // ---- legacy API ----

      isBookmarked: (cardId) =>
        Boolean(findByTypeAndId(get().entriesById, 'card', cardId)),

      isBookmarkedV2: (targetType, targetId) =>
        Boolean(findByTypeAndId(get().entriesById, targetType, targetId)),

      toggle: (entry) => {
        const existing = findByTypeAndId(get().entriesById, 'card', entry.cardId);
        if (existing) {
          get().remove(existing.id);
          return false;
        }
        get().add({
          targetType: 'card',
          targetId: entry.cardId,
          titleSnapshot: entry.titleKo,
          categorySnapshot: entry.guidelineTitleKo,
        });
        return true;
      },

      list: () => {
        const cardEntries = get().getByType('card');
        return cardEntries.map((e) => ({
          cardId: e.targetId,
          titleKo: e.titleSnapshot ?? e.targetId,
          guidelineTitleKo: e.categorySnapshot ?? '',
          societyCode: '',
          recommendation: null,
          reviewedAt: null,
          createdAt: new Date(e.createdAt).toISOString(),
        }));
      },

      clear: () => set({ entriesById: {} }),
    }),
    {
      name: 'go.bookmarks.v2',
      storage: createJSONStorage(() => AsyncStorage),
      version: 3,
      migrate: (persistedState, fromVersion) => {
        const s = (persistedState ?? {}) as { entriesById?: Record<string, BookmarkV2Entry> };
        if (fromVersion < 3) {
          // v2 → v3: add memo field (undefined) to all existing entries
          const migratedEntries: Record<string, BookmarkV2Entry> = {};
          for (const [key, entry] of Object.entries(s.entriesById ?? {})) {
            migratedEntries[key] = { memo: undefined, ...entry };
          }
          return { ...s, entriesById: migratedEntries };
        }
        return s;
      },
    },
  ),
);
