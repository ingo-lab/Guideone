/**
 * resolveShiftState.ts — SS01 "근무 스파인(Shift Spine)" 의 순수 brain.
 *
 * idea-collider 성좌 충돌(2026-06-11) 산출. 토스의 *잔액 글랜스* ≅ *당직표 글랜스*:
 * 근무 상태(근무·당직·오프)를 ContextResolver 의 권위 override 로 승격해, 앱 표면 전체가
 * 콜 사이클에 맞춰 무설정 재라우팅되게 한다. (spec: docs/superpowers/specs/2026-06-11-shift-spine-wedge.md)
 *
 * 원칙:
 *   - 순수 함수: 시간은 인자 주입(now). hour 는 KST(UTC+9, DST 없음)로 결정적 해석.
 *   - PHI 0: 입력은 본인 근무일정·시간뿐. 환자 데이터 미사용.
 *   - SaMD 비접촉: 출력은 네비게이션 컨텍스트(ContextMode)뿐. 진단·권고 0.
 *   - 회귀 0 설계: source==='time' 이면 contextOverride=null → 기존 resolveContext 시간로직에 위임.
 */
import type { ContextMode } from '@/lib/clinicalContext';
import type { Segment } from '@/stores/auth';
import type { Shift } from '@/stores/oncall';

/** 사용자가 매일 곁눈질하는 4-state 근무 글랜스. */
export type ShiftState = 'oncall' | 'working' | 'off';

/** 이 상태를 어디서 알았나 — 투명성(추측 vs 확신 구분). */
export type ShiftStateSource = 'manual' | 'roster' | 'nightshift' | 'time';

export interface ShiftStateInput {
  segment: Segment;
  now: Date;
  /** 오늘 당직표(oncall 로스터)에 잡힌 본인 근무. 없으면 null. PHI 0 — 본인 근무일정만. */
  rosterShiftToday?: Shift | null;
  /** nightShiftMode 활성 여부. */
  nightShiftActive?: boolean;
  /** 사용자 1탭 교정(그날 한정). 없으면 null. */
  manualState?: ShiftState | null;
}

export interface ShiftGlance {
  /** 4-state 글랜스. null = 근무(당직) 개념 N/A(학생·연구자). */
  state: ShiftState | null;
  source: ShiftStateSource;
  /**
   * resolveContext 의 manual 슬롯에 주입할 권위 override.
   * null = 기존 시간 로직에 위임(회귀 0). 'working' 도 시간 기반 rounds/opd 분기를 살리려 null.
   */
  contextOverride: ContextMode | null;
}

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;

/** KST(UTC+9, DST 없음) 기준 0–23 시. getTime()은 절대 UTC ms 라 러너 TZ 무관·결정적. */
function kstHour(now: Date): number {
  const ms = (((now.getTime() + KST_OFFSET_MS) % DAY_MS) + DAY_MS) % DAY_MS;
  return Math.floor(ms / HOUR_MS);
}

/** intern·r1~r4·fellow·attending·private = 임상(근무 개념 有). student·researcher = N/A. */
function isClinical(segment: Segment): boolean {
  return segment !== 'student' && segment !== 'researcher';
}

/** 야간/오버나잇 시간대(clinicalByHour 와 동일 경계)면 당직 추정. */
function isOncallHour(hour: number): boolean {
  return hour >= 21 || hour < 7;
}

/**
 * state → 권위 contextMode.
 * 'working' 은 시간 기반 rounds/opd 분기를 보존하려 null(위임).
 */
function overrideFor(state: ShiftState): ContextMode | null {
  if (state === 'oncall') return 'oncall';
  if (state === 'off') return 'study';
  return null; // working → 위임
}

/**
 * 근무 상태 글랜스를 결정한다. 우선순위: manual > roster > nightshift > time.
 */
export function resolveShiftState(input: ShiftStateInput): ShiftGlance {
  const { segment, now } = input;

  // 학생·연구자 = 근무(당직) 개념 N/A → 전면 위임.
  if (!isClinical(segment)) {
    return { state: null, source: 'time', contextOverride: null };
  }

  // 1. 수동 교정(확신) 우선.
  if (input.manualState) {
    return {
      state: input.manualState,
      source: 'manual',
      contextOverride: overrideFor(input.manualState),
    };
  }

  // 2. 오늘 당직표(본인 근무, PHI 0). day=근무, night/overnight=당직.
  const roster = input.rosterShiftToday ?? null;
  if (roster) {
    const state: ShiftState = roster === 'day' ? 'working' : 'oncall';
    return { state, source: 'roster', contextOverride: overrideFor(state) };
  }

  // 3. 당직 모드 토글.
  if (input.nightShiftActive) {
    return { state: 'oncall', source: 'nightshift', contextOverride: 'oncall' };
  }

  // 4. 시간 기본값(추측). override=null → 기존 resolveContext 시간로직 유지(회귀 0).
  const state: ShiftState = isOncallHour(kstHour(now)) ? 'oncall' : 'working';
  return { state, source: 'time', contextOverride: null };
}
