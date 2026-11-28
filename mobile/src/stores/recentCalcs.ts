/**
 * recentCalcs — "최근 사용한 점수·계산기" Zustand store (Round 213).
 *
 * 바쁜 임상 상황에서 직전에 쓴 도구를 다시 찾는 마찰을 줄임.
 * 디바이스 로컬. PHI 없음. 클라우드 sync 없음.
 *   - recent: 최근 연 도구의 code 목록(newest-first, 중복 제거, cap 적용)
 *
 * code 문자열만 저장(예: 'bmi', 'cha2ds2_vasc'). 계산 입력/결과/임상 콘텐츠 없음.
 * 퍼시스트 패턴은 @/stores/pinnedTools 와 동일(createJSONStorage + AsyncStorage).
 *
 * F250: "최근 사용"은 UX 동작이며 임상 권고 아님. 액션 동사 없음.
 *
 * 루프 안전: 셀렉터는 primitive(`recent` 배열 참조) 또는 메서드만 반환.
 * `recent` 는 set 시점에만 새 배열 → useSyncExternalStore 안정적.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';

/** 최근 목록 상한. 초과 시 가장 오래된 항목 폐기. */
export const MAX_RECENT_CALCS = 8;

export interface RecentCalcsState {
  /** 최근 연 도구 code 목록(newest-first). */
  recent: string[];
  /** 도구를 최근 목록 맨 앞에 기록. 이미 있으면 맨 앞으로 이동. cap 적용. */
  record: (code: string) => void;
  /** 특정 도구를 최근 목록에서 제거. */
  remove: (code: string) => void;
  /** 최근 목록 비우기. */
  clear: () => void;
}

export const useRecentCalcsStore = create<RecentCalcsState>()(
  persist(
    (set) => ({
      recent: [],

      record: (code) =>
        set((s) => {
          const trimmed = code.trim();
          if (!trimmed) return s;
          const deduped = s.recent.filter((c) => c !== trimmed);
          const next = [trimmed, ...deduped];
          if (next.length > MAX_RECENT_CALCS) {
            next.length = MAX_RECENT_CALCS; // 가장 오래된(끝) 항목 폐기
          }
          return { recent: next };
        }),

      remove: (code) => set((s) => ({ recent: s.recent.filter((c) => c !== code) })),

      clear: () => set({ recent: [] }),
    }),
    {
      name: 'go.recent-calcs.v1',
      storage: createJSONStorage(() => AsyncStorage),
      // 메서드는 직렬화에서 자동 제외되고 rehydrate 시 초기 정의로 병합됨.
      partialize: (s) => ({ recent: s.recent }) as RecentCalcsState,
      // MASTER_HARDENING_PLAN E2b — version + 안전 migrate/rehydrate 표준화.
      version: 1,
      migrate: createMigrator<RecentCalcsState>(1, {}, 'go.recent-calcs.v1'),
      onRehydrateStorage: createSafeRehydrate<RecentCalcsState>('go.recent-calcs.v1'),
    },
  ),
);
