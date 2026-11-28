/**
 * myTubes — "내 관 (My Tube)" Zustand store (Idea-Collider #3).
 *
 * 디바이스 로컬. PHI 없음. 클라우드 sync 없음.
 *   - tubes: 사용자가 명명한 동선 + 통과 시각 목록(굵기의 원천)
 *   - recentSequences: 아직 관이 아닌 최근 동선(제안 감지용, 상한 cap)
 *
 * 순수 계산(tier·제안·윈도우)은 @/lib/myTubes 에 위임. 이 파일은 상태·퍼시스트만.
 * 시간은 액션 인자(at/now)로 주입 가능 → 결정적 테스트. 기본값은 현재 시각.
 *
 * F250: 액션 동사 없는 명사형 도메인. 라벨은 호출부에서 명사형으로 제공.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';
import {
  deriveThickness,
  detectSuggestion,
  recentCount,
  tubeSignature,
  type SuggestedTube,
  type Tube,
  type TubeStep,
  type TubeTier,
} from '@/lib/myTubes';

/** recentSequences 상한 — 오래된 동선은 폐기. */
const MAX_RECENT_SEQUENCES = 60;

function nowIso(): string {
  return new Date().toISOString();
}

function genId(): string {
  return `tube_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export interface MyTubesState {
  tubes: Tube[];
  recentSequences: TubeStep[][];

  /** 아직 관이 아닌 동선 1건을 기록(상한 cap 적용). */
  recordSequence: (steps: TubeStep[]) => void;
  /** 동선을 명명된 관으로 승격. 같은 동선은 recentSequences 에서 제거. id 반환. */
  createTube: (name: string, steps: TubeStep[], at?: string) => string;
  /** 관 제거. */
  removeTube: (id: string) => void;
  /** 관 통과 1회 기록(굵기 증가). */
  recordTraversal: (id: string, at?: string) => void;
  /** 반복 동선 제안(없으면 null). */
  getSuggestion: () => SuggestedTube | null;
  /** 관의 최근 30일 통과 횟수. */
  recentCountOf: (id: string, now?: Date) => number;
  /** 관의 굵기 등급. */
  tierOf: (id: string, now?: Date) => TubeTier;
}

export const useMyTubesStore = create<MyTubesState>()(
  persist(
    (set, get) => ({
      tubes: [],
      recentSequences: [],

      recordSequence: (steps) =>
        set((s) => {
          const next = [...s.recentSequences, steps];
          if (next.length > MAX_RECENT_SEQUENCES) {
            next.splice(0, next.length - MAX_RECENT_SEQUENCES);
          }
          return { recentSequences: next };
        }),

      createTube: (name, steps, at) => {
        const id = genId();
        const stamp = at ?? nowIso();
        const sig = tubeSignature(steps);
        set((s) => ({
          tubes: [
            ...s.tubes,
            { id, name, steps, traversals: [stamp], createdAt: stamp },
          ],
          recentSequences: s.recentSequences.filter(
            (seq) => tubeSignature(seq) !== sig,
          ),
        }));
        return id;
      },

      removeTube: (id) =>
        set((s) => ({ tubes: s.tubes.filter((t) => t.id !== id) })),

      recordTraversal: (id, at) =>
        set((s) => ({
          tubes: s.tubes.map((t) =>
            t.id === id
              ? { ...t, traversals: [...t.traversals, at ?? nowIso()] }
              : t,
          ),
        })),

      getSuggestion: () => detectSuggestion(get().recentSequences, get().tubes),

      recentCountOf: (id, now = new Date()) => {
        const tube = get().tubes.find((t) => t.id === id);
        return tube ? recentCount(tube.traversals, now) : 0;
      },

      tierOf: (id, now = new Date()) => deriveThickness(get().recentCountOf(id, now)),
    }),
    {
      name: 'go.my-tubes.v1',
      storage: createJSONStorage(() => AsyncStorage),
      // 메서드는 직렬화에서 자동 제외되고 rehydrate 시 초기 정의로 병합됨.
      partialize: (s) => ({ tubes: s.tubes, recentSequences: s.recentSequences }) as MyTubesState,
      // MASTER_HARDENING_PLAN E2b — version + 안전 migrate/rehydrate 표준화.
      // 기존 무버전 데이터(version 0)는 passthrough 로 보존(유실 0).
      version: 1,
      migrate: createMigrator<MyTubesState>(1, {}, 'go.my-tubes.v1'),
      onRehydrateStorage: createSafeRehydrate<MyTubesState>('go.my-tubes.v1'),
    },
  ),
);
