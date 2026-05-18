/**
 * Round 116 — Rounds Mode: Zustand store (network-first sync added)
 *
 * All patient data is device-local (secureStorage persist).
 * Fix #4 (Round 115): AsyncStorage plaintext → secureStorage (expo-secure-store
 *   on native, IndexedDB+AES-GCM on web). Existing AsyncStorage data not migrated.
 * Fix #2 (Round 115): diagnosis field now PHI-guarded in addPatient.
 *
 * Round 116 additions:
 *   - syncMode: 'local-only' | 'network-first' — default 'local-only'.
 *   - backendSessionId: string | null — backend session ID once synced.
 *   - attachBackendSession(localId, backendId): links a local session to its
 *     backend counterpart. After this, screens can fire background PATCH/POST.
 *   - backendPatientIds: Record<localPatientId, backendPatientId> — allows
 *     the patient detail screen to PATCH the correct backend patient.
 *     (Plain Record for JSON-serialisable persist.)
 *
 * Offline guarantee: all local-only actions continue to work exactly as before.
 *   syncMode defaults to 'local-only'; screens switch to 'network-first' only
 *   when they successfully CREATE a backend session.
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
import { getDiagnosisChecklistItems } from '@/data/diagnosisChecklists';
import { isPhiSafeAlias, redactPhi } from './aliasGuard';
import {
  completeSession,
  createSession,
  expireSession,
  resumeSession as resumeSessionHelper,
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
// Sync mode types (Round 116)
// ---------------------------------------------------------------------------

export type RoundsSyncMode = 'local-only' | 'network-first';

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

  // ── Round 116: network-first sync fields ────────────────────────────────

  /**
   * 'local-only' (default): all writes go to Zustand only.
   * 'network-first': backend is online; screens fire background API calls.
   *
   * Screens set this to 'network-first' after a successful POST /sessions.
   * Reverts to 'local-only' on next cold start (not persisted — intentional:
   * the backend is in-memory Phase 0; assume a cold server on restart).
   */
  syncMode: RoundsSyncMode;

  /**
   * Backend-assigned session ID for the currently active local session.
   * null when syncMode === 'local-only' or backend call hasn't completed.
   *
   * Persisted so that if the app is backgrounded mid-session the pairing
   * is remembered. Cleared when a new session starts or when endSession runs.
   */
  backendSessionId: string | null;

  /**
   * Map of localPatientId → backendPatientId for the current session.
   * Populated by attachBackendPatient(); used by PATCH calls in the
   * patient detail screen.
   *
   * Stored as a plain Record (JSON-serialisable for secureStorage).
   */
  backendPatientIds: Record<string, string>;
}

// ---------------------------------------------------------------------------
// Actions shape
// ---------------------------------------------------------------------------

interface RoundsActions {
  /** Create + start a new session. Returns the new session ID. */
  startSession: (opts: { departmentCode?: DepartmentCode | null; roleMode: RoleMode }) => string;

  /** Mark session as completed. */
  endSession: (sessionId: string) => void;
  /** Round 152 — endSession 의 undo. status='completed' → 'active' + endedAt 제거. */
  resumeSession: (sessionId: string) => void;

  /** Add a patient to a session. Returns the new patient ID. PHI guard applied. */
  /**
   * Round 159 — addPatient 가 호실 받기.
   *
   * Optional 4번째 인자 `room`. 빈 문자열 / undefined 면 settings.roundsStartingRoom
   * 기반 sequential auto-derive. 숫자 string 이면 patient.room 으로 저장.
   *
   * 사용자 보고: "환자별 호실 설정을 각각 설정할 수 있도록 ... 기록이 남을 수 있도록"
   */
  addPatient: (sessionId: string, alias: string, diagnosis: string, room?: string) => string | null;

  /** Remove a patient from a session. */
  removePatient: (sessionId: string, patientId: string) => void;

  /**
   * Round 154 → R155 — Update patient alias / diagnosis / displayStatus.
   *
   * - alias, diagnosis: PHI-guarded via isPhiSafeAlias. 빈 문자열 fields 는 무시 (no-op).
   * - displayStatus (R155): '신환' | 'TODO' | '중환자' | '퇴원' — 필터 chip 과 동일 분류.
   *   PHI guard 불필요 (enum value).
   *
   * Returns true on success, false on PHI rejection.
   *
   * 사용자 보고:
   *  - R154: "환자 정보 잘 못 입력하거나 빠뜨린거 수정할 수 있도록 해줘야지"
   *  - R155: "이것들도 설정이 지금 안되는데 이것도 설정될 수 있도록 바꿔주고"
   *          (필터 chip 카테고리 = displayStatus 가 변경 불가했던 문제)
   */
  updatePatient: (
    patientId: string,
    fields: {
      alias?: string;
      diagnosis?: string;
      /** Round 160: widened to string — accommodates all preset option labels. */
      displayStatus?: string;
      /** Round 157 — per-patient room number override. 빈 문자열 → undefined 처리. */
      room?: string;
      /**
       * Round 167 — 체중 (kg). 유효 범위: 0.1–300.
       * 빈 string / null → undefined (입력 삭제). 음수/0/범위 초과 → false 반환.
       */
      weightKg?: number | string | null;
      /**
       * Round 167 — 신기능 eGFR (ml/min/1.73㎡). 유효 범위: 0–200.
       * 빈 string / null → undefined (입력 삭제). 음수/범위 초과 → false 반환.
       */
      eGFR?: number | string | null;
    },
  ) => boolean;

  /** Update patient status. */
  updatePatientStatus: (patientId: string, status: RoundsPatientStatus) => void;

  /** Update patient vitals snapshot (from chart — informational only). */
  updatePatientVitals: (patientId: string, vitals: RoundsPatient['vitals']) => void;

  /** Toggle a checklist item. Applies haptic feedback signal via return value. */
  toggleChecklistItem: (patientId: string, itemId: string) => void;

  /** Add a text/voice note to a patient. PHI guard applied. Returns note ID or null on reject. */
  addNote: (patientId: string, content: string, source: 'text' | 'voice') => string | null;

  /** Record a guideline lookup event. */
  recordLookup: (patientId: string, lookup: Omit<RoundsLookup, 'id'>) => void;

  /**
   * Round 183 — Feature 1: Toggle a patient quick-flag.
   * Idempotent: toggling the same flag twice restores the original value.
   * F250: flag labels are nouns (npo/contactPrecaution/dnar/allergy/isolation).
   */
  togglePatientFlag: (
    patientId: string,
    flag: keyof NonNullable<RoundsPatient['flags']>,
  ) => void;

  /**
   * Round 183 — Feature 4: Set critical labs for a patient (manual entry).
   * Phase 0: entered by clinician. Phase 1: EMR sync.
   * F250: informational display only — no clinical decision logic.
   */
  setPatientCriticalLabs: (
    patientId: string,
    labs: NonNullable<RoundsPatient['criticalLabs']>,
  ) => void;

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

  // ── Round 116: sync actions ──────────────────────────────────────────────

  /**
   * Link a local session to its backend counterpart.
   * Called after a successful POST /api/v1/rounds/sessions.
   * Flips syncMode to 'network-first' so subsequent patient adds also
   * fire background POST /sessions/{id}/patients calls.
   */
  attachBackendSession: (localSessionId: string, backendSessionId: string) => void;

  /**
   * Link a local patient to its backend counterpart.
   * Called after a successful POST /api/v1/rounds/sessions/{id}/patients.
   * The patient detail screen reads this to fire PATCH calls.
   */
  attachBackendPatient: (localPatientId: string, backendPatientId: string) => void;

  /**
   * Look up the backend patient ID for a local patient.
   * Returns null if the patient hasn't been synced to the backend yet.
   */
  getBackendPatientId: (localPatientId: string) => string | null;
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

      // Round 116 sync defaults
      syncMode: 'local-only',
      backendSessionId: null,
      backendPatientIds: {},

      // -----------------------------------------------------------------------
      // Session actions
      // -----------------------------------------------------------------------

      startSession({ departmentCode, roleMode }) {
        const session = createSession({ departmentCode, roleMode });
        set((state) => ({
          sessions: [...state.sessions, session],
          activeSessionId: session.id,
          // Reset sync state for the new session
          syncMode: 'local-only',
          backendSessionId: null,
          backendPatientIds: {},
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
          // Clear backend session link on end
          backendSessionId:
            state.backendSessionId && state.activeSessionId === sessionId
              ? null
              : state.backendSessionId,
        }));
      },

      /**
       * Round 152 — endSession 의 역연산 (실제 undo).
       *
       * 사용자 보고: "회진 모드 종료 등도 제대로 작동하지 않는 것 같네".
       * 원인: 기존 handleUndo 가 navigate 만 했고 세션 status 는 복원 X.
       *
       * 동작:
       *  - status: 'completed' → 'active' + endedAt 제거 (resumeSession helper)
       *  - 다른 active 가 없을 때만 activeSessionId 재설정 (충돌 방지)
       *  - backendSessionId 는 복원 X (Phase 1 entry 에서 POST /sessions/{id}/resume
       *    매핑 추가)
       */
      resumeSession(sessionId) {
        set((state) => {
          const target = state.sessions.find((s) => s.id === sessionId);
          if (!target || target.status !== 'completed') return state;
          return {
            sessions: state.sessions.map((s) =>
              s.id === sessionId ? resumeSessionHelper(s) : s,
            ),
            activeSessionId:
              state.activeSessionId === null ? sessionId : state.activeSessionId,
          };
        });
      },

      // -----------------------------------------------------------------------
      // Patient actions
      // -----------------------------------------------------------------------

      addPatient(sessionId, alias, diagnosis, room) {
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

        // R159: room sanitize — digits only, 빈/비숫자 → undefined (auto-derive)
        const roomClean = (room ?? '').trim();
        const roomFinal = /^\d+$/.test(roomClean) ? roomClean : undefined;

        // Build default checklist
        const checklist: CheckListItem[] = DEFAULT_CHECKLIST_ITEMS.map((item) => ({
          ...item,
          id: generateId(),
        }));

        // R183 Feature 2: append diagnosis-specific items
        const diagItems = getDiagnosisChecklistItems(safeDiagnosis);
        for (const entry of diagItems) {
          checklist.push({
            id: generateId(),
            labelKo: entry.labelKo,
            checked: false,
            category: entry.category,
          });
        }

        const patient: RoundsPatient = {
          id: patientId,
          sessionId,
          alias: safeAlias,
          diagnosis: safeDiagnosis,
          status: 'pending',
          displayStatus: 'TODO',  // default UI classification for filter chips
          room: roomFinal, // R159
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
          // Remove the backend patient ID mapping if present
          backendPatientIds: Object.fromEntries(
            Object.entries(state.backendPatientIds).filter(([k]) => k !== patientId),
          ),
        }));
      },

      /**
       * Round 154 — Update patient alias / diagnosis.
       *
       * 사용자 보고: "환자 정보 잘 못 입력하거나 빠뜨린거 수정할 수 있도록 해줘야지".
       *
       * - PHI guard: 두 field 모두 isPhiSafeAlias 통과 필수
       * - 빈 문자열 / undefined 는 기존 값 유지 (no-op)
       * - 둘 다 PHI safe 일 때만 commit (atomic)
       *
       * Returns: true on success, false on PHI rejection or patient not found.
       */
      updatePatient(patientId, fields) {
        const aliasNew = fields.alias?.trim();
        const diagnosisNew = fields.diagnosis?.trim();
        const displayStatusNew = fields.displayStatus;
        const roomRaw = fields.room?.trim();

        // Round 167 — weightKg / eGFR validation helpers.
        // Accepts number, numeric string, '' (delete), or null/undefined (no-op).
        function parseOptionalPositive(
          raw: number | string | null | undefined,
          min: number,
          max: number,
        ): { value: number | undefined; valid: boolean } {
          if (raw === undefined) return { value: undefined, valid: true }; // no-op
          if (raw === null || raw === '') return { value: undefined, valid: true }; // delete
          const n = typeof raw === 'number' ? raw : parseFloat(String(raw));
          if (isNaN(n) || n < min || n > max) return { value: undefined, valid: false };
          return { value: n, valid: true };
        }

        const weightResult = parseOptionalPositive(fields.weightKg, 0.1, 300);
        if (!weightResult.valid) return false;

        const eGFRResult = parseOptionalPositive(fields.eGFR, 0, 200);
        if (!eGFRResult.valid) return false;

        // Validate PHI for each non-empty field
        if (aliasNew && !isPhiSafeAlias(aliasNew)) return false;
        if (diagnosisNew && !isPhiSafeAlias(diagnosisNew)) return false;
        const current = get().patients.find((p) => p.id === patientId);
        if (!current) return false;

        set((state) => ({
          patients: state.patients.map((p) =>
            p.id === patientId
              ? {
                  ...p,
                  alias: aliasNew ? redactPhi(aliasNew) : p.alias,
                  diagnosis: diagnosisNew ? redactPhi(diagnosisNew) : p.diagnosis,
                  displayStatus: displayStatusNew ?? p.displayStatus,
                  // R157: 빈 문자열은 undefined 로 보내 자동 할당 복귀 가능하게
                  room: roomRaw === undefined ? p.room : roomRaw || undefined,
                  // R167: undefined = no-op (field absent from call); parsed value or clear
                  ...(fields.weightKg !== undefined && { weightKg: weightResult.value }),
                  ...(fields.eGFR !== undefined && { eGFR: eGFRResult.value }),
                  updatedAt: Date.now(),
                }
              : p,
          ),
        }));
        return true;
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

      updatePatientVitals(patientId, vitals) {
        set((state) => ({
          patients: state.patients.map((p) =>
            p.id === patientId
              ? { ...p, vitals, updatedAt: Date.now() }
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

      // R183 Feature 1: toggle patient quick-flag
      togglePatientFlag(patientId, flag) {
        set((state) => ({
          patients: state.patients.map((p) => {
            if (p.id !== patientId) return p;
            const current = p.flags?.[flag] ?? false;
            return {
              ...p,
              flags: { ...p.flags, [flag]: !current },
              updatedAt: Date.now(),
            };
          }),
        }));
      },

      // R183 Feature 4: set critical labs (manual entry)
      setPatientCriticalLabs(patientId, labs) {
        set((state) => ({
          patients: state.patients.map((p) =>
            p.id === patientId
              ? { ...p, criticalLabs: labs, updatedAt: Date.now() }
              : p,
          ),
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

      // -----------------------------------------------------------------------
      // Round 116: sync actions
      // -----------------------------------------------------------------------

      attachBackendSession(localSessionId, backendSessionId) {
        // Only apply if this matches the current active session
        set((state) => {
          if (state.activeSessionId !== localSessionId) return state;
          return {
            backendSessionId,
            syncMode: 'network-first' as RoundsSyncMode,
          };
        });
      },

      attachBackendPatient(localPatientId, backendPatientId) {
        set((state) => ({
          backendPatientIds: {
            ...state.backendPatientIds,
            [localPatientId]: backendPatientId,
          },
        }));
      },

      getBackendPatientId(localPatientId) {
        return get().backendPatientIds[localPatientId] ?? null;
      },
    }),
    {
      name: 'rounds-store-v2',  // Bumped from v1 — adds sync fields.
      // Fix #4 (Round 115): Use secureStorage (expo-secure-store on native,
      // IndexedDB+AES-GCM on web) instead of AsyncStorage (plaintext).
      // NOTE: existing AsyncStorage data is NOT migrated — Phase 0 demo data
      // is considered ephemeral. Users start with a clean store.
      storage: createJSONStorage(() => secureStorage),
      // Only persist session + patient data + sync links.
      // syncMode is intentionally NOT persisted: backend is in-memory (Phase 0),
      // so a cold restart means no active backend session to sync to.
      partialize: (state) => ({
        activeSessionId: state.activeSessionId,
        sessions: state.sessions,
        patients: state.patients,
        backendSessionId: state.backendSessionId,
        backendPatientIds: state.backendPatientIds,
        // syncMode: intentionally omitted — always starts as 'local-only'.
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
