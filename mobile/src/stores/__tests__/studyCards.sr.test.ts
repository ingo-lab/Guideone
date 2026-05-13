/**
 * studyCards.sr.test.ts — SR integration tests for studyCards store (R169).
 *
 * Covers:
 *   1. createFromRoundsPatient — srState initialised on new card
 *   2. create — srState initialised on generic card creation
 *   3. markReviewed — applyReview called, srState updated, reviewCount synced
 *   4. markReviewed — rating=1 increments lapseCount
 *   5. markReviewed — unknown cardId is a no-op (no throw)
 *   6. getDueCards — returns cards whose nextReviewAt <= today
 *   7. getDueCards — excludes future-due cards
 *   8. getDueCount — matches getDueCards().length
 *   9. getDueCount — returns 0 when no cards are due
 *  10. markReviewed Good — card leaves due list (nextReviewAt pushed to future)
 */

import { useStudyCardsStore } from '../studyCards';
import type { RoundsPatient, RoundsSession } from '@/features/rounds/types';

// ---------------------------------------------------------------------------
// Mock factory helpers
// ---------------------------------------------------------------------------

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

function daysFromNow(days: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
}

// ---------------------------------------------------------------------------
// Reset store before each test
// ---------------------------------------------------------------------------

beforeEach(() => {
  useStudyCardsStore.setState({ byId: {} });
});

// ---------------------------------------------------------------------------
// 1. createFromRoundsPatient — srState initialised
// ---------------------------------------------------------------------------

describe('studyCardsStore SR — createFromRoundsPatient', () => {
  it('creates a card with srState defined', () => {
    const id = useStudyCardsStore
      .getState()
      .createFromRoundsPatient(makePatient(), makeSession());
    const card = useStudyCardsStore.getState().byId[id];
    expect(card.srState).toBeDefined();
  });

  it('initialised srState has reviewCount=0 and lapseCount=0', () => {
    const id = useStudyCardsStore
      .getState()
      .createFromRoundsPatient(makePatient(), makeSession());
    const card = useStudyCardsStore.getState().byId[id];
    expect(card.srState!.reviewCount).toBe(0);
    expect(card.srState!.lapseCount).toBe(0);
  });

  it('initialised srState has empty lastReviewedAt', () => {
    const id = useStudyCardsStore
      .getState()
      .createFromRoundsPatient(makePatient(), makeSession());
    const card = useStudyCardsStore.getState().byId[id];
    expect(card.srState!.lastReviewedAt).toBe('');
  });

  it('initialised srState nextReviewAt is at or near now (immediately due)', () => {
    const before = Date.now();
    const id = useStudyCardsStore
      .getState()
      .createFromRoundsPatient(makePatient(), makeSession());
    const after = Date.now();
    const card = useStudyCardsStore.getState().byId[id];
    const ms = new Date(card.srState!.nextReviewAt).getTime();
    expect(ms).toBeGreaterThanOrEqual(before - 100);
    expect(ms).toBeLessThanOrEqual(after + 100);
  });
});

// ---------------------------------------------------------------------------
// 2. create — srState initialised
// ---------------------------------------------------------------------------

describe('studyCardsStore SR — create', () => {
  it('creates a card with srState defined', () => {
    const id = useStudyCardsStore.getState().create({
      kind: 'score',
      title: '임상 점수 결과',
      summary: 'CURB-65 점수 2점',
      sourceKind: 'score',
      sourceId: 'curb65',
    });
    const card = useStudyCardsStore.getState().byId[id];
    expect(card.srState).toBeDefined();
    expect(card.srState!.reviewCount).toBe(0);
  });

  it('newly created card is due today', () => {
    const id = useStudyCardsStore.getState().create({
      kind: 'drug',
      title: '항생제 정보',
      summary: 'Ceftriaxone 2g IV 정보',
      sourceKind: 'drug',
      sourceId: 'ceftriaxone',
    });
    const card = useStudyCardsStore.getState().byId[id];
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);
    const nextMs = new Date(card.srState!.nextReviewAt).getTime();
    expect(nextMs).toBeLessThanOrEqual(endOfDay.getTime());
  });
});

// ---------------------------------------------------------------------------
// 3. markReviewed — basic update
// ---------------------------------------------------------------------------

describe('studyCardsStore SR — markReviewed basic', () => {
  it('increments reviewCount to 1 after a Good rating', () => {
    const id = useStudyCardsStore.getState().create({
      kind: 'score',
      title: '점수 정보',
      summary: '요약',
      sourceKind: 'score',
      sourceId: 'test-good',
    });
    useStudyCardsStore.getState().markReviewed(id, 3);
    const card = useStudyCardsStore.getState().byId[id];
    expect(card.srState!.reviewCount).toBe(1);
  });

  it('sets lastReviewedAt to a non-empty ISO string', () => {
    const id = useStudyCardsStore.getState().create({
      kind: 'score',
      title: '점수 정보',
      summary: '요약',
      sourceKind: 'score',
      sourceId: 'test-last',
    });
    useStudyCardsStore.getState().markReviewed(id, 3);
    const card = useStudyCardsStore.getState().byId[id];
    expect(card.srState!.lastReviewedAt).not.toBe('');
    expect(() => new Date(card.srState!.lastReviewedAt).toISOString()).not.toThrow();
  });

  it('syncs legacy lastReviewedAt field on card root', () => {
    const id = useStudyCardsStore.getState().create({
      kind: 'score',
      title: '점수',
      summary: '요약',
      sourceKind: 'score',
      sourceId: 'legacy-sync',
    });
    useStudyCardsStore.getState().markReviewed(id, 3);
    const card = useStudyCardsStore.getState().byId[id];
    expect(card.lastReviewedAt).toBe(card.srState!.lastReviewedAt);
  });

  it('syncs legacy reviewCount field on card root', () => {
    const id = useStudyCardsStore.getState().create({
      kind: 'score',
      title: '점수',
      summary: '요약',
      sourceKind: 'score',
      sourceId: 'legacy-count',
    });
    useStudyCardsStore.getState().markReviewed(id, 3);
    const card = useStudyCardsStore.getState().byId[id];
    expect(card.reviewCount).toBe(card.srState!.reviewCount);
  });

  it('consecutive calls accumulate reviewCount correctly', () => {
    const id = useStudyCardsStore.getState().create({
      kind: 'drug',
      title: '약물 정보',
      summary: '요약',
      sourceKind: 'drug',
      sourceId: 'multi-review',
    });
    useStudyCardsStore.getState().markReviewed(id, 3);
    useStudyCardsStore.getState().markReviewed(id, 3);
    const card = useStudyCardsStore.getState().byId[id];
    expect(card.srState!.reviewCount).toBe(2);
  });
});

// ---------------------------------------------------------------------------
// 4. markReviewed — rating=1 lapse
// ---------------------------------------------------------------------------

describe('studyCardsStore SR — markReviewed lapse (rating=1)', () => {
  it('rating=1 after a Good review increments lapseCount to 1', () => {
    const id = useStudyCardsStore.getState().create({
      kind: 'score',
      title: '점수',
      summary: '요약',
      sourceKind: 'score',
      sourceId: 'lapse-test',
    });
    useStudyCardsStore.getState().markReviewed(id, 3); // Good
    useStudyCardsStore.getState().markReviewed(id, 1); // Again
    const card = useStudyCardsStore.getState().byId[id];
    expect(card.srState!.lapseCount).toBe(1);
  });

  it('rating=3 after a Good review does not increment lapseCount', () => {
    const id = useStudyCardsStore.getState().create({
      kind: 'score',
      title: '점수',
      summary: '요약',
      sourceKind: 'score',
      sourceId: 'no-lapse',
    });
    useStudyCardsStore.getState().markReviewed(id, 3);
    useStudyCardsStore.getState().markReviewed(id, 3);
    const card = useStudyCardsStore.getState().byId[id];
    expect(card.srState!.lapseCount).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// 5. markReviewed — unknown cardId is a no-op
// ---------------------------------------------------------------------------

describe('studyCardsStore SR — markReviewed no-op on unknown id', () => {
  it('does not throw for unknown cardId', () => {
    expect(() =>
      useStudyCardsStore.getState().markReviewed('nonexistent-id', 3),
    ).not.toThrow();
  });

  it('does not alter existing cards when called with unknown id', () => {
    const id = useStudyCardsStore.getState().create({
      kind: 'score',
      title: '점수',
      summary: '요약',
      sourceKind: 'score',
      sourceId: 'untouched',
    });
    useStudyCardsStore.getState().markReviewed('ghost-id', 3);
    const card = useStudyCardsStore.getState().byId[id];
    expect(card.srState!.reviewCount).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// 6 & 7. getDueCards
// ---------------------------------------------------------------------------

describe('studyCardsStore SR — getDueCards', () => {
  it('includes a newly created card (nextReviewAt = now)', () => {
    const id = useStudyCardsStore.getState().create({
      kind: 'score',
      title: '점수',
      summary: '요약',
      sourceKind: 'score',
      sourceId: 'due-now',
    });
    const due = useStudyCardsStore.getState().getDueCards();
    expect(due.some((c) => c.id === id)).toBe(true);
  });

  it('includes a card whose nextReviewAt is yesterday (overdue)', () => {
    const id = useStudyCardsStore.getState().create({
      kind: 'drug',
      title: '약물',
      summary: '요약',
      sourceKind: 'drug',
      sourceId: 'overdue',
    });
    const card = useStudyCardsStore.getState().byId[id];
    useStudyCardsStore.setState({
      byId: {
        ...useStudyCardsStore.getState().byId,
        [id]: {
          ...card,
          srState: { ...card.srState!, nextReviewAt: daysFromNow(-1).toISOString() },
        },
      },
    });
    const due = useStudyCardsStore.getState().getDueCards();
    expect(due.some((c) => c.id === id)).toBe(true);
  });

  it('excludes a card whose nextReviewAt is tomorrow', () => {
    const id = useStudyCardsStore.getState().create({
      kind: 'score',
      title: '점수',
      summary: '요약',
      sourceKind: 'score',
      sourceId: 'future-card',
    });
    const card = useStudyCardsStore.getState().byId[id];
    useStudyCardsStore.setState({
      byId: {
        ...useStudyCardsStore.getState().byId,
        [id]: {
          ...card,
          srState: { ...card.srState!, nextReviewAt: daysFromNow(1).toISOString() },
        },
      },
    });
    const due = useStudyCardsStore.getState().getDueCards();
    expect(due.some((c) => c.id === id)).toBe(false);
  });

  it('returns empty array when no cards exist', () => {
    expect(useStudyCardsStore.getState().getDueCards()).toEqual([]);
  });

  it('after Good rating, card leaves the due list', () => {
    const id = useStudyCardsStore.getState().create({
      kind: 'score',
      title: '점수',
      summary: '요약',
      sourceKind: 'score',
      sourceId: 'after-review',
    });
    expect(useStudyCardsStore.getState().getDueCards().some((c) => c.id === id)).toBe(true);
    useStudyCardsStore.getState().markReviewed(id, 3);
    expect(useStudyCardsStore.getState().getDueCards().some((c) => c.id === id)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// 8 & 9. getDueCount
// ---------------------------------------------------------------------------

describe('studyCardsStore SR — getDueCount', () => {
  it('matches getDueCards().length', () => {
    useStudyCardsStore.getState().create({
      kind: 'score',
      title: '점수 A',
      summary: '요약',
      sourceKind: 'score',
      sourceId: 'a',
    });
    useStudyCardsStore.getState().create({
      kind: 'drug',
      title: '약물 B',
      summary: '요약',
      sourceKind: 'drug',
      sourceId: 'b',
    });
    const count = useStudyCardsStore.getState().getDueCount();
    const listLen = useStudyCardsStore.getState().getDueCards().length;
    expect(count).toBe(listLen);
  });

  it('returns 0 when no cards exist', () => {
    expect(useStudyCardsStore.getState().getDueCount()).toBe(0);
  });

  it('returns 0 when all cards are due in the future', () => {
    const id = useStudyCardsStore.getState().create({
      kind: 'score',
      title: '점수',
      summary: '요약',
      sourceKind: 'score',
      sourceId: 'future',
    });
    const card = useStudyCardsStore.getState().byId[id];
    useStudyCardsStore.setState({
      byId: {
        ...useStudyCardsStore.getState().byId,
        [id]: {
          ...card,
          srState: { ...card.srState!, nextReviewAt: daysFromNow(7).toISOString() },
        },
      },
    });
    expect(useStudyCardsStore.getState().getDueCount()).toBe(0);
  });

  it('decrements by 1 after markReviewed Good removes a card from due list', () => {
    const id = useStudyCardsStore.getState().create({
      kind: 'score',
      title: '점수',
      summary: '요약',
      sourceKind: 'score',
      sourceId: 'count-test',
    });
    expect(useStudyCardsStore.getState().getDueCount()).toBe(1);
    useStudyCardsStore.getState().markReviewed(id, 3);
    expect(useStudyCardsStore.getState().getDueCount()).toBe(0);
  });

  it('counts only due cards, not future-due cards, in a mixed list', () => {
    // Create two due cards
    useStudyCardsStore.getState().create({
      kind: 'score',
      title: '점수 1',
      summary: '요약',
      sourceKind: 'score',
      sourceId: 'due-1',
    });
    useStudyCardsStore.getState().create({
      kind: 'score',
      title: '점수 2',
      summary: '요약',
      sourceKind: 'score',
      sourceId: 'due-2',
    });
    // Create one future card
    const futureId = useStudyCardsStore.getState().create({
      kind: 'drug',
      title: '약물',
      summary: '요약',
      sourceKind: 'drug',
      sourceId: 'future-only',
    });
    const futureCard = useStudyCardsStore.getState().byId[futureId];
    useStudyCardsStore.setState({
      byId: {
        ...useStudyCardsStore.getState().byId,
        [futureId]: {
          ...futureCard,
          srState: { ...futureCard.srState!, nextReviewAt: daysFromNow(5).toISOString() },
        },
      },
    });
    expect(useStudyCardsStore.getState().getDueCount()).toBe(2);
  });
});
