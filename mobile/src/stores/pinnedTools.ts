/**
 * pinnedTools — "도구 핀(즐겨찾기)" Zustand store (Round 208).
 *
 * 사용자가 자주 쓰는 도구(라우트)를 빠른 접근 섹션에 고정.
 * 디바이스 로컬. PHI 없음. 클라우드 sync 없음.
 *   - pinned: 고정한 라우트 문자열의 정렬 목록(newest-first)
 *
 * 라우트 문자열만 저장(예: '/(tabs)/cards/antibiotics'). 임상 콘텐츠 없음.
 * 퍼시스트 패턴은 @/stores/myTubes 와 동일(createJSONStorage + AsyncStorage).
 *
 * F250: 액션 동사 없는 명사형 도메인. "핀/고정"은 UX 동작이며 임상 권고 아님.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';

/** 고정 가능한 도구 상한. 초과 시 가장 오래된 항목 폐기. */
export const MAX_PINNED_TOOLS = 12;

export interface PinnedToolsState {
  /** 고정한 라우트 목록(newest-first). */
  pinned: string[];
  /** 라우트를 고정(이미 있으면 변화 없음, 맨 앞에 추가). cap 적용. */
  pin: (route: string) => void;
  /** 라우트 고정 해제. */
  unpin: (route: string) => void;
  /** 고정 상태 토글. */
  toggle: (route: string) => void;
  /** 라우트가 고정되어 있는지 여부. */
  isPinned: (route: string) => boolean;
}

export const usePinnedToolsStore = create<PinnedToolsState>()(
  persist(
    (set, get) => ({
      pinned: [],

      pin: (route) =>
        set((s) => {
          if (s.pinned.includes(route)) return s;
          const next = [route, ...s.pinned];
          if (next.length > MAX_PINNED_TOOLS) {
            next.length = MAX_PINNED_TOOLS; // 가장 오래된(끝) 항목 폐기
          }
          return { pinned: next };
        }),

      unpin: (route) =>
        set((s) => ({ pinned: s.pinned.filter((r) => r !== route) })),

      toggle: (route) =>
        get().isPinned(route) ? get().unpin(route) : get().pin(route),

      isPinned: (route) => get().pinned.includes(route),
    }),
    {
      name: 'go.pinned-tools.v1',
      storage: createJSONStorage(() => AsyncStorage),
      // 메서드는 직렬화에서 자동 제외되고 rehydrate 시 초기 정의로 병합됨.
      partialize: (s) => ({ pinned: s.pinned }) as PinnedToolsState,
      // MASTER_HARDENING_PLAN E2b — version + 안전 migrate/rehydrate 표준화.
      version: 1,
      migrate: createMigrator<PinnedToolsState>(1, {}, 'go.pinned-tools.v1'),
      onRehydrateStorage: createSafeRehydrate<PinnedToolsState>('go.pinned-tools.v1'),
    },
  ),
);
