/**
 * 오답노트 → FSRS 카드 브리지 — 순수. 본인 노트 텍스트만(저작권 0).
 */
import {
  wrongNoteToCardPayload,
  wrongNoteRefId,
  isWrongNoteCard,
  makeWrongNoteId,
  selectWrongNoteCards,
  type SrCardLike,
  type WrongNoteInput,
} from '../wrongNoteBridge';

const note = (over: Partial<WrongNoteInput> = {}): WrongNoteInput => ({
  noteId: 'n1',
  front: '내가 헷갈린 개념',
  back: '핵심 정리',
  ...over,
});

describe('wrongNoteBridge', () => {
  it('유효 노트 → cardType note·멱등 refId·trim front/back', () => {
    const p = wrongNoteToCardPayload(note({ front: '  개념  ', back: '  답  ' }));
    expect(p).toEqual({
      cardType: 'note',
      refId: 'wrong:n1',
      front: '개념',
      back: '답',
    });
  });

  it('front 또는 back 비면 → null(카드 생성 X)', () => {
    expect(wrongNoteToCardPayload(note({ front: '   ' }))).toBeNull();
    expect(wrongNoteToCardPayload(note({ back: '' }))).toBeNull();
  });

  it('wrongNoteRefId: wrong:<noteId>', () => {
    expect(wrongNoteRefId('abc')).toBe('wrong:abc');
  });

  it('isWrongNoteCard: 오답노트 카드만 true', () => {
    expect(isWrongNoteCard('wrong:n1')).toBe(true);
    expect(isWrongNoteCard('guideline:stemi')).toBe(false);
    expect(isWrongNoteCard('note:x')).toBe(false);
  });

  it('멱등 — 같은 noteId → 같은 refId(중복 카드 방지)', () => {
    const a = wrongNoteToCardPayload(note({ noteId: 'same' }));
    const b = wrongNoteToCardPayload(note({ noteId: 'same', back: '다른 정리' }));
    expect(a?.refId).toBe(b?.refId);
  });

  it('makeWrongNoteId — seed → 안정적 문자열 id', () => {
    expect(makeWrongNoteId(0)).toBe('0');
    expect(makeWrongNoteId(123)).toBe(makeWrongNoteId(123));
    expect(makeWrongNoteId(1)).not.toBe(makeWrongNoteId(2));
  });
});

describe('selectWrongNoteCards', () => {
  const card = (over: Partial<SrCardLike> = {}): SrCardLike => ({
    id: 'c1',
    refId: 'wrong:n1',
    front: '개념',
    back: '정리',
    createdAt: 1000,
    ...over,
  });

  it('오답노트 카드만(isWrongNoteCard) 선별', () => {
    const cards = {
      a: card({ id: 'a', refId: 'wrong:1' }),
      b: card({ id: 'b', refId: 'guideline:stemi' }),
      c: card({ id: 'c', refId: 'wrong:2' }),
    };
    const out = selectWrongNoteCards(cards);
    expect(out.map((c) => c.id).sort()).toEqual(['a', 'c']);
  });

  it('최신순(createdAt desc) 정렬', () => {
    const cards = {
      a: card({ id: 'a', refId: 'wrong:1', createdAt: 100 }),
      b: card({ id: 'b', refId: 'wrong:2', createdAt: 300 }),
      c: card({ id: 'c', refId: 'wrong:3', createdAt: 200 }),
    };
    expect(selectWrongNoteCards(cards).map((c) => c.id)).toEqual(['b', 'c', 'a']);
  });

  it('오답노트 카드 없으면 빈 배열', () => {
    expect(selectWrongNoteCards({ a: card({ refId: 'note:x' }) })).toEqual([]);
  });
});
