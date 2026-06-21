/**
 * 오답노트 → FSRS 카드 브리지 — 순수. 본인 노트 텍스트만(저작권 0).
 */
import {
  wrongNoteToCardPayload,
  wrongNoteRefId,
  isWrongNoteCard,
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
});
