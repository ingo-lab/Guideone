/**
 * abbrevPrefs Zustand store — 단위 테스트 (Round 237 "약어 사전 즐겨찾기 · 최근 본").
 *
 * 검증 항목:
 *   1. 초기 상태 — 빈 favorites/recent 배열
 *   2. toggleFavorite — 추가/제거 토글
 *   3. toggleFavorite — 중복 누적 없음(같은 키 두 번 추가 방지)
 *   4. toggleFavorite — 빈/공백 무시
 *   5. recordView — newest-first 추가
 *   6. recordView — 재조회 시 맨 앞으로 이동(중복 누적 X)
 *   7. recordView — 빈/공백 무시
 *   8. recordView — cap(MAX) 초과 시 가장 오래된 항목 폐기
 *   9. removeRecent — 항목 제거
 *  10. clearRecent — 전체 비우기(favorites 는 보존)
 *  11. MAX 상수 export 검증
 *  12. persist 설정/shape 검증
 *
 * abbr 키 문자열만 저장. PHI 없음. 순수 상태 + 퍼시스트.
 */

jest.mock('react-native-url-polyfill/auto', () => {});

import { MAX_RECENT_ABBREV, useAbbrevPrefsStore } from '../abbrevPrefs';

function resetStore() {
  useAbbrevPrefsStore.setState((s) => ({ ...s, favorites: [], recent: [] }));
}

beforeEach(resetStore);

describe('abbrevPrefs store', () => {
  it('초기 상태는 빈 favorites/recent 배열이다', () => {
    const { favorites, recent } = useAbbrevPrefsStore.getState();
    expect(favorites).toEqual([]);
    expect(recent).toEqual([]);
  });

  it('toggleFavorite 가 추가/제거를 토글한다', () => {
    const { toggleFavorite } = useAbbrevPrefsStore.getState();
    toggleFavorite('BID');
    expect(useAbbrevPrefsStore.getState().favorites).toEqual(['BID']);
    toggleFavorite('BID'); // 다시 → 제거
    expect(useAbbrevPrefsStore.getState().favorites).toEqual([]);
  });

  it('toggleFavorite 는 newest-first 로 추가한다', () => {
    const { toggleFavorite } = useAbbrevPrefsStore.getState();
    toggleFavorite('BID');
    toggleFavorite('s/p');
    expect(useAbbrevPrefsStore.getState().favorites).toEqual(['s/p', 'BID']);
  });

  it('toggleFavorite 는 중복을 누적하지 않는다 (dedup)', () => {
    const { toggleFavorite } = useAbbrevPrefsStore.getState();
    toggleFavorite('BID');
    toggleFavorite('s/p');
    toggleFavorite('BID'); // 이미 있음 → 제거 (중복 추가 X)
    expect(useAbbrevPrefsStore.getState().favorites).toEqual(['s/p']);
  });

  it('toggleFavorite 는 빈/공백 키를 무시한다', () => {
    const { toggleFavorite } = useAbbrevPrefsStore.getState();
    toggleFavorite('');
    toggleFavorite('   ');
    expect(useAbbrevPrefsStore.getState().favorites).toEqual([]);
  });

  it('recordView 가 abbr 을 추가한다 (newest-first)', () => {
    const { recordView } = useAbbrevPrefsStore.getState();
    recordView('BID');
    recordView('s/p');
    expect(useAbbrevPrefsStore.getState().recent).toEqual(['s/p', 'BID']);
  });

  it('recordView 는 재조회를 맨 앞으로 이동시킨다 (중복 누적 X)', () => {
    const { recordView } = useAbbrevPrefsStore.getState();
    recordView('BID');
    recordView('q6h');
    recordView('BID'); // 다시 봄 → 맨 앞으로
    expect(useAbbrevPrefsStore.getState().recent).toEqual(['BID', 'q6h']);
  });

  it('recordView 는 빈/공백 abbr 을 무시한다', () => {
    const { recordView } = useAbbrevPrefsStore.getState();
    recordView('');
    recordView('   ');
    expect(useAbbrevPrefsStore.getState().recent).toEqual([]);
  });

  it('recordView 는 cap 초과 시 가장 오래된 항목을 폐기한다', () => {
    const { recordView } = useAbbrevPrefsStore.getState();
    for (let i = 0; i < MAX_RECENT_ABBREV + 5; i++) {
      recordView(`abbr-${i}`);
    }
    const { recent } = useAbbrevPrefsStore.getState();
    expect(recent).toHaveLength(MAX_RECENT_ABBREV);
    // newest-first → 가장 최근(abbr-{MAX+4})이 맨 앞
    expect(recent[0]).toBe(`abbr-${MAX_RECENT_ABBREV + 4}`);
    expect(recent).not.toContain('abbr-0');
  });

  it('removeRecent 가 항목을 제거한다', () => {
    const { recordView, removeRecent } = useAbbrevPrefsStore.getState();
    recordView('BID');
    recordView('q6h');
    removeRecent('BID');
    expect(useAbbrevPrefsStore.getState().recent).toEqual(['q6h']);
  });

  it('clearRecent 가 recent 만 비우고 favorites 는 보존한다', () => {
    const { recordView, toggleFavorite, clearRecent } = useAbbrevPrefsStore.getState();
    recordView('BID');
    recordView('q6h');
    toggleFavorite('s/p');
    clearRecent();
    expect(useAbbrevPrefsStore.getState().recent).toEqual([]);
    expect(useAbbrevPrefsStore.getState().favorites).toEqual(['s/p']);
  });

  it('MAX 상수가 양의 정수로 export 된다', () => {
    expect(typeof MAX_RECENT_ABBREV).toBe('number');
    expect(MAX_RECENT_ABBREV).toBeGreaterThan(0);
    expect(Number.isInteger(MAX_RECENT_ABBREV)).toBe(true);
    expect(MAX_RECENT_ABBREV).toBe(15);
  });

  it('persist 는 go.abbrev-prefs.v1 키로 favorites/recent 만 직렬화한다', () => {
    const persistOpts = (useAbbrevPrefsStore as unknown as {
      persist: { getOptions: () => { name: string; partialize?: (s: unknown) => unknown } };
    }).persist.getOptions();
    expect(persistOpts.name).toBe('go.abbrev-prefs.v1');
    const partial = persistOpts.partialize?.({
      favorites: ['BID'],
      recent: ['s/p'],
      toggleFavorite: () => {},
      recordView: () => {},
      removeRecent: () => {},
      clearRecent: () => {},
    });
    expect(partial).toEqual({ favorites: ['BID'], recent: ['s/p'] });
  });
});
