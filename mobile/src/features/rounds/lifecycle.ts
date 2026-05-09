/**
 * Round 114 — Rounds Mode: Session lifecycle
 *
 * createSession()  — instantiates a new RoundsSession with 90-min soft expiry
 * expireSession()  — soft-expires after 90 min (session stays, status→abandoned,
 *                    data retrievable for undo or stats)
 * purgeSession()   — hard-deletes session + all patient data (PIPA §23, 30 days)
 * shouldPurge()    — predicate: session older than 30 days?
 * shouldExpire()   — predicate: session active and older than 90 min?
 *
 * The actual cleanup hook (useRoundsCleanup) lives in store.ts and calls
 * purgeOldSessions() on app start.
 *
 * F250 compliant — no action verbs in string literals.
 */

import type { DepartmentCode } from '@/data/departmentPresets';
import type { RoleMode, RoundsSession, RoundsSessionStatus } from './types';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

export const SESSION_SOFT_EXPIRE_MS = 90 * 60 * 1000;   // 90 min
export const SESSION_HARD_PURGE_MS  = 30 * 24 * 60 * 60 * 1000; // 30 days

// ---------------------------------------------------------------------------
// UUID helper (expo-crypto not available in tests — use Math.random fallback)
// ---------------------------------------------------------------------------

function generateId(): string {
  // Try crypto.randomUUID (available in RN 0.73+, web, Node 20+)
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  // Fallback for environments without crypto.randomUUID
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// ---------------------------------------------------------------------------
// Session factory
// ---------------------------------------------------------------------------

export interface CreateSessionOpts {
  departmentCode?: DepartmentCode | null;
  roleMode: RoleMode;
}

/**
 * Creates a new RoundsSession. Caller is responsible for persisting it
 * (via useRoundsStore.startSession).
 */
export function createSession(opts: CreateSessionOpts): RoundsSession {
  return {
    id: generateId(),
    startedAt: Date.now(),
    endedAt: undefined,
    status: 'active',
    departmentCode: opts.departmentCode ?? null,
    roleMode: opts.roleMode,
    patientIds: [],
    totalLookups: 0,
    totalMemos: 0,
  };
}

// ---------------------------------------------------------------------------
// Predicates
// ---------------------------------------------------------------------------

/** True when an active session has exceeded the 90-min soft limit. */
export function shouldExpire(session: RoundsSession, nowMs = Date.now()): boolean {
  return (
    session.status === 'active' &&
    nowMs - session.startedAt >= SESSION_SOFT_EXPIRE_MS
  );
}

/** True when a session's start time is older than 30 days (PIPA §23 purge). */
export function shouldPurge(session: RoundsSession, nowMs = Date.now()): boolean {
  return nowMs - session.startedAt >= SESSION_HARD_PURGE_MS;
}

// ---------------------------------------------------------------------------
// Mutation helpers (return new objects — store applies them)
// ---------------------------------------------------------------------------

/** Soft-expires a session: sets status to 'abandoned' and records endedAt. */
export function expireSession(
  session: RoundsSession,
  nowMs = Date.now(),
): RoundsSession {
  return {
    ...session,
    status: 'abandoned' as RoundsSessionStatus,
    endedAt: session.endedAt ?? nowMs,
  };
}

/** Marks a session as completed. Called on explicit user "end session" action. */
export function completeSession(
  session: RoundsSession,
  nowMs = Date.now(),
): RoundsSession {
  return {
    ...session,
    status: 'completed' as RoundsSessionStatus,
    endedAt: nowMs,
  };
}

// ---------------------------------------------------------------------------
// Elapsed helpers (display)
// ---------------------------------------------------------------------------

/** Returns elapsed minutes since session start (rounded down). */
export function elapsedMinutes(session: RoundsSession, nowMs = Date.now()): number {
  const endTime = session.endedAt ?? nowMs;
  return Math.floor((endTime - session.startedAt) / 60_000);
}

/** Human-readable elapsed string in Korean, e.g. "42분 경과" */
export function elapsedLabel(session: RoundsSession, nowMs = Date.now()): string {
  const mins = elapsedMinutes(session, nowMs);
  if (mins < 1) return '방금 시작';
  if (mins < 60) return `${mins}분 경과`;
  const hours = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem > 0 ? `${hours}시간 ${rem}분 경과` : `${hours}시간 경과`;
}
