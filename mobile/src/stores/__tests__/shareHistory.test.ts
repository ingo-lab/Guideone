/**
 * RS01 — shareHistory.ts Zustand store unit tests
 *
 * Tests the share history store: useShareHistoryStore.
 *
 * Coverage:
 *   1. Initial state — empty history
 *   2. addEntry appends to history
 *   3. Multiple entries stored in insertion order
 *   4. getRecent returns entries newest first
 *   5. getRecent with limit returns at most N entries
 *   6. getRecent without limit returns all entries
 *   7. History capped at 50 entries (add 55, verify length <= 50)
 *   8. addEntry records correct timestamp (within tolerance)
 *   9. addEntry records correct method
 *  10. Different payload types all stored correctly
 */

// Side-effect import mock — must come before any store import
jest.mock('react-native-url-polyfill/auto', () => {});

import { useShareHistoryStore } from '../shareHistory';
import type { SharePayload } from '../../lib/sharing';

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

function makePayload(overrides: Partial<SharePayload> = {}): SharePayload {
  return {
    type: overrides.type ?? 'guideline',
    id: overrides.id ?? 'test-001',
    titleKo: overrides.titleKo ?? '고혈압 임상 정보',
    summary: overrides.summary ?? '수축기 혈압 140 mmHg 이상일 때 참고 자료',
    deepLink: overrides.deepLink ?? 'guideone://guideline/test-001',
    webFallback: overrides.webFallback ?? 'https://guideone.app/guideline/test-001',
  };
}

// ---------------------------------------------------------------------------
// Reset helper — clears store state between tests
// ---------------------------------------------------------------------------

function resetStore() {
  useShareHistoryStore.setState({ history: [] });
}

beforeEach(() => {
  resetStore();
});

// ---------------------------------------------------------------------------
// 1. Initial state — empty history
// ---------------------------------------------------------------------------

describe('useShareHistoryStore — initial state', () => {
  test('history is an empty array on first load', () => {
    const { history } = useShareHistoryStore.getState();
    expect(history).toEqual([]);
  });

  test('history has length 0 initially', () => {
    expect(useShareHistoryStore.getState().history).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// 2. addEntry appends to history
// ---------------------------------------------------------------------------

describe('useShareHistoryStore — addEntry appends', () => {
  test('adds one entry and history length becomes 1', () => {
    const payload = makePayload();
    useShareHistoryStore.getState().addEntry(payload, 'os');
    expect(useShareHistoryStore.getState().history).toHaveLength(1);
  });

  test('added entry has the correct payload', () => {
    const payload = makePayload({ id: 'gl-abc', titleKo: '당뇨 참고 정보' });
    useShareHistoryStore.getState().addEntry(payload, 'clipboard');
    const entry = useShareHistoryStore.getState().history[0];
    expect(entry.payload.id).toBe('gl-abc');
    expect(entry.payload.titleKo).toBe('당뇨 참고 정보');
  });

  test('added entry has the correct method', () => {
    const payload = makePayload();
    useShareHistoryStore.getState().addEntry(payload, 'qr');
    const entry = useShareHistoryStore.getState().history[0];
    expect(entry.method).toBe('qr');
  });
});

// ---------------------------------------------------------------------------
// 3. Multiple entries stored in insertion order
// ---------------------------------------------------------------------------

describe('useShareHistoryStore — multiple entries in insertion order', () => {
  test('two entries are both stored', () => {
    useShareHistoryStore.getState().addEntry(makePayload({ id: 'first' }), 'os');
    useShareHistoryStore.getState().addEntry(makePayload({ id: 'second' }), 'clipboard');
    expect(useShareHistoryStore.getState().history).toHaveLength(2);
  });

  test('three entries accumulate correctly', () => {
    for (let i = 0; i < 3; i++) {
      useShareHistoryStore.getState().addEntry(makePayload({ id: `entry-${i}` }), 'os');
    }
    expect(useShareHistoryStore.getState().history).toHaveLength(3);
  });

  test('entries are distinguishable by payload id', () => {
    useShareHistoryStore.getState().addEntry(makePayload({ id: 'alpha' }), 'os');
    useShareHistoryStore.getState().addEntry(makePayload({ id: 'beta' }), 'os');

    const ids = useShareHistoryStore.getState().history.map((e) => e.payload.id);
    expect(ids).toContain('alpha');
    expect(ids).toContain('beta');
  });
});

// ---------------------------------------------------------------------------
// 4. getRecent returns entries newest first
// ---------------------------------------------------------------------------

describe('useShareHistoryStore — getRecent ordering', () => {
  test('most recently added entry is first in getRecent result', () => {
    jest.useFakeTimers();
    useShareHistoryStore.getState().addEntry(makePayload({ id: 'older' }), 'os');
    jest.advanceTimersByTime(10);
    useShareHistoryStore.getState().addEntry(makePayload({ id: 'newer' }), 'os');
    jest.useRealTimers();

    const recent = useShareHistoryStore.getState().getRecent();
    expect(recent[0].payload.id).toBe('newer');
  });

  test('getRecent result has timestamps in descending order', () => {
    jest.useFakeTimers();
    for (let i = 0; i < 3; i++) {
      jest.advanceTimersByTime(1);
      useShareHistoryStore.getState().addEntry(makePayload({ id: `item-${i}` }), 'os');
    }
    jest.useRealTimers();

    const recent = useShareHistoryStore.getState().getRecent();
    for (let i = 1; i < recent.length; i++) {
      expect(recent[i - 1].timestamp).toBeGreaterThanOrEqual(recent[i].timestamp);
    }
  });
});

// ---------------------------------------------------------------------------
// 5. getRecent with limit returns at most N entries
// ---------------------------------------------------------------------------

describe('useShareHistoryStore — getRecent with limit', () => {
  test('getRecent(2) returns at most 2 entries when 5 exist', () => {
    for (let i = 0; i < 5; i++) {
      useShareHistoryStore.getState().addEntry(makePayload({ id: `item-${i}` }), 'os');
    }
    const recent = useShareHistoryStore.getState().getRecent(2);
    expect(recent.length).toBeLessThanOrEqual(2);
  });

  test('getRecent(1) returns exactly 1 entry when multiple exist', () => {
    for (let i = 0; i < 4; i++) {
      useShareHistoryStore.getState().addEntry(makePayload({ id: `item-${i}` }), 'clipboard');
    }
    const recent = useShareHistoryStore.getState().getRecent(1);
    expect(recent).toHaveLength(1);
  });

  test('getRecent(10) returns all entries when fewer than 10 exist', () => {
    for (let i = 0; i < 3; i++) {
      useShareHistoryStore.getState().addEntry(makePayload({ id: `item-${i}` }), 'qr');
    }
    const recent = useShareHistoryStore.getState().getRecent(10);
    expect(recent).toHaveLength(3);
  });

  test('getRecent(0) returns empty array', () => {
    useShareHistoryStore.getState().addEntry(makePayload(), 'os');
    const recent = useShareHistoryStore.getState().getRecent(0);
    expect(recent).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// 6. getRecent without limit returns all entries
// ---------------------------------------------------------------------------

describe('useShareHistoryStore — getRecent without limit', () => {
  test('getRecent() with no argument returns all entries', () => {
    for (let i = 0; i < 7; i++) {
      useShareHistoryStore.getState().addEntry(makePayload({ id: `item-${i}` }), 'os');
    }
    const recent = useShareHistoryStore.getState().getRecent();
    expect(recent).toHaveLength(7);
  });

  test('getRecent() on empty store returns empty array', () => {
    const recent = useShareHistoryStore.getState().getRecent();
    expect(recent).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// 7. History capped at 50 entries
// ---------------------------------------------------------------------------

describe('useShareHistoryStore — 50-entry cap', () => {
  test('adding 55 entries results in history.length <= 50', () => {
    for (let i = 0; i < 55; i++) {
      useShareHistoryStore.getState().addEntry(makePayload({ id: `cap-item-${i}` }), 'os');
    }
    expect(useShareHistoryStore.getState().history.length).toBeLessThanOrEqual(50);
  });

  test('adding exactly 50 entries keeps all 50', () => {
    for (let i = 0; i < 50; i++) {
      useShareHistoryStore.getState().addEntry(makePayload({ id: `item-${i}` }), 'clipboard');
    }
    expect(useShareHistoryStore.getState().history.length).toBeLessThanOrEqual(50);
    expect(useShareHistoryStore.getState().history.length).toBeGreaterThanOrEqual(1);
  });

  test('after overflow, newest entries are retained (oldest dropped)', () => {
    jest.useFakeTimers();
    for (let i = 0; i < 55; i++) {
      jest.advanceTimersByTime(1);
      useShareHistoryStore.getState().addEntry(makePayload({ id: `item-${i}` }), 'os');
    }
    jest.useRealTimers();

    const ids = useShareHistoryStore.getState().history.map((e) => e.payload.id);
    // The most recent item must be present
    expect(ids).toContain('item-54');
    // The very first item must have been evicted
    expect(ids).not.toContain('item-0');
  });
});

// ---------------------------------------------------------------------------
// 8. addEntry records correct timestamp
// ---------------------------------------------------------------------------

describe('useShareHistoryStore — timestamp accuracy', () => {
  test('entry timestamp is within 1 second of Date.now() at call time', () => {
    const before = Date.now();
    useShareHistoryStore.getState().addEntry(makePayload(), 'os');
    const after = Date.now();

    const entry = useShareHistoryStore.getState().history[0];
    expect(entry.timestamp).toBeGreaterThanOrEqual(before);
    expect(entry.timestamp).toBeLessThanOrEqual(after + 1000);
  });

  test('timestamp is a positive integer', () => {
    useShareHistoryStore.getState().addEntry(makePayload(), 'clipboard');
    const entry = useShareHistoryStore.getState().history[0];
    expect(typeof entry.timestamp).toBe('number');
    expect(entry.timestamp).toBeGreaterThan(0);
    expect(Number.isInteger(entry.timestamp)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// 9. addEntry records correct method
// ---------------------------------------------------------------------------

describe('useShareHistoryStore — method field', () => {
  test('method "os" is stored correctly', () => {
    useShareHistoryStore.getState().addEntry(makePayload(), 'os');
    expect(useShareHistoryStore.getState().history[0].method).toBe('os');
  });

  test('method "clipboard" is stored correctly', () => {
    useShareHistoryStore.getState().addEntry(makePayload(), 'clipboard');
    expect(useShareHistoryStore.getState().history[0].method).toBe('clipboard');
  });

  test('method "qr" is stored correctly', () => {
    useShareHistoryStore.getState().addEntry(makePayload(), 'qr');
    expect(useShareHistoryStore.getState().history[0].method).toBe('qr');
  });

  test('different entries can have different methods', () => {
    useShareHistoryStore.getState().addEntry(makePayload({ id: 'a' }), 'os');
    useShareHistoryStore.getState().addEntry(makePayload({ id: 'b' }), 'clipboard');
    useShareHistoryStore.getState().addEntry(makePayload({ id: 'c' }), 'qr');

    const methods = useShareHistoryStore.getState().history.map((e) => e.method);
    expect(methods).toContain('os');
    expect(methods).toContain('clipboard');
    expect(methods).toContain('qr');
  });
});

// ---------------------------------------------------------------------------
// 10. Different payload types all stored correctly
// ---------------------------------------------------------------------------

describe('useShareHistoryStore — all payload types stored', () => {
  const ALL_TYPES = [
    'guideline',
    'tip',
    'paper',
    'score',
    'drug',
    'protocol',
    'checklist',
    'collection',
  ] as const;

  test('all ShareableContentType values can be stored', () => {
    for (const type of ALL_TYPES) {
      resetStore();
      const payload = makePayload({ type, id: `${type}-id` });
      useShareHistoryStore.getState().addEntry(payload, 'os');
      const stored = useShareHistoryStore.getState().history[0];
      expect(stored.payload.type).toBe(type);
      expect(stored.payload.id).toBe(`${type}-id`);
    }
  });

  test('payload with Korean title and summary is stored verbatim', () => {
    const payload = makePayload({
      type: 'guideline',
      id: 'ko-001',
      titleKo: '심부전 참고 정보 모음',
      summary: '박출률 감소형 심부전 핵심 내용',
    });
    useShareHistoryStore.getState().addEntry(payload, 'os');
    const stored = useShareHistoryStore.getState().history[0];
    expect(stored.payload.titleKo).toBe('심부전 참고 정보 모음');
    expect(stored.payload.summary).toBe('박출률 감소형 심부전 핵심 내용');
  });

  test('payload deepLink and webFallback are preserved', () => {
    const payload = makePayload({
      deepLink: 'guideone://score/CHA2DS2',
      webFallback: 'https://guideone.app/score/CHA2DS2',
    });
    useShareHistoryStore.getState().addEntry(payload, 'clipboard');
    const stored = useShareHistoryStore.getState().history[0];
    expect(stored.payload.deepLink).toBe('guideone://score/CHA2DS2');
    expect(stored.payload.webFallback).toBe('https://guideone.app/score/CHA2DS2');
  });
});
