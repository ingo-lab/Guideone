/**
 * Round 114 — Zustand store unit tests
 *
 * Tests cover:
 *   startSession, endSession, addPatient (with PHI guard),
 *   toggleChecklistItem, addNote (with PHI guard), recordLookup,
 *   purgeOldSessions, expireIdleSessions, selectors.
 */

import { runRoundsCleanup, useRoundsStore } from '../store';
import { SESSION_HARD_PURGE_MS, SESSION_SOFT_EXPIRE_MS } from '../lifecycle';
import type { RoundsSession } from '../types';

// ---------------------------------------------------------------------------
// Reset store before each test
// ---------------------------------------------------------------------------

beforeEach(() => {
  useRoundsStore.setState({
    activeSessionId: null,
    sessions: [],
    patients: [],
  });
});

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function getStore() {
  return useRoundsStore.getState();
}

// ---------------------------------------------------------------------------
// startSession
// ---------------------------------------------------------------------------

describe('startSession', () => {
  it('creates a new session and sets it as active', () => {
    const store = getStore();
    const sessionId = store.startSession({ departmentCode: 'im', roleMode: 'r1' });
    const updated = getStore();
    expect(updated.activeSessionId).toBe(sessionId);
    expect(updated.sessions).toHaveLength(1);
    expect(updated.sessions[0].status).toBe('active');
  });

  it('sets departmentCode correctly', () => {
    const store = getStore();
    store.startSession({ departmentCode: 'er', roleMode: 'intern' });
    const session = getStore().sessions[0];
    expect(session.departmentCode).toBe('er');
  });

  it('sets roleMode correctly', () => {
    const store = getStore();
    store.startSession({ departmentCode: null, roleMode: 'attending' });
    const session = getStore().sessions[0];
    expect(session.roleMode).toBe('attending');
  });
});

// ---------------------------------------------------------------------------
// endSession
// ---------------------------------------------------------------------------

describe('endSession', () => {
  it('marks session as completed', () => {
    const store = getStore();
    const sessionId = store.startSession({ roleMode: 'r1' });
    store.endSession(sessionId);
    const session = getStore().sessions[0];
    expect(session.status).toBe('completed');
  });

  it('clears activeSessionId', () => {
    const store = getStore();
    const sessionId = store.startSession({ roleMode: 'r1' });
    store.endSession(sessionId);
    expect(getStore().activeSessionId).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// addPatient
// ---------------------------------------------------------------------------

describe('addPatient', () => {
  it('adds a patient and returns an ID', () => {
    const store = getStore();
    const sessionId = store.startSession({ roleMode: 'intern' });
    const patientId = store.addPatient(sessionId, '침대7 ㅎ', '폐렴');
    expect(typeof patientId).toBe('string');
    expect(patientId).not.toBeNull();
  });

  it('appends patient to session.patientIds', () => {
    const store = getStore();
    const sessionId = store.startSession({ roleMode: 'intern' });
    store.addPatient(sessionId, '침대7 ㅎ', '폐렴');
    const session = getStore().sessions[0];
    expect(session.patientIds).toHaveLength(1);
  });

  it('creates default checklist items', () => {
    const store = getStore();
    const sessionId = store.startSession({ roleMode: 'intern' });
    store.addPatient(sessionId, '침대7 ㅎ', '폐렴');
    const patient = getStore().patients[0];
    expect(patient.checklist.length).toBeGreaterThan(0);
    expect(patient.checklist.every((i) => !i.checked)).toBe(true);
  });

  it('rejects PHI alias (Korean name)', () => {
    const store = getStore();
    const sessionId = store.startSession({ roleMode: 'intern' });
    const result = store.addPatient(sessionId, '홍길동', '폐렴');
    expect(result).toBeNull();
    expect(getStore().patients).toHaveLength(0);
  });

  it('rejects PHI alias (phone number)', () => {
    const store = getStore();
    const sessionId = store.startSession({ roleMode: 'intern' });
    const result = store.addPatient(sessionId, '010-1234-5678', '심부전');
    expect(result).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// removePatient
// ---------------------------------------------------------------------------

describe('removePatient', () => {
  it('removes patient from store and session', () => {
    const store = getStore();
    const sessionId = store.startSession({ roleMode: 'intern' });
    const patientId = store.addPatient(sessionId, '침대7 ㅎ', '폐렴')!;
    store.removePatient(sessionId, patientId);
    expect(getStore().patients).toHaveLength(0);
    expect(getStore().sessions[0].patientIds).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// toggleChecklistItem
// ---------------------------------------------------------------------------

describe('toggleChecklistItem', () => {
  it('toggles a checklist item from unchecked to checked', () => {
    const store = getStore();
    const sessionId = store.startSession({ roleMode: 'intern' });
    const patientId = store.addPatient(sessionId, '침대7 ㅎ', '폐렴')!;
    const patient = getStore().patients[0];
    const itemId = patient.checklist[0].id;

    store.toggleChecklistItem(patientId, itemId);

    const updated = getStore().patients[0];
    expect(updated.checklist[0].checked).toBe(true);
  });

  it('toggles back to unchecked', () => {
    const store = getStore();
    const sessionId = store.startSession({ roleMode: 'intern' });
    const patientId = store.addPatient(sessionId, '침대7 ㅎ', '폐렴')!;
    const itemId = getStore().patients[0].checklist[0].id;

    store.toggleChecklistItem(patientId, itemId);
    store.toggleChecklistItem(patientId, itemId);

    expect(getStore().patients[0].checklist[0].checked).toBe(false);
  });

  it('sets patient status to active when partial checklist done', () => {
    const store = getStore();
    const sessionId = store.startSession({ roleMode: 'intern' });
    const patientId = store.addPatient(sessionId, '침대7 ㅎ', '폐렴')!;
    const items = getStore().patients[0].checklist;

    store.toggleChecklistItem(patientId, items[0].id);

    expect(getStore().patients[0].status).toBe('active');
  });

  it('sets patient status to done when all items checked', () => {
    const store = getStore();
    const sessionId = store.startSession({ roleMode: 'intern' });
    const patientId = store.addPatient(sessionId, '침대7 ㅎ', '폐렴')!;
    const items = getStore().patients[0].checklist;

    items.forEach((item) => store.toggleChecklistItem(patientId, item.id));

    expect(getStore().patients[0].status).toBe('done');
  });
});

// ---------------------------------------------------------------------------
// addNote
// ---------------------------------------------------------------------------

describe('addNote', () => {
  it('adds a note and returns an ID', () => {
    const store = getStore();
    const sessionId = store.startSession({ roleMode: 'intern' });
    const patientId = store.addPatient(sessionId, '침대7 ㅎ', '폐렴')!;

    const noteId = store.addNote(patientId, 'CRP 감소 추세', 'text');
    expect(noteId).not.toBeNull();
    expect(getStore().patients[0].notes).toHaveLength(1);
  });

  it('increments session totalMemos', () => {
    const store = getStore();
    const sessionId = store.startSession({ roleMode: 'intern' });
    const patientId = store.addPatient(sessionId, '침대7 ㅎ', '폐렴')!;

    store.addNote(patientId, 'CRP 감소', 'text');

    expect(getStore().sessions[0].totalMemos).toBe(1);
  });

  it('rejects PHI content (Korean name)', () => {
    const store = getStore();
    const sessionId = store.startSession({ roleMode: 'intern' });
    const patientId = store.addPatient(sessionId, '침대7 ㅎ', '폐렴')!;

    const result = store.addNote(patientId, '홍길동 상태 악화', 'text');
    expect(result).toBeNull();
    expect(getStore().patients[0].notes).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// recordLookup
// ---------------------------------------------------------------------------

describe('recordLookup', () => {
  it('records a lookup and increments session totalLookups', () => {
    const store = getStore();
    const sessionId = store.startSession({ roleMode: 'intern' });
    const patientId = store.addPatient(sessionId, '침대7 ㅎ', '폐렴')!;

    store.recordLookup(patientId, {
      patientId,
      timestamp: Date.now(),
      query: '폐렴',
      guidelineId: 'katrd-cap-2023',
      guidelineNameKo: 'KATRD 폐렴 진료지침 2023',
      url: 'https://www.lungkorea.org/',
      tookMs: 120,
    });

    expect(getStore().patients[0].guidelineLookups).toHaveLength(1);
    expect(getStore().sessions[0].totalLookups).toBe(1);
  });
});

// ---------------------------------------------------------------------------
// purgeOldSessions
// ---------------------------------------------------------------------------

describe('purgeOldSessions', () => {
  it('removes sessions older than 30 days', () => {
    const store = getStore();
    // Inject an old session directly
    const oldSession: RoundsSession = {
      id: 'old-session',
      startedAt: Date.now() - SESSION_HARD_PURGE_MS - 1000,
      status: 'completed',
      departmentCode: 'im',
      roleMode: 'intern',
      patientIds: [],
      totalLookups: 0,
      totalMemos: 0,
    };
    useRoundsStore.setState({ sessions: [oldSession] });

    const purged = store.purgeOldSessions();
    expect(purged).toBe(1);
    expect(getStore().sessions).toHaveLength(0);
  });

  it('keeps recent sessions', () => {
    const store = getStore();
    store.startSession({ roleMode: 'intern' });
    const purged = store.purgeOldSessions();
    expect(purged).toBe(0);
    expect(getStore().sessions).toHaveLength(1);
  });
});

// ---------------------------------------------------------------------------
// expireIdleSessions
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Fix #2 (Round 115) — diagnosis PHI guard in addPatient
// ---------------------------------------------------------------------------

describe('addPatient — diagnosis PHI guard (Fix #2, Round 115)', () => {
  it('rejects when diagnosis contains PHI (Korean name)', () => {
    const store = getStore();
    const sessionId = store.startSession({ roleMode: 'intern' });
    const result = store.addPatient(sessionId, '침대7 ㅎ', '박철수 폐렴');
    expect(result).toBeNull();
    expect(getStore().patients).toHaveLength(0);
  });

  it('rejects when diagnosis contains phone number', () => {
    const store = getStore();
    const sessionId = store.startSession({ roleMode: 'intern' });
    const result = store.addPatient(sessionId, '침대7 ㅎ', '010-1234-5678');
    expect(result).toBeNull();
  });

  it('accepts safe diagnosis text', () => {
    const store = getStore();
    const sessionId = store.startSession({ roleMode: 'intern' });
    const result = store.addPatient(sessionId, '침대7 ㅎ', '폐렴');
    expect(result).not.toBeNull();
  });

  it('stores safeDiagnosis (redacted) in patient record', () => {
    const store = getStore();
    const sessionId = store.startSession({ roleMode: 'intern' });
    store.addPatient(sessionId, '침대7 ㅎ', '#CAP');
    const patient = getStore().patients[0];
    expect(patient.diagnosis).toBe('#CAP');
  });
});

// ---------------------------------------------------------------------------
// Fix #1 (Round 115) — runRoundsCleanup integration test
// ---------------------------------------------------------------------------

describe('runRoundsCleanup — wiring integration (Fix #1, Round 115)', () => {
  it('is exported from store.ts', () => {
    expect(typeof runRoundsCleanup).toBe('function');
  });

  it('returns { purged, expired } shape', () => {
    const result = runRoundsCleanup();
    expect(result).toHaveProperty('purged');
    expect(result).toHaveProperty('expired');
    expect(typeof result.purged).toBe('number');
    expect(typeof result.expired).toBe('number');
  });

  it('purges 30-day sessions and returns correct count', () => {
    const oldSession: RoundsSession = {
      id: 'old-for-cleanup-test',
      startedAt: Date.now() - SESSION_HARD_PURGE_MS - 5000,
      status: 'completed',
      departmentCode: 'im',
      roleMode: 'intern',
      patientIds: [],
      totalLookups: 0,
      totalMemos: 0,
    };
    useRoundsStore.setState({ sessions: [oldSession] });
    const result = runRoundsCleanup();
    expect(result.purged).toBe(1);
    expect(getStore().sessions).toHaveLength(0);
  });

  it('expires idle sessions and returns correct count', () => {
    const idleSession: RoundsSession = {
      id: 'idle-for-cleanup-test',
      startedAt: Date.now() - SESSION_SOFT_EXPIRE_MS - 5000,
      status: 'active',
      departmentCode: 'im',
      roleMode: 'intern',
      patientIds: [],
      totalLookups: 0,
      totalMemos: 0,
    };
    useRoundsStore.setState({ sessions: [idleSession], activeSessionId: 'idle-for-cleanup-test' });
    const result = runRoundsCleanup();
    expect(result.expired).toBe(1);
    expect(getStore().sessions[0].status).toBe('abandoned');
  });

  it('returns { purged: 0, expired: 0 } for empty store', () => {
    useRoundsStore.setState({ sessions: [], patients: [], activeSessionId: null });
    const result = runRoundsCleanup();
    expect(result.purged).toBe(0);
    expect(result.expired).toBe(0);
  });
});

describe('expireIdleSessions', () => {
  it('soft-expires active sessions idle for > 90 min', () => {
    const store = getStore();
    const idleSession: RoundsSession = {
      id: 'idle-session',
      startedAt: Date.now() - SESSION_SOFT_EXPIRE_MS - 1000,
      status: 'active',
      departmentCode: 'im',
      roleMode: 'intern',
      patientIds: [],
      totalLookups: 0,
      totalMemos: 0,
    };
    useRoundsStore.setState({ sessions: [idleSession], activeSessionId: 'idle-session' });

    const expired = store.expireIdleSessions();
    expect(expired).toBe(1);
    expect(getStore().sessions[0].status).toBe('abandoned');
    expect(getStore().activeSessionId).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// Selectors
// ---------------------------------------------------------------------------

describe('selectors', () => {
  describe('getSession', () => {
    it('returns undefined for unknown id', () => {
      expect(getStore().getSession('unknown')).toBeUndefined();
    });

    it('returns the session by id', () => {
      const store = getStore();
      const sessionId = store.startSession({ roleMode: 'r1' });
      const session = store.getSession(sessionId);
      expect(session?.id).toBe(sessionId);
    });
  });

  describe('getPatientsForSession', () => {
    it('returns patients in session order', () => {
      const store = getStore();
      const sessionId = store.startSession({ roleMode: 'r1' });
      store.addPatient(sessionId, '침대7 ㅎ', '폐렴');
      store.addPatient(sessionId, '침대12 ㄱ', '심부전');

      const patients = store.getPatientsForSession(sessionId);
      expect(patients).toHaveLength(2);
      expect(patients[0].alias).toBe('침대7 ㅎ');
      expect(patients[1].alias).toBe('침대12 ㄱ');
    });

    it('returns [] for unknown session', () => {
      expect(getStore().getPatientsForSession('unknown')).toEqual([]);
    });
  });

  describe('getActiveSession', () => {
    it('returns null when no active session', () => {
      expect(getStore().getActiveSession()).toBeNull();
    });

    it('returns the active session', () => {
      const store = getStore();
      const sessionId = store.startSession({ roleMode: 'intern' });
      expect(store.getActiveSession()?.id).toBe(sessionId);
    });
  });
});
