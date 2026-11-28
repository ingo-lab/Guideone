/**
 * 오답노트 브리지 end-to-end 통합 — 작성(payload) → srCards.addCard → 복습 카드 조회.
 *
 * /wrong-notes 화면이 수행하는 데이터 흐름을 실제 srCards store 로 검증(렌더 없이).
 * 저작권 0: front/back 은 본인 작성 텍스트, device-local. AsyncStorage mock.
 */
import {
  makeWrongNoteId,
  selectWrongNoteCards,
  wrongNoteToCardPayload,
} from '../wrongNoteBridge';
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
});

describe('오답노트 → FSRS 카드 end-to-end', () => {
  it('작성 → srCards 복습 카드 등록 → 오답노트 목록 조회', () => {
    const payload = wrongNoteToCardPayload({
      noteId: makeWrongNoteId(1),
      front: '심방세동 항응고 기준',
      back: '점수 기준으로 판단',
    });
    expect(payload).not.toBeNull();

    useSrCardsStore.getState().addCard(payload!);

    const notes = selectWrongNoteCards(useSrCardsStore.getState().cards);
    expect(notes).toHaveLength(1);
    expect(notes[0]?.front).toBe('심방세동 항응고 기준');
    expect(notes[0]?.back).toBe('점수 기준으로 판단');
  });

  it('멱등 — 같은 노트 두 번 저장해도 복습 카드 1장', () => {
    const payload = wrongNoteToCardPayload({
      noteId: makeWrongNoteId(2),
      front: '같은 개념',
      back: '같은 정리',
    })!;
    useSrCardsStore.getState().addCard(payload);
    useSrCardsStore.getState().addCard(payload);

    expect(selectWrongNoteCards(useSrCardsStore.getState().cards)).toHaveLength(1);
  });

  it('front/back 비면 payload null → 카드 등록 안 함', () => {
    const payload = wrongNoteToCardPayload({
      noteId: makeWrongNoteId(3),
      front: '   ',
      back: '정리',
    });
    expect(payload).toBeNull();
    expect(selectWrongNoteCards(useSrCardsStore.getState().cards)).toHaveLength(0);
  });
});
