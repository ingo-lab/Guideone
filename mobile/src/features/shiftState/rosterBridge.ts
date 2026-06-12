/**
 * rosterBridge.ts (R287) — oncall 당직표(PG02 부서 로스터) → 스파인 당직 소스 브리지.
 *
 * 채택 감사(개발 팀 Track B) 발견: 예보·항적·D-count·자동 oncall 전 레이어가 수동
 * ddayEvents 에만 의존 → 이미 CSV 당직표를 넣은 사용자도 anticipatory 레이어가 빈 채로.
 * 이 모듈이 oncall 야간/24시간 엔트리 중 "내 이름" 포함분을 당직 DdayEvent 로 변환해
 * 스파인(selectNextDuty/selectPrevDuty/dutyShiftToday)이 자동으로 채워지게 한다.
 *
 * PHI 0: 본인 이름 + 본인 근무일정(날짜)만. doctorName 익명화로 매칭 0이면 [] → 회귀 0.
 * SaMD 비접촉: 날짜 변환만. 순수.
 */
import type { DdayEvent } from '@/stores/ddayEvents';
import type { OncallEntry } from '@/stores/oncall';

/** 당직으로 칠 shift — 야간/24시간. (주간=day 제외.) */
const DUTY_SHIFTS: ReadonlySet<string> = new Set(['night', 'overnight']);

/**
 * oncall 당직표에서 "내 이름"과 정확히 일치하는 야간/24시간 엔트리를 당직 DdayEvent 로 변환.
 * exact 매칭(===) — 동명이인/공통 성씨 over-collection 방지. 칩 피커가 distinct full 이름을
 * 그대로 넘기므로 정확 일치가 옳다(R289 code-review MEDIUM #2). myName 공백/매칭 0 → []. 날짜 dedup.
 */
export function oncallDutyEvents(entries: readonly OncallEntry[], myName: string): DdayEvent[] {
  const name = myName.trim();
  if (!name) return [];
  const seen = new Set<string>();
  const out: DdayEvent[] = [];
  for (const e of entries) {
    if (!DUTY_SHIFTS.has(e.shift)) continue;
    if (e.doctorName.trim() !== name) continue;
    if (seen.has(e.date)) continue;
    seen.add(e.date);
    out.push({ id: `oncall:${e.date}`, label: '당직', dateYmd: e.date, category: '당직' });
  }
  return out;
}
