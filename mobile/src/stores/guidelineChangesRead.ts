/**
 * R166b — 가이드 변경 읽음 상태 추적 store.
 *
 * Phase 0: AsyncStorage 로컬 persist (backend push 없이 in-app badge 구현).
 * Phase 1: Supabase sync + push notification 연동 시 readMap 서버 동기화.
 *
 * F250: badge 텍스트는 "변경 N건" / "신규" 명사형만. 액션 동사 절대 X.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { GuidelineChange } from '@/data/guidelineChanges';
import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';
import type { Segment } from '@/stores/auth';

// ---------------------------------------------------------------------------
// Segment → RelevantSegment mapping (mirrors discover/changes.tsx)
// ---------------------------------------------------------------------------

type RelevantSegment =
  | 'intern'
  | 'r1'
  | 'r2'
  | 'r3'
  | 'r4'
  | 'attending'
  | 'private'
  | 'researcher';

function toRelevantSegment(seg: Segment | undefined): RelevantSegment | null {
  if (!seg) return null;
  const map: Partial<Record<Segment, RelevantSegment>> = {
    intern: 'intern',
    r1: 'r1',
    r2: 'r2',
    r3: 'r3',
    r4: 'r4',
    fellow: 'attending',
    attending: 'attending',
    researcher: 'researcher',
    private: 'private',
  };
  return map[seg] ?? null;
}

// ---------------------------------------------------------------------------
// Store interface
// ---------------------------------------------------------------------------

export interface GuidelineChangesReadState {
  /** Map of change.id → ISO date when user marked as read */
  readMap: Record<string, string>;
  /** Mark a single change as read (saves current ISO timestamp) */
  markAsRead: (changeId: string) => void;
  /** Mark all supplied change IDs as read — called when changes screen is visited */
  markAllAsRead: (changeIds: string[]) => void;
  /** Returns true when the given changeId has NOT been read yet */
  isUnread: (changeId: string) => boolean;
  /**
   * Count unread changes across the supplied list.
   * When segment is provided, only counts changes relevant to that segment.
   * Falls back to counting all unread changes when segment is undefined.
   */
  getUnreadCount: (allChanges: GuidelineChange[], segment?: Segment) => number;
}

// ---------------------------------------------------------------------------
// Store implementation
// ---------------------------------------------------------------------------

export const useGuidelineChangesReadStore = create<GuidelineChangesReadState>()(
  persist(
    (set, get) => ({
      readMap: {},

      markAsRead: (changeId) => {
        set((s) => ({
          readMap: {
            ...s.readMap,
            [changeId]: new Date().toISOString(),
          },
        }));
      },

      markAllAsRead: (changeIds) => {
        const now = new Date().toISOString();
        set((s) => {
          const additions: Record<string, string> = {};
          for (const id of changeIds) {
            if (!s.readMap[id]) {
              additions[id] = now;
            }
          }
          if (Object.keys(additions).length === 0) return s;
          return { readMap: { ...s.readMap, ...additions } };
        });
      },

      isUnread: (changeId) => {
        return !get().readMap[changeId];
      },

      getUnreadCount: (allChanges, segment) => {
        const { readMap } = get();
        const relevantSeg = toRelevantSegment(segment);

        return allChanges.filter((change) => {
          // Filter by segment when one is available and mappable
          if (relevantSeg !== null) {
            if (!change.relevantSegments.includes(relevantSeg)) return false;
          }
          return !readMap[change.id];
        }).length;
      },
    }),
    {
      name: 'go.guidelines.read',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      migrate: createMigrator<GuidelineChangesReadState>(1, {}, 'go.guidelines.read'),
      onRehydrateStorage: createSafeRehydrate<GuidelineChangesReadState>(
        'go.guidelines.read',
      ),
    },
  ),
);
