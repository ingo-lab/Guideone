/**
 * logbook/aggregate.ts — 자동 수련 로그북 순수 집계 (Round 215).
 *
 * "내 활동" 화면을 위한 순수 함수 모음. React / store import 없음 → 단위 테스트 가능.
 *
 * 입력은 {@link LogbookEntry} 배열 — 사용자가 도구(점수·계산기·용량 참고)를
 * "열었다"는 사실의 타임스탬프 기록. PHI 없음: toolCode / category /
 * (선택) 비-PHI 진단 TAG / timestamp 만 다룸. 계산 입력·결과·환자 식별자 없음.
 *
 * F250: 본 모듈은 사용량 집계(명사형 정보)일 뿐 임상 권고 아님. 액션 동사 없음.
 *
 * 모든 함수는:
 *   - 순수(부수효과 없음) · 입력 불변(읽기만, 새 객체 반환)
 *   - 방어적(빈 입력 → 0 / 빈 배열, 음수 days → 빈 결과)
 */

/** 단일 로그북 항목 — 도구 1회 열림. PHI 없음. */
export interface LogbookEntry {
  /** 도구 code (예: 'cha2ds2_vasc', 'egfr-ckd-epi', 'metformin'). */
  toolCode: string;
  /** 분과·술기 카테고리(한글). 미상이면 '기타'. */
  category: string;
  /** 선택: 비-PHI 진단 태그(예: '심방세동'). 환자 식별자 절대 X. */
  dxTag?: string;
  /** 열린 시각 (epoch ms). */
  at: number;
}

/** 카테고리별 집계 1행. */
export interface CategoryCount {
  category: string;
  count: number;
}

/** 도구별 집계 1행. */
export interface ToolCount {
  toolCode: string;
  count: number;
}

/** 일자별 추세 1점(과거→오늘 순서). */
export interface DailyBucket {
  /** 로컬 날짜 키 'YYYY-MM-DD'. */
  date: string;
  /** 그 날의 항목 수. */
  count: number;
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** 항목 배열 방어 — 배열 아니면 빈 배열. */
function safeEntries(entries: readonly LogbookEntry[]): readonly LogbookEntry[] {
  return Array.isArray(entries) ? entries : [];
}

/**
 * 카테고리별 누적 집계. count 내림차순 → 동률은 category 가나다순.
 * 빈 입력 → 빈 배열.
 */
export function countByCategory(entries: readonly LogbookEntry[]): CategoryCount[] {
  const tally = new Map<string, number>();
  for (const e of safeEntries(entries)) {
    const key = e.category || '기타';
    tally.set(key, (tally.get(key) ?? 0) + 1);
  }
  return Array.from(tally, ([category, count]) => ({ category, count })).sort(
    (a, b) => b.count - a.count || a.category.localeCompare(b.category),
  );
}

/**
 * 도구별 누적 집계. count 내림차순 → 동률은 toolCode 가나다순.
 * 빈 입력 → 빈 배열.
 */
export function countByTool(entries: readonly LogbookEntry[]): ToolCount[] {
  const tally = new Map<string, number>();
  for (const e of safeEntries(entries)) {
    if (!e.toolCode) continue;
    tally.set(e.toolCode, (tally.get(e.toolCode) ?? 0) + 1);
  }
  return Array.from(tally, ([toolCode, count]) => ({ toolCode, count })).sort(
    (a, b) => b.count - a.count || a.toolCode.localeCompare(b.toolCode),
  );
}

/**
 * 최근 `days` 일(now 포함) 안에 열린 항목만 필터해 새 배열로 반환.
 * 경계: now 부터 `days` 일 전 자정(로컬) 이후의 항목 포함.
 * days <= 0 → 빈 배열. 입력 불변.
 */
export function entriesInLastDays(
  entries: readonly LogbookEntry[],
  days: number,
  now: number,
): LogbookEntry[] {
  if (!Number.isFinite(days) || days <= 0) return [];
  const start = startOfLocalDay(now) - (days - 1) * MS_PER_DAY;
  return safeEntries(entries).filter((e) => e.at >= start && e.at <= now);
}

/**
 * 최근 `days` 일 일자별 추세. 과거→오늘 순서, 빈 날은 count 0 으로 채움(길이 = days).
 * days <= 0 → 빈 배열.
 */
export function dailyTrend(
  entries: readonly LogbookEntry[],
  days: number,
  now: number,
): DailyBucket[] {
  if (!Number.isFinite(days) || days <= 0) return [];
  const todayStart = startOfLocalDay(now);

  // 날짜 키 → count 사전(해당 윈도우 내 항목만).
  const perDay = new Map<string, number>();
  for (const e of safeEntries(entries)) {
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
