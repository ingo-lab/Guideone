/**
 * useRoundsSync — TanStack Query + Mutation hooks for the Rounds backend API.
 *
 * Round 116: Network-first sync layer for Rounds Mode sessions.
 *
 * Pattern matches useTutorAsk (mutation) and useGuidelinesIndex (query):
 *   - Network call attempted first.
 *   - On failure: fall through to local Zustand store (existing state preserved).
 *   - Returns `source: 'network' | 'local'` so screens can badge offline state.
 *
 * OFFLINE CONTRACT:
 *   - If the backend is unreachable, every hook degrades silently.
 *   - Local Zustand state is NEVER rolled back on network failure.
 *   - Phase 0: backend is in-memory — restarting the server loses sessions.
 *     The Zustand store is the source of truth for the device.
 *
 * F120: backend disclaimer field is preserved when present.
 *       Falls back to DEFAULT_DISCLAIMER if the response omits it.
 *
 * F250: No action-verb strings in this file.
 *
 * PHI: This module passes alias/diagnosis through to the backend.
 *      The mobile PHI guard (aliasGuard.ts) runs BEFORE any call here.
 *      The backend phi_guard is a second layer.
 *
 * Guest mode: `user_id` defaults to 'guest' when user is null.
 *             Phase 0 does not require authentication.
 */

import { useMutation, useQuery } from '@tanstack/react-query';

import { API_URL, getHospitalHeader } from '@/lib/api';
import { useRoundsStore } from '@/features/rounds/store';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** F120 canonical disclaimer — injected if backend response omits the field. */
const DEFAULT_DISCLAIMER =
  '본 정보는 의학 교육 및 참고용입니다. 진단·치료 결정은 반드시 담당 의료진의 임상 판단을 따르세요.';

/** Network timeout for rounds API calls — 10 s. Conservative for mobile. */
const TIMEOUT_MS = 10_000;

// ---------------------------------------------------------------------------
// API response types — mirroring backend models/rounds.py
// ---------------------------------------------------------------------------

export interface BackendPatient {
  id: string;
  session_id: string;
  alias: string;
  diagnosis: string;
  status: 'pending' | 'active' | 'done';
  room: string | null;
  tasks: string[];
  plan: string | null;
  created_at: string;   // ISO 8601
  updated_at: string;   // ISO 8601
  disclaimer: string;
}

export interface BackendSession {
  id: string;
  user_id: string;
  department_code: string | null;
  role_mode: string;
  ward: string | null;
  status: 'active' | 'ended' | 'abandoned';
  started_at: string;   // ISO 8601
  ended_at: string | null;
  patients: BackendPatient[];
  disclaimer: string;
}

export interface BackendSessionSummary {
  id: string;
  department_code: string | null;
  role_mode: string;
  ward: string | null;
  status: 'active' | 'ended' | 'abandoned';
  started_at: string;
  ended_at: string | null;
  patient_count: number;
}

export interface BackendSessionList {
  total: number;
  sessions: BackendSessionSummary[];
  disclaimer: string;
}

// ---------------------------------------------------------------------------
// Data source discriminator
// ---------------------------------------------------------------------------

export type RoundsSyncSource = 'network' | 'local';

export interface SessionResult {
  session: BackendSession;
  source: RoundsSyncSource;
}

export interface SessionListResult {
  total: number;
  sessions: BackendSessionSummary[];
  source: RoundsSyncSource;
}

export interface PatientResult {
  patient: BackendPatient;
  source: RoundsSyncSource;
}

// ---------------------------------------------------------------------------
// Low-level fetch helpers
// ---------------------------------------------------------------------------

function roundsHeaders(): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    ...getHospitalHeader(),
  };
}

async function roundsRequest<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${API_URL}/rounds${path}`, {
      ...init,
      headers: {
        ...roundsHeaders(),
        ...(init?.headers as Record<string, string> | undefined),
      },
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

/** Safely ensure disclaimer is always populated (F120). */
function ensureDisclaimer<T extends { disclaimer?: string }>(obj: T): T & { disclaimer: string } {
  return {
    ...obj,
    disclaimer:
      typeof obj.disclaimer === 'string' && obj.disclaimer.length > 0
        ? obj.disclaimer
        : DEFAULT_DISCLAIMER,
  };
}

// ---------------------------------------------------------------------------
// 1. useRoundsSessionSync — poll active session from backend
// ---------------------------------------------------------------------------

/**
 * Query: fetch a single session by backend session ID.
 *
 * Enabled only when `sessionId` is non-null.
 * Polls every 30 s while mounted (active session context).
 * Falls back to local Zustand state on network failure.
 *
 * `staleTime: 10_000` — treat data as fresh for 10 s to avoid redundant
 * refetch on rapid tab switches.
 */
export function useRoundsSessionSync(sessionId: string | null) {
  const localPatients = useRoundsStore((s) => s.patients);
  const localSessions = useRoundsStore((s) => s.sessions);

  return useQuery<SessionResult, Error>({
    queryKey: ['rounds-session', sessionId],
    queryFn: async (): Promise<SessionResult> => {
      try {
        const raw = await roundsRequest<BackendSession>(
          `/sessions/${encodeURIComponent(sessionId!)}`,
        );
        const session = ensureDisclaimer(raw);
        return { session, source: 'network' };
      } catch {
        // Offline fallback: synthesise a BackendSession from Zustand state.
        const localSession = localSessions.find((s) => s.id === sessionId);
        if (localSession) {
          const localPts = localPatients.filter((p) => p.sessionId === sessionId);
          const syntheticSession: BackendSession = {
            id: localSession.id,
            user_id: 'local',
            department_code: localSession.departmentCode ?? null,
            role_mode: localSession.roleMode,
            ward: null,
            status: localSession.status === 'active' ? 'active' : 'ended',
            started_at: new Date(localSession.startedAt).toISOString(),
            ended_at: localSession.endedAt
              ? new Date(localSession.endedAt).toISOString()
              : null,
            patients: localPts.map((p) => ({
              id: p.id,
              session_id: localSession.id,
              alias: p.alias,
              diagnosis: p.diagnosis,
              status: p.status,
              room: null,
              tasks: p.tasks ?? [],
              plan: p.plan ?? null,
              created_at: new Date(p.createdAt).toISOString(),
              updated_at: new Date(p.updatedAt).toISOString(),
              disclaimer: DEFAULT_DISCLAIMER,
            })),
            disclaimer: DEFAULT_DISCLAIMER,
          };
          return { session: syntheticSession, source: 'local' };
        }
        throw new Error('Session not found locally or on network');
      }
    },
    enabled: !!sessionId,
    staleTime: 10_000,
    refetchInterval: 30_000,
    retry: false,      // Don't retry — offline fallback handles the error path.
  });
}

// ---------------------------------------------------------------------------
// 2. useRoundsListSessions — list sessions for a user
// ---------------------------------------------------------------------------

/**
 * Query: list sessions for `userId` (optionally active-only).
 *
 * Falls back to empty list (local-only sessions not synced to backend yet).
 * Callers should merge with Zustand state if they need local-only sessions.
 */
export function useRoundsListSessions(userId: string, activeOnly = true) {
  return useQuery<SessionListResult, Error>({
    queryKey: ['rounds-sessions-list', userId, activeOnly],
    queryFn: async (): Promise<SessionListResult> => {
      try {
        const params = new URLSearchParams({
          user_id: userId,
          active_only: String(activeOnly),
        });
        const raw = await roundsRequest<BackendSessionList>(
          `/sessions?${params.toString()}`,
          { method: 'GET', headers: {} },
        );
        return {
          total: raw.total,
          sessions: raw.sessions,
          source: 'network',
        };
      } catch {
        return { total: 0, sessions: [], source: 'local' };
      }
    },
    enabled: !!userId,
    staleTime: 30_000,
    retry: false,
  });
}

// ---------------------------------------------------------------------------
// 3. useRoundsCreateSession — POST /sessions
// ---------------------------------------------------------------------------

export interface CreateSessionVars {
  userId: string;
  departmentCode?: string | null;
  roleMode: string;
  ward?: string | null;
}

/**
 * Mutation: create a backend session.
 *
 * On success: calls `onSuccess` with the backend session ID so the caller
 * can call `store.attachBackendSession(localId, backendId)`.
 * On failure: swallows the error — caller falls through to local-only mode.
 */
export function useRoundsCreateSession() {
  return useMutation<BackendSession | null, Error, CreateSessionVars>({
    mutationFn: async (vars: CreateSessionVars): Promise<BackendSession | null> => {
      try {
        const raw = await roundsRequest<BackendSession>('/sessions', {
          method: 'POST',
          body: JSON.stringify({
            user_id: vars.userId,
            department_code: vars.departmentCode ?? null,
            role_mode: vars.roleMode,
            ward: vars.ward ?? null,
          }),
        });
        return ensureDisclaimer(raw);
      } catch {
        // Network unavailable — return null; caller stays in local-only mode.
        return null;
      }
    },
  });
}

// ---------------------------------------------------------------------------
// 4. useRoundsAddPatient — POST /sessions/{sessionId}/patients
// ---------------------------------------------------------------------------

export interface AddPatientVars {
  backendSessionId: string;
  alias: string;
  diagnosis: string;
  status?: 'pending' | 'active' | 'done';
  room?: string | null;
}

/**
 * Mutation: add a patient to a backend session.
 *
 * PHI is already validated by the mobile aliasGuard before this call.
 * The backend runs a second PHI guard and returns 400 if it detects PHI.
 * On 400 (PHI) or any network failure: returns null; local state is
 * NOT modified by this hook (the caller already wrote to Zustand).
 */
export function useRoundsAddPatient() {
  return useMutation<BackendPatient | null, Error, AddPatientVars>({
    mutationFn: async (vars: AddPatientVars): Promise<BackendPatient | null> => {
      try {
        const raw = await roundsRequest<BackendPatient>(
          `/sessions/${encodeURIComponent(vars.backendSessionId)}/patients`,
          {
            method: 'POST',
            body: JSON.stringify({
              alias: vars.alias,
              diagnosis: vars.diagnosis,
              status: vars.status ?? 'pending',
              room: vars.room ?? null,
            }),
          },
        );
        return ensureDisclaimer(raw);
      } catch {
        return null;
      }
    },
  });
}

// ---------------------------------------------------------------------------
// 5. useRoundsUpdatePatient — PATCH /sessions/{sessionId}/patients/{patientId}
// ---------------------------------------------------------------------------

export interface UpdatePatientVars {
  backendSessionId: string;
  backendPatientId: string;
  status?: 'pending' | 'active' | 'done';
  tasks?: string[];
  plan?: string;
}

/**
 * Mutation: update a patient in the backend.
 *
 * Optimistic pattern: caller already wrote to Zustand (immediate).
 * This runs in the background. On 4xx/5xx: log only, no rollback (Phase 0).
 */
export function useRoundsUpdatePatient() {
  return useMutation<BackendPatient | null, Error, UpdatePatientVars>({
    mutationFn: async (vars: UpdatePatientVars): Promise<BackendPatient | null> => {
      try {
        const body: Record<string, unknown> = {};
        if (vars.status !== undefined) body['status'] = vars.status;
        if (vars.tasks !== undefined) body['tasks'] = vars.tasks;
        if (vars.plan !== undefined) body['plan'] = vars.plan;

        const raw = await roundsRequest<BackendPatient>(
          `/sessions/${encodeURIComponent(vars.backendSessionId)}/patients/${encodeURIComponent(vars.backendPatientId)}`,
          {
            method: 'PATCH',
            body: JSON.stringify(body),
          },
        );
        return ensureDisclaimer(raw);
      } catch {
        return null;
      }
    },
  });
}

// ---------------------------------------------------------------------------
// 6. useRoundsRemovePatient — DELETE /sessions/{sessionId}/patients/{patientId}
// ---------------------------------------------------------------------------

export interface RemovePatientVars {
  backendSessionId: string;
  backendPatientId: string;
}

/**
 * Mutation: remove a patient from the backend session.
 *
 * Backend returns 204 No Content on success.
 * Returns true on success, false on any failure.
 */
export function useRoundsRemovePatient() {
  return useMutation<boolean, Error, RemovePatientVars>({
    mutationFn: async (vars: RemovePatientVars): Promise<boolean> => {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
        try {
          const res = await fetch(
            `${API_URL}/rounds/sessions/${encodeURIComponent(vars.backendSessionId)}/patients/${encodeURIComponent(vars.backendPatientId)}`,
            {
              method: 'DELETE',
              headers: getHospitalHeader(),
              signal: controller.signal,
            },
          );
          return res.status === 204;
        } finally {
          clearTimeout(timer);
        }
      } catch {
        return false;
      }
    },
  });
}

// ---------------------------------------------------------------------------
// 7. useRoundsEndSession — POST /sessions/{sessionId}/end
// ---------------------------------------------------------------------------

export interface EndSessionVars {
  backendSessionId: string;
}

/**
 * Mutation: end (freeze) a backend session.
 *
 * Idempotent on the backend. Returns the ended BackendSession or null on failure.
 * Caller already called store.endSession() before this runs.
 */
export function useRoundsEndSession() {
  return useMutation<BackendSession | null, Error, EndSessionVars>({
    mutationFn: async (vars: EndSessionVars): Promise<BackendSession | null> => {
      try {
        const raw = await roundsRequest<BackendSession>(
          `/sessions/${encodeURIComponent(vars.backendSessionId)}/end`,
          { method: 'POST', body: '{}' },
        );
        return ensureDisclaimer(raw);
      } catch {
        return null;
      }
    },
  });
}
