/**
 * Follow-up Note store — Area 2 (notes follow-up system).
 *
 * Stores scheduled follow-up tasks tied to case note IDs.
 * PHI guard: patientLabel MUST pass isPhiSafeAlias before upsert.
 * Persist: secureStorage (expo-secure-store on native, IDB-AES on web).
 *
 * No "권고/처방/진단" action words per ingo_clinical spec §2.2.
 */

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { isPhiSafeAlias } from '@/features/rounds/aliasGuard';
import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';
import { secureStorage } from '@/lib/secureStorage';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type FollowupType =
  | 'lab_check'
  | 'medication_review'
  | 'imaging'
  | 'consult'
  | 'custom';

export type FollowupStatus = 'pending' | 'done' | 'dismissed';

export interface FollowupNote {
  noteId: string;
  /** Anonymous alias only — validated with isPhiSafeAlias before write */
  patientLabel: string;
  followupType: FollowupType;
  /** ISO date string (YYYY-MM-DD) */
  followupDueAt: string;
  followupStatus: FollowupStatus;
  /** ISO datetime string for scheduled device reminder */
  reminderAt?: string;
  createdAt: string;
}

export const FOLLOWUP_TYPE_LABELS: Record<FollowupType, string> = {
  lab_check: '검사 확인',
  medication_review: '투약 검토',
  imaging: '영상 확인',
  consult: '협진',
  custom: '기타',
};

// ---------------------------------------------------------------------------
// Store state / actions
// ---------------------------------------------------------------------------

interface FollowupState {
  byNoteId: Record<string, FollowupNote>;

  /**
   * Add or update a follow-up.
   * Validates patientLabel with isPhiSafeAlias — rejects PHI.
   * Returns { ok: true } on success, { ok: false; reason: string } on rejection.
   */
  addFollowup: (
    entry: Omit<FollowupNote, 'createdAt'>,
  ) => { ok: true } | { ok: false; reason: string };

  /** Update the status of a single follow-up by noteId. */
  updateStatus: (noteId: string, status: FollowupStatus) => void;

  /** Remove a follow-up entry permanently. */
  remove: (noteId: string) => void;

  /** Returns follow-up notes due on today's date (YYYY-MM-DD). */
  getPendingToday: () => FollowupNote[];

  /** Returns overdue follow-ups (dueAt < today, status === 'pending'). */
  getOverdue: () => FollowupNote[];

  /** All entries sorted by dueAt asc. */
  listAll: () => FollowupNote[];

  /** Clear all — dev/test only. */
  clearAll: () => void;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function todayIso(): string {
  return new Date().toISOString().slice(0, 10); // YYYY-MM-DD
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export const useFollowupStore = create<FollowupState>()(
  persist(
    (set, get) => ({
      byNoteId: {},

      addFollowup: (entry) => {
        // PHI guard — hard reject
        if (!isPhiSafeAlias(entry.patientLabel)) {
          return {
            ok: false,
            reason: '환자 별칭에 개인정보가 포함된 것 같습니다. alias 형식으로 입력하세요.',
          };
        }

        const now = new Date().toISOString();
        set((s) => ({
          byNoteId: {
            ...s.byNoteId,
            [entry.noteId]: {
              ...entry,
              createdAt: s.byNoteId[entry.noteId]?.createdAt ?? now,
            },
          },
        }));
        return { ok: true };
      },

      updateStatus: (noteId, status) =>
        set((s) => {
          const existing = s.byNoteId[noteId];
          if (!existing) return s;
          return {
            byNoteId: {
              ...s.byNoteId,
              [noteId]: { ...existing, followupStatus: status },
            },
          };
        }),

      remove: (noteId) =>
        set((s) => {
          const next = { ...s.byNoteId };
          delete next[noteId];
          return { byNoteId: next };
        }),

      getPendingToday: () => {
        const today = todayIso();
        return Object.values(get().byNoteId).filter(
          (f) => f.followupStatus === 'pending' && f.followupDueAt === today,
        );
      },

      getOverdue: () => {
        const today = todayIso();
        return Object.values(get().byNoteId)
          .filter((f) => f.followupStatus === 'pending' && f.followupDueAt < today)
          .sort((a, b) => a.followupDueAt.localeCompare(b.followupDueAt));
      },

      listAll: () =>
        Object.values(get().byNoteId).sort((a, b) =>
          a.followupDueAt.localeCompare(b.followupDueAt),
        ),

      clearAll: () => set({ byNoteId: {} }),
    }),
    {
      name: 'go.followups',
      storage: createJSONStorage(() => secureStorage),
      version: 1,
      migrate: createMigrator<FollowupState>(1, {}, 'go.followups'),
      onRehydrateStorage: createSafeRehydrate<FollowupState>('go.followups'),
    },
  ),
);
