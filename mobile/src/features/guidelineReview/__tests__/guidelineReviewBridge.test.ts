/**
 * 가이드라인 북마크 메모 → FSRS 복습 카드 브리지 — 순수. 제목(메타)+본인 메모만(본문 0).
 */
import {
  bookmarkToReviewPayload,
  bookmarksToReviewPayloads,
  glReviewRefId,
  isGuidelineReviewCard,
  selectGuidelineReviewCards,
  type GuidelineBookmarkLike,
  type SrCardLike,
} from '../guidelineReviewBridge';

describe('guidelineReviewBridge', () => {
  it('유효 입력 → cardType note·멱등 refId·trim', () => {
    const p = bookmarkToReviewPayload({
      bookmarkId: 'bm1',
      title: '  급성 심근경색 진료지침  ',
      memo: '  재관류 시점 기준  ',
    });
    expect(p).toEqual({
      cardType: 'note',
      refId: 'glreview:bm1',
      front: '급성 심근경색 진료지침',
      back: '재관류 시점 기준',
    });
  });

  it('title 또는 memo 비면 → null', () => {
    expect(bookmarkToReviewPayload({ bookmarkId: 'b', title: '제목', memo: '  ' })).toBeNull();
    expect(bookmarkToReviewPayload({ bookmarkId: 'b', title: '', memo: '메모' })).toBeNull();
  });

  it('glReviewRefId / isGuidelineReviewCard', () => {
    expect(glReviewRefId('x')).toBe('glreview:x');
    expect(isGuidelineReviewCard('glreview:x')).toBe(true);
    expect(isGuidelineReviewCard('wrong:n1')).toBe(false);
    expect(isGuidelineReviewCard('guideline:stemi')).toBe(false);
  });

  it('멱등 — 같은 북마크 id → 같은 refId', () => {
    const a = bookmarkToReviewPayload({ bookmarkId: 'same', title: 'T', memo: 'A' });
    const b = bookmarkToReviewPayload({ bookmarkId: 'same', title: 'T', memo: 'B' });
    expect(a?.refId).toBe(b?.refId);
  });

  it('bookmarksToReviewPayloads — 메모 있는 북마크만, title 폴백=targetId', () => {
    const entries: GuidelineBookmarkLike[] = [
      { id: 'a', targetId: 'gl-a', titleSnapshot: 'STEMI', memo: '핵심' },
      { id: 'b', targetId: 'gl-b', titleSnapshot: 'AFib' }, // 메모 없음 → skip
      { id: 'c', targetId: 'gl-c', memo: '폴백 제목' }, // titleSnapshot 없음 → targetId
    ];
    const payloads = bookmarksToReviewPayloads(entries);
    expect(payloads).toHaveLength(2);
    expect(payloads[0]).toMatchObject({ refId: 'glreview:a', front: 'STEMI', back: '핵심' });
    expect(payloads[1]).toMatchObject({ refId: 'glreview:c', front: 'gl-c' });
  });
});

describe('selectGuidelineReviewCards', () => {
  const card = (over: Partial<SrCardLike> = {}): SrCardLike => ({
    id: 'c1',
    refId: 'glreview:b1',
    front: '지침',
    back: '메모',
    createdAt: 100,
    ...over,
  });

  it('가이드라인 복습 카드만, 최신순', () => {
    const cards = {
      a: card({ id: 'a', refId: 'glreview:1', createdAt: 100 }),
      b: card({ id: 'b', refId: 'wrong:2', createdAt: 999 }), // 오답노트 → 제외
      c: card({ id: 'c', refId: 'glreview:3', createdAt: 300 }),
    };
    expect(selectGuidelineReviewCards(cards).map((c) => c.id)).toEqual(['c', 'a']);
  });

  it('없으면 빈 배열', () => {
    expect(selectGuidelineReviewCards({ x: card({ refId: 'note:x' }) })).toEqual([]);
  });
});
