/**
 * shiftStateTools — SS01 "근무 스파인" 의 근무 상태별 도구 큐레이션.
 *
 * 근무 상태(근무·당직·오프)에 맞는 기존 도구 4개를 노출 — wedge 의 "12 유틸 → 스파인"
 * 연결성 payoff ("당직 → 콜 기록·약물·인계·집중 리더"). roleToolsMap(역할 기반)과 직교:
 * 이건 콜 사이클 위치(state) 기반 라우팅. (spec: docs/superpowers/specs/2026-06-11-shift-spine-wedge.md §6)
 *
 * 모든 href 는 실재 라우트 (dead-link 테스트 교차검증):
 *   /call-log · /calc/dosing · /handoff · /checklist-reader · /rounds ·
 *   /checklist · /review-queue · /mnemonics · /calc/ebm-stats · /dday
 *
 * SaMD-safe(F250): 명사형 라벨만 — 액션 동사(처방·투여·권고·시행) 없음.
 * 0-byte: 네비게이션 포인터만, 가이드 본문 0. Pure·typed·immutable.
 */
import type { ShiftState } from '@/features/shiftState/resolveShiftState';

export interface ShiftTool {
  /** Route to push on tap. Must be an existing route. */
  readonly href: string;
  /** 명사형 Korean label (F250-safe). */
  readonly labelKo: string;
  /** English label (data-level i18n — roleToolsMap rail family 패턴). */
  readonly labelEn: string;
  /** 장식용 이모지(a11y 숨김). */
  readonly icon: string;
}

// 카탈로그 — href 당 1 정의(라벨 drift 방지, DRY).
const T_CALL_LOG: ShiftTool = { href: '/call-log', labelKo: '콜 기록', labelEn: 'Call log', icon: '☎️' } as const;
const T_DOSING: ShiftTool = { href: '/calc/dosing', labelKo: '약물 용량', labelEn: 'Drug dosing', icon: '💊' } as const;
const T_HANDOFF: ShiftTool = { href: '/handoff', labelKo: '인계', labelEn: 'Handoff', icon: '🤝' } as const;
const T_FOCUS_READER: ShiftTool = { href: '/checklist-reader', labelKo: '집중 리더', labelEn: 'Focus reader', icon: '👁️' } as const;
const T_ROUNDS: ShiftTool = { href: '/rounds', labelKo: '회진', labelEn: 'Rounds', icon: '🩺' } as const;
const T_CHECKLIST: ShiftTool = { href: '/checklist', labelKo: '체크리스트', labelEn: 'Checklist', icon: '✅' } as const;
const T_REVIEW_QUEUE: ShiftTool = { href: '/review-queue', labelKo: '복습 큐', labelEn: 'Review queue', icon: '🔁' } as const;
const T_MNEMONICS: ShiftTool = { href: '/mnemonics', labelKo: '니모닉', labelEn: 'Mnemonics', icon: '🧠' } as const;
const T_EBM: ShiftTool = { href: '/calc/ebm-stats', labelKo: 'EBM 통계', labelEn: 'EBM stats', icon: '📐' } as const;
const T_DDAY: ShiftTool = { href: '/dday', labelKo: '수련 D-day', labelEn: 'Training D-day', icon: '📅' } as const;

/**
 * 근무 상태 → 도구 4개.
 *   당직(oncall) = 야간 생존 키트(콜·약물·인계·집중 리더)
 *   근무(working) = 주간 워크플로(회진·인계·체크리스트·약물)
 *   오프(off)     = 학습·일정(복습·니모닉·EBM·D-day)
 */
export const SHIFT_STATE_TOOLS: Record<ShiftState, readonly ShiftTool[]> = {
  oncall: [T_CALL_LOG, T_DOSING, T_HANDOFF, T_FOCUS_READER],
  working: [T_ROUNDS, T_HANDOFF, T_CHECKLIST, T_DOSING],
  off: [T_REVIEW_QUEUE, T_MNEMONICS, T_EBM, T_DDAY],
} as const;

/** post-call descent(당직 항적) 도구 — 잔여 closure: 콜·인계·복습·D-day. (R286) */
const POSTCALL_TOOLS: readonly ShiftTool[] = [T_CALL_LOG, T_HANDOFF, T_REVIEW_QUEUE, T_DDAY];

/** 근무 상태(또는 'postcall')의 도구 목록. 방어적: 미지 상태 → 빈 배열. */
export function toolsForShiftState(state: ShiftState | 'postcall'): readonly ShiftTool[] {
  if (state === 'postcall') return POSTCALL_TOOLS;
  return SHIFT_STATE_TOOLS[state] ?? [];
}
