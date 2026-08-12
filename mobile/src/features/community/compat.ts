/**
 * community/compat.ts — Round 334 (Phase 0)
 *
 * Adapters: UserPost / PostReply  →  CommunityThread / CommunityReply
 * SoT: docs/ARCHITECTURE_COMMUNITY_HOSPITAL.md §8.2
 *
 * Rules:
 *  - Do NOT modify userPosts.ts; read-only adapter pattern.
 *  - Legacy rows keep `pointKey = null` (guideline-level fallback).
 *  - `phiScrubbed = false` for all legacy rows; server will run redact_phi() on first sync.
 *  - `public → public_verified` (CM02 tightening — visitor tier loses legacy read access).
 *  - `authorUserId = ''` for legacy rows; identity was never stored there.
 */

import type { PostReply, UserPost } from '@/stores/userPosts';
import type {
  CommunityReply,
  CommunityThread,
  ThreadKind,
  ThreadVisibility,
} from '../communityHospital/types';

// ---------------------------------------------------------------------------
// Kind mapping  (§8.2 table)
// ---------------------------------------------------------------------------

function legacyKindToThreadKind(
  kind: 'tip' | 'warning' | 'experience' | 'protocol',
): ThreadKind {
  if (kind === 'experience') return 'case';
  if (kind === 'warning') return 'caveat';
  // tip | protocol → discussion
  return 'discussion';
}

// ---------------------------------------------------------------------------
// Visibility mapping  (§8.2 table)
// ---------------------------------------------------------------------------

function legacyVisibilityToThread(
  v: 'hospital' | 'public' | undefined,
): ThreadVisibility {
  return v === 'hospital' ? 'hospital' : 'public_verified';
}

// ---------------------------------------------------------------------------
// Public adapters
// ---------------------------------------------------------------------------

/**
 * Convert a legacy UserPost to a CommunityThread view.
 * The original `UserPost` record is NOT modified.
 */
export function userPostToThread(p: UserPost): CommunityThread {
  return {
    id: p.id,
    kind: legacyKindToThreadKind(p.kind),
    guidelineId: p.guidelineId ?? null,
    pointKey: null, // legacy rows carry no point anchor
    hospitalCode: null,
    circleId: null,
    specialty: p.department ?? null,
    category: p.category ?? null,
    visibility: legacyVisibilityToThread(p.visibility),
    identityMode: 'handle',
    authorHandle: p.authorHandle,
    authorSegment: (p.segment as string) ?? null,
    authorUserId: '', // identity not stored in legacy rows
    title: p.title ?? null,
    bodyMd: p.bodyKo,
    phiScrubbed: false, // legacy; redact_phi() runs on first server sync (§7.3 step 8)
    phiRedactionApplied: false,
    replyCount: 0,
    reactionCounts: { helpful: p.upvotes },
    status: 'published',
    moderation: undefined,
    createdAt: p.createdAt,
    updatedAt: p.createdAt, // UserPost has no updatedAt
    expiresAt: p.expiresAt ?? null,
    imageUris: p.imageUris,
    caseSummary: null,
    caseClosedAt: null,
  };
}

/**
 * Convert a legacy PostReply to a CommunityReply view.
 * The original `PostReply` record is NOT modified.
 */
export function replyToCommunityReply(r: PostReply): CommunityReply {
  return {
    id: r.id,
    threadId: r.postId,
    parentReplyId: r.parentReplyId ?? null,
    depth: r.parentReplyId ? 1 : 0,
    isQuestion: false,
    authorHandle: r.authorHandle,
    authorSegment: (r.segment as string) ?? null,
    authorUserId: '', // identity not stored in legacy rows
    bodyMd: r.bodyKo,
    phiScrubbed: false,
    status: 'published',
    reactionCounts: {},
    createdAt: r.createdAt,
    updatedAt: r.createdAt, // PostReply has no updatedAt
  };
}
