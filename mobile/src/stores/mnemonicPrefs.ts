/**
 * mnemonicPrefs — "의학 니모닉 사전 개인화(즐겨찾기)" Zustand store (Round 242).
 *
 * R242 페르소나 검증에서 MN01(니모닉 사전)의 약점으로
 * "즐겨찾기 없음 / 복습(SR) 연계 없음 — 본 니모닉을 다시 찾으려면 매번
 * 검색해야 함" 이 지적됨. 자주 쓰는 암기법을 한 탭으로 다시 찾을 수 있게
 * 사전을 개인화한다. (SR 연계는 features/mnemonics/mnemonicCard 가 담당.)
 *
 * 디바이스 로컬. PHI 0. 클라우드 sync 없음.
 *   - favorites: 즐겨찾기한 mnemonic id 목록(중복 제거, newest-first)
 *
 * mnemonic id 문자열만 저장(예: 'mudpiles', 'socrates'). 환자 데이터/임상
 * 콘텐츠 없음. id 는 MEDICAL_MNEMONICS 의 고유 키(test 가 중복 id 금지 enforce).
 *
 * 퍼시스트 패턴은 @/stores/abbrevPrefs(R237)와 동일(createJSONStorage + AsyncStorage).
 *
 * F250: "즐겨찾기"는 UX 동작이며 임상 권고 아님. 액션 동사 없음.
 *
 * 루프 안전: 셀렉터는 primitive(`favorites` 배열 참조) 또는 메서드만 반환한다.
 * `favorites` 는 set(쓰기) 시점에만 새 배열이 되므로 useSyncExternalStore
 * 구독이 안정적이다(셀렉터 내부에서 새 배열 생성 금지).
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';

export interface MnemonicPrefsState {
  /** 즐겨찾기한 mnemonic id 목록(중복 제거, newest-first). */
  favorites: string[];
  /** 즐겨찾기 토글. 없으면 맨 앞에 추가, 있으면 제거. 빈/공백 무시. */
  toggleFavorite: (id: string) => void;
}

export const useMnemonicPrefsStore = create<MnemonicPrefsState>()(
  persist(
    (set) => ({
      favorites: [],

      toggleFavorite: (id) =>
        set((s) => {
          const trimmed = id.trim();
          if (!trimmed) return s;
          if (s.favorites.includes(trimmed)) {
            return { favorites: s.favorites.filter((f) => f !== trimmed) };
          }
          return { favorites: [trimmed, ...s.favorites] };
        }),
    }),
    {
      name: 'go.mnemonic-prefs.v1',
      storage: createJSONStorage(() => AsyncStorage),
      // 메서드는 직렬화에서 자동 제외되고 rehydrate 시 초기 정의로 병합됨.
      partialize: (s) => ({ favorites: s.favorites }) as MnemonicPrefsState,
      // MASTER_HARDENING_PLAN E2b — version + 안전 migrate/rehydrate 표준화.
      version: 1,
      migrate: createMigrator<MnemonicPrefsState>(1, {}, 'go.mnemonic-prefs.v1'),
      onRehydrateStorage: createSafeRehydrate<MnemonicPrefsState>('go.mnemonic-prefs.v1'),
    },
  ),
);
