/**
 * roundsWindow.ts — SS01 "근무 스파인" 의 하위 컨텍스트: 회진 시간대(rounds window) 판정.
 *
 * 'working' 상태의 사용자에게 "곧 회진(pre-rounds)" / "회진 중(in-rounds)" 를 알려
 * 근무 글랜스를 한 단계 더 정밀하게 만든다. 새 스파인이 아니라 resolveShiftState 의
 * 'working' 산출물을 소비하는 순수 하위 판정 함수다.
 *
 * 원칙:
 *   - 순수 함수: 시간은 인자 주입(now). Date.now() 직접 호출 금지.
 *   - PHI 0: 입력은 본인 근무 상태·시간뿐. 환자 데이터 미사용.
 *   - SaMD 비접촉: 출력은 회진 시간대 컨텍스트뿐. 진단·권고 0.
 *   - hour 는 resolveShiftState.ts 와 동일 방식으로 KST(UTC+9, DST 없음) 결정적 해석
 *     (getTime() 은 절대 UTC ms 라 러너 TZ 무관).
 */
import type { ShiftState } from './resolveShiftState';

/** 회진 시간대 하위상태 — working 이 아니면 항상 'none'. */
export type RoundsWindowState = 'in-rounds' | 'pre-rounds' | 'none';

export interface RoundsWindowInput {
  now: Date;
  /** 상위 SS01 근무 상태. 'working' 이 아니면 회진 창 개념 자체가 N/A. */
  shiftState: ShiftState | null;
  /** 회진 시작 시각(0–24, 소수 허용. 예: 10.5 = 10시 30분). 기본 9(09:00). */
  roundsStartHour?: number;
  /** 회진 종료 시각(0–24, 소수 허용). 기본 10.5(10:30). */
  roundsEndHour?: number;
  /** pre-rounds 리드타임(분). 기본 30. */
  preRoundsLeadMin?: number;
}

export interface RoundsWindowResult {
  state: RoundsWindowState;
  /** 회진 시작까지 남은 분(0 이상, 정수). 해당 없으면(회진 창 밖·N/A) null. in-rounds 는 0. */
  minutesToStart: number | null;
}

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const MINUTE_MS = 60 * 1000;

const DEFAULT_ROUNDS_START_HOUR = 9; // 09:00
const DEFAULT_ROUNDS_END_HOUR = 10.5; // 10:30
const DEFAULT_PRE_ROUNDS_LEAD_MIN = 30;

/** KST(UTC+9, DST 없음) 기준 0–1439 분(하루 중 경과분). resolveShiftState.kstHour 와 동일 원리. */
function kstMinutesOfDay(now: Date): number {
  const ms = (((now.getTime() + KST_OFFSET_MS) % DAY_MS) + DAY_MS) % DAY_MS;
  return Math.floor(ms / MINUTE_MS);
}

const NONE_RESULT: RoundsWindowResult = { state: 'none', minutesToStart: null };

/**
 * 회진 시간대 하위상태를 결정한다.
 *
 * 우선순위/전제: shiftState 가 'working' 이 아니면(oncall·off·null) 항상 'none' —
 * 당직·오프·학생/연구자에는 회진 창 개념이 없다.
 */
export function resolveRoundsWindow(input: RoundsWindowInput): RoundsWindowResult {
  if (input.shiftState !== 'working') {
    return NONE_RESULT;
  }

  const startMin = Math.round((input.roundsStartHour ?? DEFAULT_ROUNDS_START_HOUR) * 60);
  const endMin = Math.round((input.roundsEndHour ?? DEFAULT_ROUNDS_END_HOUR) * 60);
  const leadMin = input.preRoundsLeadMin ?? DEFAULT_PRE_ROUNDS_LEAD_MIN;

  // 자정 넘김 방어: end<=start 는 비정상 config(또는 자정 교차 미지원) → 안전하게 'none'.
  if (endMin <= startMin) {
    return NONE_RESULT;
  }

  const nowMin = kstMinutesOfDay(input.now);

  // 회진 중: [시작, 종료) — 시작 정각 포함, 종료 정각 제외.
  if (nowMin >= startMin && nowMin < endMin) {
    return { state: 'in-rounds', minutesToStart: 0 };
  }

  // 회진 전: [시작-리드타임, 시작) — 리드타임 경계 포함, 시작 정각 직전까지.
  const preRoundsStartMin = startMin - leadMin;
  if (nowMin >= preRoundsStartMin && nowMin < startMin) {
    return { state: 'pre-rounds', minutesToStart: startMin - nowMin };
  }

  return NONE_RESULT;
}
