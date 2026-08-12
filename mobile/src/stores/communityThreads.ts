/**
 * communityThreads — Round 334 (Phase 0)
 *
 * Local-first Zustand store for point-anchored community threads + replies.
 * CM01 · CM03 · CM04 · CM05 foundation — device-local only, no network.
 *
 * Persist key:  go.communityThreads.v1
 * Storage:      expo-secure-store (iOS Keychain / Android Keystore)
 *
 * Guard chain (compose-time, mirrors server):
 *   validateComposeBody → PHI + F250 check on bodyMd
 *   validateCaveat      → contextAxes ≥ 1 (kind==='caveat')
 *   validateCaseSummary → length + PHI + F250 (closeCase)
 *
 * Invariant L2-1: authorUserId is stored locally for own-record operations,
 * but toPublicThread() strips it — never serialise to peers.
 * phiScrubbed is always false locally; only the server may set it true.
 */

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { secureStorage } from '@/lib/secureStorage';
import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';
import {
  validateCaseSummary,
  validateCaveat,
  validateComposeBody,
} from '@/features/communityHospital/guards';
import type {
  CommunityReply,
  CommunityThread,
  ThreadKind,
} from '@/features/communityHospital/types';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const STORE_VERSION = 1;
const PERSIST_KEY = 'go.communityThreads.v1';

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

/** CommunityThread with authorUserId stripped (L2-1 peer-safe view). */
export type PublicThread = Omit<CommunityThread, 'authorUserId'>;

export type CreateThreadInput = Omit<
  CommunityThread,
  'id' | 'createdAt' | 'updatedAt' | 'replyCount' | 'phiScrubbed' | 'status' | 'moderation'
>;

export type AddReplyInput = Omit<
  CommunityReply,
  'id' | 'createdAt' | 'updatedAt' | 'phiScrubbed' | 'status'
>;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function newThreadId(): string {
  return `thr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function newReplyId(): string {
  return `rer_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function nowIso(): string {
  return new Date().toISOString();
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export interface CommunityThreadsState {
  threads: Record<string, CommunityThread>;
  replies: Record<string, CommunityReply>;

  /**
   * Create a new thread.
   * Returns null when guards fail (PHI / F250 / caveat axes / empty body).
   * phiScrubbed is always forced to false — server-only field.
   */
  createThread: (input: CreateThreadInput) => CommunityThread | null;

  /**
   * Add a reply to an existing thread.
   * Returns null when body guards fail.
   * Also increments thread.replyCount.
   */
  addReply: (input: AddReplyInput) => CommunityReply | null;

  /**
   * Published threads anchored to a guideline point.
   * pointKey === null → guideline-level threads only (no point anchor).
   */
  listForPoint: (guidelineId: string, pointKey: string | null) => CommunityThread[];

  /** All threads (any status) for a guideline filtered by kind. */
  listByKind: (guidelineId: string, kind: ThreadKind) => CommunityThread[];

  /** Count of published threads for a point (mirrors listForPoint). */
  countForPoint: (guidelineId: string, pointKey: string | null) => number;

  /**
   * Hide a thread (CM05).
   * Sets status='hidden', stamps moderation.hiddenAt.
   * reason is stored in moderation.reviewedBy for the local audit trail.
   */
  hideThread: (id: string, reason: string) => void;

  /**
   * Close a case conference thread with a summary (CM04).
   * Validates summary with validateCaseSummary.
   * Returns true on success, false when validation fails.
   */
  closeCase: (id: string, summary: string) => boolean;

  /** Strip authorUserId before exposing to peers (L2-1). */
  toPublicThread: (t: CommunityThread) => PublicThread;
}

export const useCommunityThreadsStore = create<CommunityThreadsState>()(
  persist(
    (set, get) => ({
      threads: {},
      replies: {},

      createThread: (input) => {
        // Body: PHI + F250 + single-line quote ceiling
        const bodyCheck = validateComposeBody(input.bodyMd);
        if (!bodyCheck.ok) return null;

        // Caveat: requires ≥1 context axis (CM03)
        if (input.kind === 'caveat') {
          if (!input.caveat) return null;
          const caveatCheck = validateCaveat(input.caveat, input.bodyMd);
          if (!caveatCheck.ok) return null;
        }

        const ts = nowIso();
        const thread: CommunityThread = {
          ...input,
          id: newThreadId(),
          phiScrubbed: false, // always false locally — server-only field
          status: 'published',
          replyCount: 0,
          createdAt: ts,
          updatedAt: ts,
        };

        set((s) => ({ threads: { ...s.threads, [thread.id]: thread } }));
        return thread;
      },

      addReply: (input) => {
        const bodyCheck = validateComposeBody(input.bodyMd);
        if (!bodyCheck.ok) return null;

        const ts = nowIso();
        const reply: CommunityReply = {
          ...input,
          id: newReplyId(),
          phiScrubbed: false,
          status: 'published',
          createdAt: ts,
          updatedAt: ts,
        };

        set((s) => {
          const thread = s.threads[input.threadId];
          const updatedThread = thread
            ? { ...thread, replyCount: thread.replyCount + 1, updatedAt: ts }
            : undefined;
          return {
            replies: { ...s.replies, [reply.id]: reply },
            threads:
              updatedThread
                ? { ...s.threads, [input.threadId]: updatedThread }
                : s.threads,
          };
        });
        return reply;
      },

      listForPoint: (guidelineId, pointKey) =>
        Object.values(get().threads).filter(
          (t) =>
            t.status === 'published' &&
            t.guidelineId === guidelineId &&
            t.pointKey === pointKey,
        ),

      listByKind: (guidelineId, kind) =>
        Object.values(get().threads).filter(
          (t) => t.guidelineId === guidelineId && t.kind === kind,
        ),

      countForPoint: (guidelineId, pointKey) =>
        get().listForPoint(guidelineId, pointKey).length,

      hideThread: (id, reason) => {
        set((s) => {
          const thread = s.threads[id];
          if (!thread) return s;
          const ts = nowIso();
          const updated: CommunityThread = {
            ...thread,
            status: 'hidden',
            updatedAt: ts,
            moderation: {
              reportCount: (thread.moderation?.reportCount ?? 0) + 1,
              hiddenAt: ts,
              reviewedBy: reason || null,
            },
          };
          return { threads: { ...s.threads, [id]: updated } };
        });
      },

      closeCase: (id, summary) => {
        const check = validateCaseSummary(summary);
        if (!check.ok) return false;

        set((s) => {
          const thread = s.threads[id];
          if (!thread) return s;
          const ts = nowIso();
          const updated: CommunityThread = {
            ...thread,
            caseSummary: summary,
            caseClosedAt: ts,
            updatedAt: ts,
          };
          return { threads: { ...s.threads, [id]: updated } };
        });
        return true;
      },

      toPublicThread: (t) => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { authorUserId: _stripped, ...rest } = t;
        return rest;
      },
    }),
    {
      name: PERSIST_KEY,
      storage: createJSONStorage(() => secureStorage),
      version: STORE_VERSION,
      migrate: createMigrator<CommunityThreadsState>(STORE_VERSION, {}, PERSIST_KEY),
      onRehydrateStorage: createSafeRehydrate<CommunityThreadsState>(PERSIST_KEY),
    },
  ),
);
