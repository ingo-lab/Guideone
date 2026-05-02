import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type Lang = 'ko' | 'en';
export type Theme = 'dark' | 'light' | 'system';

export interface SettingsState {
  lang: Lang;
  theme: Theme;
  fontScale: number;
  /** EMR Vision PoC — gated off by default, opt-in only. See SPEC_EMR_VISION.md */
  emrVisionEnabled: boolean;
  setLang: (lang: Lang) => void;
  setTheme: (theme: Theme) => void;
  setFontScale: (fontScale: number) => void;
  setEmrVisionEnabled: (v: boolean) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      lang: 'ko',
      theme: 'light',
      fontScale: 1.0,
      emrVisionEnabled: false,
      setLang: (lang) => set({ lang }),
      setTheme: (theme) => set({ theme }),
      setFontScale: (fontScale) => set({ fontScale }),
      setEmrVisionEnabled: (emrVisionEnabled) => set({ emrVisionEnabled }),
    }),
    {
      name: 'go.settings',
      storage: createJSONStorage(() => AsyncStorage),
      version: 2,
      migrate: (persistedState, _version) => {
        // v1 → v2: emrVisionEnabled 추가. 다른 필드는 그대로.
        const s = (persistedState ?? {}) as Partial<SettingsState>;
        return {
          ...s,
          emrVisionEnabled: s.emrVisionEnabled ?? false,
        } as SettingsState;
      },
    },
  ),
);
