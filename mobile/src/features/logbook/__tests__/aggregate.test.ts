/**
 * logbook/aggregate — 순수 집계 단위 테스트 (Round 215).
 *
 * 검증:
 *   countByCategory — 카테고리 집계 + 내림차순 정렬, 빈 입력 방어, 빈 카테고리 → '기타'
 *   countByTool     — 도구 집계 + 정렬, 빈 toolCode 무시
 *   entriesInLastDays — 윈도우 필터(경계 포함), days<=0 방어, 불변
 *   dailyTrend      — 길이 = days, 과거→오늘 순서, 빈 날 0 채움, 미래 항목 제외
 *
 * PHI 없음 — 합성 데이터만.
 */

import {
  countByCategory,
  countByTool,
  dailyTrend,
  entriesInLastDays,
  type LogbookEntry,
} from '../aggregate';

const DAY = 24 * 60 * 60 * 1000;
// 고정 기준 시각: 2026-06-08 12:00 로컬.
const NOW = new Date(2026, 5, 8, 12, 0, 0).getTime();

function entry(toolCode: string, category: string, at: number, dxTag?: string): LogbookEntry {
  return { toolCode, category, at, ...(dxTag ? { dxTag } : {}) };
}

describe('countByCategory', () => {
  it('빈 입력 → 빈 배열', () => {
    expect(countByCategory([])).toEqual([]);
  });

  it('배열 아닌 입력도 방어한다', () => {
    // @ts-expect-error 의도적 방어 테스트
    expect(countByCategory(undefined)).toEqual([]);
  });

  it('카테고리별로 집계하고 count 내림차순 정렬한다', () => {
    const entries = [
      entry('cha2ds2_vasc', '심혈관', NOW),
      entry('has_bled', '심혈관', NOW),
      entry('gcs', '신경', NOW),
    ];
    expect(countByCategory(entries)).toEqual([
      { category: '심혈관', count: 2 },
      { category: '신경', count: 1 },
    ]);
  });

  it('빈 category 는 기타 로 집계한다', () => {
    expect(countByCategory([entry('x', '', NOW)])).toEqual([{ category: '기타', count: 1 }]);
  });

  it('동률은 카테고리 가나다순으로 정렬한다', () => {
    const entries = [entry('a', '신경', NOW), entry('b', '간', NOW)];
    expect(countByCategory(entries).map((c) => c.category)).toEqual(['간', '신경']);
  });

  it('입력 배열을 변경하지 않는다', () => {
    const entries = [entry('a', '간', NOW)];
    const snapshot = JSON.stringify(entries);
    countByCategory(entries);
    expect(JSON.stringify(entries)).toBe(snapshot);
  });
});

describe('countByTool', () => {
  it('빈 입력 → 빈 배열', () => {
    expect(countByTool([])).toEqual([]);
  });

  it('도구별로 집계하고 내림차순 정렬한다', () => {
    const entries = [
      entry('gcs', '신경', NOW),
      entry('gcs', '신경', NOW),
      entry('meld', '간', NOW),
    ];
    expect(countByTool(entries)).toEqual([
      { toolCode: 'gcs', count: 2 },
      { toolCode: 'meld', count: 1 },
    ]);
  });

  it('빈 toolCode 는 집계에서 제외한다', () => {
    expect(countByTool([entry('', '기타', NOW)])).toEqual([]);
  });
});

describe('entriesInLastDays', () => {
  it('days <= 0 → 빈 배열', () => {
    expect(entriesInLastDays([entry('a', '간', NOW)], 0, NOW)).toEqual([]);
    expect(entriesInLastDays([entry('a', '간', NOW)], -3, NOW)).toEqual([]);
  });

  it('윈도우 안의 항목만 반환한다(경계 포함)', () => {
    const entries = [
      entry('today', '간', NOW),
      entry('twoDaysAgo', '간', NOW - 2 * DAY),
      entry('tenDaysAgo', '간', NOW - 10 * DAY),
    ];
    const got = entriesInLastDays(entries, 7, NOW).map((e) => e.toolCode);
    expect(got).toContain('today');
    expect(got).toContain('twoDaysAgo');
    expect(got).not.toContain('tenDaysAgo');
  });

  it('입력 배열을 변경하지 않고 새 배열을 반환한다', () => {
    const entries = [entry('a', '간', NOW)];
    const result = entriesInLastDays(entries, 7, NOW);
    expect(result).not.toBe(entries);
    expect(entries.length).toBe(1);
  });
});

describe('dailyTrend', () => {
  it('days <= 0 → 빈 배열', () => {
    expect(dailyTrend([entry('a', '간', NOW)], 0, NOW)).toEqual([]);
  });

  it('길이 = days, 과거→오늘 순서, 빈 날은 0', () => {
    const buckets = dailyTrend([], 7, NOW);
    expect(buckets).toHaveLength(7);
    expect(buckets.every((b) => b.count === 0)).toBe(true);
    // 마지막 버킷 = 오늘.
    expect(buckets[6].date).toBe('2026-06-08');
    // 첫 버킷 = 6일 전.
    expect(buckets[0].date).toBe('2026-06-02');
  });

  it('해당 날짜에 항목 수를 집계한다', () => {
    const entries = [
      entry('a', '간', NOW),
      entry('b', '간', NOW - 30 * 60 * 1000), // 같은 날 30분 전
      entry('c', '간', NOW - 2 * DAY),
    ];
    const buckets = dailyTrend(entries, 7, NOW);
    expect(buckets[6].count).toBe(2); // 오늘 2건
    expect(buckets[4].count).toBe(1); // 2일 전 1건
  });

  it('미래(now 이후) 항목은 제외한다', () => {
    const buckets = dailyTrend([entry('future', '간', NOW + DAY)], 7, NOW);
    expect(buckets.every((b) => b.count === 0)).toBe(true);
  });

  it('윈도우 밖(과거) 항목은 제외한다', () => {
    const buckets = dailyTrend([entry('old', '간', NOW - 30 * DAY)], 7, NOW);
    expect(buckets.every((b) => b.count === 0)).toBe(true);
  });
});
