import {
  dutyShiftToday,
  postCallDescent,
  preCallForecast,
  selectNextDuty,
  selectPrevDuty,
} from '../nextDuty';
import type { DdayEvent } from '@/stores/ddayEvents';

// NOW = 2026-06-12 12:00 KST (03:00Z). daysUntil 은 KST day-index 기반.
const NOW = new Date('2026-06-12T03:00:00Z').getTime();

function ev(over: Partial<DdayEvent> = {}): DdayEvent {
  return { id: 'x', label: '당직', dateYmd: '2026-06-15', category: '당직', ...over };
}

describe('selectNextDuty', () => {
  it('당직 일정 여러 개 → 가장 가까운 미래의 D-count', () => {
    const events = [ev({ id: 'a', dateYmd: '2026-06-20' }), ev({ id: 'b', dateYmd: '2026-06-15' })];
    expect(selectNextDuty(events, NOW)).toEqual({ days: 3, label: '당직' });
  });

  it('label 에 당직 포함도 매칭(category 가 기타여도)', () => {
    const events = [ev({ id: 'a', category: '기타', label: '야간 당직', dateYmd: '2026-06-14' })];
    expect(selectNextDuty(events, NOW)?.days).toBe(2);
  });

  it('당직 일정 없음(학회 등) → null', () => {
    const events = [ev({ id: 'a', category: '학회', label: '학회 초록', dateYmd: '2026-06-20' })];
    expect(selectNextDuty(events, NOW)).toBeNull();
  });

  it('과거 당직 제외', () => {
    const events = [ev({ id: 'a', dateYmd: '2026-06-10' })];
    expect(selectNextDuty(events, NOW)).toBeNull();
  });

  it('오늘 당직(D-DAY) 포함(days=0)', () => {
    const events = [ev({ id: 'a', dateYmd: '2026-06-12' })];
    expect(selectNextDuty(events, NOW)?.days).toBe(0);
  });

  it('빈 배열 → null', () => {
    expect(selectNextDuty([], NOW)).toBeNull();
  });
});

describe('dutyShiftToday', () => {
  it('오늘 당직 일정 → night', () => {
    expect(dutyShiftToday([ev({ dateYmd: '2026-06-12' })], NOW)).toBe('night');
  });

  it('미래 당직만(오늘 아님) → null', () => {
    expect(dutyShiftToday([ev({ dateYmd: '2026-06-15' })], NOW)).toBeNull();
  });

  it('당직 일정 없음 → null', () => {
    expect(dutyShiftToday([], NOW)).toBeNull();
  });
});

describe('preCallForecast', () => {
  it('내일 당직(D-1) → show true', () => {
    expect(preCallForecast({ days: 1, label: '당직' })).toEqual({ show: true, days: 1 });
  });
  it('오늘 당직(D-0) → show false (roster 가 oncall 처리)', () => {
    expect(preCallForecast({ days: 0, label: '당직' })).toEqual({ show: false, days: 0 });
  });
  it('모레 이상(D-2) → show false', () => {
    expect(preCallForecast({ days: 2, label: '당직' }).show).toBe(false);
  });
  it('당직 없음(null) → show false', () => {
    expect(preCallForecast(null)).toEqual({ show: false, days: -1 });
  });
});

describe('selectPrevDuty', () => {
  it('어제 당직(D+1) → daysSince 1', () => {
    const events = [ev({ id: 'a', dateYmd: '2026-06-11' })];
    expect(selectPrevDuty(events, NOW)).toEqual({ daysSince: 1, label: '당직' });
  });
  it('과거 여러 개 → 가장 가까운 것', () => {
    const events = [ev({ id: 'a', dateYmd: '2026-06-05' }), ev({ id: 'b', dateYmd: '2026-06-10' })];
    expect(selectPrevDuty(events, NOW)?.daysSince).toBe(2);
  });
  it('미래·오늘 당직만 → null', () => {
    const events = [ev({ id: 'a', dateYmd: '2026-06-15' }), ev({ id: 'b', dateYmd: '2026-06-12' })];
    expect(selectPrevDuty(events, NOW)).toBeNull();
  });
  it('빈 배열 → null', () => {
    expect(selectPrevDuty([], NOW)).toBeNull();
  });
});

describe('postCallDescent', () => {
  it('어제 당직(daysSince 1) → show true', () => {
    expect(postCallDescent({ daysSince: 1, label: '당직' })).toEqual({ show: true, daysSince: 1 });
  });
  it('이틀 전 이상(daysSince 2) → show false', () => {
    expect(postCallDescent({ daysSince: 2, label: '당직' }).show).toBe(false);
  });
  it('과거 당직 없음(null) → show false', () => {
    expect(postCallDescent(null)).toEqual({ show: false, daysSince: -1 });
  });
});
