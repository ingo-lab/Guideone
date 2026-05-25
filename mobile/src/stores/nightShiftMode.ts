/**
 * Round 196 — DR01 당직 모드 스토어
 *
 * 메모리 전용 (no persist) — 당직 세션은 앱 재시작 시 리셋.
 */

import { create } from 'zustand';

import { type NightShiftDeptCode } from '@/data/nightShiftMode';

// ---------------------------------------------------------------------------
// State / Actions
// ---------------------------------------------------------------------------

interface NightShiftModeState {
  /** 당직 모드 활성화 여부 */
  isActive: boolean;
  /** 현재 선택된 분과 코드 */
  selectedDepartment: NightShiftDeptCode;
  /** 모드 활성화 시각 (Unix ms). null = 비활성 */
  activeSince: number | null;

  /** 당직 모드 활성화 */
  activate: (dept: NightShiftDeptCode) => void;
  /** 당직 모드 비활성화 */
  deactivate: () => void;
  /** 분과 변경 (이미 활성화된 상태에서도 가능) */
  setDepartment: (dept: NightShiftDeptCode) => void;
}

// ---------------------------------------------------------------------------
// Store (no persist — intentional)
// ---------------------------------------------------------------------------

export const useNightShiftModeStore = create<NightShiftModeState>((set) => ({
  isActive: false,
  selectedDepartment: 'im',
  activeSince: null,

  activate: (dept) =>
    set({
      isActive: true,
      selectedDepartment: dept,
      activeSince: Date.now(),
    }),

  deactivate: () =>
    set({
      isActive: false,
      activeSince: null,
    }),

  setDepartment: (dept) =>
    set((state) => ({
      selectedDepartment: dept,
      activeSince: state.isActive ? state.activeSince : null,
    })),
}));
