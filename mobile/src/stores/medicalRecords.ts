/**
 * MS02 — 의무기록 작성 가이드 Zustand Store
 *
 * 상태:
 *   - favoriteTemplates: 즐겨찾기한 기록 템플릿 id 목록 (AsyncStorage 퍼시스트)
 *   - favoriteAbbrevs: 즐겨찾기한 약어 목록 (AsyncStorage 퍼시스트)
 *
 * 퍼시스트:
 *   - favoriteTemplates / favoriteAbbrevs 만 AsyncStorage 에 저장.
 *     템플릿·약어 시드 데이터는 번들 데이터이므로 저장하지 않음.
 *   - PHI 없음 — 즐겨찾기 id 문자열만 저장.
 *   - 불변성 유지 — 모든 상태 업데이트는 새 배열 반환.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface MedicalRecordsState {
  /** 즐겨찾기한 기록 템플릿 id 목록 (퍼시스트) */
  favoriteTemplates: string[];

  /** 즐겨찾기한 약어 목록 (퍼시스트) */
  favoriteAbbrevs: string[];

  // ── Template favorites ──────────────────────────────────────────────────

  /** 템플릿 즐겨찾기 추가 (중복 방지) */
  addFavoriteTemplate: (id: string) => void;

  /** 템플릿 즐겨찾기 제거 */
  removeFavoriteTemplate: (id: string) => void;

  /** 템플릿 즐겨찾기 여부 확인 */
  isTemplateFavorite: (id: string) => boolean;

  // ── Abbreviation favorites ──────────────────────────────────────────────

  /** 약어 즐겨찾기 토글 */
  toggleAbbrevFavorite: (abbr: string) => void;

  /** 약어 즐겨찾기 여부 확인 */
  isAbbrevFavorite: (abbr: string) => boolean;
}

// ---------------------------------------------------------------------------
// Store (persistent slice: favoriteTemplates + favoriteAbbrevs)
// ---------------------------------------------------------------------------

export const useMedicalRecordsStore = create<MedicalRecordsState>()(
  persist(
    (set, get) => ({
      favoriteTemplates: [],
      favoriteAbbrevs: [],

      addFavoriteTemplate: (id) => {
        set((s) =>
          s.favoriteTemplates.includes(id)
            ? s
            : { favoriteTemplates: [...s.favoriteTemplates, id] },
        );
      },

      removeFavoriteTemplate: (id) => {
        set((s) => ({
          favoriteTemplates: s.favoriteTemplates.filter((t) => t !== id),
        }));
      },

      isTemplateFavorite: (id) => get().favoriteTemplates.includes(id),

      toggleAbbrevFavorite: (abbr) => {
        set((s) =>
          s.favoriteAbbrevs.includes(abbr)
            ? { favoriteAbbrevs: s.favoriteAbbrevs.filter((a) => a !== abbr) }
            : { favoriteAbbrevs: [...s.favoriteAbbrevs, abbr] },
        );
      },

      isAbbrevFavorite: (abbr) => get().favoriteAbbrevs.includes(abbr),
    }),
    {
      name: 'go.medicalRecords.v1',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      partialize: (s) => ({
        favoriteTemplates: s.favoriteTemplates,
        favoriteAbbrevs: s.favoriteAbbrevs,
      }),
      migrate: createMigrator<MedicalRecordsState>(1, {}, 'go.medicalRecords.v1'),
      onRehydrateStorage: createSafeRehydrate<MedicalRecordsState>(
        'go.medicalRecords.v1',
      ),
    },
  ),
);
