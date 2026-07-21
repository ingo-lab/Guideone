/**
 * Tutorial store — coach-mark overlay state.
 *
 * Persists to secureStorage so "튜토리얼 다시 보기" (reset) works correctly
 * across app restarts. Never persists to plain AsyncStorage.
 *
 * 6-step flow:
 *   0 — 검색바        (home)
 *   1 — 회진 모드      (home)
 *   2 — 가이드라인 탭
 *   3 — 메모/팔로업    (notes tab)
 *   4 — 내 정보        (profile tab)
 *   5 — 의국 프로토콜  (profile tab)
 *
 * Lifecycle:
 *   - startTutorial()  → currentStep = 0, show first coach mark
 *   - nextStep()       → currentStep++, or complete (currentStep = null) at step 4
 *   - skipTutorial()   → currentStep = null, hasSeenInitial = true
 *   - resetTutorial()  → clears completedSteps + hasSeenInitial, startTutorial()
 */

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';
import { secureStorage } from '@/lib/secureStorage';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

export const TUTORIAL_STEPS = [
  'home-search',
  'home-rounds',
  'guidelines-tab',
  'notes-tab',
  'profile-tab',
  'hospital-protocols',
] as const;

export type TutorialStepId = typeof TUTORIAL_STEPS[number];

export const TUTORIAL_STEP_COUNT = TUTORIAL_STEPS.length;

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface TutorialState {
  /** Whether the user has seen (or dismissed) the initial tutorial. */
  hasSeenInitial: boolean;
  /**
   * Index into TUTORIAL_STEPS while a tutorial is active.
   * null = not currently showing.
   */
  currentStep: number | null;
  /** Step IDs that have been completed (reached, not necessarily dismissed). */
  completedSteps: TutorialStepId[];

  // --- actions ---
  startTutorial: () => void;
  nextStep: () => void;
  skipTutorial: () => void;
  /**
   * Reset tutorial so it will show again from step 0.
   * Used by "앱 사용 가이드" in Profile > 도움말.
   */
  resetTutorial: () => void;
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export const useTutorialStore = create<TutorialState>()(
  persist(
    (set, get) => ({
      hasSeenInitial: false,
      currentStep: null,
      completedSteps: [],

      startTutorial: () => {
        set({ currentStep: 0 });
      },

      nextStep: () => {
        const { currentStep, completedSteps } = get();
        if (currentStep === null) return;

        // Mark current step as completed
        const stepId = TUTORIAL_STEPS[currentStep];
        const already = completedSteps.includes(stepId);
        const updated = already ? completedSteps : [...completedSteps, stepId];

        const nextIdx = currentStep + 1;
        if (nextIdx >= TUTORIAL_STEP_COUNT) {
          // All steps done
          set({
            currentStep: null,
            hasSeenInitial: true,
            completedSteps: updated,
          });
        } else {
          set({ currentStep: nextIdx, completedSteps: updated });
        }
      },

      skipTutorial: () => {
        set({ currentStep: null, hasSeenInitial: true });
      },

      resetTutorial: () => {
        set({ hasSeenInitial: false, currentStep: null, completedSteps: [] });
      },
    }),
    {
      name: 'go.tutorial',
      storage: createJSONStorage(() => secureStorage),
      version: 1,
      migrate: createMigrator<TutorialState>(1, {}, 'go.tutorial'),
      onRehydrateStorage: createSafeRehydrate<TutorialState>('go.tutorial'),
    },
  ),
);
