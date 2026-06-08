/**
 * ddayCalc — "수련 D-day 카운터" 순수 계산 모듈 (idea-collider #12).
 *
 * 수련 라이프사이클(전문의 시험·학회 초록 마감·로테이션 종료·당직·휴가 등)의
 * 개인 일정까지 남은 일수를 계산·표시·정렬하는 순수 함수 모음.
 *
 * 순수성: React / store / 전역 시간 의존 없음. 시각은 항상 호출자가 `now`(ms)로
 * 주입 → 결정적·테스트 가능. KST 일관성을 위해 모든 날짜는 UTC+9 오프셋으로
 * "그 날의 자정(YYYY-MM-DD)"을 유도해 whole-day 차이를 계산한다.
 *
 * 불변·방어적: 입력을 변경하지 않고 새 배열을 반환. 잘못된 날짜는 null/끝으로.
 *
 * SaMD 비접촉: 달력/카운터일 뿐 임상 권고 없음. F250: 명사형(남은 일수·일정).
 */

/** KST = UTC+9. 자정 경계를 KST 기준으로 일관되게 잡기 위한 오프셋(ms). */
const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

/** 하루의 밀리초. */
const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** 'YYYY-MM-DD' 형식 정규식(자릿수만; 달/일 범위는 isValidYmd 에서 추가 검증). */
const YMD_SHAPE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * 'YYYY-MM-DD' 문자열이 형식·달력상 유효한지 판정.
 *
 * - 형식: 4-2-2 자릿수 + 하이픈
 * - 달/일 범위: month 1–12, day 가 해당 월(윤년 포함)의 실제 일수 이내
 * - 비문자열·공백 포함·범위 밖은 모두 false
 *
 * @param s - 검사할 값(any)
 * @returns 유효하면 true
 */
export function isValidYmd(s: unknown): boolean {
  if (typeof s !== 'string') return false;
  if (!YMD_SHAPE.test(s)) return false;

  const year = Number(s.slice(0, 4));
  const month = Number(s.slice(5, 7));
  const day = Number(s.slice(8, 10));

  if (month < 1 || month > 12) return false;
  if (day < 1) return false;

  // 해당 월의 실제 일수(윤년 자동 반영). Date.UTC(year, month, 0) = 직전 월의 말일.
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  if (day > daysInMonth) return false;

  return true;
}

/**
 * ms 타임스탬프를 KST 기준 그 날 자정의 "day index"(epoch 자정 수)로 환산.
 *
 * UTC+9 오프셋을 더한 뒤 하루 단위로 floor → 같은 KST 날짜는 항상 같은 정수.
 * whole-day 차이를 빼기만으로 구하기 위한 내부 헬퍼.
 */
function kstDayIndexFromMs(ms: number): number {
  return Math.floor((ms + KST_OFFSET_MS) / MS_PER_DAY);
}

/**
 * 'YYYY-MM-DD'(KST 자정 가정)을 day index 로 환산. 유효하지 않으면 null.
 *
 * Date.UTC(...)로 해당 날짜의 UTC 자정 ms 를 만들고, 다시 MS_PER_DAY 로 나눠
 * 정수 day index 를 얻는다. UTC 자정 기준이라 kstDayIndexFromMs 와 동일 척도.
 */
function dayIndexFromYmd(targetYmd: string): number | null {
  if (!isValidYmd(targetYmd)) return null;
  const year = Number(targetYmd.slice(0, 4));
  const month = Number(targetYmd.slice(5, 7));
  const day = Number(targetYmd.slice(8, 10));
  const utcMidnight = Date.UTC(year, month - 1, day);
  return Math.round(utcMidnight / MS_PER_DAY);
}

/**
 * 대상 날짜까지 남은 whole-day 수. (target 자정 − today 자정), KST 일관.
 *
 * - 0  : 오늘
 * - 양수: 미래(앞으로 N일)
 * - 음수: 과거(N일 지남)
 * - 잘못된 날짜: null
 *
 * 결정적: now 를 주입받아 동일 입력 → 동일 출력.
 *
 * @param targetYmd - 대상 날짜 'YYYY-MM-DD'
 * @param now       - 기준 시각 ms(보통 Date.now())
 * @returns 남은 일수 또는 null(잘못된 날짜)
 */
export function daysUntil(targetYmd: string, now: number): number | null {
  const targetIdx = dayIndexFromYmd(targetYmd);
  if (targetIdx === null) return null;
  if (!Number.isFinite(now)) return null;
  const todayIdx = kstDayIndexFromMs(now);
  return targetIdx - todayIdx;
}

/**
 * 남은 일수를 D-day 라벨로 포맷.
 *
 * - 0  → "D-DAY"
 * - 양수 N → "D-N"
 * - 음수 -N → "D+N"
 *
 * @param days - 남은 일수(정수)
 * @returns D-day 표시 문자열
 */
export function formatDday(days: number): string {
  if (days === 0) return 'D-DAY';
  if (days > 0) return `D-${days}`;
  return `D+${-days}`;
}

/** 정렬·표시에 쓰이는 최소 이벤트 형태(store DdayEvent 와 구조 호환). */
export interface DdayEventLike {
  id: string;
  label: string;
  dateYmd: string;
  category: string;
}

/**
 * 이벤트를 "가장 임박한 미래 먼저, 과거는 뒤로" 순으로 정렬.
 *
 * 규칙(불변·방어적):
 *   1. 미래/오늘(남은 일수 ≥ 0) 이 과거(< 0)보다 앞.
 *   2. 미래끼리는 남은 일수 오름차순(임박순). 오늘(0)이 최상단.
 *   3. 과거끼리는 최근(0 에 가까운 쪽) 먼저 → 남은 일수 내림차순(예: -1 이 -10 보다 앞).
 *   4. 잘못된 날짜(daysUntil === null) 는 항상 맨 끝, 동률은 label/id 로 안정 정렬.
 *   5. 원본 배열은 변경하지 않고 새 배열 반환.
 *
 * @param events - 정렬 대상(불변)
 * @param now    - 기준 시각 ms
 * @returns 정렬된 새 배열
 */
export function sortEventsByUpcoming<T extends DdayEventLike>(
  events: readonly T[],
  now: number,
): T[] {
  // 각 이벤트의 남은 일수를 1회 계산(불변 캐시) → 비교에서 재계산 방지.
  const decorated = events.map((event) => ({
    event,
    days: daysUntil(event.dateYmd, now),
  }));

  // 정렬 우선순위 그룹: 작을수록 앞.
  //   group 0: 미래/오늘(days ≥ 0)
  //   group 1: 과거(days < 0)
  //   group 2: 잘못된 날짜(null)
  const sorted = [...decorated].sort((a, b) => {
    const ga = a.days === null ? 2 : a.days >= 0 ? 0 : 1;
    const gb = b.days === null ? 2 : b.days >= 0 ? 0 : 1;
    if (ga !== gb) return ga - gb;

    // 같은 그룹 내 정렬.
    if (ga === 0) {
      // 미래/오늘: 오름차순(임박순). null 은 이 그룹에 올 수 없음.
      return (a.days as number) - (b.days as number);
    }
    if (ga === 1) {
      // 과거: 0 에 가까운(최근) 쪽 먼저 → 내림차순(-1 > -10).
      return (b.days as number) - (a.days as number);
    }

    // 잘못된 날짜 그룹: label → id 로 안정·결정적 정렬.
    const byLabel = a.event.label.localeCompare(b.event.label);
    if (byLabel !== 0) return byLabel;
    return a.event.id.localeCompare(b.event.id);
  });

  return sorted.map((d) => d.event);
}
