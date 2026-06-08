/**
 * mnemonicPrefs Zustand store — 단위 테스트 (Round 242 "니모닉 사전 즐겨찾기").
 *
 * 검증 항목:
 *   1. 초기 상태 — 빈 favorites 배열
 *   2. toggleFavorite — 추가/제거 토글
 *   3. toggleFavorite — newest-first 추가
 *   4. toggleFavorite — 중복 누적 없음(dedup)
 *   5. toggleFavorite — 빈/공백 무시
 *   6. persist 설정/shape 검증 (go.mnemonic-prefs.v1, favorites 만 직렬화)
 *
 * mnemonic id 문자열만 저장. PHI 없음. 순수 상태 + 퍼시스트.
 */

jest.mock('react-native-url-polyfill/auto', () => {});

import { useMnemonicPrefsStore } from '../mnemonicPrefs';

function resetStore() {
  useMnemonicPrefsStore.setState((s) => ({ ...s, favorites: [] }));
}

beforeEach(resetStore);

describe('mnemonicPrefs store', () => {
  it('초기 상태는 빈 favorites 배열이다', () => {
    expect(useMnemonicPrefsStore.getState().favorites).toEqual([]);
  });

  it('toggleFavorite 가 추가/제거를 토글한다', () => {
    const { toggleFavorite } = useMnemonicPrefsStore.getState();
    toggleFavorite('mudpiles');
    expect(useMnemonicPrefsStore.getState().favorites).toEqual(['mudpiles']);
    toggleFavorite('mudpiles'); // 다시 → 제거
    expect(useMnemonicPrefsStore.getState().favorites).toEqual([]);
  });

  it('toggleFavorite 는 newest-first 로 추가한다', () => {
    const { toggleFavorite } = useMnemonicPrefsStore.getState();
    toggleFavorite('mudpiles');
    toggleFavorite('socrates');
    expect(useMnemonicPrefsStore.getState().favorites).toEqual(['socrates', 'mudpiles']);
  });

  it('toggleFavorite 는 중복을 누적하지 않는다 (dedup)', () => {
    const { toggleFavorite } = useMnemonicPrefsStore.getState();
    toggleFavorite('mudpiles');
    toggleFavorite('socrates');
    toggleFavorite('mudpiles'); // 이미 있음 → 제거 (중복 추가 X)
    expect(useMnemonicPrefsStore.getState().favorites).toEqual(['socrates']);
    // 한 번 더 추가해도 누적 1개만 유지
    toggleFavorite('mudpiles');
    toggleFavorite('mudpiles');
    expect(
      useMnemonicPrefsStore.getState().favorites.filter((f) => f === 'mudpiles'),
    ).toHaveLength(0);
  });

  it('toggleFavorite 는 빈/공백 id 를 무시한다', () => {
    const { toggleFavorite } = useMnemonicPrefsStore.getState();
    toggleFavorite('');
    toggleFavorite('   ');
    expect(useMnemonicPrefsStore.getState().favorites).toEqual([]);
  });

  it('toggleFavorite 는 id 를 trim 하여 저장한다', () => {
    const { toggleFavorite } = useMnemonicPrefsStore.getState();
    toggleFavorite('  socrates  ');
    expect(useMnemonicPrefsStore.getState().favorites).toEqual(['socrates']);
  });

  it('persist 는 go.mnemonic-prefs.v1 키로 favorites 만 직렬화한다', () => {
    const persistOpts = (useMnemonicPrefsStore as unknown as {
      persist: { getOptions: () => { name: string; partialize?: (s: unknown) => unknown } };
    }).persist.getOptions();
    expect(persistOpts.name).toBe('go.mnemonic-prefs.v1');
    const partial = persistOpts.partialize?.({
      favorites: ['mudpiles'],
      toggleFavorite: () => {},
    });
    expect(partial).toEqual({ favorites: ['mudpiles'] });
  });
});
