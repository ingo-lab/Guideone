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

/** Valid memo lockout durations in minutes (F2). */
export type MemoLockoutMin = 1 | 3 | 5 | 10 | 15;
/** Valid app lockout durations in minutes (F2). */
export type AppLockoutMin = 5 | 15 | 30 | 60;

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
  /**
   * Round 46 — F2 auto-lockout settings.
   * memoLockoutEnabled: toggle memo blur after idle.
   * memoLockoutMin: idle minutes before memo blur (default 5).
   * appLockoutMin: idle minutes before full-app lock (default 30).
   */
  memoLockoutEnabled: boolean;
  memoLockoutMin: MemoLockoutMin;
  appLockoutMin: AppLockoutMin;
  setLang: (lang: Lang) => void;
  setTheme: (theme: Theme) => void;
  setFontScale: (fontScale: number) => void;
  setEmrVisionEnabled: (v: boolean) => void;
  setBodyViewMode: (mode: BodyViewMode) => void;
  setMemoLockoutEnabled: (v: boolean) => void;
  setMemoLockoutMin: (v: MemoLockoutMin) => void;
  setAppLockoutMin: (v: AppLockoutMin) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      lang: 'ko',
      theme: 'light',
      fontScale: 1.0,
      emrVisionEnabled: false,
      bodyViewMode: 'text',
      memoLockoutEnabled: true,
      memoLockoutMin: 5,
      appLockoutMin: 30,
      setLang: (lang) => set({ lang }),
      setTheme: (theme) => set({ theme }),
      setFontScale: (fontScale) => set({ fontScale }),
      setEmrVisionEnabled: (emrVisionEnabled) => set({ emrVisionEnabled }),
      setBodyViewMode: (bodyViewMode) => set({ bodyViewMode }),
      setMemoLockoutEnabled: (memoLockoutEnabled) => set({ memoLockoutEnabled }),
      setMemoLockoutMin: (memoLockoutMin) => set({ memoLockoutMin }),
      setAppLockoutMin: (appLockoutMin) => set({ appLockoutMin }),
    }),
    {
      name: 'go.settings',
      storage: createJSONStorage(() => AsyncStorage),
      version: 4,
      migrate: (persistedState, version) => {
        const s = (persistedState ?? {}) as Partial<SettingsState>;
        // v1 → v2: emrVisionEnabled 추가.
        // v2 → v3: bodyViewMode 추가.
        // v3 → v4: memoLockoutEnabled, memoLockoutMin, appLockoutMin 추가 (F2).
        return {
          ...s,
          emrVisionEnabled: s.emrVisionEnabled ?? false,
          bodyViewMode: s.bodyViewMode ?? 'text',
          memoLockoutEnabled: s.memoLockoutEnabled ?? true,
          memoLockoutMin: s.memoLockoutMin ?? 5,
          appLockoutMin: s.appLockoutMin ?? 30,
        } as SettingsState;
      },
    },
  ),
);
