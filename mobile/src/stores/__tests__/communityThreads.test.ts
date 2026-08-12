/**
 * communityThreads + contentReports — store unit tests (Round 334).
 *
 * Verified:
 *   1. Initial state — empty threads/replies
 *   2. createThread — success path; id prefix thr_; phiScrubbed forced false
 *   3. createThread — F250 reject
 *   4. createThread — PHI reject
 *   5. createThread — caveat axes required
 *   6. createThread — caveat success with axes
 *   7. listForPoint — point match / guideline-level (pointKey null) / hidden excluded
 *   8. listByKind — kind filter
 *   9. countForPoint — matches listForPoint
 *  10. addReply — success; thread.replyCount incremented
 *  11. addReply — F250 reject
 *  12. hideThread — status='hidden'; moderation stamped
 *  13. closeCase — success; caseSummary + caseClosedAt set
 *  14. closeCase — empty summary → false
 *  15. toPublicThread — authorUserId stripped
 *  16. fileReport — spam → autoHide false; id prefix rep_
 *  17. fileReport — phi → autoHide true; thread auto-hidden
 *  18. fileReport — copyright → autoHide true
 *  19. fileReport — clinical_error → autoHide false
 *
 * PHI 0. No patient identifiers in any test strings.
 */

jest.mock('react-native-url-polyfill/auto', () => {});

import { useCommunityThreadsStore } from '../communityThreads';
import { useContentReportsStore } from '../contentReports';
import type { CreateThreadInput, AddReplyInput } from '../communityThreads';

// ---------------------------------------------------------------------------
// Reset helpers
// ---------------------------------------------------------------------------

function resetStores() {
  useCommunityThreadsStore.setState({ threads: {}, replies: {} });
  useContentReportsStore.setState({ reports: [] });
}

beforeEach(resetStores);

function threads() {
  return useCommunityThreadsStore.getState();
}

function reports() {
  return useContentReportsStore.getState();
}

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

function makeThreadInput(overrides: Partial<CreateThreadInput> = {}): CreateThreadInput {
  return {
    kind: 'discussion',
    guidelineId: 'G01',
    pointKey: 'dx-criteria.1',
    hospitalCode: null,
    circleId: null,
    specialty: null,
    category: null,
    visibility: 'public_verified',
    identityMode: 'handle',
    authorHandle: '차분한 관찰자',
    authorSegment: 'r2',
    authorUserId: 'user_abc123',
    title: '임상 고찰',
    bodyMd: '이 기준에 대한 현장 경험을 공유합니다.',
    reactionCounts: {},
    ...overrides,
  };
}

function makeReplyInput(threadId: string, overrides: Partial<AddReplyInput> = {}): AddReplyInput {
  return {
    threadId,
    parentReplyId: null,
    depth: 0,
    isQuestion: false,
    authorHandle: '빠른 동료',
    authorSegment: 'r3',
    authorUserId: 'user_def456',
    bodyMd: '좋은 공유 감사합니다.',
    reactionCounts: {},
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// 1. Initial state
// ---------------------------------------------------------------------------

describe('communityThreads 초기 상태', () => {
  it('threads 와 replies 는 빈 객체', () => {
    expect(threads().threads).toEqual({});
    expect(threads().replies).toEqual({});
  });
});

// ---------------------------------------------------------------------------
// 2–6. createThread
// ---------------------------------------------------------------------------

describe('createThread', () => {
  it('유효한 입력 → CommunityThread 반환 (id prefix thr_)', () => {
    const t = threads().createThread(makeThreadInput());
    expect(t).not.toBeNull();
    expect(t!.id).toMatch(/^thr_/);
    expect(t!.status).toBe('published');
    expect(t!.replyCount).toBe(0);
    expect(threads().threads[t!.id]).toBeDefined();
  });

  it('phiScrubbed 는 항상 false — 클라이언트 강제 (L2-1)', () => {
    const t = threads().createThread(makeThreadInput());
    expect(t!.phiScrubbed).toBe(false);
  });

  it('F250 금지 동사 포함 → null (게시 거부)', () => {
    const t = threads().createThread(
      makeThreadInput({ bodyMd: '항생제를 투여합니다.' }),
    );
    expect(t).toBeNull();
    expect(Object.keys(threads().threads)).toHaveLength(0);
  });

  it('PHI 패턴 포함 → null (게시 거부)', () => {
    const t = threads().createThread(
      makeThreadInput({ bodyMd: '환자 900101-1234567 케이스.' }),
    );
    expect(t).toBeNull();
  });

  it('caveat — contextAxes 없으면 null', () => {
    const t = threads().createThread(
      makeThreadInput({
        kind: 'caveat',
        caveat: { contextAxes: [], confidence: 'personal', evidenceLinks: [] },
      }),
    );
    expect(t).toBeNull();
  });

  it('caveat — contextAxes 있으면 성공', () => {
    const t = threads().createThread(
      makeThreadInput({
        kind: 'caveat',
        bodyMd: '고령 환자에서 다른 양상을 보입니다.',
        caveat: { contextAxes: ['고령75+'], confidence: 'personal', evidenceLinks: [] },
      }),
    );
    expect(t).not.toBeNull();
    expect(t!.kind).toBe('caveat');
    expect(t!.caveat?.contextAxes).toContain('고령75+');
  });
});

// ---------------------------------------------------------------------------
// 7. listForPoint
// ---------------------------------------------------------------------------

describe('listForPoint', () => {
  it('guidelineId + pointKey 일치하는 published 쓰레드만 반환', () => {
    threads().createThread(makeThreadInput({ guidelineId: 'G01', pointKey: 'dx.1' }));
    threads().createThread(makeThreadInput({ guidelineId: 'G01', pointKey: 'dx.2' }));
    threads().createThread(makeThreadInput({ guidelineId: 'G02', pointKey: 'dx.1' }));

    const results = threads().listForPoint('G01', 'dx.1');
    expect(results).toHaveLength(1);
    expect(results[0]!.pointKey).toBe('dx.1');
    expect(results[0]!.guidelineId).toBe('G01');
  });

  it('pointKey null → 가이드라인-레벨 쓰레드만 반환', () => {
    threads().createThread(makeThreadInput({ guidelineId: 'G01', pointKey: null }));
    threads().createThread(makeThreadInput({ guidelineId: 'G01', pointKey: 'dx.1' }));
    threads().createThread(makeThreadInput({ guidelineId: 'G01', pointKey: null }));

    const results = threads().listForPoint('G01', null);
    expect(results).toHaveLength(2);
    results.forEach((t) => expect(t.pointKey).toBeNull());
  });

  it('hidden 상태 쓰레드 제외', () => {
    const t = threads().createThread(
      makeThreadInput({ guidelineId: 'G01', pointKey: 'pk1' }),
    )!;
    threads().hideThread(t.id, '테스트 사유');

    const results = threads().listForPoint('G01', 'pk1');
    expect(results).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// 8. listByKind
// ---------------------------------------------------------------------------

describe('listByKind', () => {
  it('guidelineId 내 kind 로 필터링', () => {
    threads().createThread(makeThreadInput({ kind: 'discussion' }));
    threads().createThread(
      makeThreadInput({
        kind: 'caveat',
        bodyMd: '고령 환자 고찰.',
        caveat: { contextAxes: ['고령75+'], confidence: 'personal', evidenceLinks: [] },
      }),
    );

    const discussions = threads().listByKind('G01', 'discussion');
    const caveats = threads().listByKind('G01', 'caveat');
    expect(discussions).toHaveLength(1);
    expect(caveats).toHaveLength(1);
  });
});

// ---------------------------------------------------------------------------
// 9. countForPoint
// ---------------------------------------------------------------------------

describe('countForPoint', () => {
  it('listForPoint 개수와 일치', () => {
    threads().createThread(makeThreadInput({ guidelineId: 'G01', pointKey: 'pk1' }));
    threads().createThread(makeThreadInput({ guidelineId: 'G01', pointKey: 'pk1' }));
    threads().createThread(makeThreadInput({ guidelineId: 'G01', pointKey: 'pk2' }));

    expect(threads().countForPoint('G01', 'pk1')).toBe(2);
    expect(threads().countForPoint('G01', 'pk2')).toBe(1);
    expect(threads().countForPoint('G01', null)).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// 10–11. addReply
// ---------------------------------------------------------------------------

describe('addReply', () => {
  it('유효한 댓글 추가 + thread.replyCount 증가', () => {
    const t = threads().createThread(makeThreadInput())!;
    const reply = threads().addReply(makeReplyInput(t.id));

    expect(reply).not.toBeNull();
    expect(threads().replies[reply!.id]).toBeDefined();
    expect(threads().threads[t.id]!.replyCount).toBe(1);
  });

  it('F250 금지 동사 포함 댓글 → null', () => {
    const t = threads().createThread(makeThreadInput())!;
    const reply = threads().addReply(
      makeReplyInput(t.id, { bodyMd: '권고 사항을 권장합니다.' }),
    );
    expect(reply).toBeNull();
    expect(threads().threads[t.id]!.replyCount).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// 12. hideThread
// ---------------------------------------------------------------------------

describe('hideThread', () => {
  it('status 를 hidden 으로 변경하고 moderation 스탬프', () => {
    const t = threads().createThread(makeThreadInput())!;
    threads().hideThread(t.id, '신고 내용 부적절');

    const updated = threads().threads[t.id];
    expect(updated!.status).toBe('hidden');
    expect(updated!.moderation?.hiddenAt).toBeDefined();
    expect(updated!.moderation?.reviewedBy).toBe('신고 내용 부적절');
    expect(updated!.moderation?.reportCount).toBe(1);
  });

  it('존재하지 않는 id → no-op', () => {
    threads().hideThread('thr_nonexistent', '사유');
    expect(Object.keys(threads().threads)).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// 13–14. closeCase
// ---------------------------------------------------------------------------

describe('closeCase', () => {
  it('유효한 요약으로 케이스 종결', () => {
    const t = threads().createThread(
      makeThreadInput({ kind: 'case', bodyMd: '증례를 공유합니다.' }),
    )!;
    const ok = threads().closeCase(t.id, '진단이 확인되었습니다.');

    expect(ok).toBe(true);
    const updated = threads().threads[t.id];
    expect(updated!.caseSummary).toBe('진단이 확인되었습니다.');
    expect(updated!.caseClosedAt).toBeDefined();
  });

  it('빈 요약 → false (검증 실패)', () => {
    const t = threads().createThread(
      makeThreadInput({ kind: 'case', bodyMd: '증례를 공유합니다.' }),
    )!;
    const ok = threads().closeCase(t.id, '');
    expect(ok).toBe(false);
    expect(threads().threads[t.id]!.caseSummary).toBeUndefined();
  });

  it('F250 동사 포함 요약 → false', () => {
    const t = threads().createThread(
      makeThreadInput({ kind: 'case', bodyMd: '증례를 공유합니다.' }),
    )!;
    const ok = threads().closeCase(t.id, '이 경우 PCI를 시행합니다.');
    expect(ok).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// 15. toPublicThread
// ---------------------------------------------------------------------------

describe('toPublicThread', () => {
  it('authorUserId 를 제거한 객체 반환 (L2-1)', () => {
    const t = threads().createThread(
      makeThreadInput({ authorUserId: 'secret_user_id' }),
    )!;
    const pub = threads().toPublicThread(t);

    expect('authorUserId' in pub).toBe(false);
    expect(pub.authorHandle).toBe('차분한 관찰자');
    expect(pub.id).toBe(t.id);
  });
});

// ---------------------------------------------------------------------------
// 16–19. contentReports
// ---------------------------------------------------------------------------

describe('contentReports — fileReport', () => {
  it('spam 신고 → autoHide false; id prefix rep_', () => {
    const result = reports().fileReport({
      targetType: 'thread',
      targetId: 'thr_fake',
      reason: 'spam',
      reporterUserId: 'user_xyz',
    });
    expect(result.report.id).toMatch(/^rep_/);
    expect(result.autoHide).toBe(false);
    expect(reports().reports).toHaveLength(1);
    expect(result.report.status).toBe('open');
  });

  it('phi 신고 → autoHide true + thread 즉시 숨김', () => {
    const t = threads().createThread(makeThreadInput())!;

    const result = reports().fileReport({
      targetType: 'thread',
      targetId: t.id,
      reason: 'phi',
      reporterUserId: 'user_xyz',
    });

    expect(result.autoHide).toBe(true);
    expect(threads().threads[t.id]!.status).toBe('hidden');
  });

  it('copyright 신고 → autoHide true', () => {
    const t = threads().createThread(makeThreadInput())!;
    const result = reports().fileReport({
      targetType: 'thread',
      targetId: t.id,
      reason: 'copyright',
      reporterUserId: 'user_xyz',
    });
    expect(result.autoHide).toBe(true);
    expect(threads().threads[t.id]!.status).toBe('hidden');
  });

  it('clinical_error 신고 → autoHide false (관리자 검토 필요)', () => {
    const t = threads().createThread(makeThreadInput())!;
    const result = reports().fileReport({
      targetType: 'thread',
      targetId: t.id,
      reason: 'clinical_error',
      reporterUserId: 'user_xyz',
    });
    expect(result.autoHide).toBe(false);
    expect(threads().threads[t.id]!.status).toBe('published');
  });

  it('note 필드 저장', () => {
    const result = reports().fileReport({
      targetType: 'adaptation',
      targetId: 'adp_test',
      reason: 'other',
      reporterUserId: 'user_xyz',
      note: '추가 설명입니다.',
    });
    expect(result.report.note).toBe('추가 설명입니다.');
  });
});
