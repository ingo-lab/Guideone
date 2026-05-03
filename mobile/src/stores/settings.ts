import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type Lang = 'ko' | 'en';
export type Theme = 'dark' | 'light' | 'system';
/**
 * Guideline body view mode.
 *   'text'  — structured section accordion (default)
 *   'pdf'   — PDF.js canvas viewer (Tier 1 + has-PDF only)
 *   'split' — side-by-side text / PDF (wide screens only)
 */
export type BodyViewMode = 'text' | 'pdf' | 'split';

export interface SettingsState {
  lang: Lang;
  theme: Theme;
  fontScale: number;
  /** EMR Vision PoC — gated off by default, opt-in only. See SPEC_EMR_VISION.md */
  emrVisionEnabled: boolean;
  /**
   * Round 44 — Preferred guideline body view mode.
   * Persisted so the user's last choice is remembered across sessions.
   */
  bodyViewMode: BodyViewMode;
  setLang: (lang: Lang) => void;
  setTheme: (theme: Theme) => void;
  setFontScale: (fontScale: number) => void;
  setEmrVisionEnabled: (v: boolean) => void;
  setBodyViewMode: (mode: BodyViewMode) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      lang: 'ko',
      theme: 'light',
      fontScale: 1.0,
      emrVisionEnabled: false,
      bodyViewMode: 'text',
      setLang: (lang) => set({ lang }),
      setTheme: (theme) => set({ theme }),
      setFontScale: (fontScale) => set({ fontScale }),
      setEmrVisionEnabled: (emrVisionEnabled) => set({ emrVisionEnabled }),
      setBodyViewMode: (bodyViewMode) => set({ bodyViewMode }),
    }),
    {
      name: 'go.settings',
      storage: createJSONStorage(() => AsyncStorage),
      version: 3,
      migrate: (persistedState, version) => {
        const s = (persistedState ?? {}) as Partial<SettingsState>;
        // v1 → v2: emrVisionEnabled 추가.
        // v2 → v3: bodyViewMode 추가.
        return {
          ...s,
          emrVisionEnabled: s.emrVisionEnabled ?? false,
          bodyViewMode: s.bodyViewMode ?? 'text',
        } as SettingsState;
      },
    },
  ),
);
