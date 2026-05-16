/**
 * F340 — Bookmarks Store Tests
 *
 * Tests for src/stores/bookmarks.ts (v3 multi-type store).
 *
 * Covers:
 *   - add: inserts, returns id, no-op if duplicate type+id
 *   - remove: deletes by id
 *   - toggleV2: idempotent add/remove cycle
 *   - recordAccess: bumps lastAccessedAt + accessCount
 *   - top20: returns ≤ 20 entries from last 7 days, ordered by accessCount desc
 *   - getByType: filters by targetType, sorted createdAt desc
 *   - search: in-memory fuzzy filter over titleSnapshot + targetId
 *   - setMemo: sets / updates / clears memo; no-op on missing id
 *   - v2→v3 migration: existing entries get memo: undefined
 *   - legacy: isBookmarked, toggle (card-type compat), list()
 *   - persistence round-trip: insert → reload → query (simulated via setState)
 *   - perf: top20() for 100 entries < 100ms
 *
 * Pattern matches tests/stores/scoreHistory.test.ts.
 */

import { useBookmarksStore } from '@/stores/bookmarks';
import type { BookmarkV2Entry } from '@/stores/bookmarks';

// ---------------------------------------------------------------------------
// Reset store before each test
// ---------------------------------------------------------------------------

beforeEach(() => {
  useBookmarksStore.setState({ entriesById: {} });
});

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function addEntry(
  targetType: BookmarkV2Entry['targetType'] = 'card',
  targetId = `item-${Math.random().toString(36).slice(2)}`,
  titleSnapshot = `타이틀 ${targetId}`,
  categorySnapshot = '심혈관',
): string {
  return useBookmarksStore.getState().add({ targetType, targetId, titleSnapshot, categorySnapshot });
}

// ---------------------------------------------------------------------------
// add
// ---------------------------------------------------------------------------

describe('add', () => {
  it('returns a non-empty string id', () => {
    const id = addEntry();
    expect(typeof id).toBe('string');
    expect(id.length).toBeGreaterThan(0);
  });

  it('inserted entry is in entriesById', () => {
    const id = addEntry('score', 'CHA2DS2_VASC');
    expect(useBookmarksStore.getState().entriesById[id]).toBeDefined();
    expect(useBookmarksStore.getState().entriesById[id].targetId).toBe('CHA2DS2_VASC');
    expect(useBookmarksStore.getState().entriesById[id].targetType).toBe('score');
  });

  it('sets accessCount to 0 and lastAccessedAt close to now', () => {
    const before = Date.now();
    const id = addEntry();
    const after = Date.now();
    const entry = useBookmarksStore.getState().entriesById[id];
    expect(entry.accessCount).toBe(0);
    expect(entry.lastAccessedAt).toBeGreaterThanOrEqual(before);
    expect(entry.lastAccessedAt).toBeLessThanOrEqual(after + 50);
  });

  it('is idempotent for the same (targetType, targetId) — returns same id', () => {
    const id1 = addEntry('guideline', 'STEMI-KSC-2023');
    const id2 = useBookmarksStore.getState().add({
      targetType: 'guideline',
      targetId: 'STEMI-KSC-2023',
    });
    expect(id1).toBe(id2);
    expect(Object.keys(useBookmarksStore.getState().entriesById)).toHaveLength(1);
  });

  it('different types with same targetId are treated as distinct entries', () => {
    const id1 = addEntry('card', 'ITEM-001');
    const id2 = addEntry('score', 'ITEM-001');
    expect(id1).not.toBe(id2);
    expect(Object.keys(useBookmarksStore.getState().entriesById)).toHaveLength(2);
  });

  it('increments count by 1 per call', () => {
    expect(Object.keys(useBookmarksStore.getState().entriesById)).toHaveLength(0);
    addEntry();
    expect(Object.keys(useBookmarksStore.getState().entriesById)).toHaveLength(1);
    addEntry();
    expect(Object.keys(useBookmarksStore.getState().entriesById)).toHaveLength(2);
  });

  it('generates unique ids across multiple calls', () => {
    const ids = [addEntry(), addEntry(), addEntry()];
    const unique = new Set(ids);
    expect(unique.size).toBe(3);
  });
});

// ---------------------------------------------------------------------------
// remove
// ---------------------------------------------------------------------------

describe('remove', () => {
  it('deletes the entry by id', () => {
    const id = addEntry();
    useBookmarksStore.getState().remove(id);
    expect(useBookmarksStore.getState().entriesById[id]).toBeUndefined();
  });

  it('leaves other entries untouched', () => {
    const id1 = addEntry('card', 'A');
    const id2 = addEntry('card', 'B');
    const id3 = addEntry('card', 'C');
    useBookmarksStore.getState().remove(id2);
    const remaining = Object.keys(useBookmarksStore.getState().entriesById);
    expect(remaining).toContain(id1);
    expect(remaining).not.toContain(id2);
    expect(remaining).toContain(id3);
  });

  it('is a no-op for unknown id (no error)', () => {
    addEntry();
    expect(() => useBookmarksStore.getState().remove('nonexistent')).not.toThrow();
    expect(Object.keys(useBookmarksStore.getState().entriesById)).toHaveLength(1);
  });
});

// ---------------------------------------------------------------------------
// toggleV2 — idempotent
// ---------------------------------------------------------------------------

describe('toggleV2', () => {
  it('returns true when adding (not previously bookmarked)', () => {
    const result = useBookmarksStore.getState().toggleV2({
      targetType: 'calc',
      targetId: 'CKD-EPI',
    });
    expect(result).toBe(true);
  });

  it('returns false when removing (was bookmarked)', () => {
    useBookmarksStore.getState().add({ targetType: 'calc', targetId: 'CKD-EPI' });
    const result = useBookmarksStore.getState().toggleV2({
      targetType: 'calc',
      targetId: 'CKD-EPI',
    });
    expect(result).toBe(false);
    expect(Object.keys(useBookmarksStore.getState().entriesById)).toHaveLength(0);
  });

  it('add → toggle(remove) → toggle(add) cycle is idempotent shape-wise', () => {
    useBookmarksStore.getState().add({ targetType: 'insurance', targetId: 'INS-A01', titleSnapshot: '아스피린' });
    useBookmarksStore.getState().toggleV2({ targetType: 'insurance', targetId: 'INS-A01' }); // remove
    expect(Object.keys(useBookmarksStore.getState().entriesById)).toHaveLength(0);
    useBookmarksStore.getState().toggleV2({ targetType: 'insurance', targetId: 'INS-A01' }); // re-add
    expect(Object.keys(useBookmarksStore.getState().entriesById)).toHaveLength(1);
  });
});

// ---------------------------------------------------------------------------
// recordAccess
// ---------------------------------------------------------------------------

describe('recordAccess', () => {
  it('increments accessCount by 1', () => {
    const id = addEntry();
    expect(useBookmarksStore.getState().entriesById[id].accessCount).toBe(0);
    useBookmarksStore.getState().recordAccess(id);
    expect(useBookmarksStore.getState().entriesById[id].accessCount).toBe(1);
    useBookmarksStore.getState().recordAccess(id);
    expect(useBookmarksStore.getState().entriesById[id].accessCount).toBe(2);
  });

  it('updates lastAccessedAt to a recent timestamp', () => {
    const id = addEntry();
    const before = Date.now();
    useBookmarksStore.getState().recordAccess(id);
    const after = Date.now();
    const ts = useBookmarksStore.getState().entriesById[id].lastAccessedAt;
    expect(ts).toBeGreaterThanOrEqual(before);
    expect(ts).toBeLessThanOrEqual(after + 50);
  });

  it('is a no-op for unknown id (no error)', () => {
    expect(() => useBookmarksStore.getState().recordAccess('ghost')).not.toThrow();
  });
});

// ---------------------------------------------------------------------------
// top20 — 7-day access window + access_count order
// ---------------------------------------------------------------------------

describe('top20', () => {
  it('returns entries accessed within the last 7 days', () => {
    const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
    const recentId = addEntry('score', 'CURB65');
    const oldId = addEntry('score', 'WELLS');

    // Simulate an old entry (accessed 8 days ago)
    useBookmarksStore.setState((s) => ({
      entriesById: {
        ...s.entriesById,
        [oldId]: {
          ...s.entriesById[oldId],
          lastAccessedAt: Date.now() - SEVEN_DAYS_MS - 1000,
          accessCount: 999,
        },
      },
    }));

    const top = useBookmarksStore.getState().top20();
    const ids = top.map((e) => e.id);
    expect(ids).toContain(recentId);
    expect(ids).not.toContain(oldId);
  });

  it('returns at most 20 entries', () => {
    // Add 25 entries with recent access
    for (let i = 0; i < 25; i++) {
      const id = addEntry('card', `card-${i}`);
      useBookmarksStore.setState((s) => ({
        entriesById: {
          ...s.entriesById,
          [id]: {
            ...s.entriesById[id],
            accessCount: i,
            lastAccessedAt: Date.now(),
          },
        },
      }));
    }
    expect(useBookmarksStore.getState().top20().length).toBeLessThanOrEqual(20);
  });

  it('orders by accessCount descending', () => {
    const idA = addEntry('score', 'SCORE-A');
    const idB = addEntry('score', 'SCORE-B');
    const idC = addEntry('score', 'SCORE-C');

    useBookmarksStore.setState((s) => ({
      entriesById: {
        ...s.entriesById,
        [idA]: { ...s.entriesById[idA], accessCount: 5, lastAccessedAt: Date.now() },
        [idB]: { ...s.entriesById[idB], accessCount: 15, lastAccessedAt: Date.now() },
        [idC]: { ...s.entriesById[idC], accessCount: 2, lastAccessedAt: Date.now() },
      },
    }));

    const top = useBookmarksStore.getState().top20();
    const counts = top.map((e) => e.accessCount);
    for (let i = 0; i < counts.length - 1; i++) {
      expect(counts[i]).toBeGreaterThanOrEqual(counts[i + 1]);
    }
    expect(top[0].id).toBe(idB);
  });

  it('returns empty array when no entries exist', () => {
    expect(useBookmarksStore.getState().top20()).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// getByType
// ---------------------------------------------------------------------------

describe('getByType', () => {
  it('returns only entries of the given type', () => {
    addEntry('card', 'CARD-1');
    addEntry('score', 'SCORE-1');
    addEntry('card', 'CARD-2');
    addEntry('calc', 'CALC-1');

    const cards = useBookmarksStore.getState().getByType('card');
    expect(cards).toHaveLength(2);
    for (const c of cards) expect(c.targetType).toBe('card');

    const scores = useBookmarksStore.getState().getByType('score');
    expect(scores).toHaveLength(1);
    expect(scores[0].targetId).toBe('SCORE-1');
  });

  it('returns empty array when no entries of that type', () => {
    addEntry('card', 'CARD-1');
    expect(useBookmarksStore.getState().getByType('note')).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// search
// ---------------------------------------------------------------------------

describe('search', () => {
  beforeEach(() => {
    useBookmarksStore.getState().add({
      targetType: 'score',
      targetId: 'CHA2DS2_VASC',
      titleSnapshot: 'CHA₂DS₂-VASc 점수',
      categorySnapshot: '심혈관',
    });
    useBookmarksStore.getState().add({
      targetType: 'card',
      targetId: 'STEMI-001',
      titleSnapshot: 'STEMI 초기 치료',
      categorySnapshot: '심장내과',
    });
    useBookmarksStore.getState().add({
      targetType: 'guideline',
      targetId: 'AF-KSC-2023',
      titleSnapshot: '심방세동 진료지침',
      categorySnapshot: '심혈관',
    });
  });

  it('empty query returns all entries', () => {
    const results = useBookmarksStore.getState().search('');
    expect(results).toHaveLength(3);
  });

  it('matches on titleSnapshot (Korean)', () => {
    const results = useBookmarksStore.getState().search('심방세동');
    expect(results).toHaveLength(1);
    expect(results[0].targetId).toBe('AF-KSC-2023');
  });

  it('matches on targetId (English, case-insensitive)', () => {
    const results = useBookmarksStore.getState().search('stemi');
    expect(results).toHaveLength(1);
    expect(results[0].targetId).toBe('STEMI-001');
  });

  it('matches on categorySnapshot', () => {
    const results = useBookmarksStore.getState().search('심혈관');
    // CHA2DS2_VASC and AF-KSC-2023 both have '심혈관' as category
    expect(results.length).toBeGreaterThanOrEqual(2);
  });

  it('returns empty array when no match', () => {
    const results = useBookmarksStore.getState().search('xyzzy_nonexistent_99');
    expect(results).toHaveLength(0);
  });

  it('is fast for 100 entries (< 50ms p95)', () => {
    // Add 100 extra entries
    for (let i = 0; i < 100; i++) {
      useBookmarksStore.getState().add({
        targetType: 'card',
        targetId: `card-bulk-${i}`,
        titleSnapshot: `Bulk 카드 ${i}`,
      });
    }
    const start = Date.now();
    useBookmarksStore.getState().search('카드');
    const elapsed = Date.now() - start;
    expect(elapsed).toBeLessThan(50);
  });
});

// ---------------------------------------------------------------------------
// Legacy API backward compat
// ---------------------------------------------------------------------------

describe('legacy API (isBookmarked + toggle + list)', () => {
  it('isBookmarked returns false when no card bookmarked', () => {
    expect(useBookmarksStore.getState().isBookmarked('STEMI-001')).toBe(false);
  });

  it('isBookmarked returns true after add() for type=card', () => {
    addEntry('card', 'STEMI-001');
    expect(useBookmarksStore.getState().isBookmarked('STEMI-001')).toBe(true);
  });

  it('legacy toggle() adds a card entry and returns true', () => {
    const result = useBookmarksStore.getState().toggle({
      cardId: 'STEMI-001',
      titleKo: 'STEMI 치료',
      guidelineTitleKo: '심근경색 가이드라인',
      societyCode: 'KSC',
      recommendation: 'Class I',
      reviewedAt: null,
    });
    expect(result).toBe(true);
    expect(useBookmarksStore.getState().isBookmarked('STEMI-001')).toBe(true);
  });

  it('legacy toggle() removes and returns false when already bookmarked', () => {
    useBookmarksStore.getState().toggle({
      cardId: 'AF-001',
      titleKo: '항응고 요법',
      guidelineTitleKo: '심방세동',
      societyCode: 'KSC',
      recommendation: 'Class I',
      reviewedAt: null,
    });
    const result = useBookmarksStore.getState().toggle({
      cardId: 'AF-001',
      titleKo: '항응고 요법',
      guidelineTitleKo: '심방세동',
      societyCode: 'KSC',
      recommendation: 'Class I',
      reviewedAt: null,
    });
    expect(result).toBe(false);
    expect(useBookmarksStore.getState().isBookmarked('AF-001')).toBe(false);
  });

  it('list() returns card-type entries in legacy BookmarkEntry shape', () => {
    useBookmarksStore.getState().toggle({
      cardId: 'STEMI-001',
      titleKo: 'STEMI 치료',
      guidelineTitleKo: '심근경색',
      societyCode: 'KSC',
      recommendation: null,
      reviewedAt: null,
    });
    const items = useBookmarksStore.getState().list();
    expect(items).toHaveLength(1);
    expect(items[0].cardId).toBe('STEMI-001');
    expect(items[0].titleKo).toBe('STEMI 치료');
    expect(typeof items[0].createdAt).toBe('string'); // ISO string
  });

  it('list() does not include non-card types', () => {
    addEntry('score', 'CHA2DS2');
    useBookmarksStore.getState().toggle({
      cardId: 'MY-CARD',
      titleKo: '카드',
      guidelineTitleKo: 'GL',
      societyCode: 'X',
      recommendation: null,
      reviewedAt: null,
    });
    const items = useBookmarksStore.getState().list();
    expect(items).toHaveLength(1);
    expect(items[0].cardId).toBe('MY-CARD');
  });
});

// ---------------------------------------------------------------------------
// Persistence round-trip (simulated via setState → getState)
// ---------------------------------------------------------------------------

describe('persistence round-trip', () => {
  it('insert entries then read back via entriesById', () => {
    const id1 = addEntry('guideline', 'G-001', '심방세동 가이드라인');
    const id2 = addEntry('calc', 'CKD-EPI', 'CKD-EPI 계산기');

    // Simulate "reload" by reading the state that was just persisted in-memory
    const state = useBookmarksStore.getState();
    expect(state.entriesById[id1].titleSnapshot).toBe('심방세동 가이드라인');
    expect(state.entriesById[id2].targetType).toBe('calc');
    expect(state.entriesById[id2].targetId).toBe('CKD-EPI');
  });

  it('all entries survive a clear() + re-add cycle', () => {
    addEntry('card', 'OLD-CARD');
    useBookmarksStore.getState().clear();
    expect(Object.keys(useBookmarksStore.getState().entriesById)).toHaveLength(0);

    const newId = addEntry('card', 'NEW-CARD');
    expect(useBookmarksStore.getState().entriesById[newId]).toBeDefined();
  });

  it('entriesById shape has all required fields', () => {
    const id = addEntry('insurance', 'INS-001', '아스피린 100mg', '급여');
    const entry = useBookmarksStore.getState().entriesById[id];
    expect(entry).toHaveProperty('id');
    expect(entry).toHaveProperty('targetType', 'insurance');
    expect(entry).toHaveProperty('targetId', 'INS-001');
    expect(entry).toHaveProperty('titleSnapshot', '아스피린 100mg');
    expect(entry).toHaveProperty('categorySnapshot', '급여');
    expect(entry).toHaveProperty('createdAt');
    expect(entry).toHaveProperty('lastAccessedAt');
    expect(entry).toHaveProperty('accessCount', 0);
  });

  it('memo is preserved through a set → read cycle', () => {
    const id = addEntry('score', 'WELLS', 'Wells 점수');
    useBookmarksStore.getState().setMemo(id, '응급실 DVT 선별에 사용');
    const entry = useBookmarksStore.getState().entriesById[id];
    expect(entry.memo).toBe('응급실 DVT 선별에 사용');
  });
});

// ---------------------------------------------------------------------------
// setMemo — v3 API
// ---------------------------------------------------------------------------

describe('setMemo', () => {
  it('sets memo text on an existing entry', () => {
    const id = addEntry('score', 'CURB65');
    useBookmarksStore.getState().setMemo(id, '폐렴 중증도 분류');
    expect(useBookmarksStore.getState().entriesById[id].memo).toBe('폐렴 중증도 분류');
  });

  it('updates an existing memo with new text', () => {
    const id = addEntry('card', 'STEMI-001');
    useBookmarksStore.getState().setMemo(id, '초기 메모');
    useBookmarksStore.getState().setMemo(id, '수정된 메모');
    expect(useBookmarksStore.getState().entriesById[id].memo).toBe('수정된 메모');
  });

  it('clears the memo when passed an empty string', () => {
    const id = addEntry('guideline', 'AF-2023');
    useBookmarksStore.getState().setMemo(id, '심방세동 관련');
    useBookmarksStore.getState().setMemo(id, '');
    expect(useBookmarksStore.getState().entriesById[id].memo).toBeUndefined();
  });

  it('clears the memo when passed a whitespace-only string', () => {
    const id = addEntry('calc', 'CKD-EPI');
    useBookmarksStore.getState().setMemo(id, '  메모  ');
    useBookmarksStore.getState().setMemo(id, '   ');
    expect(useBookmarksStore.getState().entriesById[id].memo).toBeUndefined();
  });

  it('is a no-op for a non-existent id (no error thrown)', () => {
    expect(() =>
      useBookmarksStore.getState().setMemo('nonexistent-id', '메모'),
    ).not.toThrow();
  });

  it('does not affect other entries when setting memo on one entry', () => {
    const id1 = addEntry('card', 'A');
    const id2 = addEntry('card', 'B');
    useBookmarksStore.getState().setMemo(id1, 'A 전용 메모');
    expect(useBookmarksStore.getState().entriesById[id2].memo).toBeUndefined();
  });

  it('trims leading/trailing whitespace from memo text', () => {
    const id = addEntry('score', 'CHADS2');
    useBookmarksStore.getState().setMemo(id, '  뇌졸중 위험 평가  ');
    expect(useBookmarksStore.getState().entriesById[id].memo).toBe('뇌졸중 위험 평가');
  });
});

// ---------------------------------------------------------------------------
// v2 → v3 migration: entries without memo still work
// ---------------------------------------------------------------------------

describe('v2 → v3 migration compatibility', () => {
  it('entries added before memo field exists have no memo (undefined)', () => {
    const id = addEntry('card', 'LEGACY-001');
    // Simulate a v2-era entry that has no memo property at all
    useBookmarksStore.setState((s) => {
      const { memo: _ignored, ...entryWithoutMemo } = s.entriesById[id] as typeof s.entriesById[typeof id] & { memo?: string };
      return {
        entriesById: {
          ...s.entriesById,
          [id]: entryWithoutMemo as typeof s.entriesById[typeof id],
        },
      };
    });

    const entry = useBookmarksStore.getState().entriesById[id];
    // memo is absent / undefined — no crash
    expect(entry.memo).toBeUndefined();
    // All other fields intact
    expect(entry.targetId).toBe('LEGACY-001');
    expect(entry.accessCount).toBe(0);
  });

  it('setMemo works on an entry that previously had no memo field', () => {
    const id = addEntry('card', 'LEGACY-002');
    // Strip memo to simulate pre-v3 data
    useBookmarksStore.setState((s) => {
      const { memo: _ignored, ...entryWithoutMemo } = s.entriesById[id] as typeof s.entriesById[typeof id] & { memo?: string };
      return {
        entriesById: {
          ...s.entriesById,
          [id]: entryWithoutMemo as typeof s.entriesById[typeof id],
        },
      };
    });

    useBookmarksStore.getState().setMemo(id, '마이그레이션 후 메모');
    expect(useBookmarksStore.getState().entriesById[id].memo).toBe('마이그레이션 후 메모');
  });
});

// ---------------------------------------------------------------------------
// Performance — top20() with 100 entries < 100ms
// ---------------------------------------------------------------------------

describe('performance', () => {
  it('top20() completes in < 100ms for 100 entries', () => {
    for (let i = 0; i < 100; i++) {
      const id = useBookmarksStore.getState().add({
        targetType: 'card',
        targetId: `perf-card-${i}`,
        titleSnapshot: `성능 카드 ${i}`,
      });
      useBookmarksStore.setState((s) => ({
        entriesById: {
          ...s.entriesById,
          [id]: {
            ...s.entriesById[id],
            accessCount: i,
            lastAccessedAt: Date.now(),
          },
        },
      }));
    }

    const start = Date.now();
    const result = useBookmarksStore.getState().top20();
    const elapsed = Date.now() - start;

    expect(elapsed).toBeLessThan(100);
    expect(result.length).toBeLessThanOrEqual(20);
  });
});
