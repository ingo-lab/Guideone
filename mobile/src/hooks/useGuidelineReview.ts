/**
 * useGuidelineReview — 가이드라인 복습 데이터 brain.
 *
 * 가이드라인 북마크(bookmarks store, targetType='guideline') 중 본인 메모가 있는 것을 복습 카드
 * 후보로 노출하고, srCards 에 등록된 가이드라인 복습 카드를 함께 반환. 등록 액션은 멱등(addCard).
 *
 * 저작권 0: 제목(메타)+본인 메모만. PHI 0. SaMD 비접촉. F250. 셀렉터·페이로드는 브리지(순수) 재사용.
 */
import { useMemo } from 'react';

import {
  bookmarkToReviewPayload,
  glReviewRefId,
  isGuidelineReviewCard,
  selectGuidelineReviewCards,
  type GuidelineReviewCardView,
} from '@/features/guidelineReview/guidelineReviewBridge';
import { useBookmarksStore } from '@/stores/bookmarks';
import { useSrCardsStore } from '@/stores/srCards';

/** 메모 단 가이드라인 북마크(복습 카드 후보). */
export interface MemoBookmark {
  bookmarkId: string;
  title: string;
  memo: string;
  /** 이미 복습 카드로 등록됐는지. */
  inReview: boolean;
}

export interface GuidelineReviewData {
  /** 메모 단 가이드라인 북마크(최신순). */
  memoBookmarks: MemoBookmark[];
  /** 등록된 가이드라인 복습 카드(최신순). */
  reviewCards: GuidelineReviewCardView[];
  /** 메모 북마크 1건을 복습 카드로 등록(멱등). */
  pushToReview: (bookmarkId: string) => void;
  /** 미등록 메모 북마크 전부 등록. */
  pushAllToReview: () => void;
}

export function useGuidelineReview(): GuidelineReviewData {
  const entriesById = useBookmarksStore((s) => s.entriesById);
  const cards = useSrCardsStore((s) => s.cards);
  const addCard = useSrCardsStore((s) => s.addCard);

  // 이미 복습 카드로 등록된 refId 집합
  const inReviewRefIds = useMemo(() => {
    const set = new Set<string>();
    for (const c of Object.values(cards)) {
      if (isGuidelineReviewCard(c.refId)) set.add(c.refId);
    }
    return set;
  }, [cards]);

  const memoBookmarks = useMemo<MemoBookmark[]>(() => {
    return Object.values(entriesById)
      .filter(
        (e) => e.targetType === 'guideline' && (e.memo ?? '').trim().length > 0,
      )
      .sort((a, b) => b.createdAt - a.createdAt)
      .map((e) => ({
        bookmarkId: e.id,
        title: e.titleSnapshot ?? e.targetId,
        memo: (e.memo ?? '').trim(),
        inReview: inReviewRefIds.has(glReviewRefId(e.id)),
      }));
  }, [entriesById, inReviewRefIds]);

  const reviewCards = useMemo(() => selectGuidelineReviewCards(cards), [cards]);

  const pushToReview = (bookmarkId: string) => {
    const bm = memoBookmarks.find((m) => m.bookmarkId === bookmarkId);
    if (!bm) return;
    const payload = bookmarkToReviewPayload({
      bookmarkId,
      title: bm.title,
      memo: bm.memo,
    });
    if (payload) addCard(payload);
  };

  const pushAllToReview = () => {
    for (const m of memoBookmarks) {
      if (m.inReview) continue;
      const payload = bookmarkToReviewPayload({
        bookmarkId: m.bookmarkId,
        title: m.title,
        memo: m.memo,
      });
      if (payload) addCard(payload);
    }
  };

  return { memoBookmarks, reviewCards, pushToReview, pushAllToReview };
}
