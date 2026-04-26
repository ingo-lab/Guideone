import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type Lang = 'ko' | 'en';
export type Theme = 'dark' | 'light' | 'system';

export interface SettingsState {
  lang: Lang;
  theme: Theme;
  fontScale: number;
  setLang: (lang: Lang) => void;
  setTheme: (theme: Theme) => void;
  setFontScale: (fontScale: number) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      lang: 'ko',
      theme: 'light',
      fontScale: 1.0,
      setLang: (lang) => set({ lang }),
      setTheme: (theme) => set({ theme }),
      setFontScale: (fontScale) => set({ fontScale }),
    }),
    {
      name: 'go.settings',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
    },
  ),
);
