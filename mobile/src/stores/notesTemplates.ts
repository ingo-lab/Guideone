/**
 * Round 106 — Notes Templates Store.
 *
 * Manages user's draft notes from templates. AsyncStorage persist.
 * Server PHI count = 0 (device-local only).
 *
 * Key flows:
 *   createDraft(templateId) → returns new draftId with empty values
 *   updateField(draftId, key, value) → live edit
 *   markCompleted(draftId) → finalize
 *   deleteDraft(draftId) → user removes
 *   purgeOld() → 30-day auto-delete completed drafts (PIPA-aligned)
 *
 * Round 107 will add:
 *   transcribeIntoField(draftId, key, audioBlob) — Whisper STT
 *   liveBindCheckList(draftId) — speech keyword auto-tick
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { DraftNote } from '@/features/notes/templates/types';
import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';

const PURGE_AFTER_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

function genId(): string {
  return `draft_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

interface NotesTemplatesState {
  drafts: Record<string, DraftNote>;

  /** Create a new empty draft from a template id. Returns the new draftId. */
  createDraft: (templateId: string) => string;

  /** Update a single field in a draft. Updates updatedAt. */
  updateField: (draftId: string, fieldKey: string, value: string) => void;

  /** Replace many fields at once. */
  updateFields: (draftId: string, patch: Record<string, string>) => void;

  /** Mark a draft as completed. */
  markCompleted: (draftId: string) => void;

  /** Reopen a completed draft for further editing. */
  reopenDraft: (draftId: string) => void;

  /** Delete a draft. */
  deleteDraft: (draftId: string) => void;

  /** Auto-delete completed drafts older than 30 days. */
  purgeOld: () => void;

  /** Selectors. */
  list: (filter?: 'all' | 'draft' | 'completed') => DraftNote[];
  byTemplateId: (templateId: string) => DraftNote[];
  count: () => { total: number; drafts: number; completed: number };
}

export const useNotesTemplatesStore = create<NotesTemplatesState>()(
  persist(
    (set, get) => ({
      drafts: {},

      createDraft: (templateId) => {
        const now = Date.now();
        const id = genId();
        const draft: DraftNote = {
          id,
          templateId,
          createdAt: now,
          updatedAt: now,
          values: {},
          status: 'draft',
          completedAt: 0,
        };
        set((s) => ({ drafts: { ...s.drafts, [id]: draft } }));
        return id;
      },

      updateField: (draftId, fieldKey, value) => {
        const d = get().drafts[draftId];
        if (!d) return;
        set((s) => ({
          drafts: {
            ...s.drafts,
            [draftId]: {
              ...d,
              values: { ...d.values, [fieldKey]: value },
              updatedAt: Date.now(),
            },
          },
        }));
      },

      updateFields: (draftId, patch) => {
        const d = get().drafts[draftId];
        if (!d) return;
        set((s) => ({
          drafts: {
            ...s.drafts,
            [draftId]: {
              ...d,
              values: { ...d.values, ...patch },
              updatedAt: Date.now(),
            },
          },
        }));
      },

      markCompleted: (draftId) => {
        const d = get().drafts[draftId];
        if (!d) return;
        set((s) => ({
          drafts: {
            ...s.drafts,
            [draftId]: {
              ...d,
              status: 'completed',
              completedAt: Date.now(),
              updatedAt: Date.now(),
            },
          },
        }));
      },

      reopenDraft: (draftId) => {
        const d = get().drafts[draftId];
        if (!d) return;
        set((s) => ({
          drafts: {
            ...s.drafts,
            [draftId]: {
              ...d,
              status: 'draft',
              completedAt: 0,
              updatedAt: Date.now(),
            },
          },
        }));
      },

      deleteDraft: (draftId) => {
        const drafts = { ...get().drafts };
        delete drafts[draftId];
        set({ drafts });
      },

      purgeOld: () => {
        const now = Date.now();
        const next: Record<string, DraftNote> = {};
        let removed = 0;
        for (const [id, d] of Object.entries(get().drafts)) {
          if (d.status === 'completed' && now - d.completedAt >= PURGE_AFTER_MS) {
            removed++;
            continue;
          }
          next[id] = d;
        }
        if (removed > 0) set({ drafts: next });
      },

      list: (filter = 'all') => {
        const all = Object.values(get().drafts);
        const filtered =
          filter === 'all' ? all : all.filter((d) => d.status === filter);
        // Sort: drafts first, then by updatedAt desc
        return filtered.sort((a, b) => {
          if (a.status !== b.status) return a.status === 'draft' ? -1 : 1;
          return b.updatedAt - a.updatedAt;
        });
      },

      byTemplateId: (templateId) =>
        Object.values(get().drafts).filter((d) => d.templateId === templateId),

      count: () => {
        const all = Object.values(get().drafts);
        let drafts = 0;
        let completed = 0;
        for (const d of all) {
          if (d.status === 'draft') drafts++;
          else completed++;
        }
        return { total: all.length, drafts, completed };
      },
    }),
    {
      name: 'go.notesTemplates.v1',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      migrate: createMigrator<NotesTemplatesState>(1, {}, 'go.notesTemplates.v1'),
      onRehydrateStorage: createSafeRehydrate<NotesTemplatesState>(
        'go.notesTemplates.v1',
      ),
    },
  ),
);
