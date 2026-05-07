import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export interface OnboardingState {
  onboardedAt: string | null;
  disclaimerAcceptedAt: string | null;
  /**
   * False until AsyncStorage rehydrates the persisted state into the store.
   * Routing gates (e.g. app/index.tsx) MUST wait for this before deciding
   * onboarded vs not — otherwise onboarded users flash the onboarding modal
   * on every cold start.
   */
  _hasHydrated: boolean;
  /**
   * Guest mode — user tapped "먼저 둘러보기" and skipped the full consent
   * flow. Read-only features (search, calculators, insurance lookup) are
   * available; write features (notes, community posts) require sign-up.
   * Persisted so the guest session survives app restarts until the user
   * completes onboarding or clears storage.
   */
  isGuest: boolean;
  setHasHydrated: (v: boolean) => void;
  markOnboarded: () => void;
  /** Activate guest mode — skips onboarding, lands on main tabs. */
  enterGuestMode: () => void;
  /** Deactivate guest mode — used when user later completes sign-up. */
  exitGuestMode: () => void;
  reset: () => void;
}

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set) => ({
      onboardedAt: null,
      disclaimerAcceptedAt: null,
      isGuest: false,
      _hasHydrated: false,
      setHasHydrated: (v) => set({ _hasHydrated: v }),
      markOnboarded: () => {
        const now = new Date().toISOString();
        set({ onboardedAt: now, disclaimerAcceptedAt: now, isGuest: false });
      },
      enterGuestMode: () => set({ isGuest: true }),
      exitGuestMode: () => set({ isGuest: false }),
      reset: () => set({ onboardedAt: null, disclaimerAcceptedAt: null, isGuest: false }),
    }),
    {
      name: 'go.onboarding',
      storage: createJSONStorage(() => AsyncStorage),
      version: 2,
      migrate: (persisted, version) => {
        // v1 → v2: add isGuest field
        const state = persisted as Partial<OnboardingState>;
        if (version < 2) {
          return { ...state, isGuest: false };
        }
        return state;
      },
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
