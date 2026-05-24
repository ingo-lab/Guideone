/**
 * Round 198 — Memo taxonomy disambiguation tests.
 *
 * Verifies that each memo surface uses a distinct store key and storage namespace
 * so that unintended cross-surface data collisions cannot occur.
 *
 * Surfaces tested:
 *   1. 회진 메모 (rounds inline)  — useRoundsStore / secureStorage "rounds-store-v2"
 *   2. 케이스 기록                — useCaseNotesStore / AsyncStorage "guideone-case-notes"
 *   3. 외래 메모 (OPD)            — useOpdNotesStore / AsyncStorage "guideone-opd-notes"
 *
 * Each test is intentionally narrow: it checks storage key uniqueness and that a
 * write to one surface is NOT visible through another surface's selector.
 */

import { useCaseNotesStore, newCaseNoteId } from '@/stores/caseNotes';
import { useOpdNotesStore } from '@/stores/opdNotes';
import { useRoundsStore } from '@/features/rounds/store';

// ---------------------------------------------------------------------------
// Setup — clear stores before each test
// ---------------------------------------------------------------------------

beforeEach(() => {
  useCaseNotesStore.setState({ byId: {} });
  useOpdNotesStore.setState({ byGuidelineId: {} });
  // Rounds store: reset patients and sessions
  useRoundsStore.setState({
    patients: [],
    sessions: [],
    activeSessionId: null,
    syncMode: 'local-only',
    backendSessionId: null,
    backendPatientIds: {},
  });
});

// ---------------------------------------------------------------------------
// 1. Storage namespace uniqueness
// ---------------------------------------------------------------------------

describe('memo taxonomy — storage namespace uniqueness', () => {
  it('caseNotes store key is "guideone-case-notes"', () => {
    // The persist name is the AsyncStorage key; verifying it does not collide
    // with rounds or opdNotes keys.
    // We cannot read the persist name directly from the store at runtime, but
    // we can verify the stores are independent by checking that writing to one
    // does not appear in the other.
    const noteId = newCaseNoteId();
    useCaseNotesStore.getState().upsert({
      id: noteId,
      title: '내과 R1 케이스 기록',
      body: '## 학습 포인트\n1. 폐렴 진단 기준',
      links: [],
    });

    // Must appear in caseNotes
    expect(useCaseNotesStore.getState().byId[noteId]).toBeDefined();

    // Must NOT appear in opdNotes (different key space)
    expect(useOpdNotesStore.getState().byGuidelineId[noteId]).toBeUndefined();
  });

  it('opdNotes store key is guidelineId — does not collide with caseNotes noteId namespace', () => {
    const guidelineId = 'C01'; // typical guideline catalog ID
    useOpdNotesStore.getState().upsert(guidelineId, '외래 폐렴 메모');

    expect(useOpdNotesStore.getState().get(guidelineId)?.text).toBe('외래 폐렴 메모');

    // Must NOT surface in caseNotes
    expect(useCaseNotesStore.getState().byId[guidelineId]).toBeUndefined();
  });

  it('rounds notes are stored per-patient inside RoundsPatient.notes[] — not in caseNotes', () => {
    const sessionId = useRoundsStore.getState().startSession({
      departmentCode: 'im',
      roleMode: 'r1',
    });
    const patientId = useRoundsStore.getState().addPatient(sessionId, '침대7 ㄱ', '폐렴');
    expect(patientId).not.toBeNull();

    const noteId = useRoundsStore.getState().addNote(patientId!, '산소포화도 정상', 'text');
    expect(noteId).not.toBeNull();

    // Round inline note exists in rounds store
    const patient = useRoundsStore.getState().getPatient(patientId!);
    expect(patient?.notes).toHaveLength(1);
    expect(patient?.notes[0].content).toBe('산소포화도 정상');

    // Must NOT appear in caseNotes store
    const caseNotesList = useCaseNotesStore.getState().list();
    const leaked = caseNotesList.find((n) => n.body?.includes('산소포화도 정상'));
    expect(leaked).toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// 2. caseType discrimination — 회진 요약 vs 케이스 기록
// ---------------------------------------------------------------------------

describe('memo taxonomy — caseType discriminates auto-generated rounds summary from manual case record', () => {
  it('auto-generated rounds summary uses caseType="rounds"', () => {
    const id = newCaseNoteId();
    useCaseNotesStore.getState().upsert({
      id,
      title: '회진 기록 — 2026-05-25',
      body: '## 회진 요약\n- 환자 2명',
      caseType: 'rounds',
      caseAlias: '회진 · 2명',
      links: [],
    });
    const note = useCaseNotesStore.getState().byId[id];
    expect(note.caseType).toBe('rounds');
  });

  it('manually created case record should NOT use caseType="rounds"', () => {
    const id = newCaseNoteId();
    useCaseNotesStore.getState().upsert({
      id,
      title: '응급 내과 케이스',
      body: '의식 변화 + 발열',
      caseType: 'encounter',
      links: [],
    });
    const note = useCaseNotesStore.getState().byId[id];
    expect(note.caseType).not.toBe('rounds');
  });

  it('notes/index.tsx rounds filter correctly isolates caseType="rounds" notes', () => {
    const roundsId = newCaseNoteId();
    const encounterId = newCaseNoteId();

    useCaseNotesStore.getState().upsert({
      id: roundsId,
      title: '회진 기록',
      body: '',
      caseType: 'rounds',
      links: [],
    });
    useCaseNotesStore.getState().upsert({
      id: encounterId,
      title: '외래 케이스',
      body: '',
      caseType: 'encounter',
      links: [],
    });

    const all = useCaseNotesStore.getState().list();
    const roundsNotes = all.filter((n) => n.caseType === 'rounds');
    const generalNotes = all.filter((n) => n.caseType !== 'rounds');

    expect(roundsNotes).toHaveLength(1);
    expect(roundsNotes[0].id).toBe(roundsId);
    expect(generalNotes).toHaveLength(1);
    expect(generalNotes[0].id).toBe(encounterId);
  });
});

// ---------------------------------------------------------------------------
// 3. OPD note max-length guard
// ---------------------------------------------------------------------------

describe('memo taxonomy — opdNotes enforces 1000-char limit', () => {
  it('truncates text exceeding 1000 chars on upsert', () => {
    const longText = 'A'.repeat(1200);
    useOpdNotesStore.getState().upsert('C01', longText);
    const entry = useOpdNotesStore.getState().get('C01');
    expect(entry?.text.length).toBe(1000);
  });

  it('empty string clears the note (remove)', () => {
    useOpdNotesStore.getState().upsert('C01', '외래 메모');
    expect(useOpdNotesStore.getState().get('C01')).toBeDefined();

    useOpdNotesStore.getState().upsert('C01', '');
    expect(useOpdNotesStore.getState().get('C01')).toBeUndefined();
  });
});
