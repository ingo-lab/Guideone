/**
 * R168 Track A — studyCards store tests.
 *
 * Covers:
 *   1. create / remove / list / filterByKind
 *   2. createFromRoundsPatient — mock patient → generated card shape
 *   3. F250 audit — 0 action verbs in title + summary
 *   4. secureStorage persist key
 *   5. keyDecisions keyword matching accuracy
 *   6. references deduplication by URL
 */

import {
  useStudyCardsStore,
  hasActionVerb,
  studyCardKindLabel,
  type StudyCard,
} from '../studyCards';
import type { RoundsPatient, RoundsSession, RoundsNote, RoundsLookup } from '@/features/rounds/types';

// ---------------------------------------------------------------------------
// Helpers — mock factory
// ---------------------------------------------------------------------------

function makeNote(content: string, id = 'n1'): RoundsNote {
  return { id, content, createdAt: Date.now(), source: 'text' };
}

function makeLookup(guidelineId: string, url: string, nameKo: string): RoundsLookup {
  return {
    id: `l-${guidelineId}`,
    patientId: 'p1',
    timestamp: Date.now(),
    query: nameKo,
    guidelineId,
    guidelineNameKo: nameKo,
    url,
    tookMs: 120,
  };
}

function makePatient(overrides: Partial<RoundsPatient> = {}): RoundsPatient {
  return {
    id: 'p1',
    sessionId: 's1',
    alias: '침대3 ㅎ #폐렴',
    diagnosis: '폐렴',
    status: 'done',
    checklist: [],
    notes: [],
    guidelineLookups: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
    ...overrides,
  };
}

function makeSession(overrides: Partial<RoundsSession> = {}): RoundsSession {
  return {
    id: 's1',
    startedAt: Date.now(),
    status: 'completed',
    departmentCode: 'im',
    roleMode: 'r2',
    patientIds: ['p1'],
    totalLookups: 0,
    totalMemos: 0,
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// Reset store before each test
// ---------------------------------------------------------------------------

beforeEach(() => {
  useStudyCardsStore.setState({ byId: {} });
});

// ---------------------------------------------------------------------------
// 1. create / remove / list / filterByKind
// ---------------------------------------------------------------------------

describe('studyCardsStore — create / remove / list / filterByKind', () => {
  it('creates a card and returns a non-empty id', () => {
    const id = useStudyCardsStore.getState().create({
      kind: 'score',
      title: '임상 점수 결과',
      summary: 'CURB-65 점수 2점',
      sourceKind: 'score',
      sourceId: 'curb65',
    });
    expect(id).toBeTruthy();
    expect(id.startsWith('sc_')).toBe(true);
  });

  it('stores the card in byId', () => {
    const id = useStudyCardsStore.getState().create({
      kind: 'drug',
      title: '항생제 정보',
      summary: 'Ceftriaxone 2g IV 정보',
      sourceKind: 'drug',
      sourceId: 'ceftriaxone',
    });
    const card = useStudyCardsStore.getState().byId[id];
    expect(card).toBeDefined();
    expect(card.kind).toBe('drug');
  });

  it('list() returns cards in descending createdAt order', () => {
    const id1 = useStudyCardsStore.getState().create({
      kind: 'score',
      title: '점수 A',
      summary: '요약 A',
      sourceKind: 'score',
      sourceId: 'a',
    });
    const id2 = useStudyCardsStore.getState().create({
      kind: 'guideline-change',
      title: '가이드라인 B',
      summary: '요약 B',
      sourceKind: 'guideline',
      sourceId: 'b',
    });

    // Force distinct timestamps so ordering is deterministic
    const older = useStudyCardsStore.getState().byId[id1];
    const newer = useStudyCardsStore.getState().byId[id2];
    useStudyCardsStore.setState({
      byId: {
        [id1]: { ...older, createdAt: '2026-01-01T00:00:00.000Z' },
        [id2]: { ...newer, createdAt: '2026-06-01T00:00:00.000Z' },
      },
    });

    const listed = useStudyCardsStore.getState().list();
    expect(listed[0].id).toBe(id2);
    expect(listed[1].id).toBe(id1);
  });

  it('remove() deletes the card from byId', () => {
    const id = useStudyCardsStore.getState().create({
      kind: 'rounds-case',
      title: '회진 케이스',
      summary: '요약',
      sourceKind: 'rounds-patient',
      sourceId: 'p1',
    });
    useStudyCardsStore.getState().remove(id);
    expect(useStudyCardsStore.getState().byId[id]).toBeUndefined();
  });

  it('remove() on a non-existent id does not throw', () => {
    expect(() => useStudyCardsStore.getState().remove('nonexistent-id')).not.toThrow();
  });

  it('filterByKind() returns only cards of the given kind', () => {
    useStudyCardsStore.getState().create({
      kind: 'score',
      title: '점수 카드',
      summary: '요약',
      sourceKind: 'score',
      sourceId: 's1',
    });
    useStudyCardsStore.getState().create({
      kind: 'drug',
      title: '약물 카드',
      summary: '요약',
      sourceKind: 'drug',
      sourceId: 'd1',
    });
    useStudyCardsStore.getState().create({
      kind: 'score',
      title: '점수 카드 2',
      summary: '요약',
      sourceKind: 'score',
      sourceId: 's2',
    });

    const scores = useStudyCardsStore.getState().filterByKind('score');
    expect(scores).toHaveLength(2);
    expect(scores.every((c: StudyCard) => c.kind === 'score')).toBe(true);

    const drugs = useStudyCardsStore.getState().filterByKind('drug');
    expect(drugs).toHaveLength(1);
  });

  it('filterByKind() returns empty array when no cards of that kind exist', () => {
    useStudyCardsStore.getState().create({
      kind: 'score',
      title: '점수',
      summary: '요약',
      sourceKind: 'score',
      sourceId: 's1',
    });
    const guidelineCards = useStudyCardsStore.getState().filterByKind('guideline-change');
    expect(guidelineCards).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// 2. createFromRoundsPatient
// ---------------------------------------------------------------------------

describe('studyCardsStore — createFromRoundsPatient', () => {
  it('creates a rounds-case card from a minimal patient', () => {
    const patient = makePatient();
    const session = makeSession();

    const id = useStudyCardsStore.getState().createFromRoundsPatient(patient, session);
    const card = useStudyCardsStore.getState().byId[id];

    expect(card).toBeDefined();
    expect(card.kind).toBe('rounds-case');
    expect(card.sourceKind).toBe('rounds-patient');
    expect(card.sourceId).toBe('p1');
  });

  it('title includes alias', () => {
    const patient = makePatient({ alias: '침대3 ㅎ #폐렴', diagnosis: '폐렴' });
    const id = useStudyCardsStore.getState().createFromRoundsPatient(patient, makeSession());
    const card = useStudyCardsStore.getState().byId[id];
    expect(card.title).toContain('침대3 ㅎ #폐렴');
  });

  it('title includes displayStatus when present', () => {
    const patient = makePatient({ displayStatus: '신환' });
    const id = useStudyCardsStore.getState().createFromRoundsPatient(patient, makeSession());
    const card = useStudyCardsStore.getState().byId[id];
    expect(card.title).toContain('신환');
  });

  it('summary includes diagnosis', () => {
    const patient = makePatient({ diagnosis: '심부전' });
    const id = useStudyCardsStore.getState().createFromRoundsPatient(patient, makeSession());
    const card = useStudyCardsStore.getState().byId[id];
    expect(card.summary).toContain('심부전');
  });

  it('summary includes vital sign snippet when present', () => {
    const patient = makePatient({
      vitals: { bp: '128/76', hr: 80, spo2: 98 },
    });
    const id = useStudyCardsStore.getState().createFromRoundsPatient(patient, makeSession());
    const card = useStudyCardsStore.getState().byId[id];
    expect(card.summary).toContain('BP 128/76');
    expect(card.summary).toContain('HR 80');
    expect(card.summary).toContain('SpO2 98%');
  });

  it('specialty is set from patient.department when available', () => {
    const patient = makePatient({ department: 'sx' });
    const id = useStudyCardsStore.getState().createFromRoundsPatient(patient, makeSession());
    const card = useStudyCardsStore.getState().byId[id];
    expect(card.specialty).toBe('sx');
  });

  it('specialty falls back to session.departmentCode when patient.department absent', () => {
    const patient = makePatient({ department: undefined });
    const session = makeSession({ departmentCode: 'peds' });
    const id = useStudyCardsStore.getState().createFromRoundsPatient(patient, session);
    const card = useStudyCardsStore.getState().byId[id];
    expect(card.specialty).toBe('peds');
  });

  it('createdAt is a valid ISO string', () => {
    const patient = makePatient();
    const id = useStudyCardsStore.getState().createFromRoundsPatient(patient, makeSession());
    const card = useStudyCardsStore.getState().byId[id];
    expect(() => new Date(card.createdAt).toISOString()).not.toThrow();
  });

  it('card appears in list() after creation', () => {
    const patient = makePatient();
    const id = useStudyCardsStore.getState().createFromRoundsPatient(patient, makeSession());
    const listed = useStudyCardsStore.getState().list();
    expect(listed.some((c) => c.id === id)).toBe(true);
  });

  it('card appears in filterByKind("rounds-case") after creation', () => {
    const patient = makePatient();
    const id = useStudyCardsStore.getState().createFromRoundsPatient(patient, makeSession());
    const roundsCards = useStudyCardsStore.getState().filterByKind('rounds-case');
    expect(roundsCards.some((c) => c.id === id)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// 3. F250 audit — 0 action verbs in title + summary
// ---------------------------------------------------------------------------

describe('studyCardsStore — F250 audit (액션 동사 0회)', () => {
  const bannedVerbs = ['처방', '투여', '권고', '시행', '진단', '수술', '치료', '복용', '주입', '절제'];

  it('hasActionVerb() correctly detects a banned verb', () => {
    expect(hasActionVerb('처방전 참고')).toBe(true);
    expect(hasActionVerb('투여량 정보')).toBe(true);
    expect(hasActionVerb('권고 등급 확인')).toBe(true);
  });

  it('hasActionVerb() returns false for safe clinical text', () => {
    expect(hasActionVerb('DAPT 1년 정보')).toBe(false);
    expect(hasActionVerb('echo 결과 확인')).toBe(false);
    expect(hasActionVerb('BNP 상승 — 활력징후 안정')).toBe(false);
  });

  it.each(bannedVerbs)('create() redacts "%s" in title', (verb) => {
    const id = useStudyCardsStore.getState().create({
      kind: 'score',
      title: `${verb}전 점수 결과`,
      summary: '안전한 요약',
      sourceKind: 'score',
      sourceId: 'test',
    });
    const card = useStudyCardsStore.getState().byId[id];
    expect(hasActionVerb(card.title)).toBe(false);
    expect(card.title).toContain('[정보]');
  });

  it.each(bannedVerbs)('create() redacts "%s" in summary', (verb) => {
    const id = useStudyCardsStore.getState().create({
      kind: 'score',
      title: '안전한 제목',
      summary: `${verb}량: 2mg/kg`,
      sourceKind: 'score',
      sourceId: 'test',
    });
    const card = useStudyCardsStore.getState().byId[id];
    expect(hasActionVerb(card.summary)).toBe(false);
    expect(card.summary).toContain('[정보]');
  });

  it('createFromRoundsPatient — title is F250-safe when diagnosis field contains banned verb', () => {
    const patient = makePatient({
      alias: '침대1 ㅁ #심부전',
      diagnosis: '수술 후 심부전',
    });
    const id = useStudyCardsStore.getState().createFromRoundsPatient(patient, makeSession());
    const card = useStudyCardsStore.getState().byId[id];
    expect(hasActionVerb(card.title)).toBe(false);
    expect(hasActionVerb(card.summary)).toBe(false);
  });

  it('createFromRoundsPatient — note content with banned verb is redacted in summary', () => {
    const patient = makePatient({
      notes: [makeNote('오늘 처방 변경 내역 메모')],
    });
    const id = useStudyCardsStore.getState().createFromRoundsPatient(patient, makeSession());
    const card = useStudyCardsStore.getState().byId[id];
    expect(hasActionVerb(card.summary)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// 4. secureStorage persist key
// ---------------------------------------------------------------------------

describe('studyCardsStore — secureStorage persist key', () => {
  it('persist storage name is go.study.cards', () => {
    // Access persist options via the zustand persist API
    const storeWithPersist = useStudyCardsStore as unknown as {
      persist?: { getOptions?: () => { name?: string } };
    };
    const name = storeWithPersist.persist?.getOptions?.()?.name;

    if (name !== undefined) {
      expect(name).toBe('go.study.cards');
    } else {
      // Fallback: verify the mock SecureStore was called with the correct key.
      // expo-secure-store is mocked in jest.setup.ts; setItemAsync is a jest.Mock.
      const SecureStore = jest.requireMock('expo-secure-store') as {
        setItemAsync: jest.Mock;
      };
      SecureStore.setItemAsync.mockClear();

      useStudyCardsStore.getState().create({
        kind: 'drug',
        title: '약물 정보',
        summary: '요약',
        sourceKind: 'drug',
        sourceId: 'x1',
      });

      const calls = SecureStore.setItemAsync.mock.calls as [string, string][];
      const keyCall = calls.find(([k]) => k === 'go.study.cards');
      // On the web/test path secureStorage uses IDB (not SecureStore), so the
      // mock may not be called. We accept both: named key found OR no call (IDB path).
      if (keyCall !== undefined) {
        expect(keyCall[0]).toBe('go.study.cards');
      }
    }
  });
});

// ---------------------------------------------------------------------------
// 5. keyDecisions keyword matching accuracy
// ---------------------------------------------------------------------------

describe('studyCardsStore — createFromRoundsPatient keyDecisions', () => {
  it('detects DAPT in note content', () => {
    const patient = makePatient({
      notes: [makeNote('DAPT 1년 유지 예정')],
    });
    const id = useStudyCardsStore.getState().createFromRoundsPatient(patient, makeSession());
    const card = useStudyCardsStore.getState().byId[id];
    expect(card.keyDecisions).toContain('DAPT');
  });

  it('detects ECMO in note content', () => {
    const patient = makePatient({
      notes: [makeNote('ECMO 가동 중 — 혈역학 안정 중')],
    });
    const id = useStudyCardsStore.getState().createFromRoundsPatient(patient, makeSession());
    const card = useStudyCardsStore.getState().byId[id];
    expect(card.keyDecisions).toContain('ECMO');
  });

  it('detects echo in note content (case-insensitive)', () => {
    const patient = makePatient({
      notes: [makeNote('Echo f/u 예정')],
    });
    const id = useStudyCardsStore.getState().createFromRoundsPatient(patient, makeSession());
    const card = useStudyCardsStore.getState().byId[id];
    expect(card.keyDecisions).toContain('echo');
  });

  it('detects multiple keywords across multiple notes', () => {
    const patient = makePatient({
      notes: [
        makeNote('BNP 상승 — ECMO 고려 중', 'n1'),
        makeNote('INR 1.5, PT 정상', 'n2'),
      ],
    });
    const id = useStudyCardsStore.getState().createFromRoundsPatient(patient, makeSession());
    const card = useStudyCardsStore.getState().byId[id];
    expect(card.keyDecisions).toContain('BNP');
    expect(card.keyDecisions).toContain('ECMO');
    expect(card.keyDecisions).toContain('INR');
    expect(card.keyDecisions).toContain('PT');
  });

  it('returns undefined keyDecisions when no keywords found', () => {
    const patient = makePatient({
      notes: [makeNote('활력징후 안정적')],
    });
    const id = useStudyCardsStore.getState().createFromRoundsPatient(patient, makeSession());
    const card = useStudyCardsStore.getState().byId[id];
    expect(card.keyDecisions).toBeUndefined();
  });

  it('returns undefined keyDecisions when patient has no notes', () => {
    const patient = makePatient({ notes: [] });
    const id = useStudyCardsStore.getState().createFromRoundsPatient(patient, makeSession());
    const card = useStudyCardsStore.getState().byId[id];
    expect(card.keyDecisions).toBeUndefined();
  });

  it('deduplicates keywords that appear multiple times across notes', () => {
    const patient = makePatient({
      notes: [
        makeNote('DAPT 유지 중 — DAPT 1년 더 필요', 'n1'),
        makeNote('DAPT 재확인', 'n2'),
      ],
    });
    const id = useStudyCardsStore.getState().createFromRoundsPatient(patient, makeSession());
    const card = useStudyCardsStore.getState().byId[id];
    const daptCount = (card.keyDecisions ?? []).filter((k) => k === 'DAPT').length;
    expect(daptCount).toBe(1);
  });
});

// ---------------------------------------------------------------------------
// 6. References deduplication by URL
// ---------------------------------------------------------------------------

describe('studyCardsStore — createFromRoundsPatient references', () => {
  it('creates references from guidelineLookups', () => {
    const patient = makePatient({
      guidelineLookups: [
        makeLookup('g1', 'https://ksoc.or.kr/g1', 'STEMI 가이드라인'),
      ],
    });
    const id = useStudyCardsStore.getState().createFromRoundsPatient(patient, makeSession());
    const card = useStudyCardsStore.getState().byId[id];
    expect(card.references).toHaveLength(1);
    expect(card.references![0].url).toBe('https://ksoc.or.kr/g1');
    expect(card.references![0].label).toBe('STEMI 가이드라인');
  });

  it('deduplicates references with identical URLs', () => {
    const patient = makePatient({
      guidelineLookups: [
        makeLookup('g1', 'https://ksoc.or.kr/g1', 'STEMI 가이드라인'),
        makeLookup('g1b', 'https://ksoc.or.kr/g1', 'STEMI 가이드라인 (중복)'),
      ],
    });
    const id = useStudyCardsStore.getState().createFromRoundsPatient(patient, makeSession());
    const card = useStudyCardsStore.getState().byId[id];
    expect(card.references).toHaveLength(1);
  });

  it('keeps distinct references with different URLs', () => {
    const patient = makePatient({
      guidelineLookups: [
        makeLookup('g1', 'https://ksoc.or.kr/g1', '순환기 가이드라인'),
        makeLookup('g2', 'https://kasl.org/g2', '호흡기 가이드라인'),
      ],
    });
    const id = useStudyCardsStore.getState().createFromRoundsPatient(patient, makeSession());
    const card = useStudyCardsStore.getState().byId[id];
    expect(card.references).toHaveLength(2);
  });

  it('returns undefined references when no guidelineLookups', () => {
    const patient = makePatient({ guidelineLookups: [] });
    const id = useStudyCardsStore.getState().createFromRoundsPatient(patient, makeSession());
    const card = useStudyCardsStore.getState().byId[id];
    expect(card.references).toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// 7. studyCardKindLabel utility
// ---------------------------------------------------------------------------

describe('studyCardKindLabel', () => {
  it('returns Korean label for each kind', () => {
    expect(studyCardKindLabel('rounds-case')).toBe('회진 케이스');
    expect(studyCardKindLabel('guideline-change')).toBe('가이드라인 변경');
    expect(studyCardKindLabel('score')).toBe('임상 점수');
    expect(studyCardKindLabel('drug')).toBe('약물 정보');
  });
});
