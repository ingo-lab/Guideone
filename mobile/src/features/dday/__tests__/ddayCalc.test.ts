/**
 * ddayCalc — 순수 계산 단위 테스트 ("수련 D-day 카운터", idea-collider #12).
 *
 * 검증:
 *   1. daysUntil — 오늘=0 / 미래>0 / 과거<0 / 잘못된 날짜→null / now 미주입 방어
 *   2. daysUntil — now 주입에 따른 결정성(동일 입력 → 동일 출력)
 *   3. daysUntil — KST 자정 경계(UTC+9) 일관성
 *   4. formatDday — D-DAY / D-n / D+n
 *   5. isValidYmd — 형식·범위·윤년·비문자열
 *   6. sortEventsByUpcoming — 미래 임박순 + 과거 뒤 + 잘못된 날짜 끝 + 불변
 */

import {
  daysUntil,
  formatDday,
  isValidYmd,
  sortEventsByUpcoming,
  type DdayEventLike,
} from '../ddayCalc';

/** KST 정오(12:00 KST = 03:00 UTC) 기준 ms — 자정 경계에서 안전한 고정 now. */
function kstNoonMs(ymd: string): number {
  const y = Number(ymd.slice(0, 4));
  const m = Number(ymd.slice(5, 7));
  const d = Number(ymd.slice(8, 10));
  // 03:00 UTC = 12:00 KST.
  return Date.UTC(y, m - 1, d, 3, 0, 0);
}

describe('daysUntil', () => {
  const now = kstNoonMs('2026-06-08'); // 오늘 = 2026-06-08 (KST)

  it('오늘이면 0 을 반환한다', () => {
    expect(daysUntil('2026-06-08', now)).toBe(0);
  });

  it('미래 날짜는 양수를 반환한다', () => {
    expect(daysUntil('2026-06-15', now)).toBe(7);
    expect(daysUntil('2026-06-09', now)).toBe(1);
  });

  it('과거 날짜는 음수를 반환한다', () => {
    expect(daysUntil('2026-06-01', now)).toBe(-7);
    expect(daysUntil('2026-06-07', now)).toBe(-1);
  });

  it('월·연 경계를 넘는 차이도 정확하다', () => {
    // 2026-06-08 → 2026-07-08 = 30일.
    expect(daysUntil('2026-07-08', now)).toBe(30);
    // 2026-06-08 → 2027-06-08 = 365일(2026 비윤년).
    expect(daysUntil('2027-06-08', now)).toBe(365);
  });

  it('잘못된 날짜는 null 을 반환한다', () => {
    expect(daysUntil('not-a-date', now)).toBeNull();
    expect(daysUntil('2026-13-01', now)).toBeNull();
    expect(daysUntil('2026-02-30', now)).toBeNull();
    expect(daysUntil('2026-6-8', now)).toBeNull(); // zero-pad 안 됨
    expect(daysUntil('', now)).toBeNull();
  });

  it('now 가 유한하지 않으면 null 을 반환한다(방어)', () => {
    expect(daysUntil('2026-06-08', NaN)).toBeNull();
    expect(daysUntil('2026-06-08', Infinity)).toBeNull();
  });

  it('동일 입력은 동일 출력(결정성) — now 주입', () => {
    const a = daysUntil('2026-12-25', now);
    const b = daysUntil('2026-12-25', now);
    expect(a).toBe(b);
    expect(a).toBe(200);
  });

  it('KST 자정 경계: 같은 KST 날짜는 시각이 달라도 같은 결과', () => {
    // 2026-06-08 00:30 KST (= 2026-06-07 15:30 UTC) 와
    // 2026-06-08 23:30 KST (= 2026-06-08 14:30 UTC) 는 둘 다 오늘.
    const earlyKst = Date.UTC(2026, 5, 7, 15, 30); // 00:30 KST 8일
    const lateKst = Date.UTC(2026, 5, 8, 14, 30); // 23:30 KST 8일
    expect(daysUntil('2026-06-08', earlyKst)).toBe(0);
    expect(daysUntil('2026-06-08', lateKst)).toBe(0);
    expect(daysUntil('2026-06-09', earlyKst)).toBe(1);
    expect(daysUntil('2026-06-09', lateKst)).toBe(1);
  });
});

describe('formatDday', () => {
  it('0 은 D-DAY', () => {
    expect(formatDday(0)).toBe('D-DAY');
  });

  it('양수는 D-n', () => {
    expect(formatDday(7)).toBe('D-7');
    expect(formatDday(1)).toBe('D-1');
    expect(formatDday(365)).toBe('D-365');
  });

  it('음수는 D+n', () => {
    expect(formatDday(-3)).toBe('D+3');
    expect(formatDday(-1)).toBe('D+1');
    expect(formatDday(-100)).toBe('D+100');
  });
});

describe('isValidYmd', () => {
  it('유효한 YYYY-MM-DD 는 true', () => {
    expect(isValidYmd('2026-06-08')).toBe(true);
    expect(isValidYmd('2000-01-01')).toBe(true);
    expect(isValidYmd('2026-12-31')).toBe(true);
  });

  it('윤년 2월 29일 처리', () => {
    expect(isValidYmd('2024-02-29')).toBe(true); // 윤년
    expect(isValidYmd('2026-02-29')).toBe(false); // 평년
    expect(isValidYmd('2000-02-29')).toBe(true); // 400 배수 윤년
    expect(isValidYmd('1900-02-29')).toBe(false); // 100 배수 평년
  });

  it('월·일 범위 밖은 false', () => {
    expect(isValidYmd('2026-00-10')).toBe(false);
    expect(isValidYmd('2026-13-10')).toBe(false);
    expect(isValidYmd('2026-06-00')).toBe(false);
    expect(isValidYmd('2026-06-31')).toBe(false); // 6월 30일까지
    expect(isValidYmd('2026-04-31')).toBe(false); // 4월 30일까지
  });

  it('형식이 아니면 false', () => {
    expect(isValidYmd('2026-6-8')).toBe(false); // zero-pad 안 됨
    expect(isValidYmd('2026/06/08')).toBe(false);
    expect(isValidYmd('20260608')).toBe(false);
    expect(isValidYmd('2026-06-08 ')).toBe(false); // 후행 공백
    expect(isValidYmd('')).toBe(false);
  });

  it('비문자열은 false(방어)', () => {
    expect(isValidYmd(null)).toBe(false);
    expect(isValidYmd(undefined)).toBe(false);
    expect(isValidYmd(20260608)).toBe(false);
    expect(isValidYmd({})).toBe(false);
  });
});

describe('sortEventsByUpcoming', () => {
  const now = kstNoonMs('2026-06-08');

  function ev(id: string, dateYmd: string): DdayEventLike {
    return { id, label: `label-${id}`, dateYmd, category: '기타' };
  }

  it('미래는 임박순(오름차순), 과거는 뒤로', () => {
    const events = [
      ev('past10', '2026-05-29'), // -10
      ev('future7', '2026-06-15'), // +7
      ev('today', '2026-06-08'), // 0
      ev('future1', '2026-06-09'), // +1
      ev('past1', '2026-06-07'), // -1
    ];
    const sorted = sortEventsByUpcoming(events, now);
    expect(sorted.map((e) => e.id)).toEqual([
      'today', // 0
      'future1', // +1
      'future7', // +7
      'past1', // -1 (과거 중 최근)
      'past10', // -10
    ]);
  });

  it('잘못된 날짜는 항상 맨 끝', () => {
    const events = [
      ev('bad', 'not-a-date'),
      ev('future', '2026-06-20'),
      ev('past', '2026-06-01'),
    ];
    const sorted = sortEventsByUpcoming(events, now);
    expect(sorted.map((e) => e.id)).toEqual(['future', 'past', 'bad']);
  });

  it('잘못된 날짜 여러 개는 label/id 로 안정 정렬', () => {
    const events = [
      { id: 'z', label: 'Zeta', dateYmd: 'bad', category: '기타' },
      { id: 'a', label: 'Alpha', dateYmd: 'bad', category: '기타' },
    ];
    const sorted = sortEventsByUpcoming(events, now);
    expect(sorted.map((e) => e.id)).toEqual(['a', 'z']); // Alpha < Zeta
  });

  it('원본 배열을 변경하지 않는다(불변)', () => {
    const events = [ev('b', '2026-06-01'), ev('a', '2026-06-20')];
    const snapshot = events.map((e) => e.id);
    sortEventsByUpcoming(events, now);
    expect(events.map((e) => e.id)).toEqual(snapshot);
  });

  it('빈 배열은 빈 배열', () => {
    expect(sortEventsByUpcoming([], now)).toEqual([]);
  });

  it('결정성: 동일 입력·now 는 동일 순서', () => {
    const events = [ev('a', '2026-06-20'), ev('b', '2026-06-10')];
    const r1 = sortEventsByUpcoming(events, now).map((e) => e.id);
    const r2 = sortEventsByUpcoming(events, now).map((e) => e.id);
    expect(r1).toEqual(r2);
  });
});
