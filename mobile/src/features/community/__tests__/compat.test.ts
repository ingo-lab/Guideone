/**
 * community/compat — unit tests (Round 334).
 *
 * Verified:
 *   1. userPostToThread — kind mappings (experience→case, warning→caveat, tip→discussion, protocol→discussion)
 *   2. userPostToThread — visibility mappings (public→public_verified, hospital→hospital, undefined→public_verified)
 *   3. userPostToThread — field mappings (bodyKo→bodyMd, upvotes→reactionCounts.helpful, segment→authorSegment)
 *   4. userPostToThread — fixed fields (pointKey=null, phiScrubbed=false, id preserved)
 *   5. replyToCommunityReply — postId→threadId, bodyKo→bodyMd, depth from parentReplyId
 *   6. replyToCommunityReply — fixed fields (phiScrubbed=false, status=published)
 *
 * PHI 0. No patient data in any test string.
 */

jest.mock('react-native-url-polyfill/auto', () => {});

import { userPostToThread, replyToCommunityReply } from '../compat';
import type { UserPost, PostReply } from '@/stores/userPosts';

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

function makePost(overrides: Partial<UserPost> = {}): UserPost {
  const base = {
    _userPost: true as const,
    id: 'up_test_abc',
    authorHandle: '솔직한 관찰자',
    segment: 'r2' as const,
    hospitalAlias: '서울대병원',
    hospitalCategory: 'university' as const,
    bodyKo: '임상 경험을 공유합니다.',
    upvotes: 5,
    createdAt: '2026-08-01T10:00:00Z',
    kind: 'tip' as const,
    links: [],
  };
  return { ...base, ...overrides } as UserPost;
}

function makeReply(overrides: Partial<PostReply> = {}): PostReply {
  const base = {
    id: 're_abc123',
    postId: 'up_test_abc',
    authorHandle: '빠른 동료',
    segment: 'attending' as const,
    bodyKo: '좋은 공유 감사합니다.',
    createdAt: '2026-08-01T11:00:00Z',
  };
  return { ...base, ...overrides } as PostReply;
}

// ---------------------------------------------------------------------------
// userPostToThread — kind mappings
// ---------------------------------------------------------------------------

describe('userPostToThread — kind 매핑', () => {
  it('experience → case', () => {
    expect(userPostToThread(makePost({ kind: 'experience' })).kind).toBe('case');
  });

  it('warning → caveat', () => {
    expect(userPostToThread(makePost({ kind: 'warning' })).kind).toBe('caveat');
  });

  it('tip → discussion', () => {
    expect(userPostToThread(makePost({ kind: 'tip' })).kind).toBe('discussion');
  });

  it('protocol → discussion', () => {
    expect(userPostToThread(makePost({ kind: 'protocol' })).kind).toBe('discussion');
  });
});

// ---------------------------------------------------------------------------
// userPostToThread — visibility mappings
// ---------------------------------------------------------------------------

describe('userPostToThread — visibility 매핑', () => {
  it('public → public_verified (CM02 tightening)', () => {
    expect(userPostToThread(makePost({ visibility: 'public' })).visibility).toBe('public_verified');
  });

  it('hospital → hospital', () => {
    expect(userPostToThread(makePost({ visibility: 'hospital' })).visibility).toBe('hospital');
  });

  it('undefined → public_verified', () => {
    const post = makePost();
    delete (post as any).visibility;
    expect(userPostToThread(post).visibility).toBe('public_verified');
  });
});

// ---------------------------------------------------------------------------
// userPostToThread — field mappings
// ---------------------------------------------------------------------------

describe('userPostToThread — 필드 매핑', () => {
  it('bodyKo → bodyMd', () => {
    expect(userPostToThread(makePost({ bodyKo: '테스트 내용' })).bodyMd).toBe('테스트 내용');
  });

  it('upvotes → reactionCounts.helpful', () => {
    expect(userPostToThread(makePost({ upvotes: 7 })).reactionCounts?.helpful).toBe(7);
  });

  it('segment → authorSegment', () => {
    expect(userPostToThread(makePost({ segment: 'r3' })).authorSegment).toBe('r3');
  });

  it('id 보존', () => {
    expect(userPostToThread(makePost({ id: 'up_original_id' })).id).toBe('up_original_id');
  });

  it('title 보존', () => {
    expect(userPostToThread(makePost({ title: '게시물 제목' })).title).toBe('게시물 제목');
  });

  it('guidelineId 보존', () => {
    expect(userPostToThread(makePost({ guidelineId: 'G99' })).guidelineId).toBe('G99');
  });

  it('department → specialty', () => {
    expect(userPostToThread(makePost({ department: '순환기' })).specialty).toBe('순환기');
  });

  it('imageUris 보존', () => {
    const uris = ['file:///img1.jpg', 'file:///img2.jpg'];
    expect(userPostToThread(makePost({ imageUris: uris })).imageUris).toEqual(uris);
  });

  it('expiresAt 보존', () => {
    const exp = '2026-08-02T10:00:00Z';
    expect(userPostToThread(makePost({ expiresAt: exp })).expiresAt).toBe(exp);
  });
});

// ---------------------------------------------------------------------------
// userPostToThread — fixed fields
// ---------------------------------------------------------------------------

describe('userPostToThread — 고정 필드', () => {
  it('pointKey 는 항상 null (레거시 rows 에는 point anchor 없음)', () => {
    expect(userPostToThread(makePost()).pointKey).toBeNull();
  });

  it('phiScrubbed 는 false (서버가 첫 sync 시 redact_phi 실행)', () => {
    expect(userPostToThread(makePost()).phiScrubbed).toBe(false);
  });

  it('status 는 published', () => {
    expect(userPostToThread(makePost()).status).toBe('published');
  });

  it('authorUserId 는 빈 문자열 (레거시 rows 에는 저장 없음)', () => {
    expect(userPostToThread(makePost()).authorUserId).toBe('');
  });
});

// ---------------------------------------------------------------------------
// replyToCommunityReply — field mappings
// ---------------------------------------------------------------------------

describe('replyToCommunityReply — 필드 매핑', () => {
  it('postId → threadId', () => {
    expect(replyToCommunityReply(makeReply({ postId: 'up_thread_ref' })).threadId).toBe('up_thread_ref');
  });

  it('bodyKo → bodyMd', () => {
    expect(replyToCommunityReply(makeReply({ bodyKo: '댓글 내용' })).bodyMd).toBe('댓글 내용');
  });

  it('id 보존', () => {
    expect(replyToCommunityReply(makeReply({ id: 're_keep_me' })).id).toBe('re_keep_me');
  });
});

// ---------------------------------------------------------------------------
// replyToCommunityReply — depth from parentReplyId
// ---------------------------------------------------------------------------

describe('replyToCommunityReply — depth', () => {
  it('parentReplyId 없으면 depth 0', () => {
    const r = replyToCommunityReply(makeReply({ parentReplyId: undefined }));
    expect(r.depth).toBe(0);
    expect(r.parentReplyId).toBeNull();
  });

  it('parentReplyId 있으면 depth 1', () => {
    const r = replyToCommunityReply(makeReply({ parentReplyId: 're_parent_id' }));
    expect(r.depth).toBe(1);
    expect(r.parentReplyId).toBe('re_parent_id');
  });
});

// ---------------------------------------------------------------------------
// replyToCommunityReply — fixed fields
// ---------------------------------------------------------------------------

describe('replyToCommunityReply — 고정 필드', () => {
  it('phiScrubbed 는 false', () => {
    expect(replyToCommunityReply(makeReply()).phiScrubbed).toBe(false);
  });

  it('status 는 published', () => {
    expect(replyToCommunityReply(makeReply()).status).toBe('published');
  });

  it('authorUserId 는 빈 문자열', () => {
    expect(replyToCommunityReply(makeReply()).authorUserId).toBe('');
  });
});
