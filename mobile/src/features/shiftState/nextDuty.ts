/**
 * nextDuty.ts — SS01 forward-looking glance: 다음 당직까지 D-count.
 *
 * 사용자 본인 ddayEvents 중 '당직' 일정(category 또는 label 에 '당직' 포함)에서
 * 가장 가까운 미래(오늘 포함) 일정까지 남은 일수를 계산 → 글랜스에 "다음 당직 D-3".
 * 오프 날에도 앱을 열 이유(habit loop)를 완성한다.
 *
 * 순수: now 는 ms 주입. ddayCalc.daysUntil 재사용(KST whole-day, 결정적).
 * PHI 0: ddayEvents 는 입력 시 looksLikePhi 가드 통과분만 → label 안전.
 * SaMD 비접촉: 본인 일정 카운트(권고·진단 아님).
 */
import { daysUntil } from '@/features/dday/ddayCalc';
import type { DdayEvent } from '@/stores/ddayEvents';

export interface NextDuty {
  /** 남은 일수(0=오늘, 양수=미래). */
  days: number;
  /** 해당 일정 라벨(비-PHI). */
  label: string;
}

const DUTY_KEYWORD = '당직';

function isDutyEvent(e: DdayEvent): boolean {
  return e.category.includes(DUTY_KEYWORD) || e.label.includes(DUTY_KEYWORD);
}

/**
 * 가장 가까운 미래(오늘 포함) '당직' 일정까지의 D-count. 없으면 null.
 */
export function selectNextDuty(
  events: readonly DdayEvent[],
  nowMs: number,
): NextDuty | null {
  let best: NextDuty | null = null;
  for (const e of events) {
    if (!isDutyEvent(e)) continue;
    const d = daysUntil(e.dateYmd, nowMs);
    if (d === null || d < 0) continue; // 과거 제외 — 오늘·미래만
    if (best === null || d < best.days) best = { days: d, label: e.label };
  }
  return best;
}

/**
 * 오늘이 본인 '당직' 일정이면 'night'(roster) 반환 → resolveShiftState rosterShiftToday 로.
 * 1탭 교정 없이 당직 일정만으로 자동 oncall 감지(우선순위 manual>roster>nightshift>time).
 */
export function dutyShiftToday(events: readonly DdayEvent[], nowMs: number): 'night' | null {
  const nd = selectNextDuty(events, nowMs);
  return nd != null && nd.days === 0 ? 'night' : null;
}

export interface PreCallForecast {
  /** 선제 브리핑 노출 여부. */
  show: boolean;
  /** 다음 당직까지 일수(없으면 -1). */
  days: number;
}

/**
 * 다음 당직이 "내일(D-1)"이면 선제 브리핑 노출 — 당직 도착 전 야간 키트 pre-stage.
 * (오늘 D-0은 R280 roster 가 oncall 로 처리하므로 여기선 제외.) 점균 예측적 준비 모티프.
 */
export function preCallForecast(nextDuty: NextDuty | null): PreCallForecast {
  const days = nextDuty?.days ?? -1;
  return { show: days === 1, days };
}

export interface PrevDuty {
  /** 마지막 당직 이후 경과일(≥1). */
  daysSince: number;
  /** 해당 일정 라벨(비-PHI). */
  label: string;
}

/**
 * 가장 가까운 과거(어제 이전) '당직' 일정까지의 경과일. 없으면 null.
 * (오늘 D-0은 selectNextDuty/roster 가 처리하므로 제외.)
 */
export function selectPrevDuty(events: readonly DdayEvent[], nowMs: number): PrevDuty | null {
  let best: PrevDuty | null = null;
  for (const e of events) {
    if (!isDutyEvent(e)) continue;
    const d = daysUntil(e.dateYmd, nowMs);
    if (d === null || d >= 0) continue; // 과거만(d<0)
    const daysSince = -d;
    if (best === null || daysSince < best.daysSince) best = { daysSince, label: e.label };
  }
  return best;
}

export interface PostCallDescent {
  show: boolean;
  daysSince: number;
}

/**
 * 어제(D+1) 당직이었으면 post-call descent 브리핑 노출 — 감압 부상 모티프.
 * 잔여 closure(콜·인계·복습·D-day)만 포인터로, 새 작업 0.
 */
export function postCallDescent(prev: PrevDuty | null): PostCallDescent {
  const daysSince = prev?.daysSince ?? -1;
  return { show: daysSince === 1, daysSince };
}
