/**
 * guidelineReviewBridge.ts — 가이드라인 북마크 메모 → FSRS 복습 카드 브리지.
 *
 * examPrep 오답노트(본인 작성 → 복습 단위) 패턴을 가이드라인 도메인에 포팅. UpToDate/educere
 * 류 북마크는 *즐겨찾기*(다시 검색). 여기선 북마크에 단 본인 메모(핵심 정리)가 곧 간격반복
 * 복습 단위가 되어 — 찾은 가이드라인을 머릿속에 정착시킨다. srCards 가 시험 정조준과 동일하게 관리.
 *
 * 저작권 0: front=가이드라인 *제목*(서지 메타), back=*사용자 본인 메모* — 가이드라인 본문 0 byte.
 * 멱등: refId = `glreview:<bookmarkId>` → 같은 북마크로 중복 카드 X. 순수·결정적. PHI 0 · F250.
 */
import type { SrCardType } from '@/data/db/schema';

/** 가이드라인 복습 입력 — 북마크(본인 메모). */
export interface GuidelineReviewInput {
  /** 북마크 id(멱등 키). */
  bookmarkId: string;
  /** 가이드라인 제목(서지 메타, titleSnapshot). */
  title: string;
  /** 본인 메모(핵심 정리). */
  memo: string;
}

/** srCards.addCard 페이로드 형태. */
export interface CardPayload {
  cardType: SrCardType;
  refId: string;
  front: string;
  back: string;
}

const GL_PREFIX = 'glreview';

/** 가이드라인 복습 카드의 안정적 refId — 멱등 + 역링크. */
export function glReviewRefId(bookmarkId: string): string {
  return `${GL_PREFIX}:${bookmarkId}`;
}

/** refId 가 가이드라인 복습에서 온 카드인지. */
export function isGuidelineReviewCard(refId: string): boolean {
  return refId.startsWith(`${GL_PREFIX}:`);
}

/**
 * 가이드라인 북마크 메모 → 복습 카드 페이로드. title/memo 둘 다 비면 null(카드 X).
 * cardType='note'(스키마 기존 타입 재사용). 본인 텍스트는 trim 만, 변형 없음.
 */
export function bookmarkToReviewPayload(
  input: GuidelineReviewInput,
): CardPayload | null {
  const front = input.title.trim();
  const back = input.memo.trim();
  if (!front || !back) return null;
  return {
    cardType: 'note',
    refId: glReviewRefId(input.bookmarkId),
    front,
    back,
  };
}

/** 가이드라인 북마크의 최소 필드(배치 입력). */
export interface GuidelineBookmarkLike {
  id: string;
  targetId: string;
  titleSnapshot?: string;
  memo?: string;
}

/**
 * 가이드라인 북마크 목록 → 복습 카드 페이로드 배열. 메모 없는 북마크는 skip(null 제외).
 * title 미상이면 targetId 로 폴백. 순수.
 */
export function bookmarksToReviewPayloads(
  entries: readonly GuidelineBookmarkLike[],
): CardPayload[] {
  return entries
    .map((e) =>
      bookmarkToReviewPayload({
        bookmarkId: e.id,
        title: e.titleSnapshot ?? e.targetId,
        memo: e.memo ?? '',
      }),
    )
    .filter((p): p is CardPayload => p !== null);
}

/** srCards 카드의 최소 필드(셀렉터 입력). */
export interface SrCardLike {
  id: string;
  refId: string;
  front: string;
  back: string;
  createdAt: number;
}

/** 가이드라인 복습 카드 목록 표시용 뷰. */
export interface GuidelineReviewCardView {
  id: string;
  front: string;
  back: string;
  createdAt: number;
}

/**
 * srCards 레코드 → 가이드라인 복습 카드 목록(최신순). 순수.
 * isGuidelineReviewCard(refId) 인 카드만 — 오답노트·일반 학습 카드와 섞이지 않는다.
 */
export function selectGuidelineReviewCards(
  cards: Readonly<Record<string, SrCardLike>>,
): GuidelineReviewCardView[] {
  return Object.values(cards)
    .filter((c) => isGuidelineReviewCard(c.refId))
    .sort((a, b) => b.createdAt - a.createdAt)
    .map(({ id, front, back, createdAt }) => ({ id, front, back, createdAt }));
}
