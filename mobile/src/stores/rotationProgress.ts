/**
 * Round 196 — DR02 로테이션 퀵스타트 진행 스토어
 *
 * AsyncStorage persist — 완료 표시는 앱 재시작 후에도 유지.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';

// ---------------------------------------------------------------------------
// State / Actions
// ---------------------------------------------------------------------------

interface RotationProgressState {
  /** 퀵스타트를 완료 표시한 분과 코드 목록 */
  completedDepartments: string[];
  /** 마지막으로 열람한 분과 코드 */
  lastViewedDepartment: string | null;

  /** 분과 완료 표시 */
  markCompleted: (dept: string) => void;
  /** 분과 완료 여부 확인 */
  isCompleted: (dept: string) => boolean;
  /** 마지막 열람 분과 기록 */
  recordView: (dept: string) => void;
  /** 완료 기록 초기화 */
  resetAll: () => void;
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export const useRotationProgressStore = create<RotationProgressState>()(
  persist(
    (set, get) => ({
      completedDepartments: [],
      lastViewedDepartment: null,

      markCompleted: (dept) =>
        set((state) => ({
          completedDepartments: state.completedDepartments.includes(dept)
            ? state.completedDepartments
            : [...state.completedDepartments, dept],
        })),

      isCompleted: (dept) => get().completedDepartments.includes(dept),

      recordView: (dept) =>
        set({ lastViewedDepartment: dept }),

      resetAll: () =>
        set({ completedDepartments: [], lastViewedDepartment: null }),
    }),
    {
      name: 'rotation-progress-v1',
      storage: createJSONStorage(() => AsyncStorage),
      // MASTER_HARDENING_PLAN E2b — version + 안전 migrate/rehydrate 표준화.
      // 기존 무버전 데이터(version 0)는 passthrough 로 보존(유실 0).
      version: 1,
      migrate: createMigrator<RotationProgressState>(1, {}, 'rotation-progress-v1'),
      onRehydrateStorage: createSafeRehydrate<RotationProgressState>(
        'rotation-progress-v1',
      ),
    },
  ),
);
