/**
 * shiftState — SS01 "근무 스파인" 의 수동 교정(manual override) 스토어.
 *
 * 사용자가 글랜스에서 1탭으로 오늘 근무 상태를 교정하면 그 값을 그날 하루 보존.
 * 다음 날(= manualDate ≠ 오늘)이 되면 무효 → 자동 추정으로 복귀(stale 방지).
 *
 * PHI 0: 저장값은 'oncall'|'working'|'off' enum + 날짜뿐. 환자 데이터 없음.
 * SaMD 비접촉: 근무 상태는 본인 입력·네비게이션 컨텍스트. 권고 0.
 * 퍼시스트: createJSONStorage + AsyncStorage (ddayEvents/callLog 패턴).
 *
 * 루프 안전: 셀렉터는 primitive(manualState·manualDate) 또는 안정 메서드만 반환.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { ShiftState } from '@/features/shiftState/resolveShiftState';
import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';
import { todayStr } from '@/stores/oncall';

interface ShiftStateStoreState {
  /** 사용자가 마지막으로 설정한 근무 상태. null = 미설정(자동). */
  manualState: ShiftState | null;
  /** 설정한 날짜 'YYYY-MM-DD'. 오늘과 다르면 stale → 무효. */
  manualDate: string | null;
  /** 1탭 교정. null 전달 시 자동 추정으로 복귀. */
  setManual: (state: ShiftState | null) => void;
  /** 콜드스타트 코칭(첫 실행 안내)을 닫았는지. */
  setupHintDismissed: boolean;
  /** 코칭 닫기 — 영구. */
  dismissSetupHint: () => void;
}

export const useShiftStateStore = create<ShiftStateStoreState>()(
  persist(
    (set) => ({
      manualState: null,
      manualDate: null,
      setupHintDismissed: false,
      setManual: (state) =>
        set(
          state === null
            ? { manualState: null, manualDate: null }
            : { manualState: state, manualDate: todayStr() },
        ),
      dismissSetupHint: () => set({ setupHintDismissed: true }),
    }),
    {
      name: 'go.shift-state.v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({
        manualState: s.manualState,
        manualDate: s.manualDate,
        setupHintDismissed: s.setupHintDismissed,
      }),
      // MASTER_HARDENING_PLAN E2b — version + 안전 migrate/rehydrate 표준화.
      // SS01 스파인: state 필드명 절대 변경 금지 — no-op passthrough only.
      version: 1,
      migrate: createMigrator<ShiftStateStoreState>(1, {}, 'go.shift-state.v1'),
      onRehydrateStorage: createSafeRehydrate<ShiftStateStoreState>('go.shift-state.v1'),
    },
  ),
);

/**
 * 오늘 유효한 수동 상태만 반환(어제 것은 무효). 순수 헬퍼 — 훅·테스트에서 재사용.
 */
export function effectiveManualState(
  manualState: ShiftState | null,
  manualDate: string | null,
  today: string,
): ShiftState | null {
  if (!manualState || manualDate !== today) return null;
  return manualState;
}
