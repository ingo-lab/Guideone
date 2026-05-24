/**
 * opdNotes store — R195 Phase B (F081)
 *
 * Persists per-guideline OPD memo text (free-form clinical note for outpatient
 * sessions). Each note is keyed by guidelineId. Notes survive app restarts via
 * AsyncStorage.
 *
 * PHI guard: callers MUST run text through isPhiSafeAlias / looksLikePhi before
 * calling upsert. This store does not enforce the check itself — enforcement is
 * the OpdQuickCard organism's responsibility so the user gets inline feedback.
 *
 * Security: uses AsyncStorage for non-token data per existing caseNotes pattern.
 * Token data (auth) stays in expo-secure-store. Memos are non-sensitive references.
 *
 * F250: no action verbs in field names or UI copy from this store.
 *
 * Called by: mobile/src/ui/organisms/OpdQuickCard.tsx
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export interface OpdNoteEntry {
  /** The catalog guideline id (e.g. "C01") */
  guidelineId: string;
  /** Free-text memo. Max 1000 chars enforced at upsert time. */
  text: string;
  updatedAt: string;
}

interface OpdNotesState {
  byGuidelineId: Record<string, OpdNoteEntry>;
  /** Get the current note text for a guidelineId (undefined if none). */
  get: (guidelineId: string) => OpdNoteEntry | undefined;
  /** Upsert a memo. Empty string clears the note (removes the entry). */
  upsert: (guidelineId: string, text: string) => void;
  remove: (guidelineId: string) => void;
  clearAll: () => void;
}

const MAX_NOTE_CHARS = 1000;

export const useOpdNotesStore = create<OpdNotesState>()(
  persist(
    (set, get) => ({
      byGuidelineId: {},

      get: (guidelineId) => get().byGuidelineId[guidelineId],

      upsert: (guidelineId, text) => {
        if (!text.trim()) {
          // Empty → remove
          set((s) => {
            const next = { ...s.byGuidelineId };
            delete next[guidelineId];
            return { byGuidelineId: next };
          });
          return;
        }
        const trimmed = text.slice(0, MAX_NOTE_CHARS);
        const now = new Date().toISOString();
        set((s) => ({
          byGuidelineId: {
            ...s.byGuidelineId,
            [guidelineId]: {
              guidelineId,
              text: trimmed,
              updatedAt: now,
            },
          },
        }));
      },

      remove: (guidelineId) =>
        set((s) => {
          const next = { ...s.byGuidelineId };
          delete next[guidelineId];
          return { byGuidelineId: next };
        }),

      clearAll: () => set({ byGuidelineId: {} }),
    }),
    {
      name: 'guideone-opd-notes',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
