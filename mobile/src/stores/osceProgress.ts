/**
 * MS03 — OSCE/CPX 준비 Zustand Store
 *
 * 상태:
 *   - checkedItems: Record<stationId, itemId[]>
 *     세션 내 임시 진행률 — 퍼시스트 없음 (앱 재시작 시 초기화).
 *   - favoriteStations: string[]
 *     퍼시스트 (AsyncStorage key: go.osce.v1).
 *
 * 설계 원칙:
 *   - PHI 없음 — 체크 상태는 itemId 플래그만. 환자 데이터 저장 없음.
 *   - 불변성 유지 — 모든 상태 업데이트는 새 객체 반환.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { type OsceStation } from '@/data/osceStations';
import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface OsceScore {
  /** 체크된 항목 수 */
  checked: number;
  /** 전체 항목 수 */
  total: number;
  /** 미체크된 필수(critical) 항목 수 */
  criticalMissed: number;
}

export interface OsceProgressState {
  /** 체크된 항목: stationId → itemId 배열 (세션 임시, 퍼시스트 없음) */
  checkedItems: Record<string, string[]>;

  /** 즐겨찾기 스테이션 ID 목록 (퍼시스트) */
  favoriteStations: string[];

  // ── Actions ────────────────────────────────────────────────────────────────

  /** 항목 체크/해제 토글 */
  toggleItem: (stationId: string, itemId: string) => void;

  /** 특정 항목 체크 여부 반환 */
  isItemChecked: (stationId: string, itemId: string) => boolean;

  /** 스테이션 점수 요약 반환 (체크 수·전체 수·미체크 필수 수) */
  getScore: (stationId: string, station: OsceStation) => OsceScore;

  /** 스테이션 체크리스트 초기화 */
  resetStation: (stationId: string) => void;

  /** 즐겨찾기 추가 (idempotent) */
  addFavorite: (id: string) => void;

  /** 즐겨찾기 제거 */
  removeFavorite: (id: string) => void;

  /** 즐겨찾기 여부 반환 */
  isFavorite: (id: string) => boolean;
}

// ---------------------------------------------------------------------------
// Persist layer for favoriteStations only
// partialize: checkedItems 는 세션 임시 — 퍼시스트하지 않음.
// ---------------------------------------------------------------------------

interface PersistedShape {
  favoriteStations: string[];
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export const useOsceProgressStore = create<OsceProgressState>()(
  persist(
    (set, get) => ({
      checkedItems: {},
      favoriteStations: [],

      toggleItem: (stationId, itemId) => {
        set((s) => {
          const current = s.checkedItems[stationId] ?? [];
          const isChecked = current.includes(itemId);
          const updated = isChecked
            ? current.filter((id) => id !== itemId)
            : [...current, itemId];
          return {
            checkedItems: {
              ...s.checkedItems,
              [stationId]: updated,
            },
          };
        });
      },

      isItemChecked: (stationId, itemId) => {
        const { checkedItems } = get();
        return (checkedItems[stationId] ?? []).includes(itemId);
      },

      getScore: (stationId, station) => {
        const { checkedItems } = get();
        const checkedIds = new Set(checkedItems[stationId] ?? []);
        const total = station.checklist.length;
        const checked = station.checklist.filter((c) => checkedIds.has(c.id)).length;
        const criticalMissed = station.checklist.filter(
          (c) => c.weight === 'critical' && !checkedIds.has(c.id),
        ).length;
        return { checked, total, criticalMissed };
      },

      resetStation: (stationId) => {
        set((s) => ({
          checkedItems: {
            ...s.checkedItems,
            [stationId]: [],
          },
        }));
      },

      addFavorite: (id) => {
        set((s) => {
          if (s.favoriteStations.includes(id)) return s;
          return { favoriteStations: [...s.favoriteStations, id] };
        });
      },

      removeFavorite: (id) => {
        set((s) => ({
          favoriteStations: s.favoriteStations.filter((g) => g !== id),
        }));
      },

      isFavorite: (id) => {
        return get().favoriteStations.includes(id);
      },
    }),
    {
      name: 'go.osce.v1',
      storage: createJSONStorage(() => AsyncStorage),
      // Only persist favorites; checkedItems is session-only
      partialize: (state): PersistedShape => ({
        favoriteStations: state.favoriteStations,
      }),
      // MASTER_HARDENING_PLAN E2b — version + 안전 migrate/rehydrate 표준화.
      version: 1,
      migrate: createMigrator<OsceProgressState>(1, {}, 'go.osce.v1'),
      onRehydrateStorage: createSafeRehydrate<OsceProgressState>('go.osce.v1'),
    },
  ),
);
