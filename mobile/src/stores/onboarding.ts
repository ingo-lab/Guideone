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
  setHasHydrated: (v: boolean) => void;
  markOnboarded: () => void;
  reset: () => void;
}

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set) => ({
      onboardedAt: null,
      disclaimerAcceptedAt: null,
      _hasHydrated: false,
      setHasHydrated: (v) => set({ _hasHydrated: v }),
      markOnboarded: () => {
        const now = new Date().toISOString();
        set({ onboardedAt: now, disclaimerAcceptedAt: now });
      },
      reset: () => set({ onboardedAt: null, disclaimerAcceptedAt: null }),
    }),
    {
      name: 'go.onboarding',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
