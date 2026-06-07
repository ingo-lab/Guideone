/**
 * callLog/aggregate — 순수 집계 단위 테스트 ("당직 콜 지진계", idea-collider #3).
 *
 * 검증:
 *   CALL_CATEGORIES — 고정 명사형 enum, F250-safe(액션 동사 없음)
 *   countByCategory — 카테고리 집계 + 내림차순/가나다 정렬, 빈 입력 방어, 빈→'기타'
 *   countByWard     — 병동 집계, ward 미지정/공백 제외, 정렬
 *   countByHour     — 항상 24-bin, 시간대별 집계, 빈 입력 → 전부 0
 *   busiestHours    — 상위 N, count 0 제외, 동률은 이른 시각, top<=0 방어
 *   eventsInLastDays — 윈도우 필터(경계 포함), days<=0 방어, 불변
 *   dailyTrend      — 길이 = days, 과거→오늘 순서, 빈 날 0, 미래 제외
 *
 * PHI 없음 — 합성 데이터만.
 */

import {
  busiestHours,
  CALL_CATEGORIES,
  countByCategory,
  countByHour,
  countByWard,
  dailyTrend,
  eventsInLastDays,
  type CallEvent,
} from '../aggregate';

const DAY = 24 * 60 * 60 * 1000;
// 고정 기준 시각: 2026-06-08 12:00 로컬.
const NOW = new Date(2026, 5, 8, 12, 0, 0).getTime();

let idSeq = 0;
function ev(
  category: string,
  at: number,
  opts?: { ward?: string; severity?: CallEvent['severity'] },
): CallEvent {
  idSeq += 1;
  return {
    id: `e${idSeq}`,
    at,
    category,
    ...(opts?.ward ? { ward: opts.ward } : {}),
    ...(opts?.severity ? { severity: opts.severity } : {}),
  };
}

/** 특정 로컬 시각(시:분)의 epoch ms (기준일 2026-06-08). */
function atHour(hour: number, minute = 0): number {
  return new Date(2026, 5, 8, hour, minute, 0).getTime();
}

describe('CALL_CATEGORIES', () => {
  it('고정 명사형 enum 이며 9개 카테고리를 갖는다', () => {
    expect(CALL_CATEGORIES).toEqual([
      '활력징후',
      '검사수치',
      '약물문의',
      '통증',
      '환자상태',
      '낙상',
      '보호자문의',
      '행정',
      '기타',
    ]);
  });

  it('F250: 액션 동사(처방/투여/권고/시행)를 포함하지 않는다', () => {
    const banned = ['처방', '투여', '권고', '시행', '복용', '주사'];
    for (const cat of CALL_CATEGORIES) {
      for (const verb of banned) {
        expect(cat.includes(verb)).toBe(false);
      }
    }
  });
});

describe('countByCategory', () => {
  it('빈 입력 → 빈 배열', () => {
    expect(countByCategory([])).toEqual([]);
  });

  it('배열 아닌 입력도 방어한다', () => {
    // @ts-expect-error 의도적 방어 테스트
    expect(countByCategory(undefined)).toEqual([]);
  });

  it('카테고리별로 집계하고 count 내림차순 정렬한다', () => {
    const events = [
      ev('활력징후', NOW),
      ev('활력징후', NOW),
      ev('통증', NOW),
    ];
    expect(countByCategory(events)).toEqual([
      { category: '활력징후', count: 2 },
      { category: '통증', count: 1 },
    ]);
  });

  it('빈 category 는 기타 로 집계한다', () => {
    expect(countByCategory([ev('', NOW)])).toEqual([{ category: '기타', count: 1 }]);
  });

  it('동률은 카테고리 가나다순으로 정렬한다', () => {
    const events = [ev('통증', NOW), ev('낙상', NOW)];
    expect(countByCategory(events).map((c) => c.category)).toEqual(['낙상', '통증']);
  });

  it('입력 배열을 변경하지 않는다', () => {
    const events = [ev('통증', NOW)];
    const snapshot = JSON.stringify(events);
    countByCategory(events);
    expect(JSON.stringify(events)).toBe(snapshot);
  });
});

describe('countByWard', () => {
  it('ward 미지정/공백 이벤트는 제외한다', () => {
    const events = [
      ev('통증', NOW, { ward: 'ER' }),
      ev('통증', NOW, { ward: 'ER' }),
      ev('통증', NOW), // ward 없음
      ev('통증', NOW, { ward: '   ' }), // 공백
    ];
    expect(countByWard(events)).toEqual([{ ward: 'ER', count: 2 }]);
  });

  it('빈 입력 → 빈 배열', () => {
    expect(countByWard([])).toEqual([]);
  });

  it('count 내림차순, 동률은 가나다순으로 정렬한다', () => {
    const events = [
      ev('통증', NOW, { ward: 'ICU' }),
      ev('통증', NOW, { ward: 'ER' }),
      ev('통증', NOW, { ward: 'ER' }),
    ];
    expect(countByWard(events)).toEqual([
      { ward: 'ER', count: 2 },
      { ward: 'ICU', count: 1 },
    ]);
  });
});

describe('countByHour', () => {
  it('항상 24-bin 을 반환한다', () => {
    const bins = countByHour([]);
    expect(bins).toHaveLength(24);
    expect(bins.every((b) => b.count === 0)).toBe(true);
    expect(bins.map((b) => b.hour)).toEqual(Array.from({ length: 24 }, (_, i) => i));
  });

  it('시간대별로 집계한다', () => {
    const events = [
      ev('통증', atHour(3)),
      ev('통증', atHour(3, 30)),
      ev('활력징후', atHour(14)),
    ];
    const bins = countByHour(events);
    expect(bins[3].count).toBe(2);
    expect(bins[14].count).toBe(1);
    expect(bins[0].count).toBe(0);
  });

  it('유한하지 않은 at 은 무시한다', () => {
    const events = [ev('통증', Number.NaN), ev('통증', atHour(5))];
    expect(countByHour(events)[5].count).toBe(1);
  });
});

describe('busiestHours', () => {
  it('count 0 시간대를 제외하고 상위 N 을 반환한다', () => {
    const events = [
      ev('통증', atHour(2)),
      ev('통증', atHour(2)),
      ev('통증', atHour(2)),
      ev('활력징후', atHour(9)),
      ev('활력징후', atHour(9)),
      ev('약물문의', atHour(15)),
    ];
    expect(busiestHours(events, 2)).toEqual([
      { hour: 2, count: 3 },
      { hour: 9, count: 2 },
    ]);
  });

  it('동률은 이른 시각을 먼저 둔다', () => {
    const events = [ev('통증', atHour(20)), ev('통증', atHour(5))];
    expect(busiestHours(events, 5).map((b) => b.hour)).toEqual([5, 20]);
  });

  it('top <= 0 또는 콜 없음 → 빈 배열', () => {
    expect(busiestHours([ev('통증', atHour(1))], 0)).toEqual([]);
    expect(busiestHours([], 3)).toEqual([]);
  });
});

describe('eventsInLastDays', () => {
  it('윈도우 안의 이벤트만(경계 포함) 반환한다', () => {
    const events = [
      ev('통증', NOW), // 오늘
      ev('통증', NOW - 2 * DAY), // 3일 윈도우 내
      ev('통증', NOW - 10 * DAY), // 윈도우 밖
    ];
    const got = eventsInLastDays(events, 3, NOW);
    expect(got).toHaveLength(2);
  });

  it('days <= 0 → 빈 배열', () => {
    expect(eventsInLastDays([ev('통증', NOW)], 0, NOW)).toEqual([]);
  });

  it('입력 배열을 변경하지 않는다', () => {
    const events = [ev('통증', NOW)];
    const snapshot = JSON.stringify(events);
    eventsInLastDays(events, 7, NOW);
    expect(JSON.stringify(events)).toBe(snapshot);
  });
});

describe('dailyTrend', () => {
  it('길이 = days, 과거→오늘 순서로 반환한다', () => {
    const trend = dailyTrend([], 7, NOW);
    expect(trend).toHaveLength(7);
    // 마지막 bucket = 오늘.
    expect(trend[6].date).toBe('2026-06-08');
  });

  it('빈 날은 count 0 으로 채운다', () => {
    const events = [ev('통증', NOW), ev('통증', NOW - 6 * DAY)];
    const trend = dailyTrend(events, 7, NOW);
    expect(trend[0].count).toBe(1); // 6일 전
    expect(trend[6].count).toBe(1); // 오늘
    expect(trend[3].count).toBe(0); // 중간 빈 날
  });

  it('미래(at > now) 이벤트는 제외한다', () => {
    const events = [ev('통증', NOW + DAY)];
    const trend = dailyTrend(events, 7, NOW);
    expect(trend.reduce((s, b) => s + b.count, 0)).toBe(0);
  });

  it('days <= 0 → 빈 배열', () => {
    expect(dailyTrend([ev('통증', NOW)], 0, NOW)).toEqual([]);
  });
});
