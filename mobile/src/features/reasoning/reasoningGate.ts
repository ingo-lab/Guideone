/**
 * reasoningGate — "정답을 미루는 도구"의 순수 결정 로직 (RG01)
 *
 * 방향성 근거 (2026-07 idea-collider, 두 Nature 논문):
 *   - "AI-induced never-skilling" (Nat Med 2026): 수련 초기 AI 의존 → 임상 추론
 *     역량 미형성. 처방 = AI 전에 독립 추론 유도(desirable difficulty).
 *   - "Towards autonomous medical AI agents / MIRA" (Nature 2026): 자율 에이전트가
 *     의사를 능가 → 트레이니가 그 밑에서 never-skill 될 시스템 리스크.
 *   → GuideOne 의 방어적 정체성 = MIRA 가 되는 게 아니라, 추론을 *먼저 커밋*하게 하는
 *     역량 빌더. 도구 열람을 인출 연습으로 바꾼다.
 *
 * 안전 경계 (사후검시관 플래그):
 *   - 응급/근무 중(oncall·working)엔 게이트 자동 우회 → 빠른 조회를 절대 막지 않음.
 *   - 오프(off)·학습 문맥(학생·연구자, state=null)에서만 활성.
 *   - 커밋은 자기 예측만 — 환자 실데이터 아님(PHI 0). 치료 권고 아님(SaMD 비접촉).
 *
 * 이 파일은 순수 함수만. UI 는 ReasoningGate 몰큘.
 */

import type { ShiftState } from '@/features/shiftState/resolveShiftState';

export type GateReason =
  | 'disabled' // 학습 모드 꺼짐 → 항상 우회
  | 'bypass-oncall' // 당직 중 → 우회(응급 빠른 조회 보호)
  | 'bypass-working' // 근무 중 → 우회(바쁨)
  | 'active-off' // 오프 → 활성(학습 여유)
  | 'active-study'; // 학생·연구자(state=null) → 활성(상시 학습 문맥)

export interface GateDecision {
  active: boolean;
  reason: GateReason;
}

/**
 * 근무 상태 + 학습 모드 opt-in 으로 게이트 활성 여부를 결정한다.
 * @param state         SS01 근무 상태(oncall/working/off) 또는 null(학생·연구자)
 * @param learningMode  사용자 opt-in. 기본 꺼짐이면 마찰 0.
 */
export function decideGate(
  state: ShiftState | null,
  learningMode: boolean,
): GateDecision {
  if (!learningMode) {
    return { active: false, reason: 'disabled' };
  }
  if (state === 'oncall') {
    return { active: false, reason: 'bypass-oncall' };
  }
  if (state === 'working') {
    return { active: false, reason: 'bypass-working' };
  }
  if (state === 'off') {
    return { active: true, reason: 'active-off' };
  }
  // state === null → 학생·연구자: 근무 개념 없음 = 상시 학습 문맥
  return { active: true, reason: 'active-study' };
}

/**
 * 커밋(자기 예측)이 유효한가. 공백만이면 무효 → 결과 공개 안 함.
 * 옵션 선택형이면 선택 문자열, 자유 입력형이면 트림 후 비어있지 않아야 함.
 */
export function isCommitValid(commit: string | null | undefined): boolean {
  return typeof commit === 'string' && commit.trim().length > 0;
}

/**
 * 커밋 후 도구 결과와 대조한 보정 판정(교육용, 정답 저장 X — caller 가 결과 요약만 전달).
 * hit = "예측 적중", miss = "놓침"(비난 아닌 학습 신호).
 * committed/actual 은 caller 도메인 값(점수대·감별 등). 정규화 문자열 비교만 수행.
 */
export function calibrationOutcome(
  committed: string,
  actual: string,
): 'hit' | 'miss' {
  return normalize(committed) === normalize(actual) ? 'hit' : 'miss';
}

function normalize(s: string): string {
  return s.trim().toLowerCase();
}
