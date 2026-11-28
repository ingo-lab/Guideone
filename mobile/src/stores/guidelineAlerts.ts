/**
 * GA01 — 가이드라인 업데이트 알림 Zustand Store
 *
 * 상태:
 *   - specialtyFilter: 현재 선택된 분과 필터 (DepartmentCode | 'all')
 *   - readAlertIds: 사용자가 열람한 alert id 목록 (AsyncStorage 퍼시스트)
 *
 * 퍼시스트:
 *   - readAlertIds 만 AsyncStorage 에 저장 (UI 필터 상태는 세션 전용)
 *
 * F250: badge/label 은 명사형 "변경 N건" / "신규" 표현만. 액션 동사 절대 X.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { DepartmentCode } from '@/data/departmentPresets';
import {
  GUIDELINE_CHANGES,
  type GuidelineChange,
} from '@/data/guidelineChanges';
import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type AlertSpecialtyFilter = DepartmentCode | 'all';

export interface GuidelineAlertsState {
  /** 현재 선택된 분과 필터. 'all' = 전체. */
  specialtyFilter: AlertSpecialtyFilter;
  /** 열람된 alert id 집합 (퍼시스트). */
  readAlertIds: string[];

  // ── Actions ────────────────────────────────────────────────────────────────

  /** 분과 필터 변경. */
  setSpecialtyFilter: (filter: AlertSpecialtyFilter) => void;

  /**
   * 특정 alert 를 열람 처리.
   * 이미 읽은 alert 에 대해서는 중복 추가 없음 (idempotent).
   */
  markRead: (alertId: string) => void;

  /** 특정 alert 가 열람됐는지 반환. */
  isRead: (alertId: string) => boolean;

  /**
   * 미열람 alert 개수 반환.
   * specialty 인수 제공 시 해당 department 의 미열람 건수만 반환.
   * 'all' 또는 인수 없을 때는 전체 미열람 건수.
   */
  getUnreadCount: (specialty?: AlertSpecialtyFilter) => number;
}

// ---------------------------------------------------------------------------
// Helper — filter changes by department
// ---------------------------------------------------------------------------

function filterBySpecialty(
  changes: GuidelineChange[],
  filter: AlertSpecialtyFilter,
): GuidelineChange[] {
  if (filter === 'all') return changes;
  return changes.filter((c) => c.department === filter);
}

// ---------------------------------------------------------------------------
// Store (persistent slice: readAlertIds only)
// ---------------------------------------------------------------------------

export const useGuidelineAlertsStore = create<GuidelineAlertsState>()(
  persist(
    (set, get) => ({
      specialtyFilter: 'all',
      readAlertIds: [],

      setSpecialtyFilter: (filter) => set({ specialtyFilter: filter }),

      markRead: (alertId) => {
        set((s) => {
          if (s.readAlertIds.includes(alertId)) return s;
          return { readAlertIds: [...s.readAlertIds, alertId] };
        });
      },

      isRead: (alertId) => get().readAlertIds.includes(alertId),

      getUnreadCount: (specialty) => {
        const { readAlertIds } = get();
        const filter = specialty ?? 'all';
        const relevant = filterBySpecialty(GUIDELINE_CHANGES, filter);
        return relevant.filter((c) => !readAlertIds.includes(c.id)).length;
      },
    }),
    {
      name: 'go.guidelineAlerts.v1',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      // Only persist read state — UI filter resets on each session
      partialize: (s) => ({ readAlertIds: s.readAlertIds }),
      migrate: createMigrator<GuidelineAlertsState>(1, {}, 'go.guidelineAlerts.v1'),
      onRehydrateStorage: createSafeRehydrate<GuidelineAlertsState>(
        'go.guidelineAlerts.v1',
      ),
    },
  ),
);
