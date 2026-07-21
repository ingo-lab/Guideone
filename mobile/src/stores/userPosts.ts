import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { CommunityNote } from '@/data/communityNotes';
import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';
import { secureStorage } from '@/lib/secureStorage';

/**
 * 사용자 작성 의국 노하우 + 댓글/대댓글 store — Round 27.
 *
 * 보안:
 *  - 모든 작성물은 디바이스 secure-storage 저장 (Keychain/Keystore)
 *  - Phase 1 cloud sync 시 TLS 1.3 + AES-256 + RLS
 *  - PHI 휴리스틱 감지 (caseNotes.looksLikePhi)
 *  - upvote / 댓글 등 카운트는 로컬, 다른 기기로 sync 안 됨
 */

export interface UserPost extends CommunityNote {
  _userPost: true;
  /** Anonymous handle (auto-generated, no PII) */
  authorHandle: string;
  /** Round 30: 'hospital' = same hospital category only, 'public' = all */
  visibility?: 'hospital' | 'public';
  /** Round 30: 'board' = 자유게시판, 'note' = 의국 노하우 */
  postType?: 'note' | 'board';
  /** Title for board posts (notes don't need explicit title) */
  title?: string;
  // Round 44 extensions
  /** Category for extended feed (case/quiz/career/anonymous) */
  category?: import('@/data/communityCategories').PostCategory;
  /** Device-local image URIs — Phase 0. Phase 1: Supabase Storage URLs. */
  imageUris?: string[];
  /** 해시태그 (# 없는 텍스트) — auto-extracted from bodyKo on submit */
  hashtags?: string[];
  /** ISO string — 24h 스토리 글 만료 시각. Undefined = permanent. */
  expiresAt?: string;
  /** True when this is a 24h story post */
  isStory?: boolean;
}

export interface PostReply {
  id: string;
  postId: string;
  /** parent reply id for threading; undefined = top-level */
  parentReplyId?: string;
  authorHandle: string;
  segment: CommunityNote['segment'];
  bodyKo: string;
  createdAt: string;
}

interface UserPostsState {
  posts: Record<string, UserPost>;
  replies: Record<string, PostReply>;
  upsertPost: (p: UserPost) => void;
  removePost: (id: string) => void;
  addReply: (r: PostReply) => void;
  removeReply: (id: string) => void;
  upvotePost: (id: string) => void;
}

export const useUserPostsStore = create<UserPostsState>()(
  persist(
    (set) => ({
      posts: {},
      replies: {},
      upsertPost: (p) => set((s) => ({ posts: { ...s.posts, [p.id]: p } })),
      removePost: (id) =>
        set((s) => {
          const nextPosts = { ...s.posts };
          delete nextPosts[id];
          // cascade delete replies for this post
          const nextReplies: Record<string, PostReply> = {};
          for (const r of Object.values(s.replies)) {
            if (r.postId !== id) nextReplies[r.id] = r;
          }
          return { posts: nextPosts, replies: nextReplies };
        }),
      addReply: (r) => set((s) => ({ replies: { ...s.replies, [r.id]: r } })),
      removeReply: (id) =>
        set((s) => {
          const next = { ...s.replies };
          delete next[id];
          // cascade delete child replies
          for (const child of Object.values(s.replies)) {
            if (child.parentReplyId === id) delete next[child.id];
          }
          return { replies: next };
        }),
      upvotePost: (id) =>
        set((s) => {
          const p = s.posts[id];
          if (!p) return s;
          return { posts: { ...s.posts, [id]: { ...p, upvotes: p.upvotes + 1 } } };
        }),
    }),
    {
      name: 'go.userposts',
      // Use secure storage for community content (encrypted at rest on iOS Keychain / Android Keystore)
      storage: createJSONStorage(() => secureStorage),
      version: 1,
      migrate: createMigrator<UserPostsState>(1, {}, 'go.userposts'),
      onRehydrateStorage: createSafeRehydrate<UserPostsState>('go.userposts'),
    },
  ),
);

export function newPostId(): string {
  return `up_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function newReplyId(): string {
  return `re_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

/** 익명 handle 자동 생성 — 방수 X, 단순 시드. */
export function makeAnonymousHandle(): string {
  const adj = ['빠른', '꼼꼼한', '솔직한', '신중한', '활기찬', '차분한', '냉철한'];
  const noun = ['선생', '동료', '의국원', '주니어', '시니어', '관찰자'];
  return `${adj[Math.floor(Math.random() * adj.length)]} ${noun[Math.floor(Math.random() * noun.length)]}`;
}
