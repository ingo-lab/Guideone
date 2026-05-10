/**
 * Task C — followup store detail tests.
 *
 * Verifies:
 *   1. addFollowup normal flow (PHI-safe alias)
 *   2. PHI alias rejection ("M61" OK, "홍길동" rejected)
 *   3. updateStatus / remove operations
 *   4. Same noteId re-addFollowup → overwrites (upsert semantics)
 *   5. byNoteId lookup
 */

import { useFollowupStore } from '@/stores/followup';

beforeEach(() => {
  useFollowupStore.setState({ byNoteId: {} });
});

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function futureIso(daysAhead: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().slice(0, 10);
}

// ---------------------------------------------------------------------------
// 1. Normal addFollowup flow (PHI-safe alias)
// ---------------------------------------------------------------------------

describe('followup — addFollowup normal flow', () => {
  it('adds a followup with a PHI-safe alias and returns { ok: true }', () => {
    const result = useFollowupStore.getState().addFollowup({
      noteId: 'note_001',
      patientLabel: 'M61 #흉통',
      followupType: 'lab_check',
      followupDueAt: futureIso(3),
      followupStatus: 'pending',
    });
    expect(result).toEqual({ ok: true });
  });

  it('persists the followup in byNoteId', () => {
    useFollowupStore.getState().addFollowup({
      noteId: 'note_002',
      patientLabel: '침대7 ㅎ',
      followupType: 'imaging',
      followupDueAt: futureIso(7),
      followupStatus: 'pending',
    });
    const entry = useFollowupStore.getState().byNoteId['note_002'];
    expect(entry).toBeDefined();
    expect(entry.patientLabel).toBe('침대7 ㅎ');
    expect(entry.followupType).toBe('imaging');
    expect(entry.followupStatus).toBe('pending');
  });

  it('sets createdAt on first add', () => {
    const before = new Date().toISOString();
    useFollowupStore.getState().addFollowup({
      noteId: 'note_003',
      patientLabel: '23 ㄱ #심부전',
      followupType: 'consult',
      followupDueAt: futureIso(1),
      followupStatus: 'pending',
    });
    const entry = useFollowupStore.getState().byNoteId['note_003'];
    expect(entry.createdAt >= before).toBe(true);
  });

  it('accepts diverse PHI-safe alias formats', () => {
    const safeAliases = [
      'M61',
      '침대7 ㅎ',
      '23 ㄱ #심부전',
      'A12 ㅂ #CKD',
      '#폐렴',
      '회진 · 3명',
      '68F-cad',
    ];
    for (const alias of safeAliases) {
      useFollowupStore.setState({ byNoteId: {} });
      const result = useFollowupStore.getState().addFollowup({
        noteId: 'note_safe',
        patientLabel: alias,
        followupType: 'lab_check',
        followupDueAt: futureIso(3),
        followupStatus: 'pending',
      });
      expect(result.ok).toBe(true);
    }
  });
});

// ---------------------------------------------------------------------------
// 2. PHI alias rejection
// ---------------------------------------------------------------------------

describe('followup — PHI alias rejection', () => {
  it('rejects "홍길동" (Korean full name) and returns { ok: false }', () => {
    const result = useFollowupStore.getState().addFollowup({
      noteId: 'note_phi_1',
      patientLabel: '홍길동',
      followupType: 'lab_check',
      followupDueAt: futureIso(3),
      followupStatus: 'pending',
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.reason).toBeTruthy();
      expect(result.reason.length).toBeGreaterThan(0);
    }
    // Should not be stored
    expect(useFollowupStore.getState().byNoteId['note_phi_1']).toBeUndefined();
  });

  it('rejects resident registration number pattern', () => {
    const result = useFollowupStore.getState().addFollowup({
      noteId: 'note_phi_2',
      patientLabel: '801231-1234567',
      followupType: 'medication_review',
      followupDueAt: futureIso(1),
      followupStatus: 'pending',
    });
    expect(result.ok).toBe(false);
    expect(useFollowupStore.getState().byNoteId['note_phi_2']).toBeUndefined();
  });

  it('rejects phone number pattern', () => {
    const result = useFollowupStore.getState().addFollowup({
      noteId: 'note_phi_3',
      patientLabel: '010-1234-5678',
      followupType: 'consult',
      followupDueAt: futureIso(2),
      followupStatus: 'pending',
    });
    expect(result.ok).toBe(false);
    expect(useFollowupStore.getState().byNoteId['note_phi_3']).toBeUndefined();
  });

  it('rejects Korean name with masking attempt (김OO)', () => {
    const result = useFollowupStore.getState().addFollowup({
      noteId: 'note_phi_4',
      patientLabel: '김OO',
      followupType: 'imaging',
      followupDueAt: futureIso(5),
      followupStatus: 'pending',
    });
    expect(result.ok).toBe(false);
    expect(useFollowupStore.getState().byNoteId['note_phi_4']).toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// 3. updateStatus / remove
// ---------------------------------------------------------------------------

describe('followup — updateStatus', () => {
  beforeEach(() => {
    useFollowupStore.getState().addFollowup({
      noteId: 'note_status',
      patientLabel: '침대3 ㄱ',
      followupType: 'lab_check',
      followupDueAt: futureIso(7),
      followupStatus: 'pending',
    });
  });

  it('updates status to done', () => {
    useFollowupStore.getState().updateStatus('note_status', 'done');
    expect(useFollowupStore.getState().byNoteId['note_status'].followupStatus).toBe('done');
  });

  it('updates status to dismissed', () => {
    useFollowupStore.getState().updateStatus('note_status', 'dismissed');
    expect(useFollowupStore.getState().byNoteId['note_status'].followupStatus).toBe('dismissed');
  });

  it('updateStatus on nonexistent noteId is a no-op (no throw)', () => {
    expect(() => {
      useFollowupStore.getState().updateStatus('nonexistent', 'done');
    }).not.toThrow();
    expect(useFollowupStore.getState().byNoteId['nonexistent']).toBeUndefined();
  });
});

describe('followup — remove', () => {
  it('removes an existing followup', () => {
    useFollowupStore.getState().addFollowup({
      noteId: 'note_remove',
      patientLabel: '침대3 ㄱ',
      followupType: 'imaging',
      followupDueAt: futureIso(3),
      followupStatus: 'pending',
    });
    expect(useFollowupStore.getState().byNoteId['note_remove']).toBeDefined();

    useFollowupStore.getState().remove('note_remove');
    expect(useFollowupStore.getState().byNoteId['note_remove']).toBeUndefined();
  });

  it('remove on nonexistent noteId is a no-op', () => {
    expect(() => {
      useFollowupStore.getState().remove('no_such_note');
    }).not.toThrow();
  });
});

// ---------------------------------------------------------------------------
// 4. Same noteId re-addFollowup → upsert (overwrite)
// ---------------------------------------------------------------------------

describe('followup — upsert semantics (re-addFollowup same noteId)', () => {
  it('overwrites followupType when same noteId is added again', () => {
    const noteId = 'note_upsert';
    useFollowupStore.getState().addFollowup({
      noteId,
      patientLabel: '침대7 ㅎ',
      followupType: 'lab_check',
      followupDueAt: futureIso(3),
      followupStatus: 'pending',
    });
    expect(useFollowupStore.getState().byNoteId[noteId].followupType).toBe('lab_check');

    useFollowupStore.getState().addFollowup({
      noteId,
      patientLabel: '침대7 ㅎ',
      followupType: 'imaging',
      followupDueAt: futureIso(7),
      followupStatus: 'pending',
    });
    const entry = useFollowupStore.getState().byNoteId[noteId];
    expect(entry.followupType).toBe('imaging');
    expect(entry.followupDueAt).toBe(futureIso(7));
  });

  it('preserves createdAt on re-add (upsert does not reset createdAt)', () => {
    const noteId = 'note_upsert_time';
    useFollowupStore.getState().addFollowup({
      noteId,
      patientLabel: 'A12 ㅂ #CKD',
      followupType: 'medication_review',
      followupDueAt: futureIso(1),
      followupStatus: 'pending',
    });
    const first = useFollowupStore.getState().byNoteId[noteId];
    const firstCreatedAt = first.createdAt;

    useFollowupStore.getState().addFollowup({
      noteId,
      patientLabel: 'A12 ㅂ #CKD',
      followupType: 'consult',
      followupDueAt: futureIso(14),
      followupStatus: 'pending',
    });
    const second = useFollowupStore.getState().byNoteId[noteId];
    expect(second.createdAt).toBe(firstCreatedAt);
  });

  it('only one entry per noteId after multiple adds', () => {
    const noteId = 'note_single';
    useFollowupStore.getState().addFollowup({
      noteId,
      patientLabel: '#폐렴',
      followupType: 'lab_check',
      followupDueAt: futureIso(1),
      followupStatus: 'pending',
    });
    useFollowupStore.getState().addFollowup({
      noteId,
      patientLabel: '#폐렴',
      followupType: 'imaging',
      followupDueAt: futureIso(3),
      followupStatus: 'pending',
    });
    useFollowupStore.getState().addFollowup({
      noteId,
      patientLabel: '#폐렴',
      followupType: 'consult',
      followupDueAt: futureIso(7),
      followupStatus: 'pending',
    });
    expect(Object.keys(useFollowupStore.getState().byNoteId)).toHaveLength(1);
  });
});

// ---------------------------------------------------------------------------
// 5. byNoteId lookup
// ---------------------------------------------------------------------------

describe('followup — byNoteId lookup', () => {
  it('retrieves followup by noteId', () => {
    useFollowupStore.getState().addFollowup({
      noteId: 'note_lookup_1',
      patientLabel: '침대7 ㅎ',
      followupType: 'custom',
      followupDueAt: todayIso(),
      followupStatus: 'pending',
    });
    useFollowupStore.getState().addFollowup({
      noteId: 'note_lookup_2',
      patientLabel: '침대3 ㄱ',
      followupType: 'imaging',
      followupDueAt: futureIso(3),
      followupStatus: 'pending',
    });

    const entry = useFollowupStore.getState().byNoteId['note_lookup_1'];
    expect(entry).toBeDefined();
    expect(entry.patientLabel).toBe('침대7 ㅎ');
    expect(entry.followupType).toBe('custom');
  });

  it('returns undefined for nonexistent noteId', () => {
    const entry = useFollowupStore.getState().byNoteId['nonexistent_note'];
    expect(entry).toBeUndefined();
  });

  it('listAll returns all entries sorted by dueAt', () => {
    useFollowupStore.getState().addFollowup({
      noteId: 'note_list_1',
      patientLabel: '침대7 ㅎ',
      followupType: 'lab_check',
      followupDueAt: futureIso(7),
      followupStatus: 'pending',
    });
    useFollowupStore.getState().addFollowup({
      noteId: 'note_list_2',
      patientLabel: '침대3 ㄱ',
      followupType: 'imaging',
      followupDueAt: futureIso(1),
      followupStatus: 'pending',
    });
    const all = useFollowupStore.getState().listAll();
    expect(all).toHaveLength(2);
    // Sorted by dueAt ascending — note_list_2 (sooner) should come first
    expect(all[0].noteId).toBe('note_list_2');
    expect(all[1].noteId).toBe('note_list_1');
  });

  it('getPendingToday returns only entries due today', () => {
    useFollowupStore.getState().addFollowup({
      noteId: 'note_today',
      patientLabel: '#심부전',
      followupType: 'lab_check',
      followupDueAt: todayIso(),
      followupStatus: 'pending',
    });
    useFollowupStore.getState().addFollowup({
      noteId: 'note_future',
      patientLabel: '#폐렴',
      followupType: 'imaging',
      followupDueAt: futureIso(5),
      followupStatus: 'pending',
    });
    const today = useFollowupStore.getState().getPendingToday();
    expect(today).toHaveLength(1);
    expect(today[0].noteId).toBe('note_today');
  });
});
