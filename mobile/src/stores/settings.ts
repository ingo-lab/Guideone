import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import {
  DEFAULT_PRESET,
  type DisplayStatusPresetId,
} from '@/data/displayStatusPresets';

export type Lang = 'ko' | 'en';
export type Theme = 'dark' | 'light' | 'system';
/**
 * Guideline body view mode.
 *   'text'  — structured section accordion (default)
 *   'pdf'   — PDF.js canvas viewer (Tier 1 + has-PDF only)
 *   'split' — side-by-side text / PDF (wide screens only)
 */
export type BodyViewMode = 'text' | 'pdf' | 'split';

/**
 * Round 47 — Pattern C reading mode.
 *   'normal'  — standard layout with all sidebars visible (default)
 *   'reading' — full-screen distraction-free mode: hides community notes,
 *               research section, and metadata; widens body; larger font.
 */
export type BodyReadingMode = 'normal' | 'reading';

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
  /**
   * Round 47 — Pattern C reading mode.
   * Persisted so users land in the mode they last chose.
   */
  bodyReadingMode: BodyReadingMode;
  /**
   * Round 47 — Font size multiplier within reading mode.
   * Base is 1.0 (same as system font scale). Reading mode default 1.2.
   * Adjustable with +/- buttons in the reading chip.
   * Range 0.8 – 2.0.
   */
  readingFontScale: number;
  /**
   * Round 48 — Pattern E AI summary opt-in.
   * When enabled (and Anthropic API key set), the guideline detail screen
   * surfaces the AiSummaryCard above the body. Default off — user must
   * acknowledge cost + hallucination disclaimer before enabling.
   * See docs/SPEC_AI_SUMMARY.md.
   */
  aiSummaryEnabled: boolean;
  /**
   * Round 152 — 회진 모드 시작 호실.
   *
   * Phase-0 의 자동 호실 할당 (`601호, 602호, ...`) 첫 번째 호실 번호.
   * 사용자가 자기 병동 (예: 5층 5번 wing → '505') 에 맞게 변경 가능.
   * 빈 문자열 / 비숫자는 UI 단에서 '601' 로 fallback.
   *
   * 사용자 보고: "왜 601호부터 무조건 시작하는지 이것도 설정해둘 수 있도록 해주고"
   */
  roundsStartingRoom: string;
  /**
   * Round 160 — 회진 모드 displayStatus preset.
   *
   * 분야별 분류 체계 선택:
   *   'general'  — 신환/TODO/중환자/퇴원 (일반 병동 기본값)
   *   'er'       — ESI 1-5 (응급실)
   *   'surgery'  — pre-op/OR/POD 1-3/퇴원 준비 (외과)
   *   'dialysis' — HD day 1/2/3/MWF/TTS/비투석 (신장·투석)
   *
   * 페르소나 보고: ER 인턴 / R2 신장 / R4 외과 모두 일반 4-chip 이 자기 분야와
   * 맞지 않는다고 보고. RoundsPatient.displayStatus: string 은 변경 없음.
   */
  roundsPreset: DisplayStatusPresetId;
  /**
   * F340 / R178 — Bookmarks screen view mode.
   *   'list' — default list view (BookmarkRow)
   *   'grid' — 1/3-column grid "외래 5분 quick-card" view (BookmarkGridCard)
   * Persisted so the user's last choice is remembered across sessions.
   */
  bookmarksViewMode: 'list' | 'grid';
  /**
   * Round 183 — 회진 타이머 목표 (분/환자).
   *
   * RoundsTimerDisplay 의 페이스 미터 기준값.
   * 유효 범위: 1–30분. Default 5분/환자.
   */
  roundsTimerTargetMinPerPatient: number;
  /**
   * R195 Phase B.5 — 외래 카드 표시 방식.
   *
   * 'sheet'      — bottom-sheet (기본값, 검색 결과 context 유지)
   * 'fullscreen' — 풀스크린 modal (노년/가독성 우선 페르소나 선호)
   *
   * query param ?mode=fullscreen 이 최우선; 미지정 시 이 설정 사용.
   */
  opdCardMode: 'sheet' | 'fullscreen';
  setLang: (lang: Lang) => void;
  setTheme: (theme: Theme) => void;
  setFontScale: (fontScale: number) => void;
  setEmrVisionEnabled: (v: boolean) => void;
  setBodyViewMode: (mode: BodyViewMode) => void;
  setMemoLockoutEnabled: (v: boolean) => void;
  setMemoLockoutMin: (v: MemoLockoutMin) => void;
  setAppLockoutMin: (v: AppLockoutMin) => void;
  setBodyReadingMode: (mode: BodyReadingMode) => void;
  setReadingFontScale: (scale: number) => void;
  setAiSummaryEnabled: (v: boolean) => void;
  setRoundsStartingRoom: (v: string) => void;
  setRoundsPreset: (id: DisplayStatusPresetId) => void;
  setBookmarksViewMode: (mode: 'list' | 'grid') => void;
  setRoundsTimerTargetMinPerPatient: (v: number) => void;
  setOpdCardMode: (mode: 'sheet' | 'fullscreen') => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      lang: 'ko',
      theme: 'light',
      fontScale: 1.0,
      emrVisionEnabled: false,
      // Round 53c — 'text' → 'pdf' (사용자 요청 "PDF 먼저 텍스트 나중").
      // 진짜 진료지침 = PDF 원본. 텍스트는 OCR/CMap 한계로 보조용.
      bodyViewMode: 'pdf',
      memoLockoutEnabled: true,
      memoLockoutMin: 5,
      appLockoutMin: 30,
      bodyReadingMode: 'normal',
      readingFontScale: 1.2,
      aiSummaryEnabled: false,
      roundsStartingRoom: '601',
      roundsPreset: DEFAULT_PRESET,
      bookmarksViewMode: 'list',
      roundsTimerTargetMinPerPatient: 5,
      opdCardMode: 'sheet',
      setLang: (lang) => set({ lang }),
      setTheme: (theme) => set({ theme }),
      setFontScale: (fontScale) => set({ fontScale }),
      setEmrVisionEnabled: (emrVisionEnabled) => set({ emrVisionEnabled }),
      setBodyViewMode: (bodyViewMode) => set({ bodyViewMode }),
      setMemoLockoutEnabled: (memoLockoutEnabled) => set({ memoLockoutEnabled }),
      setMemoLockoutMin: (memoLockoutMin) => set({ memoLockoutMin }),
      setAppLockoutMin: (appLockoutMin) => set({ appLockoutMin }),
      setBodyReadingMode: (bodyReadingMode) => set({ bodyReadingMode }),
      setReadingFontScale: (readingFontScale) =>
        set({ readingFontScale: Math.min(2.0, Math.max(0.8, readingFontScale)) }),
      setAiSummaryEnabled: (aiSummaryEnabled) => set({ aiSummaryEnabled }),
      setRoundsStartingRoom: (v) => {
        // sanitize: numeric only, fallback to '601' on invalid input
        const cleaned = (v ?? '').trim();
        const isNumeric = /^\d+$/.test(cleaned);
        set({ roundsStartingRoom: isNumeric ? cleaned : '601' });
      },
      setRoundsPreset: (roundsPreset) => set({ roundsPreset }),
      setBookmarksViewMode: (bookmarksViewMode) => set({ bookmarksViewMode }),
      setRoundsTimerTargetMinPerPatient: (v) => {
        const clamped = Math.max(1, Math.min(30, Math.round(v)));
        set({ roundsTimerTargetMinPerPatient: clamped });
      },
      setOpdCardMode: (opdCardMode) => set({ opdCardMode }),
    }),
    {
      name: 'go.settings',
      storage: createJSONStorage(() => AsyncStorage),
      version: 11,
      migrate: (persistedState, _version) => {
        const s = (persistedState ?? {}) as Partial<SettingsState>;
        // v1 → v2: emrVisionEnabled 추가.
        // v2 → v3: bodyViewMode 추가.
        // v3 → v4: memoLockoutEnabled, memoLockoutMin, appLockoutMin 추가 (F2).
        // v4 → v5: bodyReadingMode, readingFontScale 추가 (Round 47 Pattern C).
        // v5 → v6: aiSummaryEnabled 추가 (Round 48 Pattern E LLM smart summary).
        // v6 → v7: roundsStartingRoom 추가 (R152, default '601').
        // v7 → v8: roundsPreset 추가 (R160, default 'general').
        // v8 → v9: bookmarksViewMode 추가 (R178, default 'list').
        // v9 → v10: roundsTimerTargetMinPerPatient 추가 (R183, default 5).
        // v10 → v11: opdCardMode 추가 (R195 Phase B.5, default 'sheet').
        return {
          ...s,
          emrVisionEnabled: s.emrVisionEnabled ?? false,
          bodyViewMode: s.bodyViewMode ?? 'pdf',
          memoLockoutEnabled: s.memoLockoutEnabled ?? true,
          memoLockoutMin: s.memoLockoutMin ?? 5,
          appLockoutMin: s.appLockoutMin ?? 30,
          bodyReadingMode: s.bodyReadingMode ?? 'normal',
          readingFontScale: s.readingFontScale ?? 1.2,
          aiSummaryEnabled: s.aiSummaryEnabled ?? false,
          roundsStartingRoom: s.roundsStartingRoom ?? '601',
          roundsPreset: s.roundsPreset ?? DEFAULT_PRESET,
          bookmarksViewMode: s.bookmarksViewMode ?? 'list',
          roundsTimerTargetMinPerPatient: s.roundsTimerTargetMinPerPatient ?? 5,
          opdCardMode: (s as Partial<SettingsState>).opdCardMode ?? 'sheet',
        } as SettingsState;
      },
    },
  ),
);
