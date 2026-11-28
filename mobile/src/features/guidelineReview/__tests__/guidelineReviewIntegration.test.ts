/**
 * 가이드라인 복습 end-to-end 통합 — 북마크 메모 → 복습 카드 등록 → 조회.
 * useGuidelineReview 가 수행하는 데이터 흐름을 실제 bookmarks + srCards store 로 검증.
 * 저작권 0: 제목(메타)+본인 메모만, device-local. AsyncStorage mock.
 */
import {
  bookmarksToReviewPayloads,
  selectGuidelineReviewCards,
} from '../guidelineReviewBridge';
import { useBookmarksStore } from '@/stores/bookmarks';
import { useSrCardsStore } from '@/stores/srCards';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn().mockResolvedValue(null),
  setItem: jest.fn().mockResolvedValue(undefined),
  removeItem: jest.fn().mockResolvedValue(undefined),
  getAllKeys: jest.fn().mockResolvedValue([]),
  multiGet: jest.fn().mockResolvedValue([]),
  multiSet: jest.fn().mockResolvedValue(undefined),
  multiRemove: jest.fn().mockResolvedValue(undefined),
  clear: jest.fn().mockResolvedValue(undefined),
}));

beforeEach(() => {
  useSrCardsStore.getState().clearAll();
  useBookmarksStore.setState({ entriesById: {} });
});

describe('가이드라인 북마크 메모 → 복습 카드 end-to-end', () => {
  it('메모 단 가이드라인 북마크만 복습 카드로 등록 → 조회', () => {
    const bm = useBookmarksStore.getState();
    const id1 = bm.add({
      targetType: 'guideline',
      targetId: 'gl-stemi',
      titleSnapshot: '급성 심근경색 진료지침',
    });
    const id2 = bm.add({
      targetType: 'guideline',
      targetId: 'gl-afib',
      titleSnapshot: '심방세동 진료지침',
    });
    bm.setMemo(id1, '재관류 시점 기준');
    // id2 는 메모 없음 → 복습 후보 아님

    const guidelineBookmarks = useBookmarksStore.getState().getByType('guideline');
    const payloads = bookmarksToReviewPayloads(guidelineBookmarks);
    expect(payloads).toHaveLength(1);

    payloads.forEach((p) => useSrCardsStore.getState().addCard(p));

    const reviewCards = selectGuidelineReviewCards(useSrCardsStore.getState().cards);
    expect(reviewCards).toHaveLength(1);
    expect(reviewCards[0]?.front).toBe('급성 심근경색 진료지침');
    expect(reviewCards[0]?.back).toBe('재관류 시점 기준');
    expect(id2).toBeTruthy(); // 사용됨(메모 없어 복습 제외)
  });

  it('멱등 — 같은 북마크 두 번 등록해도 복습 카드 1장', () => {
    const bm = useBookmarksStore.getState();
    const id = bm.add({
      targetType: 'guideline',
      targetId: 'gl-x',
      titleSnapshot: '지침 X',
    });
    bm.setMemo(id, '핵심');

    const payloads = bookmarksToReviewPayloads(
      useBookmarksStore.getState().getByType('guideline'),
    );
    useSrCardsStore.getState().addCard(payloads[0]!);
    useSrCardsStore.getState().addCard(payloads[0]!);

    expect(
      selectGuidelineReviewCards(useSrCardsStore.getState().cards),
    ).toHaveLength(1);
  });
});
