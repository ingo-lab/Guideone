/**
 * routeTrail.ts — "내 관(My Tube)" 동선 분절 순수 로직 (round-203).
 *
 * 화면 이동 스트림(usePathname 변화)을 받아 "동선 시퀀스"로 끊는다.
 * 끊긴 시퀀스(≥2 스텝)는 store.recordSequence 로 흘려보내 제안/관 형성에 쓰인다.
 *
 * 분절 정책(어디서 끊나)이 이 모듈의 핵심 결정:
 *   - 기본: 탭 루트(path depth ≤ 1, 예 '/cards' · '/')로 돌아오면 시퀀스 종료.
 *   - 연속 중복·루프(재방문)는 무시해 시퀀스를 깔끔하게 유지.
 *   - 길이 상한(MAX_TRAIL)으로 폭주 방지.
 * 정책을 바꾸려면 isTabRoot(경계 함수)만 교체하면 된다(주입 가능).
 *
 * 순수 함수 — 시계·내비 객체에 의존하지 않음. 호출부(useTubeTrail)가 스트림 공급.
 * F250: 명사형 도메인. 액션 동사 없음.
 */

import type { TubeStep } from './myTubes';

export interface TrailState {
  steps: TubeStep[];
}

export const EMPTY_TRAIL: TrailState = { steps: [] };

/** 한 시퀀스 최대 길이 — 이보다 길면 가장 오래된 스텝부터 버림. */
export const MAX_TRAIL = 6;

export type BoundaryFn = (key: string) => boolean;

/** 기본 경계: 탭 루트 = path depth ≤ 1 (예 '/', '/cards', '/notes'). */
export function isTabRoot(key: string): boolean {
  return key.split('/').filter(Boolean).length <= 1;
}

export interface AppendResult {
  state: TrailState;
  /** 이번 스텝으로 시퀀스가 닫혔다면 그 시퀀스(≥2), 아니면 null. */
  completed: TubeStep[] | null;
}

/**
 * 한 내비게이션 스텝을 트레일에 반영.
 *   - 경계(isBoundary) 도달 → 현재 트레일이 ≥2면 completed 로 방출, 상태 초기화.
 *   - 연속 중복 / 이미 포함된 스텝(루프) → 무시.
 *   - 그 외 → 누적(상한 cap).
 * 불변: 항상 새 상태 객체를 반환.
 */
export function appendStep(
  state: TrailState,
  step: TubeStep,
  isBoundary: BoundaryFn = isTabRoot,
): AppendResult {
  if (isBoundary(step.key)) {
    const completed = state.steps.length >= 2 ? state.steps : null;
    return { state: { steps: [] }, completed };
  }

  const last = state.steps[state.steps.length - 1];
  if (last && last.key === step.key) {
    return { state, completed: null };
  }
  if (state.steps.some((s) => s.key === step.key)) {
    return { state, completed: null };
  }

  const steps = [...state.steps, step].slice(-MAX_TRAIL);
  return { state: { steps }, completed: null };
}
