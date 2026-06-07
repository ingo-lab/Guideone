/**
 * callLog/aggregate.ts — "당직 콜 지진계" 순수 집계 (idea-collider #3).
 *
 * 당직 중 받은 콜·호출(pager/call)을 임상의 본인이 1-tap 으로 남긴 기록을
 * 부담 패턴(24시간 히트맵 · 사유 카테고리별 · 병동별 · 7일 추세)으로 요약.
 * 보이지 않던 당직 업무량을 근거자료(exportable)로 바꾸는 게 목적.
 *
 * 본 모듈은 React / store import 없음 → 순수 단위 테스트 가능.
 *
 * 기록 대상은 임상의 "본인의 업무 이벤트" — 환자 데이터·임상 권고 아님.
 *   - PHI 0: {id, at, optional 비-PHI ward 라벨, 고정 enum category, optional severity}
 *   - 환자 식별자·성명·차트번호 절대 X. ward 는 '7병동'/'ER' 같은 짧은 비-PHI 라벨.
 *
 * F250: 사유 카테고리는 모두 명사형(활력징후·검사수치·약물문의…). 액션 동사
 * (처방·투여·권고·시행) 절대 사용 X. 본 집계는 업무량 정보일 뿐 임상 권고 아님.
 *
 * 모든 함수는:
 *   - 순수(부수효과 없음) · 입력 불변(읽기만, 새 객체 반환)
 *   - 방어적(빈 입력 → 0 / 빈 배열, 음수 days → 빈 결과)
 */

/** 콜 심각도(선택). 명사형. */
export type CallSeverity = 'low' | 'med' | 'high';

/** 단일 콜 이벤트 — 당직 중 받은 호출 1건. PHI 없음. */
export interface CallEvent {
  /** 로컬 고유 id. */
  id: string;
  /** 받은 시각 (epoch ms). */
  at: number;
  /** 선택: 비-PHI 병동/구역 라벨(예: '7병동', 'ER'). 환자 식별자 절대 X. */
  ward?: string;
  /** 사유 카테고리 — {@link CALL_CATEGORIES} 중 하나(명사형, F250-safe). */
  category: string;
  /** 선택: 심각도. */
  severity?: CallSeverity;
}

/**
 * 고정 사유 카테고리(명사형, F250-safe).
 * 액션 동사(처방/투여/권고/시행) 없음 — 콜이 "무엇에 관한" 것이었는지의 정보뿐.
 */
export const CALL_CATEGORIES = [
  '활력징후',
  '검사수치',
  '약물문의',
  '통증',
  '환자상태',
  '낙상',
  '보호자문의',
  '행정',
  '기타',
] as const;

export type CallCategory = (typeof CALL_CATEGORIES)[number];

/** 카테고리별 집계 1행. */
export interface CategoryCount {
  category: string;
  count: number;
}

/** 병동별 집계 1행. */
export interface WardCount {
  ward: string;
  count: number;
}

/** 시간대(0–23)별 집계 1bin. */
export interface HourBin {
  /** 0–23 시(로컬). */
  hour: number;
  count: number;
}

/** 가장 바쁜 시간대 1행(count 내림차순). */
export interface BusiestHour {
  hour: number;
  count: number;
}

/** 일자별 추세 1점(과거→오늘 순서). */
export interface DailyBucket {
  /** 로컬 날짜 키 'YYYY-MM-DD'. */
  date: string;
  /** 그 날의 콜 수. */
  count: number;
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const HOURS_PER_DAY = 24;

/** 이벤트 배열 방어 — 배열 아니면 빈 배열. */
function safeEvents(events: readonly CallEvent[]): readonly CallEvent[] {
  return Array.isArray(events) ? events : [];
}

/**
 * 카테고리별 누적 집계. count 내림차순 → 동률은 category 가나다순.
 * 빈 입력 → 빈 배열. 빈 category → '기타'.
 */
export function countByCategory(events: readonly CallEvent[]): CategoryCount[] {
  const tally = new Map<string, number>();
  for (const e of safeEvents(events)) {
    const key = e.category || '기타';
    tally.set(key, (tally.get(key) ?? 0) + 1);
  }
  return Array.from(tally, ([category, count]) => ({ category, count })).sort(
    (a, b) => b.count - a.count || a.category.localeCompare(b.category),
  );
}

/**
 * 병동별 누적 집계. count 내림차순 → 동률은 ward 가나다순.
 * ward 미지정(undefined/공백) 이벤트는 제외. 빈 입력 → 빈 배열.
 */
export function countByWard(events: readonly CallEvent[]): WardCount[] {
  const tally = new Map<string, number>();
  for (const e of safeEvents(events)) {
    const ward = e.ward?.trim();
    if (!ward) continue;
    tally.set(ward, (tally.get(ward) ?? 0) + 1);
  }
  return Array.from(tally, ([ward, count]) => ({ ward, count })).sort(
    (a, b) => b.count - a.count || a.ward.localeCompare(b.ward),
  );
}

/**
 * 시간대(0–23)별 24-bin 집계. 항상 길이 24(콜 없는 시간대 count 0).
 * 빈 입력 → 모든 bin count 0. 로컬 시(時) 기준.
 */
export function countByHour(events: readonly CallEvent[]): HourBin[] {
  const bins: number[] = new Array(HOURS_PER_DAY).fill(0);
  for (const e of safeEvents(events)) {
    if (!Number.isFinite(e.at)) continue;
    const hour = new Date(e.at).getHours();
    if (hour >= 0 && hour < HOURS_PER_DAY) {
      bins[hour] += 1;
    }
  }
  return bins.map((count, hour) => ({ hour, count }));
}

/**
 * 가장 바쁜 시간대 상위 `top`개. count 내림차순 → 동률은 이른 시각 먼저.
 * count 0 인 시간대는 제외. top<=0 또는 콜 없음 → 빈 배열.
 */
export function busiestHours(events: readonly CallEvent[], top: number): BusiestHour[] {
  if (!Number.isFinite(top) || top <= 0) return [];
  return countByHour(events)
    .filter((b) => b.count > 0)
    .sort((a, b) => b.count - a.count || a.hour - b.hour)
    .slice(0, Math.floor(top));
}

/**
 * 최근 `days` 일(now 포함) 안에 받은 콜만 필터해 새 배열로 반환.
 * 경계: now 부터 `days` 일 전 자정(로컬) 이후 + now 이전의 이벤트 포함.
 * days <= 0 → 빈 배열. 입력 불변.
 */
export function eventsInLastDays(
  events: readonly CallEvent[],
  days: number,
  now: number,
): CallEvent[] {
  if (!Number.isFinite(days) || days <= 0) return [];
  const start = startOfLocalDay(now) - (days - 1) * MS_PER_DAY;
  return safeEvents(events).filter((e) => e.at >= start && e.at <= now);
}

/**
 * 최근 `days` 일 일자별 추세. 과거→오늘 순서, 빈 날은 count 0(길이 = days).
 * 미래(at > now) 이벤트 제외. days <= 0 → 빈 배열.
 */
export function dailyTrend(
  events: readonly CallEvent[],
  days: number,
  now: number,
): DailyBucket[] {
  if (!Number.isFinite(days) || days <= 0) return [];
  const todayStart = startOfLocalDay(now);

  const perDay = new Map<string, number>();
  for (const e of safeEvents(events)) {
    if (e.at > now) continue;
    const dayStart = startOfLocalDay(e.at);
    if (dayStart < todayStart - (days - 1) * MS_PER_DAY) continue;
    const key = dateKey(e.at);
    perDay.set(key, (perDay.get(key) ?? 0) + 1);
  }

  const buckets: DailyBucket[] = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const dayMs = todayStart - i * MS_PER_DAY;
    const key = dateKey(dayMs);
    buckets.push({ date: key, count: perDay.get(key) ?? 0 });
  }
  return buckets;
}

/** 로컬 자정 epoch ms. */
function startOfLocalDay(ms: number): number {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** 로컬 'YYYY-MM-DD' 키. */
function dateKey(ms: number): string {
  const d = new Date(ms);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
