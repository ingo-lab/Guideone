/**
 * customChecklists/model.ts — "내 체크리스트" 순수 모델 + 헬퍼.
 *
 * 사용자가 자기 말로 만드는 재사용 가능한 체크리스트(시술 준비·인수인계·병동 루틴).
 * React / store / navigation import 없음 → 단위 테스트 가능한 순수 로직.
 *
 * 설계 경계 (SaMD 비접촉):
 *   - 앱은 임상 단계를 생성·권고하지 않는다. 순수 CRUD + 표시.
 *   - 모든 단계 라벨·제목은 사용자가 직접 입력한 자기 콘텐츠.
 *   - 앱이 제공하는 UI 문자열은 명사형(만들기/단계/추가/실행/저장/삭제).
 *
 * PHI 0:
 *   - 제목·단계 라벨은 user-generated → 추가/수정 시 looksLikePhi 로 가드.
 *   - PHI 감지 시 거부(no-op + 신호) → 해당 텍스트는 절대 저장하지 않음.
 *
 * 모든 함수는: 순수(부수효과 없음) · 입력 불변(새 객체/배열 반환) · 방어적.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/** 체크리스트 한 단계 — 사용자가 입력한 라벨만 보유(PHI 0). */
export interface CustomChecklistStep {
  id: string;
  labelKo: string;
}

/** 사용자가 만든 재사용 체크리스트. */
export interface CustomChecklist {
  id: string;
  titleKo: string;
  steps: CustomChecklistStep[];
  createdAt: number;
  updatedAt: number;
}

/** 단계 이동 방향. */
export type MoveDir = 'up' | 'down';

// ---------------------------------------------------------------------------
// Caps (상한) — 무한 증가 방어
// ---------------------------------------------------------------------------

/** 보유 가능한 체크리스트 최대 개수. 초과 시 create no-op. */
export const MAX_CHECKLISTS = 50;
/** 체크리스트 1개당 최대 단계 수. 초과 시 addStep no-op. */
export const MAX_STEPS_PER_CHECKLIST = 100;
/** 제목·단계 라벨 최대 길이(문자). */
export const MAX_LABEL_LEN = 200;

// ---------------------------------------------------------------------------
// ID generation (UUID dep 없이) — caseNotes.newCaseNoteId 패턴 미러
// ---------------------------------------------------------------------------

/** 체크리스트 id 생성기. */
export function newChecklistId(): string {
  return `cl_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

/** 단계 id 생성기. */
export function newStepId(): string {
  return `st_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

// ---------------------------------------------------------------------------
// Validation / normalization (pure)
// ---------------------------------------------------------------------------

/**
 * 입력 텍스트를 trim 후 길이 상한으로 자른다.
 * 비문자열 → 빈 문자열.
 */
export function normalizeLabel(text: unknown): string {
  if (typeof text !== 'string') return '';
  return text.trim().slice(0, MAX_LABEL_LEN);
}

/** trim 후 비어 있지 않은지(저장 가치가 있는 텍스트인지). */
export function isMeaningful(text: unknown): boolean {
  return normalizeLabel(text).length > 0;
}

// ---------------------------------------------------------------------------
// Reorder (pure, immutable, defensive)
// ---------------------------------------------------------------------------

/**
 * 배열에서 stepId 위치를 한 칸 위/아래로 이동한 새 배열을 반환.
 *
 * 방어적:
 *   - stepId 가 없으면 입력의 안전한 복제를 반환(불변 계약 유지).
 *   - 경계(맨 위에서 up / 맨 아래에서 down)면 복제를 반환(이동 불가).
 *   - 입력 배열은 절대 변경하지 않음(새 배열 생성).
 */
export function moveStepInArray<T extends { id: string }>(
  steps: ReadonlyArray<T>,
  stepId: string,
  dir: MoveDir,
): T[] {
  const arr = steps.slice();
  const idx = arr.findIndex((s) => s.id === stepId);
  if (idx === -1) return arr; // 못 찾으면 안전한 복제 반환

  const swapWith = dir === 'up' ? idx - 1 : idx + 1;
  if (swapWith < 0 || swapWith >= arr.length) {
    return arr; // 경계 — 이동 불가. 복제 반환.
  }
  // immutable swap (입력 배열 미변경, arr 은 이미 복제본)
  const tmp = arr[idx];
  arr[idx] = arr[swapWith];
  arr[swapWith] = tmp;
  return arr;
}
