/**
 * Reaction system — Round 44+.
 *
 * 좋아요 heart / 도움됨 thumbsup / 글쎄요 thinking / 신고 flag
 * per-post + per-comment, persisted via AsyncStorage (not secure-store —
 * reactions are non-sensitive social data).
 *
 * Phase 0: device-local only.
 * Phase 1: Supabase reactions table + soft-delete for reports.
 *
 * 신고(flag) 처리:
 *  - 신고된 게시물은 isHidden=true 로 로컬 마킹
 *  - Phase 0 = 해당 기기에서만 숨김
 *  - Phase 1 = 운영자 검토 큐 (Supabase reports table)
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';

export type ReactionType = 'heart' | 'helpful' | 'hmm' | 'report';

export interface ReactionMeta {
  type: ReactionType;
  emoji: string;
  labelKo: string;
  color: string; // tailwind text color class (active state)
}

export const REACTION_META: Record<ReactionType, ReactionMeta> = {
  heart: {
    type: 'heart',
    emoji: '♥',
    labelKo: '좋아요',
    color: 'text-rose-500',
  },
  helpful: {
    type: 'helpful',
    emoji: '👍',
    labelKo: '도움됨',
    color: 'text-blue-500',
  },
  hmm: {
    type: 'hmm',
    emoji: '🤔',
    labelKo: '글쎄요',
    color: 'text-amber-500',
  },
  report: {
    type: 'report',
    emoji: '🚩',
    labelKo: '신고',
    color: 'text-rose-700',
  },
};

/** Reaction counts for a single target (post or comment) */
export type ReactionCounts = Record<ReactionType, number>;

interface ReactionsState {
  /** postId or commentId -> reaction type -> count */
  counts: Record<string, ReactionCounts>;
  /** set of "targetId:reactionType" that the local user has toggled */
  myReactions: Set<string>;
  /** postIds hidden by local report */
  hiddenPostIds: Set<string>;

  toggleReaction: (targetId: string, type: ReactionType) => void;
  getCounts: (targetId: string) => ReactionCounts;
  hasReacted: (targetId: string, type: ReactionType) => boolean;
  isHidden: (postId: string) => boolean;
}

const EMPTY_COUNTS: ReactionCounts = {
  heart: 0,
  helpful: 0,
  hmm: 0,
  report: 0,
};

export const useCommunityReactionsStore = create<ReactionsState>()(
  persist(
    (set, get) => ({
      counts: {},
      myReactions: new Set<string>(),
      hiddenPostIds: new Set<string>(),

      toggleReaction: (targetId, type) => {
        const key = `${targetId}:${type}`;
        const { counts, myReactions, hiddenPostIds } = get();
        const current = counts[targetId] ?? { ...EMPTY_COUNTS };
        const alreadyReacted = myReactions.has(key);

        const nextCounts = {
          ...current,
          [type]: Math.max(0, current[type] + (alreadyReacted ? -1 : 1)),
        };

        const nextMy = new Set(myReactions);
        if (alreadyReacted) {
          nextMy.delete(key);
        } else {
          nextMy.add(key);
        }

        const nextHidden = new Set(hiddenPostIds);
        // First-time report hides locally; un-reporting un-hides
        if (type === 'report') {
          if (!alreadyReacted) {
            nextHidden.add(targetId);
          } else {
            nextHidden.delete(targetId);
          }
        }

        set({
          counts: { ...counts, [targetId]: nextCounts },
          myReactions: nextMy,
          hiddenPostIds: nextHidden,
        });
      },

      getCounts: (targetId) => {
        return get().counts[targetId] ?? { ...EMPTY_COUNTS };
      },

      hasReacted: (targetId, type) => {
        return get().myReactions.has(`${targetId}:${type}`);
      },

      isHidden: (postId) => {
        return get().hiddenPostIds.has(postId);
      },
    }),
    {
      name: 'go.community.reactions',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      // Sets are not JSON-serializable by default; convert to/from arrays
      partialize: (state) => ({
        counts: state.counts,
        myReactions: Array.from(state.myReactions),
        hiddenPostIds: Array.from(state.hiddenPostIds),
      }),
      migrate: createMigrator<ReactionsState>(1, {}, 'go.community.reactions'),
      onRehydrateStorage: createSafeRehydrate<ReactionsState>('go.community.reactions'),
      // Rehydrate arrays back into Sets
      merge: (persisted, current) => {
        // R306 버그 수정 — persisted 가 undefined 일 때(예: 첫 설치·손상된 저장소)
        // p.counts 접근이 TypeError 를 던졌다(이전엔 무음 실패, 이제 rehydrate
        // safe-hook 이 잡아 dev 콘솔에 노출 — 발견 계기). 널 가드 추가.
        const p = (persisted ?? {}) as {
          counts?: Record<string, ReactionCounts>;
          myReactions?: string[];
          hiddenPostIds?: string[];
        };
        return {
          ...current,
          counts: p.counts ?? {},
          myReactions: new Set(p.myReactions ?? []),
          hiddenPostIds: new Set(p.hiddenPostIds ?? []),
        };
      },
    },
  ),
);
