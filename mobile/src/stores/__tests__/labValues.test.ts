/**
 * LB01 — labValues Zustand store 단위 테스트
 */

import { useLabValuesStore } from '../labValues';

function reset() {
  useLabValuesStore.setState({ favorites: [], recentlyViewed: [] });
}

beforeEach(() => {
  reset();
});

describe('favorites', () => {
  test('초기 상태 비어있음', () => {
    expect(useLabValuesStore.getState().favorites).toEqual([]);
  });

  test('addFavorite 추가', () => {
    useLabValuesStore.getState().addFavorite('lab-k');
    expect(useLabValuesStore.getState().favorites).toContain('lab-k');
  });

  test('중복 추가 idempotent', () => {
    useLabValuesStore.getState().addFavorite('lab-k');
    useLabValuesStore.getState().addFavorite('lab-k');
    const count = useLabValuesStore
      .getState()
      .favorites.filter((f) => f === 'lab-k').length;
    expect(count).toBe(1);
  });

  test('removeFavorite 제거', () => {
    useLabValuesStore.getState().addFavorite('lab-k');
    useLabValuesStore.getState().removeFavorite('lab-k');
    expect(useLabValuesStore.getState().favorites).not.toContain('lab-k');
  });

  test('isFavorite 반영', () => {
    expect(useLabValuesStore.getState().isFavorite('lab-hb')).toBe(false);
    useLabValuesStore.getState().addFavorite('lab-hb');
    expect(useLabValuesStore.getState().isFavorite('lab-hb')).toBe(true);
  });
});

describe('recentlyViewed', () => {
  test('addRecentlyViewed 맨 앞 추가', () => {
    useLabValuesStore.getState().addRecentlyViewed('lab-na');
    useLabValuesStore.getState().addRecentlyViewed('lab-k');
    expect(useLabValuesStore.getState().getRecentlyViewed()[0]).toBe('lab-k');
  });

  test('중복은 맨 앞으로 이동 (중복 없음)', () => {
    useLabValuesStore.getState().addRecentlyViewed('lab-na');
    useLabValuesStore.getState().addRecentlyViewed('lab-k');
    useLabValuesStore.getState().addRecentlyViewed('lab-na');
    const recent = useLabValuesStore.getState().getRecentlyViewed();
    expect(recent[0]).toBe('lab-na');
    expect(recent.filter((r) => r === 'lab-na').length).toBe(1);
  });

  test('최대 20개 유지', () => {
    for (let i = 0; i < 25; i++) {
      useLabValuesStore.getState().addRecentlyViewed(`lab-${i}`);
    }
    expect(useLabValuesStore.getState().getRecentlyViewed().length).toBe(20);
  });

  test('가장 오래된 항목 제거됨', () => {
    for (let i = 0; i < 25; i++) {
      useLabValuesStore.getState().addRecentlyViewed(`lab-${i}`);
    }
    const recent = useLabValuesStore.getState().getRecentlyViewed();
    expect(recent).not.toContain('lab-0');
    expect(recent[0]).toBe('lab-24');
  });
});
