/**
 * checklistReader/readerState.ts — 집중 리더(Hands-free Checklist Reader) 순수 상태.
 *
 * 기존 체크리스트 데이터를 한 단계씩 "읽기 전용"으로 보여주는 karaoke-style 리더의
 * 순수 로직. React / store / navigation import 없음 → 단위 테스트 가능.
 *
 * 설계 경계 (SaMD 비접촉):
 *   - 본 모듈은 이미 존재하는 체크리스트 step 라벨을 인덱싱·순회만 한다.
 *   - 임상 권고·진단·auto-advance(타이머) 없음. index 이동은 호출자(수동 탭)만.
 *   - F250: 어떤 문자열 리터럴도 생성하지 않음(데이터 라벨 그대로 통과) + 명사형 보조.
 *   - PHI 0: 일반 체크리스트 step 텍스트(labelKo/detailKo)만 다룸.
 *
 * 모든 함수는:
 *   - 순수(부수효과 없음) · 입력 불변(읽기만, 새 객체/배열 반환)
 *   - 방어적(빈/음수/범위 밖 입력 → 안전한 clamp / 빈 배열)
 */

import type { CustomChecklistStep } from '@/features/customChecklists/model';
import type { HandoffTemplate, HandoffSection } from '@/data/handoffChecklists';
import type { CheckListItem } from '@/features/rounds/types';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/**
 * 리더가 한 화면에 보여주는 단일 단계.
 * 기존 체크리스트 항목에서 추출한 읽기 전용 표시 데이터.
 */
export interface ReaderStep {
  /** 단계 본문 라벨 (한글). 기존 체크리스트 항목의 labelKo 그대로. */
  labelKo: string;
  /** 선택: 보조 설명 (한글). 작은 글씨로 표시. */
  detailKo?: string;
}

// ---------------------------------------------------------------------------
// Index navigation (pure, defensive)
// ---------------------------------------------------------------------------

/**
 * 현재 인덱스를 [0, total-1] 범위로 안전하게 clamp.
 * total<=0 이거나 i 가 비유한수면 0 반환.
 */
export function clampIndex(i: number, total: number): number {
  if (!Number.isFinite(i) || !Number.isFinite(total) || total <= 0) return 0;
  const floored = Math.floor(i);
  if (floored < 0) return 0;
  if (floored > total - 1) return total - 1;
  return floored;
}

/**
 * 다음 단계 인덱스. 마지막 단계에서는 더 이상 진행하지 않고 마지막에 머문다
 * (loop X — 읽기 보조 도구이므로 끝에서 "완료" 상태로 정지).
 */
export function nextIndex(i: number, total: number): number {
  const cur = clampIndex(i, total);
  if (total <= 0) return 0;
  return cur >= total - 1 ? total - 1 : cur + 1;
}

/**
 * 이전 단계 인덱스. 첫 단계에서는 0 유지.
 * total 을 받지 않아도 안전하도록 음수만 방어.
 */
export function prevIndex(i: number): number {
  if (!Number.isFinite(i)) return 0;
  const floored = Math.floor(i);
  return floored <= 0 ? 0 : floored - 1;
}

/**
 * 진행률 0..1. 마지막 단계(i = total-1)에서 1.
 * total<=1 이면 1(단일/빈 단계 = 완료 취급) — 진행바가 비어 보이지 않게.
 */
export function progress(i: number, total: number): number {
  if (!Number.isFinite(total) || total <= 1) return total <= 0 ? 0 : 1;
  const cur = clampIndex(i, total);
  return cur / (total - 1);
}

/** 현재 인덱스가 마지막 단계인지. 빈 목록(total<=0)은 false. */
export function isLastStep(i: number, total: number): boolean {
  if (!Number.isFinite(total) || total <= 0) return false;
  return clampIndex(i, total) >= total - 1;
}

/**
 * 두 인덱스 사이의 이동이 "앞으로 한 단계 진행"인지 판정.
 * 집중 리더의 탭(goNext)이 한 단계 전진할 때만 되돌리기 affordance 를 노출하기 위함.
 *
 * 의도:
 *   - 사고성 탭(장갑 손 스침)으로 안전 단계가 경고 없이 넘어가는 것을 방어 →
 *     전진했을 때만 "방금 이동 · 되돌리기" 바를 띄운다.
 *   - 뒤로 가기(이전)·처음으로·제자리(마지막에서 더 못 감)는 affordance 불필요.
 *
 * 비유한수 입력은 안전하게 false.
 */
export function isForwardAdvance(from: number, to: number): boolean {
  if (!Number.isFinite(from) || !Number.isFinite(to)) return false;
  return Math.floor(to) > Math.floor(from);
}

// ---------------------------------------------------------------------------
// Adapters: existing checklist data → ReaderStep[]
// ---------------------------------------------------------------------------

/**
 * 빈 라벨을 거르고 trim. 내부 헬퍼.
 * labelKo 가 비어 있으면 해당 단계는 제외(방어적).
 */
function toStep(labelKo: unknown, detailKo?: unknown): ReaderStep | null {
  if (typeof labelKo !== 'string') return null;
  const label = labelKo.trim();
  if (label.length === 0) return null;
  const detail = typeof detailKo === 'string' ? detailKo.trim() : '';
  return detail.length > 0 ? { labelKo: label, detailKo: detail } : { labelKo: label };
}

/**
 * Rounds CheckListItem[] (또는 labelKo 만 가진 유사 배열) → ReaderStep[].
 * category 는 보조 설명으로 노출하지 않음(명사형 의미만, 표시 단순화).
 * null/undefined/빈 배열 → 빈 배열.
 */
export function toReaderStepsFromCheckList(
  items: ReadonlyArray<Pick<CheckListItem, 'labelKo'>> | null | undefined,
): ReaderStep[] {
  if (!Array.isArray(items)) return [];
  const out: ReaderStep[] = [];
  for (const item of items) {
    const step = toStep(item?.labelKo);
    if (step) out.push(step);
  }
  return out;
}

/**
 * "내 체크리스트"(사용자 제작) steps → ReaderStep[].
 * CustomChecklistStep[] (또는 labelKo 만 가진 유사 배열) → ReaderStep[].
 * 단계 라벨은 사용자가 직접 입력한 자기 콘텐츠(detail 없음) → labelKo 만 매핑.
 * null/undefined/빈 배열 → 빈 배열. 빈 라벨은 제외(방어적).
 */
export function toReaderStepsFromCustom(
  steps: ReadonlyArray<Pick<CustomChecklistStep, 'labelKo'>> | null | undefined,
): ReaderStep[] {
  if (!Array.isArray(steps)) return [];
  const out: ReaderStep[] = [];
  for (const step of steps) {
    const reader = toStep(step?.labelKo);
    if (reader) out.push(reader);
  }
  return out;
}

/**
 * Handoff 템플릿 → ReaderStep[].
 * 모든 section 의 items 를 순서대로 평탄화. section 제목은 단계로 만들지 않고
 * 각 item 의 labelKo(본문) + descriptionKo(보조)만 사용.
 * null/잘못된 모양 → 빈 배열.
 */
export function toReaderStepsFromHandoff(
  template: Pick<HandoffTemplate, 'sections'> | null | undefined,
): ReaderStep[] {
  const sections = template?.sections;
  if (!Array.isArray(sections)) return [];
  const out: ReaderStep[] = [];
  for (const section of sections as ReadonlyArray<HandoffSection>) {
    const items = section?.items;
    if (!Array.isArray(items)) continue;
    for (const item of items) {
      const step = toStep(item?.labelKo, item?.descriptionKo);
      if (step) out.push(step);
    }
  }
  return out;
}
