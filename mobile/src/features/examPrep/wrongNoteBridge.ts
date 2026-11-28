/**
 * wrongNoteBridge.ts — 오답노트 → FSRS 복습 카드 브리지 (본과 시험 학습 OS 핵심 신규 연결).
 *
 * educere 는 오답노트가 *보관함*(다시 안 봄). 여기서는 오답노트를 쓰는 순간 그것이 곧
 * **복습 단위**가 되도록 — 본인 작성 노트를 srCards.addCard 페이로드로 매핑한다.
 * 그 카드는 FSRS 스케줄에 올라가 examPeakSchedule(시험 정조준)이 자동으로 관리한다.
 *
 * 저작권 0: front/back 은 *사용자 본인 작성* 텍스트(틀린 개념·정답 정리)일 뿐 —
 *   기출/복원 문항 본문이 아니다(roster-paste·studyCards 와 동일하게 본인 자료 device-local).
 * 멱등: refId = `wrong:<noteId>` → addCard 가 같은 노트로 중복 카드 만들지 않음.
 * 순수·결정적. PHI 0 · SaMD 비접촉 · F250(저장 라벨 명사형, front/back 은 사용자 자유 텍스트).
 */
import type { SrCardType } from '@/data/db/schema';
import type { ExamTypeId } from './examTaxonomy';

/** 오답노트 입력 — 사용자 본인 작성. */
export interface WrongNoteInput {
  /** device-local 노트 id(멱등 키). */
  noteId: string;
  /** 틀린 개념/질문(본인 작성). */
  front: string;
  /** 정답/핵심 정리(본인 작성). */
  back: string;
  /** 목표시험(옵션, 분류용). */
  examId?: ExamTypeId;
  /** 과목(옵션, 분류용). */
  subject?: string;
}

/** srCards.addCard 페이로드 형태. */
export interface CardPayload {
  cardType: SrCardType;
  refId: string;
  front: string;
  back: string;
}

const WRONG_PREFIX = 'wrong';

/** 오답노트 카드의 안정적 refId — 멱등 + 역링크. */
export function wrongNoteRefId(noteId: string): string {
  return `${WRONG_PREFIX}:${noteId}`;
}

/** refId 가 오답노트에서 온 카드인지. */
export function isWrongNoteCard(refId: string): boolean {
  return refId.startsWith(`${WRONG_PREFIX}:`);
}

/**
 * 오답노트 → 복습 카드 페이로드. front/back 둘 다 비면 null(카드 생성 X).
 * cardType='note'(스키마 기존 타입 재사용). 본인 텍스트는 trim 만, 변형 없음.
 */
export function wrongNoteToCardPayload(note: WrongNoteInput): CardPayload | null {
  const front = note.front.trim();
  const back = note.back.trim();
  if (!front || !back) return null;
  return {
    cardType: 'note',
    refId: wrongNoteRefId(note.noteId),
    front,
    back,
  };
}

/** 오답노트 카드의 안정적 노트 id — 멱등 refId 의 소스. */
export function makeWrongNoteId(seed: number): string {
  return `${seed.toString(36)}`;
}

/** srCards 카드의 최소 필드(셀렉터 입력). */
export interface SrCardLike {
  id: string;
  refId: string;
  front: string;
  back: string;
  createdAt: number;
}

/** 오답노트 목록 표시용 뷰. */
export interface WrongNoteCardView {
  id: string;
  front: string;
  back: string;
  createdAt: number;
}

/**
 * srCards 레코드 → 오답노트 카드 목록(최신순). 순수.
 * isWrongNoteCard(refId) 인 카드만 — 일반 학습 카드와 섞이지 않는다.
 */
export function selectWrongNoteCards(
  cards: Readonly<Record<string, SrCardLike>>,
): WrongNoteCardView[] {
  return Object.values(cards)
    .filter((c) => isWrongNoteCard(c.refId))
    .sort((a, b) => b.createdAt - a.createdAt)
    .map(({ id, front, back, createdAt }) => ({ id, front, back, createdAt }));
}
