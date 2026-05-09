/**
 * Round 114 — lifecycle unit tests
 *
 * Tests:
 *   createSession → valid shape, status=active
 *   shouldExpire  → 90-min boundary
 *   shouldPurge   → 30-day boundary
 *   expireSession → status=abandoned, endedAt set
 *   completeSession → status=completed
 *   elapsedMinutes → correct calculation
 *   elapsedLabel  → Korean string
 */

import {
  createSession,
  SESSION_SOFT_EXPIRE_MS,
  SESSION_HARD_PURGE_MS,
  shouldExpire,
  shouldPurge,
  expireSession,
  completeSession,
  elapsedMinutes,
  elapsedLabel,
} from '../lifecycle';
import type { RoundsSession } from '../types';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeSession(startedAtOffset = 0, status: RoundsSession['status'] = 'active'): RoundsSession {
  return {
    id: 'test-session-1',
    startedAt: Date.now() - startedAtOffset,
    status,
    departmentCode: 'im',
    roleMode: 'intern',
    patientIds: [],
    totalLookups: 0,
    totalMemos: 0,
  };
}

// ---------------------------------------------------------------------------
// createSession
// ---------------------------------------------------------------------------

describe('createSession', () => {
  it('returns a session with status=active', () => {
    const session = createSession({ departmentCode: 'im', roleMode: 'r1' });
    expect(session.status).toBe('active');
  });

  it('has a UUID id', () => {
    const session = createSession({ roleMode: 'intern' });
    expect(typeof session.id).toBe('string');
    expect(session.id.length).toBeGreaterThan(8);
  });

  it('accepts null departmentCode', () => {
    const session = createSession({ departmentCode: null, roleMode: 'student' });
    expect(session.departmentCode).toBeNull();
  });

  it('sets startedAt close to now', () => {
    const before = Date.now();
    const session = createSession({ roleMode: 'attending' });
    const after = Date.now();
    expect(session.startedAt).toBeGreaterThanOrEqual(before);
    expect(session.startedAt).toBeLessThanOrEqual(after);
  });

  it('initialises empty patientIds', () => {
    const session = createSession({ roleMode: 'r3' });
    expect(session.patientIds).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// shouldExpire (90-min boundary)
// ---------------------------------------------------------------------------

describe('shouldExpire', () => {
  it('returns false when session is active and < 90 min old', () => {
    const session = makeSession(SESSION_SOFT_EXPIRE_MS - 1000); // 1 second before limit
    expect(shouldExpire(session)).toBe(false);
  });

  it('returns true when session is active and >= 90 min old', () => {
    const session = makeSession(SESSION_SOFT_EXPIRE_MS + 1000); // 1 second past limit
    expect(shouldExpire(session)).toBe(true);
  });

  it('returns false when session is already completed', () => {
    const session = makeSession(SESSION_SOFT_EXPIRE_MS + 1000, 'completed');
    expect(shouldExpire(session)).toBe(false);
  });

  it('returns false when session is abandoned', () => {
    const session = makeSession(SESSION_SOFT_EXPIRE_MS + 1000, 'abandoned');
    expect(shouldExpire(session)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// shouldPurge (30-day boundary)
// ---------------------------------------------------------------------------

describe('shouldPurge', () => {
  it('returns false when session is < 30 days old', () => {
    const session = makeSession(SESSION_HARD_PURGE_MS - 1000);
    expect(shouldPurge(session)).toBe(false);
  });

  it('returns true when session is >= 30 days old', () => {
    const session = makeSession(SESSION_HARD_PURGE_MS + 1000);
    expect(shouldPurge(session)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// expireSession
// ---------------------------------------------------------------------------

describe('expireSession', () => {
  it('sets status to abandoned', () => {
    const session = makeSession(SESSION_SOFT_EXPIRE_MS + 5000);
    const expired = expireSession(session);
    expect(expired.status).toBe('abandoned');
  });

  it('sets endedAt', () => {
    const session = makeSession(0);
    const before = Date.now();
    const expired = expireSession(session, before + 100);
    expect(expired.endedAt).toBe(before + 100);
  });

  it('does not mutate original session', () => {
    const session = makeSession(0);
    expireSession(session);
    expect(session.status).toBe('active');
  });
});

// ---------------------------------------------------------------------------
// completeSession
// ---------------------------------------------------------------------------

describe('completeSession', () => {
  it('sets status to completed', () => {
    const session = makeSession(0);
    const completed = completeSession(session);
    expect(completed.status).toBe('completed');
  });

  it('sets endedAt', () => {
    const session = makeSession(0);
    const t = Date.now();
    const completed = completeSession(session, t);
    expect(completed.endedAt).toBe(t);
  });
});

// ---------------------------------------------------------------------------
// elapsedMinutes
// ---------------------------------------------------------------------------

describe('elapsedMinutes', () => {
  it('returns 0 for just-started session', () => {
    const session = makeSession(0);
    expect(elapsedMinutes(session, session.startedAt + 30_000)).toBe(0);
  });

  it('returns 42 for 42-minute-old session', () => {
    const session = makeSession(42 * 60_000);
    expect(elapsedMinutes(session)).toBe(42);
  });

  it('returns 90 for 90-minute-old session', () => {
    const session = makeSession(90 * 60_000);
    expect(elapsedMinutes(session)).toBe(90);
  });
});

// ---------------------------------------------------------------------------
// elapsedLabel
// ---------------------------------------------------------------------------

describe('elapsedLabel', () => {
  it('returns "방금 시작" for < 1 min', () => {
    const session = makeSession(0);
    const label = elapsedLabel(session, session.startedAt + 30_000);
    expect(label).toBe('방금 시작');
  });

  it('returns "N분 경과" for < 60 min', () => {
    const session = makeSession(42 * 60_000);
    const label = elapsedLabel(session);
    expect(label).toContain('42분 경과');
  });

  it('returns "N시간 M분 경과" for >= 60 min', () => {
    const session = makeSession(75 * 60_000);
    const label = elapsedLabel(session);
    expect(label).toContain('1시간');
    expect(label).toContain('15분');
  });

  it('returns "N시간 경과" for exact hours', () => {
    const session = makeSession(120 * 60_000);
    const label = elapsedLabel(session);
    expect(label).toBe('2시간 경과');
  });
});
