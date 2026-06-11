/**
 * useShiftState — SS01 글랜스 상태 훅. 당직 모드 + 수동 교정 + 시간 → ShiftGlance.
 *
 * resolveShiftState(순수)에 스토어 값을 주입. 회귀 0: 'time' source 면 contextOverride=null.
 * 당직표 roster 자동감지("나")는 미래 phase — 현재 입력은 nightShiftMode + manual + time.
 *
 * (spec: docs/superpowers/specs/2026-06-11-shift-spine-wedge.md §5)
 */
import { useMemo } from 'react';

import {
  resolveShiftState,
  type ShiftGlance,
  type ShiftState,
} from '@/features/shiftState/resolveShiftState';
import { useAuthStore } from '@/stores/auth';
import { useNightShiftModeStore } from '@/stores/nightShiftMode';
import { todayStr } from '@/stores/oncall';
import { effectiveManualState, useShiftStateStore } from '@/stores/shiftState';

export interface UseShiftStateResult {
  glance: ShiftGlance;
  setManual: (state: ShiftState | null) => void;
}

/**
 * @param now 테스트·렌더 안정화용 주입. 기본 현재 시각.
 */
export function useShiftState(now: Date = new Date()): UseShiftStateResult {
  const segment = useAuthStore((s) => s.user?.segment) ?? 'intern';
  const nightShiftActive = useNightShiftModeStore((s) => s.isActive);
  const manualStateRaw = useShiftStateStore((s) => s.manualState);
  const manualDate = useShiftStateStore((s) => s.manualDate);
  const setManual = useShiftStateStore((s) => s.setManual);

  const glance = useMemo(
    () =>
      resolveShiftState({
        segment,
        now,
        nightShiftActive,
        manualState: effectiveManualState(manualStateRaw, manualDate, todayStr()),
      }),
    [segment, now, nightShiftActive, manualStateRaw, manualDate],
  );

  return { glance, setManual };
}
