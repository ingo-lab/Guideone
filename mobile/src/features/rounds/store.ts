/**
 * Round 115 — Rounds Mode: Zustand store (hardened)
 *
 * All patient data is device-local (secureStorage persist).
 * Fix #4 (Round 115): AsyncStorage plaintext → secureStorage (expo-secure-store
 *   on native, IndexedDB+AES-GCM on web). Existing AsyncStorage data not migrated.
 * Fix #2 (Round 115): diagnosis field now PHI-guarded in addPatient.
 * No backend calls in Phase 0.
 *
 * Auto-cleanup on init: expired sessions soft-purged, 30-day sessions hard-purged.
 * Fix #1 (Round 115): runRoundsCleanup() is now called from _layout.tsx on app
 *   start via useRoundsStore.persist.onFinishHydration().
 *
 * F250 compliant — no action verbs in string literals.
 * PIPA §23: 30-day hard purge enforced via purgeOldSessions().
 */

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { secureStorage } from '@/lib/secureStorage';

import type { DepartmentCode } from '@/data/departmentPresets';
import { isPhiSafeAlias, redactPhi } from './aliasGuard';
import {
  completeSession,
  createSession,
  expireSession,
  shouldExpire,
  shouldPurge,
} from './lifecycle';
import type {
  CheckListItem,
  RoleMode,
  RoundsLookup,
  RoundsNote,
  RoundsPatient,
  RoundsPatientStatus,
  RoundsSession,
} from './types';
import { DEFAULT_CHECKLIST_ITEMS } from './types';

// ---------------------------------------------------------------------------
// UUID helper (same as lifecycle.ts, kept local to avoid circular)
// ---------------------------------------------------------------------------

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

// ---------------------------------------------------------------------------
// State shape
// ---------------------------------------------------------------------------

interface RoundsState {
  /** ID of the currently active session (null if no active session). */
  activeSessionId: string | null;
  /** All sessions (active + completed + abandoned, until purged). */
  sessions: RoundsSession[];
  /** All patients across all sessions. */
  patients: RoundsPatient[];
}

// ---------------------------------------------------------------------------
// Actions shape
// ---------------------------------------------------------------------------

interface RoundsActions {
  /** Create + start a new session. Returns the new session ID. */
  startSession: (opts: { departmentCode?: DepartmentCode | null; roleMode: RoleMode }) => string;

  /** Mark session as completed. */
  endSession: (sessionId: string) => void;

  /** Add a patient to a session. Returns the new patient ID. PHI guard applied. */
  addPatient: (sessionId: string, alias: string, diagnosis: string) => string | null;

  /** Remove a patient from a session. */
  removePatient: (sessionId: string, patientId: string) => void;

  /** Update patient status. */
  updatePatientStatus: (patientId: string, status: RoundsPatientStatus) => void;

  /** Toggle a checklist item. Applies haptic feedback signal via return value. */
  toggleChecklistItem: (patientId: string, itemId: string) => void;

  /** Add a text/voice note to a patient. PHI guard applied. Returns note ID or null on reject. */
  addNote: (patientId: string, content: string, source: 'text' | 'voice') => string | null;

  /** Record a guideline lookup event. */
  recordLookup: (patientId: string, lookup: Omit<RoundsLookup, 'id'>) => void;

  /** Purge sessions older than 30 days. Returns count of purged sessions. */
  purgeOldSessions: () => number;

  /** Soft-expire sessions idle beyond 90 min. */
  expireIdleSessions: () => number;

  /** Get a single session by ID. */
  getSession: (sessionId: string) => RoundsSession | undefined;

  /** Get all patients for a session (ordered). */
  getPatientsForSession: (sessionId: string) => RoundsPatient[];

  /** Get a single patient by ID. */
  getPatient: (patientId: string) => RoundsPatient | undefined;

  /** Get the currently active session (or null). */
  getActiveSession: () => RoundsSession | null;
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export type RoundsStore = RoundsState & RoundsActions;

export const useRoundsStore = create<RoundsStore>()(
  persist(
    (set, get) => ({
      // -----------------------------------------------------------------------
      // Initial state
      // -----------------------------------------------------------------------
      activeSessionId: null,
      sessions: [],
      patients: [],

      // -----------------------------------------------------------------------
      // Session actions
      // -----------------------------------------------------------------------

      startSession({ departmentCode, roleMode }) {
        const session = createSession({ departmentCode, roleMode });
        set((state) => ({
          sessions: [...state.sessions, session],
          activeSessionId: session.id,
        }));
        return session.id;
      },

      endSession(sessionId) {
        set((state) => ({
          sessions: state.sessions.map((s) =>
            s.id === sessionId ? completeSession(s) : s,
          ),
          activeSessionId:
            state.activeSessionId === sessionId ? null : state.activeSessionId,
        }));
      },

      // -----------------------------------------------------------------------
      // Patient actions
      // -----------------------------------------------------------------------

      addPatient(sessionId, alias, diagnosis) {
        // PHI guard — reject if alias fails safety check
        if (!isPhiSafeAlias(alias)) {
          return null;
        }
        // Fix #2 (Round 115): diagnosis field PHI guard — "박철수 폐렴" → reject
        // Protects against user entering patient name inside the diagnosis field.
        if (!isPhiSafeAlias(diagnosis)) {
          return null;
        }
        const safeAlias = redactPhi(alias); // last-resort safety net
        const safeDiagnosis = redactPhi(diagnosis); // last-resort safety net
        const now = Date.now();
        const patientId = generateId();

        // Build default checklist
        const checklist: CheckListItem[] = DEFAULT_CHECKLIST_ITEMS.map((item) => ({
          ...item,
          id: generateId(),
        }));

        const patient: RoundsPatient = {
          id: patientId,
          sessionId,
          alias: safeAlias,
          diagnosis: safeDiagnosis,
          status: 'pending',
          displayStatus: 'TODO',  // default UI classification for filter chips
          checklist,
          notes: [],
          guidelineLookups: [],
          createdAt: now,
          updatedAt: now,
        };

        set((state) => ({
          patients: [...state.patients, patient],
          sessions: state.sessions.map((s) =>
            s.id === sessionId
              ? { ...s, patientIds: [...s.patientIds, patientId] }
              : s,
          ),
        }));

        return patientId;
      },

      removePatient(sessionId, patientId) {
        set((state) => ({
          patients: state.patients.filter((p) => p.id !== patientId),
          sessions: state.sessions.map((s) =>
            s.id === sessionId
              ? { ...s, patientIds: s.patientIds.filter((id) => id !== patientId) }
              : s,
          ),
        }));
      },

      updatePatientStatus(patientId, status) {
        set((state) => ({
          patients: state.patients.map((p) =>
            p.id === patientId
              ? { ...p, status, updatedAt: Date.now() }
              : p,
          ),
        }));
      },

      toggleChecklistItem(patientId, itemId) {
        set((state) => ({
          patients: state.patients.map((p) => {
            if (p.id !== patientId) return p;
            const checklist = p.checklist.map((item) =>
              item.id === itemId ? { ...item, checked: !item.checked } : item,
            );
            // Auto-update patient status based on checklist completion
            const allDone = checklist.every((item) => item.checked);
            const anyDone = checklist.some((item) => item.checked);
            const status: RoundsPatientStatus = allDone
              ? 'done'
              : anyDone
              ? 'active'
              : 'pending';
            return { ...p, checklist, status, updatedAt: Date.now() };
          }),
        }));
      },

      addNote(patientId, content, source) {
        if (!isPhiSafeAlias(content)) {
          return null;
        }
        const safeContent = redactPhi(content);
        const noteId = generateId();
        const note: RoundsNote = {
          id: noteId,
          content: safeContent,
          createdAt: Date.now(),
          source,
        };

        set((state) => ({
          patients: state.patients.map((p) =>
            p.id === patientId
              ? {
                  ...p,
                  notes: [...p.notes, note],
                  updatedAt: Date.now(),
                }
              : p,
          ),
          sessions: state.sessions.map((s) => {
            const patient = state.patients.find((p) => p.id === patientId);
            if (!patient || s.id !== patient.sessionId) return s;
            return { ...s, totalMemos: s.totalMemos + 1 };
          }),
        }));

        return noteId;
      },

      recordLookup(patientId, lookup) {
        const fullLookup: RoundsLookup = { ...lookup, id: generateId() };

        set((state) => ({
          patients: state.patients.map((p) =>
            p.id === patientId
              ? {
                  ...p,
                  guidelineLookups: [...p.guidelineLookups, fullLookup],
                  updatedAt: Date.now(),
                }
              : p,
          ),
          sessions: state.sessions.map((s) => {
            const patient = state.patients.find((p) => p.id === patientId);
            if (!patient || s.id !== patient.sessionId) return s;
            return { ...s, totalLookups: s.totalLookups + 1 };
          }),
        }));
      },

      // -----------------------------------------------------------------------
      // Lifecycle: purge + expire
      // -----------------------------------------------------------------------

      purgeOldSessions() {
        const { sessions, patients } = get();
        const toKeep = sessions.filter((s) => !shouldPurge(s));
        const toPurge = sessions.filter((s) => shouldPurge(s));
        const purgedIds = new Set(toPurge.map((s) => s.id));

        // Remove sessions + their patients
        const keptPatients = patients.filter((p) => !purgedIds.has(p.sessionId));

        set({ sessions: toKeep, patients: keptPatients });
        return toPurge.length;
      },

      expireIdleSessions() {
        const { sessions } = get();
        let count = 0;
        const updated = sessions.map((s) => {
          if (shouldExpire(s)) {
            count++;
            return expireSession(s);
          }
          return s;
        });

        set((state) => ({
          sessions: updated,
          // If active session was expired, clear activeSessionId
          activeSessionId:
            state.activeSessionId &&
            updated.find((s) => s.id === state.activeSessionId)?.status !== 'active'
              ? null
              : state.activeSessionId,
        }));

        return count;
      },

      // -----------------------------------------------------------------------
      // Selectors (derived from state — memoization via calling get())
      // -----------------------------------------------------------------------

      getSession(sessionId) {
        return get().sessions.find((s) => s.id === sessionId);
      },

      getPatientsForSession(sessionId) {
        const { sessions, patients } = get();
        const session = sessions.find((s) => s.id === sessionId);
        if (!session) return [];
        return session.patientIds
          .map((pid) => patients.find((p) => p.id === pid))
          .filter(Boolean) as RoundsPatient[];
      },

      getPatient(patientId) {
        return get().patients.find((p) => p.id === patientId);
      },

      getActiveSession() {
        const { activeSessionId, sessions } = get();
        if (!activeSessionId) return null;
        return sessions.find((s) => s.id === activeSessionId) ?? null;
      },
    }),
    {
      name: 'rounds-store-v1',
      // Fix #4 (Round 115): Use secureStorage (expo-secure-store on native,
      // IndexedDB+AES-GCM on web) instead of AsyncStorage (plaintext).
      // NOTE: existing AsyncStorage data is NOT migrated — Phase 0 demo data
      // is considered ephemeral. Users start with a clean store.
      storage: createJSONStorage(() => secureStorage),
      // Only persist session + patient data (not derived selectors)
      partialize: (state) => ({
        activeSessionId: state.activeSessionId,
        sessions: state.sessions,
        patients: state.patients,
      }),
    },
  ),
);

// ---------------------------------------------------------------------------
// Cleanup hook — call once at app start
// ---------------------------------------------------------------------------

/**
 * Call this in the root layout to auto-clean on every app start.
 * Exposed as a standalone function (not a hook) for testability.
 */
export function runRoundsCleanup(): { purged: number; expired: number } {
  const store = useRoundsStore.getState();
  const purged = store.purgeOldSessions();
  const expired = store.expireIdleSessions();
  return { purged, expired };
}
