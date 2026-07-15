/**
 * abbrevPrefs — "의학 약어 사전 개인화(즐겨찾기 · 최근 본)" Zustand store (Round 237).
 *
 * R236 페르소나 검증에서 AB01(약어 사전)의 최대 약점으로
 * "즐겨찾기 없음 — 매번 앱을 전환해야 함" 이 지적됨. 자주 보는 약어를
 * 한 탭으로 다시 찾을 수 있게 사전을 개인화한다.
 *
 * 디바이스 로컬. PHI 0. 클라우드 sync 없음.
 *   - favorites: 즐겨찾기한 abbr 키 목록(중복 제거)
 *   - recent: 최근 본 abbr 키 목록(newest-first, 중복 제거, cap 적용)
 *
 * abbr 키 문자열만 저장(예: 'BID', 's/p'). 환자 데이터/임상 콘텐츠 없음.
 * abbr 은 medicalAbbreviations 의 고유 키(R234 test 가 중복 abbr 금지 enforce).
 *
 * 퍼시스트 패턴은 @/stores/recentCalcs 와 동일(createJSONStorage + AsyncStorage).
 *
 * F250: "즐겨찾기 · 최근 본"은 UX 동작이며 임상 권고 아님. 액션 동사 없음.
 *
 * 루프 안전: 셀렉터는 primitive(`favorites`/`recent` 배열 참조) 또는 메서드만
 * 반환한다. `favorites`/`recent` 는 set(쓰기) 시점에만 새 배열이 되므로
 * useSyncExternalStore 구독이 안정적이다(셀렉터 내부에서 새 배열 생성 금지).
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';

/** 최근 본 목록 상한. 초과 시 가장 오래된 항목 폐기. */
export const MAX_RECENT_ABBREV = 15;

export interface AbbrevPrefsState {
  /** 즐겨찾기한 abbr 키 목록(중복 제거). */
  favorites: string[];
  /** 최근 본 abbr 키 목록(newest-first). */
  recent: string[];
  /** 즐겨찾기 토글. 없으면 맨 앞에 추가, 있으면 제거. 빈/공백 무시. */
  toggleFavorite: (abbr: string) => void;
  /** abbr 을 최근 본 목록 맨 앞에 기록. 이미 있으면 맨 앞으로 이동. cap 적용. 빈/공백 무시. */
  recordView: (abbr: string) => void;
  /** 특정 abbr 을 최근 본 목록에서 제거. */
  removeRecent: (abbr: string) => void;
  /** 최근 본 목록 비우기. */
  clearRecent: () => void;
}

export const useAbbrevPrefsStore = create<AbbrevPrefsState>()(
  persist(
    (set) => ({
      favorites: [],
      recent: [],

      toggleFavorite: (abbr) =>
        set((s) => {
          const trimmed = abbr.trim();
          if (!trimmed) return s;
          if (s.favorites.includes(trimmed)) {
            return { favorites: s.favorites.filter((a) => a !== trimmed) };
          }
          return { favorites: [trimmed, ...s.favorites] };
        }),

      recordView: (abbr) =>
        set((s) => {
          const trimmed = abbr.trim();
          if (!trimmed) return s;
          const deduped = s.recent.filter((a) => a !== trimmed);
          const next = [trimmed, ...deduped];
          if (next.length > MAX_RECENT_ABBREV) {
            next.length = MAX_RECENT_ABBREV; // 가장 오래된(끝) 항목 폐기
          }
          return { recent: next };
        }),

      removeRecent: (abbr) =>
        set((s) => ({ recent: s.recent.filter((a) => a !== abbr) })),

      clearRecent: () => set({ recent: [] }),
    }),
    {
      name: 'go.abbrev-prefs.v1',
      storage: createJSONStorage(() => AsyncStorage),
      // 메서드는 직렬화에서 자동 제외되고 rehydrate 시 초기 정의로 병합됨.
      partialize: (s) => ({ favorites: s.favorites, recent: s.recent }) as AbbrevPrefsState,
      // MASTER_HARDENING_PLAN E2b — version + 안전 migrate/rehydrate 표준화.
      version: 1,
      migrate: createMigrator<AbbrevPrefsState>(1, {}, 'go.abbrev-prefs.v1'),
      onRehydrateStorage: createSafeRehydrate<AbbrevPrefsState>('go.abbrev-prefs.v1'),
    },
  ),
);
