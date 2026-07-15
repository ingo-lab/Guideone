/**
 * noteComments store — Round 28.
 *
 * Device-only Phase 0: user-added comments overlaid on seed data.
 * Persisted via AsyncStorage (zustand/middleware persist).
 *
 * PHI guard: rejects input matching looksLikePhi before saving.
 * Phase 1: Supabase sync with doctor-auth + server-side spam filter.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { findNoteById, type NoteComment } from '@/data/communityNotes';
import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';

// ─── PHI heuristic ───────────────────────────────────────────────────────────
// Reuses same patterns as caseNotes.ts looksLikePhi plus phone/email.
export function looksLikePhi(text: string): boolean {
  if (/\d{6}-?\d{7}/.test(text)) return true; // 주민번호
  if (/(M|H|N)\d{6,9}/i.test(text)) return true; // 병록번호 추정
  if (/[가-힣]{3}\s*\d/.test(text)) return true; // 한글 이름 + 번호
  if (/01[016789]-?\d{3,4}-?\d{4}/.test(text)) return true; // 전화번호
  if (/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(text)) return true; // 이메일
  return false;
}

// ─── Quick ID generator ───────────────────────────────────────────────────────
function newCommentId(): string {
  return `ucmt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

// ─── Store shape ─────────────────────────────────────────────────────────────
interface NoteCommentsState {
  byNoteId: Record<string, NoteComment[]>;

  /**
   * Returns seed comments merged with user-added comments, sorted newest first.
   * Seed comments come from the note's `comments` field; user comments are
   * stored in this store. Deduplication by id prevents double-display.
   */
  getComments: (noteId: string) => NoteComment[];

  /**
   * Adds a user comment. Throws if PHI detected (caller should catch and Alert).
   */
  addComment: (
    noteId: string,
    body: string,
    segment: NoteComment['segment'],
    hospitalAlias: string,
  ) => void;

  removeComment: (noteId: string, commentId: string) => void;

  upvote: (noteId: string, commentId: string) => void;
}

export const useNoteCommentsStore = create<NoteCommentsState>()(
  persist(
    (set, get) => ({
      byNoteId: {},

      getComments: (noteId) => {
        const note = findNoteById(noteId);
        const seedComments: NoteComment[] = note?.comments ?? [];
        const userComments: NoteComment[] = get().byNoteId[noteId] ?? [];

        // Merge: user-added take precedence for upvote counts on same id.
        const userIds = new Set(userComments.map((c) => c.id));
        const dedupedSeed = seedComments.filter((c) => !userIds.has(c.id));

        return [...userComments, ...dedupedSeed].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        );
      },

      addComment: (noteId, body, segment, hospitalAlias) => {
        if (looksLikePhi(body)) {
          throw new Error('PHI_DETECTED');
        }
        const trimmed = body.trim();
        if (!trimmed) return;

        const comment: NoteComment = {
          id: newCommentId(),
          segment,
          hospitalAlias,
          bodyKo: trimmed,
          createdAt: new Date().toISOString(),
          upvotes: 0,
        };

        set((s) => ({
          byNoteId: {
            ...s.byNoteId,
            [noteId]: [comment, ...(s.byNoteId[noteId] ?? [])],
          },
        }));
      },

      removeComment: (noteId, commentId) =>
        set((s) => ({
          byNoteId: {
            ...s.byNoteId,
            [noteId]: (s.byNoteId[noteId] ?? []).filter((c) => c.id !== commentId),
          },
        })),

      upvote: (noteId, commentId) =>
        set((s) => {
          const list = s.byNoteId[noteId] ?? [];
          // Only user-added comments can be upvoted locally (seed upvotes are read-only).
          const updated = list.map((c) =>
            c.id === commentId ? { ...c, upvotes: (c.upvotes ?? 0) + 1 } : c,
          );
          return {
            byNoteId: { ...s.byNoteId, [noteId]: updated },
          };
        }),
    }),
    {
      name: 'guideone-note-comments',
      storage: createJSONStorage(() => AsyncStorage),
      // MASTER_HARDENING_PLAN E2b — version + 안전 migrate/rehydrate 표준화.
      version: 1,
      migrate: createMigrator<NoteCommentsState>(1, {}, 'guideone-note-comments'),
      onRehydrateStorage: createSafeRehydrate<NoteCommentsState>('guideone-note-comments'),
    },
  ),
);
