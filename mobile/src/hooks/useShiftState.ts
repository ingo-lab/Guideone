/**
 * useShiftState — SS01 글랜스 상태 훅. 당직 모드 + 수동 교정 + 시간 → ShiftGlance.
 * 추가: 본인 ddayEvents 에서 (1) 오늘 당직이면 roster 자동감지(1탭 불필요), (2) 다음 당직 D-count.
 *
 * resolveShiftState(순수)에 스토어 값을 주입. 회귀 0: 'time' source 면 contextOverride=null.
 *
 * (spec: docs/superpowers/specs/2026-06-11-shift-spine-wedge.md §5–6)
 */
import { useMemo } from 'react';

import {
  resolveShiftState,
  type ShiftGlance,
  type ShiftState,
} from '@/features/shiftState/resolveShiftState';
import {
  dutyShiftToday,
  selectNextDuty,
  selectPrevDuty,
  type NextDuty,
  type PrevDuty,
} from '@/features/shiftState/nextDuty';
import { oncallDutyEvents } from '@/features/shiftState/rosterBridge';
import { useAuthStore } from '@/stores/auth';
import { useDdayEventsStore } from '@/stores/ddayEvents';
import { useNightShiftModeStore } from '@/stores/nightShiftMode';
import { todayStr, useOncallStore } from '@/stores/oncall';
import { effectiveManualState, useShiftStateStore } from '@/stores/shiftState';

export interface UseShiftStateResult {
  glance: ShiftGlance;
  setManual: (state: ShiftState | null) => void;
  /** 가장 가까운 미래(오늘 포함) 당직까지 D-count. 없으면 null. */
  nextDuty: NextDuty | null;
  /** 가장 가까운 과거 당직까지 경과일(D+N). 없으면 null. */
  prevDuty: PrevDuty | null;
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
  const dutyEvents = useDdayEventsStore((s) => s.events);
  const oncallEntries = useOncallStore((s) => s.entries);
  // R288 — 당직표 "내 이름" 식별이 있으면 우선, 없으면 displayName 매칭(회귀 안전).
  const myRosterName = useOncallStore((s) => s.myRosterName);
  const displayName = useAuthStore((s) => s.user?.displayName) ?? '';
  const myName = myRosterName ?? displayName;

  // R287 연결성 — 수동 당직 ddayEvents + oncall 당직표(내 이름 매칭)를 스파인 단일 소스로.
  // 회귀 0: oncall 비거나 이름 매칭 0 → allDuties = dutyEvents.
  const allDuties = useMemo(
    () => [...dutyEvents, ...oncallDutyEvents(oncallEntries, myName)],
    [dutyEvents, oncallEntries, myName],
  );

  // 오늘이 본인 '당직' 일정이면 roster='night' → 1탭 없이 자동 oncall.
  // 우선순위(resolveShiftState): manual > roster > nightshift > time.
  const rosterShiftToday = useMemo(
    () => dutyShiftToday(allDuties, now.getTime()),
    [allDuties, now],
  );

  const glance = useMemo(
    () =>
      resolveShiftState({
        segment,
        now,
        nightShiftActive,
        rosterShiftToday,
        manualState: effectiveManualState(manualStateRaw, manualDate, todayStr()),
      }),
    [segment, now, nightShiftActive, rosterShiftToday, manualStateRaw, manualDate],
  );

  const nextDuty = useMemo(() => selectNextDuty(allDuties, now.getTime()), [allDuties, now]);
  const prevDuty = useMemo(() => selectPrevDuty(allDuties, now.getTime()), [allDuties, now]);

  return { glance, setManual, nextDuty, prevDuty };
}
