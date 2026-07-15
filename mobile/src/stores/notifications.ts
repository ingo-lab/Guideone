import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';

/**
 * 가이드라인 개정 알림 store.
 *
 * Phase 0: 로컬 toggle 만 — 사용자가 "개정 알림 받기" 누른 가이드라인 ID 저장.
 * Phase 1: Supabase + push token 등록 시 실제 push 발송 wiring.
 *
 * `seenAt` 은 UPDATES feed 에서 unread badge 표시용. 사용자가 /updates
 * 화면을 열 때 markAllSeen() 으로 바로 cleared.
 */

export interface UpdateEntry {
  id: string;
  guidelineId: string;
  guidelineTitleKo: string;
  societyCode: string;
  societyNameKo: string;
  /** 'revised' = 본문 개정, 'minor' = 메타데이터만, 'new' = 신규 추가 */
  kind: 'revised' | 'minor' | 'new';
  summaryKo: string;
  publishedAt: string;
  /** 학회 공식 changelog/announcement URL (있다면) */
  url?: string;
}

interface NotificationsState {
  /** subscribed guideline IDs */
  subscriptions: Record<string, { subscribedAt: string }>;
  /** last-seen timestamp for unread badge */
  lastSeenAt: string | null;

  subscribe: (guidelineId: string) => void;
  unsubscribe: (guidelineId: string) => void;
  isSubscribed: (guidelineId: string) => boolean;
  toggle: (guidelineId: string) => boolean;
  markAllSeen: () => void;
  /** alias for markAllSeen — clears unread state for all subscribed updates */
  markAllRead: () => void;
  /** returns array of subscribed guideline IDs */
  getSubscribedIds: () => string[];
  /** unread = updates published after lastSeenAt */
  unreadCount: (updates: UpdateEntry[]) => number;
}

export const useNotificationsStore = create<NotificationsState>()(
  persist(
    (set, get) => ({
      subscriptions: {},
      lastSeenAt: null,

      subscribe: (guidelineId) =>
        set((s) => ({
          subscriptions: {
            ...s.subscriptions,
            [guidelineId]: { subscribedAt: new Date().toISOString() },
          },
        })),

      unsubscribe: (guidelineId) =>
        set((s) => {
          const next = { ...s.subscriptions };
          delete next[guidelineId];
          return { subscriptions: next };
        }),

      isSubscribed: (guidelineId) => Boolean(get().subscriptions[guidelineId]),

      toggle: (guidelineId) => {
        if (get().isSubscribed(guidelineId)) {
          get().unsubscribe(guidelineId);
          return false;
        }
        get().subscribe(guidelineId);
        return true;
      },

      markAllSeen: () => set({ lastSeenAt: new Date().toISOString() }),

      markAllRead: () => set({ lastSeenAt: new Date().toISOString() }),

      getSubscribedIds: () => Object.keys(get().subscriptions),

      unreadCount: (updates) => {
        const seen = get().lastSeenAt;
        const subs = get().subscriptions;
        return updates.filter((u) => {
          if (!subs[u.guidelineId]) return false;
          if (!seen) return true;
          return new Date(u.publishedAt).getTime() > new Date(seen).getTime();
        }).length;
      },
    }),
    {
      name: 'guideone-notifications',
      storage: createJSONStorage(() => AsyncStorage),
      // MASTER_HARDENING_PLAN E2b — version + 안전 migrate/rehydrate 표준화.
      version: 1,
      migrate: createMigrator<NotificationsState>(1, {}, 'guideone-notifications'),
      onRehydrateStorage: createSafeRehydrate<NotificationsState>('guideone-notifications'),
    },
  ),
);
