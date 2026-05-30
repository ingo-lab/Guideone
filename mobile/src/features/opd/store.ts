/**
 * R174 — OPD (외래) Zustand store.
 *
 * Storage: secureStorage (PHI-adjacent — aliases only, never raw names).
 *   - Native: expo-secure-store (encrypted keychain)
 *   - Web: AsyncStorage fallback
 *
 * Schema versioned `go.opd.visits.v1` — bump on incompatible migration.
 *
 * PHI guard: reuse `isPhiSafeAlias` from rounds/aliasGuard — same
 *   contract (Korean names, RRN, chart numbers rejected).
 *
 * F250: store does not enforce verb-removal in chiefComplaint/notes
 *   (user-typed). Enforcement is at UI layer (TextInput maxLength + lint).
 *   Store only enforces length + alias safety + PHI redaction.
 */

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { isPhiSafeAlias, redactPhi } from '@/features/rounds/aliasGuard';
import { secureStorage } from '@/lib/secureStorage';

import {
  OPD_LIMITS,
  type OpdVisit,
  type OpdVisitInput,
  type OpdVisitUpdate,
  type ValidateResult,
  type VisitType,
  validateOpdInput,
} from './types';

// ---------------------------------------------------------------------------
// Utilities
// ---------------------------------------------------------------------------

function newVisitId(): string {
  const ts = Date.now().toString(36);
  const rand = Math.floor(Math.random() * 0x10000).toString(36).padStart(3, '0');
  return `v_${ts}_${rand}`;
}

function startOfDay(ms: number): number {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function endOfDay(ms: number): number {
  const d = new Date(ms);
  d.setHours(23, 59, 59, 999);
  return d.getTime();
}

// ---------------------------------------------------------------------------
// Store shape
// ---------------------------------------------------------------------------

export interface OpdState {
  visits: OpdVisit[];
}

export type CreateVisitResult = ValidateResult & { id?: string };

export interface OpdActions {
  /**
   * Create new visit. Validates length + PHI guard. Trims patientAlias.
   * Returns `{ok: true, id}` on success; `{ok: false, reason}` on rejection.
   */
  createVisit: (input: OpdVisitInput) => CreateVisitResult;

  /** Partial update. id required. */
  updateVisit: (id: string, patch: OpdVisitUpdate) => boolean;

  /** Mark visit as arrived (sets arrivedAt = now). Idempotent. */
  markArrived: (id: string) => boolean;

  /**
   * Mark visit as completed (sets completedAt = now).
   * If `nextScheduledAt` provided, sets it too — for 만성관리 next-visit autopopulate.
   */
  markCompleted: (id: string, nextScheduledAt?: number) => boolean;

  /** Delete visit by id. Returns true if removed. */
  deleteVisit: (id: string) => boolean;

  /** Clear all visits — for testing + "전체 삭제" action. */
  clearAll: () => void;

  // ---------- Selectors (derived getters, not state) ----------

  /** All visits scheduled on the given local-day. Sorted ascending by scheduledAt. */
  getVisitsByDate: (dayMs: number) => OpdVisit[];

  /** Today's visits (uses local Date.now()). */
  getTodayVisits: () => OpdVisit[];

  /** All upcoming visits (scheduledAt > now, not completed), sorted ascending. */
  getUpcomingVisits: (limit?: number) => OpdVisit[];

  /** Visits with nextScheduledAt within next N days — 다음 진료 quick view. */
  getNextScheduled: (withinDays: number) => OpdVisit[];

  /** Count of visits by visit type for a given day. */
  getVisitCountByType: (dayMs: number) => Record<VisitType, number>;

  /** Single visit by id. */
  getById: (id: string) => OpdVisit | undefined;
}

export type OpdStore = OpdState & OpdActions;

const STORAGE_KEY = 'go.opd.visits.v1';

export const useOpdStore = create<OpdStore>()(
  persist(
    (set, get) => ({
      visits: [],

      createVisit: (input) => {
        const v = validateOpdInput(input);
        if (!v.ok) return v;

        const trimmedAlias = input.patientAlias.trim();
        if (!isPhiSafeAlias(trimmedAlias)) {
          return { ok: false, reason: 'patientAlias 실명·식별번호 의심' };
        }

        const id = newVisitId();
        const now = Date.now();
        const visit: OpdVisit = {
          id,
          patientAlias: trimmedAlias,
          visitType: input.visitType,
          scheduledAt: input.scheduledAt,
          chiefComplaint: input.chiefComplaint
            ? redactPhi(input.chiefComplaint.slice(0, OPD_LIMITS.chiefComplaint))
            : undefined,
          chronicConditions: input.chronicConditions
            .map((c) => c.trim())
            .filter((c) => c.length > 0),
          nextScheduledAt: input.nextScheduledAt,
          notes: input.notes ? redactPhi(input.notes.slice(0, OPD_LIMITS.notes)) : undefined,
          createdAt: now,
          updatedAt: now,
        };

        set((s) => ({ visits: [...s.visits, visit] }));
        return { ok: true, id };
      },

      updateVisit: (id, patch) => {
        let found = false;
        set((s) => {
          const next = s.visits.map((v) => {
            if (v.id !== id) return v;
            found = true;
            return {
              ...v,
              ...patch,
              id: v.id,
              createdAt: v.createdAt,
              updatedAt: Date.now(),
              chiefComplaint:
                patch.chiefComplaint !== undefined
                  ? patch.chiefComplaint
                    ? redactPhi(patch.chiefComplaint.slice(0, OPD_LIMITS.chiefComplaint))
                    : undefined
                  : v.chiefComplaint,
              notes:
                patch.notes !== undefined
                  ? patch.notes
                    ? redactPhi(patch.notes.slice(0, OPD_LIMITS.notes))
                    : undefined
                  : v.notes,
            };
          });
          return { visits: next };
        });
        return found;
      },

      markArrived: (id) => {
        const v = get().visits.find((x) => x.id === id);
        if (!v) return false;
        if (v.arrivedAt !== undefined) return true;
        return get().updateVisit(id, { arrivedAt: Date.now() });
      },

      markCompleted: (id, nextScheduledAt) => {
        const v = get().visits.find((x) => x.id === id);
        if (!v) return false;
        const patch: OpdVisitUpdate = { completedAt: Date.now() };
        if (nextScheduledAt !== undefined) patch.nextScheduledAt = nextScheduledAt;
        return get().updateVisit(id, patch);
      },

      deleteVisit: (id) => {
        let removed = false;
        set((s) => {
          const next = s.visits.filter((v) => {
            if (v.id === id) {
              removed = true;
              return false;
            }
            return true;
          });
          return { visits: next };
        });
        return removed;
      },

      clearAll: () => set({ visits: [] }),

      // ---------- Selectors ----------

      getVisitsByDate: (dayMs) => {
        const start = startOfDay(dayMs);
        const end = endOfDay(dayMs);
        return get()
          .visits.filter((v) => v.scheduledAt >= start && v.scheduledAt <= end)
          .sort((a, b) => a.scheduledAt - b.scheduledAt);
      },

      getTodayVisits: () => get().getVisitsByDate(Date.now()),

      getUpcomingVisits: (limit) => {
        const now = Date.now();
        const sorted = get()
          .visits.filter((v) => v.scheduledAt > now && !v.completedAt)
          .sort((a, b) => a.scheduledAt - b.scheduledAt);
        return limit ? sorted.slice(0, limit) : sorted;
      },

      getNextScheduled: (withinDays) => {
        const now = Date.now();
        const horizon = now + withinDays * 24 * 60 * 60 * 1000;
        return get()
          .visits.filter(
            (v) =>
              v.nextScheduledAt !== undefined &&
              v.nextScheduledAt >= now &&
              v.nextScheduledAt <= horizon,
          )
          .sort((a, b) => (a.nextScheduledAt ?? 0) - (b.nextScheduledAt ?? 0));
      },

      getVisitCountByType: (dayMs) => {
        const counts: Record<VisitType, number> = {
          초진: 0,
          재진: 0,
          만성관리: 0,
          검사결과: 0,
        };
        for (const v of get().getVisitsByDate(dayMs)) {
          counts[v.visitType] += 1;
        }
        return counts;
      },

      getById: (id) => get().visits.find((v) => v.id === id),
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => secureStorage),
      version: 1,
      partialize: (state) => ({ visits: state.visits }),
    },
  ),
);
