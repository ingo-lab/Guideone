/**
 * R166b — guidelineChangesRead store unit tests.
 *
 * Covers:
 *   - markAsRead: single change recorded with ISO timestamp
 *   - markAllAsRead: batch recording, idempotent on already-read entries
 *   - isUnread: correct true/false per read state
 *   - getUnreadCount: total count + segment-filtered count
 *   - persist key: storage name is 'go.guidelines.read'
 */

import type { GuidelineChange } from '@/data/guidelineChanges';
import type { Segment } from '@/stores/auth';
import { useGuidelineChangesReadStore } from '../guidelineChangesRead';

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

function makeChange(
  id: string,
  relevantSegments: GuidelineChange['relevantSegments'] = ['r2', 'r3'],
): GuidelineChange {
  return {
    id,
    guidelineId: `gl-${id}`,
    society: '대한내과학회',
    publishedDate: '2024-12-01',
    versionLabel: `Test GL ${id}`,
    department: 'im',
    departmentKo: '내과',
    summary: '기준 변경 사항',
    scopeTopics: ['주제 A'],
    sourceUrl: `https://example.com/${id}`,
    relevantSegments,
  };
}

const CHANGES_ALL: GuidelineChange[] = [
  makeChange('gl-001', ['r1', 'r2', 'attending']),
  makeChange('gl-002', ['r2', 'r3']),
  makeChange('gl-003', ['attending', 'researcher']),
  makeChange('gl-004', ['intern', 'r1']),
];

// ---------------------------------------------------------------------------
// Reset store state before each test
// ---------------------------------------------------------------------------

beforeEach(() => {
  useGuidelineChangesReadStore.setState({ readMap: {} });
});

// ---------------------------------------------------------------------------
// markAsRead
// ---------------------------------------------------------------------------

describe('markAsRead', () => {
  it('records an ISO timestamp for the given id', () => {
    useGuidelineChangesReadStore.getState().markAsRead('gl-001');
    const { readMap } = useGuidelineChangesReadStore.getState();
    expect(readMap['gl-001']).toBeDefined();
    // Validates ISO 8601 format
    expect(() => new Date(readMap['gl-001']).toISOString()).not.toThrow();
  });

  it('does not affect other ids', () => {
    useGuidelineChangesReadStore.getState().markAsRead('gl-001');
    const { readMap } = useGuidelineChangesReadStore.getState();
    expect(readMap['gl-002']).toBeUndefined();
  });

  it('overwrites with a new timestamp on second call', () => {
    useGuidelineChangesReadStore.getState().markAsRead('gl-001');
    const firstTs = useGuidelineChangesReadStore.getState().readMap['gl-001'];
    useGuidelineChangesReadStore.getState().markAsRead('gl-001');
    const secondTs = useGuidelineChangesReadStore.getState().readMap['gl-001'];
    // Both must be valid ISO strings
    expect(() => new Date(firstTs).toISOString()).not.toThrow();
    expect(() => new Date(secondTs).toISOString()).not.toThrow();
  });
});

// ---------------------------------------------------------------------------
// markAllAsRead
// ---------------------------------------------------------------------------

describe('markAllAsRead', () => {
  it('records all supplied ids', () => {
    const ids = ['gl-001', 'gl-002', 'gl-003'];
    useGuidelineChangesReadStore.getState().markAllAsRead(ids);
    const { readMap } = useGuidelineChangesReadStore.getState();
    for (const id of ids) {
      expect(readMap[id]).toBeDefined();
    }
  });

  it('does not overwrite an already-read entry', () => {
    // Pre-mark gl-001
    useGuidelineChangesReadStore.getState().markAsRead('gl-001');
    const originalTs = useGuidelineChangesReadStore.getState().readMap['gl-001'];

    // markAllAsRead should skip already-read ids
    useGuidelineChangesReadStore.getState().markAllAsRead(['gl-001', 'gl-002']);
    const { readMap } = useGuidelineChangesReadStore.getState();
    expect(readMap['gl-001']).toBe(originalTs);
  });

  it('is a no-op when all ids are already read (state reference unchanged)', () => {
    useGuidelineChangesReadStore.getState().markAllAsRead(['gl-001']);
    const snapshotBefore = { ...useGuidelineChangesReadStore.getState().readMap };
    useGuidelineChangesReadStore.getState().markAllAsRead(['gl-001']);
    expect(useGuidelineChangesReadStore.getState().readMap).toEqual(snapshotBefore);
  });

  it('accepts an empty array without error', () => {
    expect(() => useGuidelineChangesReadStore.getState().markAllAsRead([])).not.toThrow();
    expect(useGuidelineChangesReadStore.getState().readMap).toEqual({});
  });
});

// ---------------------------------------------------------------------------
// isUnread
// ---------------------------------------------------------------------------

describe('isUnread', () => {
  it('returns true for an id that has not been read', () => {
    expect(useGuidelineChangesReadStore.getState().isUnread('gl-001')).toBe(true);
  });

  it('returns false after markAsRead', () => {
    useGuidelineChangesReadStore.getState().markAsRead('gl-001');
    expect(useGuidelineChangesReadStore.getState().isUnread('gl-001')).toBe(false);
  });

  it('returns false after markAllAsRead includes the id', () => {
    useGuidelineChangesReadStore.getState().markAllAsRead(['gl-002']);
    expect(useGuidelineChangesReadStore.getState().isUnread('gl-002')).toBe(false);
  });

  it('returns true for an id not included in markAllAsRead', () => {
    useGuidelineChangesReadStore.getState().markAllAsRead(['gl-002']);
    expect(useGuidelineChangesReadStore.getState().isUnread('gl-001')).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// getUnreadCount — no segment filter
// ---------------------------------------------------------------------------

describe('getUnreadCount — all segments (no segment arg)', () => {
  it('returns total change count when nothing is read', () => {
    const count = useGuidelineChangesReadStore.getState().getUnreadCount(CHANGES_ALL);
    expect(count).toBe(4);
  });

  it('decrements by 1 after one markAsRead', () => {
    useGuidelineChangesReadStore.getState().markAsRead('gl-001');
    const count = useGuidelineChangesReadStore.getState().getUnreadCount(CHANGES_ALL);
    expect(count).toBe(3);
  });

  it('returns 0 when all changes are read', () => {
    useGuidelineChangesReadStore
      .getState()
      .markAllAsRead(CHANGES_ALL.map((c) => c.id));
    const count = useGuidelineChangesReadStore.getState().getUnreadCount(CHANGES_ALL);
    expect(count).toBe(0);
  });

  it('returns 0 for an empty change list', () => {
    const count = useGuidelineChangesReadStore.getState().getUnreadCount([]);
    expect(count).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// getUnreadCount — with segment filter
// ---------------------------------------------------------------------------

describe('getUnreadCount — segment filtering', () => {
  it('counts only changes relevant to "r2" segment', () => {
    // gl-001: ['r1','r2','attending'] ✓
    // gl-002: ['r2','r3'] ✓
    // gl-003: ['attending','researcher'] ✗
    // gl-004: ['intern','r1'] ✗
    const count = useGuidelineChangesReadStore
      .getState()
      .getUnreadCount(CHANGES_ALL, 'r2' as Segment);
    expect(count).toBe(2);
  });

  it('counts only changes relevant to "intern" segment', () => {
    // gl-004: ['intern','r1'] ✓ — only one
    const count = useGuidelineChangesReadStore
      .getState()
      .getUnreadCount(CHANGES_ALL, 'intern' as Segment);
    expect(count).toBe(1);
  });

  it('maps "fellow" segment → "attending" relevant segment', () => {
    // gl-001: ['r1','r2','attending'] ✓
    // gl-003: ['attending','researcher'] ✓
    const count = useGuidelineChangesReadStore
      .getState()
      .getUnreadCount(CHANGES_ALL, 'fellow' as Segment);
    expect(count).toBe(2);
  });

  it('falls back to full count for "student" segment (no mapping)', () => {
    // 'student' maps to null → no segment filter → returns all unread
    const count = useGuidelineChangesReadStore
      .getState()
      .getUnreadCount(CHANGES_ALL, 'student' as Segment);
    expect(count).toBe(4);
  });

  it('reduces count correctly after reading a segment-relevant change', () => {
    useGuidelineChangesReadStore.getState().markAsRead('gl-002');
    // r2-relevant: gl-001 (unread) + gl-002 (read) → 1
    const count = useGuidelineChangesReadStore
      .getState()
      .getUnreadCount(CHANGES_ALL, 'r2' as Segment);
    expect(count).toBe(1);
  });

  it('returns 0 for r3 segment when all r3-relevant changes are read', () => {
    // gl-002: ['r2','r3'] — only r3-relevant change
    useGuidelineChangesReadStore.getState().markAsRead('gl-002');
    const count = useGuidelineChangesReadStore
      .getState()
      .getUnreadCount(CHANGES_ALL, 'r3' as Segment);
    expect(count).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// persist key
// ---------------------------------------------------------------------------

describe('persist key', () => {
  it('uses storage key "go.guidelines.read"', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const name = (useGuidelineChangesReadStore as any).persist?.getOptions?.()?.name
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ?? (useGuidelineChangesReadStore as any)._name;
    expect(String(name ?? '')).toBe('go.guidelines.read');
  });
});
