/**
 * 가이드라인 회독 진도 — 자동 열람 신호(accessCount+신선도) 집계(순수). 콘텐츠 0.
 */
import {
  aggregateGuidelineAccess,
  daysSince,
  type GuidelineAccessInput,
} from '../guidelineAccessProgress';

const NOW = 1_700_000_000_000;
const DAY = 86_400_000;

function entry(over: Partial<GuidelineAccessInput> = {}): GuidelineAccessInput {
  return {
    bookmarkId: 'b1',
    title: '지침',
    accessCount: 1,
    lastAccessedAt: NOW,
    ...over,
  };
}

describe('daysSince', () => {
  it('경과일 floor, 음수 방지', () => {
    expect(daysSince(NOW - 3 * DAY, NOW)).toBe(3);
    expect(daysSince(NOW + DAY, NOW)).toBe(0); // 미래 → 0
  });
});

describe('aggregateGuidelineAccess', () => {
  it('총계: 가이드라인 수·누적 열람·stale 수', () => {
    const s = aggregateGuidelineAccess(
      [
        entry({ bookmarkId: 'a', accessCount: 5, lastAccessedAt: NOW - 40 * DAY }), // stale
        entry({ bookmarkId: 'b', accessCount: 3, lastAccessedAt: NOW }), // 최근 → not stale
      ],
      NOW,
    );
    expect(s.totalGuidelines).toBe(2);
    expect(s.totalAccesses).toBe(8);
    expect(s.staleCount).toBe(1);
  });

  it('stale = 자주 봤는데(>=2) 오래 안 봄(>=30일)', () => {
    const s = aggregateGuidelineAccess(
      [
        entry({ bookmarkId: 'freq-old', accessCount: 4, lastAccessedAt: NOW - 60 * DAY }), // stale
        entry({ bookmarkId: 'freq-new', accessCount: 4, lastAccessedAt: NOW - 2 * DAY }), // 최근 → X
        entry({ bookmarkId: 'rare-old', accessCount: 1, lastAccessedAt: NOW - 60 * DAY }), // 드묾 → X
      ],
      NOW,
    );
    const byId = Object.fromEntries(s.rows.map((r) => [r.bookmarkId, r.stale]));
    expect(byId['freq-old']).toBe(true);
    expect(byId['freq-new']).toBe(false);
    expect(byId['rare-old']).toBe(false);
  });

  it('정렬: stale 우선 → 빈도 내림차순', () => {
    const s = aggregateGuidelineAccess(
      [
        entry({ bookmarkId: 'hi', accessCount: 9, lastAccessedAt: NOW }), // not stale, 빈도 높음
        entry({ bookmarkId: 'stale', accessCount: 3, lastAccessedAt: NOW - 50 * DAY }), // stale
        entry({ bookmarkId: 'lo', accessCount: 1, lastAccessedAt: NOW }),
      ],
      NOW,
    );
    expect(s.rows[0]?.bookmarkId).toBe('stale'); // stale 최우선
    expect(s.rows[1]?.bookmarkId).toBe('hi'); // 그다음 빈도
    expect(s.rows[2]?.bookmarkId).toBe('lo');
  });

  it('빈 입력 → 0', () => {
    const s = aggregateGuidelineAccess([], NOW);
    expect(s).toMatchObject({ totalGuidelines: 0, totalAccesses: 0, staleCount: 0, rows: [] });
  });
});
