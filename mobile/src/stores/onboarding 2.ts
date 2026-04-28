import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export interface OnboardingState {
  onboardedAt: string | null;
  disclaimerAcceptedAt: string | null;
  markOnboarded: () => void;
  reset: () => void;
}

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set) => ({
      onboardedAt: null,
      disclaimerAcceptedAt: null,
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
    },
  ),
);
