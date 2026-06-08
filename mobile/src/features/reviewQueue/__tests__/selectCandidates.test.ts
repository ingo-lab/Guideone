/**
 * selectCandidates.test.ts — 복습 큐 후보 선정 순수 함수 테스트.
 *
 * 검증: 빈 입력, 최근(1일 이내) 제외, cooldown 미만 제외,
 * 랭킹(오래 안 본 것 먼저 → openCount → toolCode), 미래 타임스탬프 무시,
 * 방어(비유한 now / 배열 아님), opts override.
 */

import {
  COOLDOWN_DAYS,
  EXCLUDE_RECENT_DAYS,
  SEED_DEFAULT_LIMIT,
  seedReviewCandidates,
  selectReviewCandidates,
  type ReviewCandidate,
} from '@/features/reviewQueue/selectCandidates';
import type { LogbookEntry } from '@/features/logbook/aggregate';

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const NOW = Date.UTC(2026, 5, 8, 12, 0, 0); // 2026-06-08T12:00:00Z

/** N 일 전 시각(ms). */
function daysAgo(n: number): number {
  return NOW - n * MS_PER_DAY;
}

/** 로그북 항목 1건 생성 헬퍼. */
function entry(toolCode: string, at: number): LogbookEntry {
  return { toolCode, category: '심혈관', at };
}

describe('selectReviewCandidates', () => {
  it('빈 입력 → 빈 배열', () => {
    expect(selectReviewCandidates([], NOW)).toEqual([]);
  });

  it('배열 아님 → 빈 배열 (방어)', () => {
    // @ts-expect-error 의도적 잘못된 입력
    expect(selectReviewCandidates(null, NOW)).toEqual([]);
    // @ts-expect-error 의도적 잘못된 입력
    expect(selectReviewCandidates(undefined, NOW)).toEqual([]);
  });

  it('비유한 now → 빈 배열 (방어)', () => {
    const entries = [entry('chads-vasc', daysAgo(10))];
    expect(selectReviewCandidates(entries, NaN)).toEqual([]);
    expect(selectReviewCandidates(entries, Infinity)).toEqual([]);
  });

  it('최근 1일 이내 사용 → 후보에서 제외 (생생함)', () => {
    const entries = [entry('chads-vasc', daysAgo(0))]; // 오늘
    expect(selectReviewCandidates(entries, NOW)).toEqual([]);
  });

  it('cooldown 미만(1~2일 전) → 후보에서 제외', () => {
    // COOLDOWN_DAYS = 3 가정: 1일·2일 전은 아직 흐려지지 않음.
    const entries = [
      entry('chads-vasc', daysAgo(1)),
      entry('curb-65', daysAgo(2)),
    ];
    expect(selectReviewCandidates(entries, NOW)).toEqual([]);
  });

  it('cooldown 경계(정확히 COOLDOWN_DAYS 일 전) → 후보 포함', () => {
    const entries = [entry('chads-vasc', daysAgo(COOLDOWN_DAYS))];
    const result = selectReviewCandidates(entries, NOW);
    expect(result).toHaveLength(1);
    expect(result[0].toolCode).toBe('chads-vasc');
    expect(result[0].daysSinceLastOpen).toBe(COOLDOWN_DAYS);
  });

  it('cooldown 이상 미사용 → 후보 포함, 집계 정확', () => {
    const entries = [
      entry('chads-vasc', daysAgo(10)),
      entry('chads-vasc', daysAgo(8)),
      entry('chads-vasc', daysAgo(5)), // 마지막 = 5일 전
    ];
    const result = selectReviewCandidates(entries, NOW);
    expect(result).toHaveLength(1);
    const c = result[0];
    expect(c.toolCode).toBe('chads-vasc');
    expect(c.openCount).toBe(3);
    expect(c.lastOpenedAt).toBe(daysAgo(5));
    expect(c.daysSinceLastOpen).toBe(5);
  });

  it('랭킹: 가장 오래 안 본 도구가 먼저', () => {
    const entries = [
      entry('curb-65', daysAgo(4)),
      entry('chads-vasc', daysAgo(12)),
      entry('gcs', daysAgo(7)),
    ];
    const order = selectReviewCandidates(entries, NOW).map((c) => c.toolCode);
    expect(order).toEqual(['chads-vasc', 'gcs', 'curb-65']);
  });

  it('동률(같은 daysSinceLastOpen): openCount 높은 것 먼저', () => {
    const entries = [
      entry('curb-65', daysAgo(5)), // openCount 1
      entry('chads-vasc', daysAgo(5)),
      entry('chads-vasc', daysAgo(9)), // chads openCount 2, last=5일 전
    ];
    const order = selectReviewCandidates(entries, NOW).map((c) => c.toolCode);
    expect(order).toEqual(['chads-vasc', 'curb-65']);
  });

  it('동률(days+openCount 모두 동일): toolCode 가나다순', () => {
    const entries = [
      entry('gcs', daysAgo(5)),
      entry('chads-vasc', daysAgo(5)),
    ];
    const order = selectReviewCandidates(entries, NOW).map((c) => c.toolCode);
    expect(order).toEqual(['chads-vasc', 'gcs']);
  });

  it('미래 타임스탬프 항목은 무시 (방어)', () => {
    const entries = [
      entry('chads-vasc', daysAgo(10)),
      entry('chads-vasc', NOW + MS_PER_DAY), // 미래 → 무시
    ];
    const result = selectReviewCandidates(entries, NOW);
    expect(result).toHaveLength(1);
    expect(result[0].openCount).toBe(1);
    expect(result[0].lastOpenedAt).toBe(daysAgo(10));
  });

  it('빈/공백 toolCode 항목은 무시', () => {
    const entries = [
      entry('', daysAgo(10)),
      entry('   ', daysAgo(10)),
      entry('chads-vasc', daysAgo(10)),
    ];
    const result = selectReviewCandidates(entries, NOW);
    expect(result.map((c) => c.toolCode)).toEqual(['chads-vasc']);
  });

  it('limit 옵션으로 상위 N개만 반환', () => {
    const entries = [
      entry('a', daysAgo(12)),
      entry('b', daysAgo(10)),
      entry('c', daysAgo(8)),
    ];
    const result = selectReviewCandidates(entries, NOW, { limit: 2 });
    expect(result.map((c) => c.toolCode)).toEqual(['a', 'b']);
  });

  it('cooldownDays override 로 임계값 조정 가능', () => {
    const entries = [entry('chads-vasc', daysAgo(2))];
    // 기본 cooldown=3 이면 제외되지만, override=2 면 포함.
    expect(selectReviewCandidates(entries, NOW)).toEqual([]);
    const result = selectReviewCandidates(entries, NOW, { cooldownDays: 2 });
    expect(result).toHaveLength(1);
  });

  it('입력 배열을 변형하지 않음 (불변)', () => {
    const entries = [
      entry('b', daysAgo(5)),
      entry('a', daysAgo(10)),
    ];
    const snapshot = JSON.parse(JSON.stringify(entries));
    selectReviewCandidates(entries, NOW);
    expect(entries).toEqual(snapshot);
  });

  it('EXCLUDE_RECENT_DAYS / COOLDOWN_DAYS 상수가 export 됨', () => {
    expect(typeof COOLDOWN_DAYS).toBe('number');
    expect(typeof EXCLUDE_RECENT_DAYS).toBe('number');
    expect(COOLDOWN_DAYS).toBeGreaterThanOrEqual(EXCLUDE_RECENT_DAYS);
  });

  it('반환 객체 shape 검증', () => {
    const entries = [entry('chads-vasc', daysAgo(5))];
    const [c]: ReviewCandidate[] = selectReviewCandidates(entries, NOW);
    expect(Object.keys(c).sort()).toEqual(
      ['daysSinceLastOpen', 'lastOpenedAt', 'openCount', 'toolCode'].sort(),
    );
  });
});

describe('seedReviewCandidates (COLD-START)', () => {
  it('빈 pinnedScoreCodes → 빈 배열', () => {
    expect(
      seedReviewCandidates({ pinnedScoreCodes: [], loggedToolCodes: [] }),
    ).toEqual([]);
  });

  it('pinnedScoreCodes / loggedToolCodes 가 배열 아님 → 빈 배열 (방어)', () => {
    expect(
      // @ts-expect-error 의도적 잘못된 입력
      seedReviewCandidates({ pinnedScoreCodes: undefined, loggedToolCodes: undefined }),
    ).toEqual([]);
    expect(
      // @ts-expect-error 의도적 잘못된 입력
      seedReviewCandidates({ pinnedScoreCodes: null, loggedToolCodes: null }),
    ).toEqual([]);
  });

  it('opts 자체가 undefined → 빈 배열 (방어)', () => {
    // @ts-expect-error 의도적 잘못된 입력
    expect(seedReviewCandidates(undefined)).toEqual([]);
  });

  it('빈 로그북(신규 사용자) → 모든 추천 점수 노출(상한 내)', () => {
    const result = seedReviewCandidates({
      pinnedScoreCodes: ['chads2_vasc', 'timi_stemi'],
      loggedToolCodes: [],
    });
    expect(result.map((s) => s.toolCode)).toEqual(['chads2_vasc', 'timi_stemi']);
  });

  it('이미 연 도구는 제외(never-opened 만 시드)', () => {
    const result = seedReviewCandidates({
      pinnedScoreCodes: ['chads2_vasc', 'timi_stemi', 'has_bled'],
      loggedToolCodes: ['timi_stemi'],
    });
    expect(result.map((s) => s.toolCode)).toEqual(['chads2_vasc', 'has_bled']);
  });

  it('pinnedScoreCodes 순서를 보존(안정 정렬)', () => {
    const result = seedReviewCandidates({
      pinnedScoreCodes: ['grace', 'chads2_vasc', 'heart_score'],
      loggedToolCodes: [],
    });
    expect(result.map((s) => s.toolCode)).toEqual([
      'grace',
      'chads2_vasc',
      'heart_score',
    ]);
  });

  it('중복 code 는 1번만(dedup)', () => {
    const result = seedReviewCandidates({
      pinnedScoreCodes: ['chads2_vasc', 'chads2_vasc', 'timi_stemi'],
      loggedToolCodes: [],
    });
    expect(result.map((s) => s.toolCode)).toEqual(['chads2_vasc', 'timi_stemi']);
  });

  it('기본 상한(SEED_DEFAULT_LIMIT) 적용', () => {
    const result = seedReviewCandidates({
      pinnedScoreCodes: ['a', 'b', 'c', 'd', 'e', 'f'],
      loggedToolCodes: [],
    });
    expect(result).toHaveLength(SEED_DEFAULT_LIMIT);
    expect(result.map((s) => s.toolCode)).toEqual(['a', 'b', 'c', 'd']);
  });

  it('limit override 로 상한 조정 가능', () => {
    const result = seedReviewCandidates({
      pinnedScoreCodes: ['a', 'b', 'c', 'd', 'e'],
      loggedToolCodes: [],
      limit: 2,
    });
    expect(result.map((s) => s.toolCode)).toEqual(['a', 'b']);
  });

  it('limit=0 → 빈 배열', () => {
    expect(
      seedReviewCandidates({
        pinnedScoreCodes: ['a', 'b'],
        loggedToolCodes: [],
        limit: 0,
      }),
    ).toEqual([]);
  });

  it('빈/공백 code 는 제외', () => {
    const result = seedReviewCandidates({
      pinnedScoreCodes: ['', '   ', 'chads2_vasc'],
      loggedToolCodes: [],
    });
    expect(result.map((s) => s.toolCode)).toEqual(['chads2_vasc']);
  });

  it('로그북 code 의 공백은 trim 후 비교(이미 연 것으로 제외)', () => {
    const result = seedReviewCandidates({
      pinnedScoreCodes: ['chads2_vasc', 'timi_stemi'],
      loggedToolCodes: ['  chads2_vasc  '],
    });
    expect(result.map((s) => s.toolCode)).toEqual(['timi_stemi']);
  });

  it('모든 추천 점수를 이미 연 경우 → 빈 배열', () => {
    expect(
      seedReviewCandidates({
        pinnedScoreCodes: ['chads2_vasc', 'timi_stemi'],
        loggedToolCodes: ['chads2_vasc', 'timi_stemi'],
      }),
    ).toEqual([]);
  });

  it('입력 배열을 변형하지 않음 (불변)', () => {
    const pinned = ['chads2_vasc', 'timi_stemi'];
    const logged = ['timi_stemi'];
    const pinnedSnap = [...pinned];
    const loggedSnap = [...logged];
    seedReviewCandidates({ pinnedScoreCodes: pinned, loggedToolCodes: logged });
    expect(pinned).toEqual(pinnedSnap);
    expect(logged).toEqual(loggedSnap);
  });

  it('반환 객체 shape: { toolCode } 만', () => {
    const [s] = seedReviewCandidates({
      pinnedScoreCodes: ['chads2_vasc'],
      loggedToolCodes: [],
    });
    expect(Object.keys(s)).toEqual(['toolCode']);
  });

  it('SEED_DEFAULT_LIMIT 상수가 export 됨', () => {
    expect(typeof SEED_DEFAULT_LIMIT).toBe('number');
    expect(SEED_DEFAULT_LIMIT).toBeGreaterThan(0);
  });
});
