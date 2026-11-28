/**
 * cardSource.ts — FSRS 복습 카드의 *출처* 판별 (순수).
 *
 * sr.tsx 통합 복습 큐(dueToday)에는 임상점수·계산기·진료지침·케이스 카드와 함께 시험 오답노트
 * (wrong:)·가이드라인 복습(glreview:) 카드가 모두 srCards 로 섞여 든다. 모두 cardType='note'
 * 라 기존 라벨은 다 '노트'로 뭉쳤다 — refId 프리픽스로 출처를 갈라 "지금 뭘 복습 중인지" 맥락 유지.
 *
 * 일반 SRS 는 카드가 다 똑같아 보인다. 여기선 한 큐에 섞이되 출처 배지로 학습 루프들이
 * 한 흐름이면서 각자 정체성을 유지한다. 저작권 0(메타 판별만). 순수·결정적. PHI 0 · F250.
 */
import { isWrongNoteCard } from '@/features/examPrep/wrongNoteBridge';
import { isGuidelineReviewCard } from '@/features/guidelineReview/guidelineReviewBridge';

export type CardSourceKey =
  | 'guideline'
  | 'score'
  | 'calc'
  | 'score-case'
  | 'examWrong'
  | 'guidelineReview'
  | 'note';

/** 출처 판별에 필요한 카드 최소 필드. */
export interface CardSourceInput {
  cardType: string;
  refId: string;
}

/**
 * 카드 출처 키. note 카드는 refId 프리픽스로 시험 오답/가이드라인 복습/일반 노트를 가른다.
 * 그 외는 cardType 그대로. 순수.
 */
export function cardSourceKey(card: CardSourceInput): CardSourceKey {
  if (card.cardType === 'note') {
    if (isWrongNoteCard(card.refId)) return 'examWrong';
    if (isGuidelineReviewCard(card.refId)) return 'guidelineReview';
    return 'note';
  }
  switch (card.cardType) {
    case 'guideline':
      return 'guideline';
    case 'score':
      return 'score';
    case 'calc':
      return 'calc';
    case 'score-case':
      return 'score-case';
    default:
      return 'note';
  }
}

const LABEL_KO: Record<CardSourceKey, string> = {
  guideline: '진료지침',
  score: '임상점수',
  calc: '계산기',
  'score-case': '케이스',
  examWrong: '시험 오답',
  guidelineReview: '가이드라인 복습',
  note: '노트',
};

/** 출처 라벨(한국어, 명사형). sr.tsx 통합 큐 라벨. */
export function cardSourceLabelKo(card: CardSourceInput): string {
  return LABEL_KO[cardSourceKey(card)];
}
