/**
 * recentCalcs Zustand store — 단위 테스트 (Round 213 "최근 사용 점수·계산기").
 *
 * 검증 항목:
 *   1. 초기 상태 — 빈 recent 배열
 *   2. record — code 추가 (newest-first)
 *   3. record — 중복 시 맨 앞으로 이동(중복 누적 X)
 *   4. record — 빈/공백 code 무시
 *   5. remove — code 제거
 *   6. clear — 전체 비우기
 *   7. cap — MAX 초과 시 가장 오래된 항목 폐기
 *   8. MAX 상수 export 검증
 *
 * code 문자열만 저장. PHI 없음. 순수 상태 + 퍼시스트.
 */

jest.mock('react-native-url-polyfill/auto', () => {});

import { MAX_RECENT_CALCS, useRecentCalcsStore } from '../recentCalcs';

function resetStore() {
  useRecentCalcsStore.setState((s) => ({ ...s, recent: [] }));
}

beforeEach(resetStore);

describe('recentCalcs store', () => {
  it('초기 상태는 빈 배열이다', () => {
    expect(useRecentCalcsStore.getState().recent).toEqual([]);
  });

  it('record 가 code 를 추가한다 (newest-first)', () => {
    const { record } = useRecentCalcsStore.getState();
    record('bmi');
    record('cha2ds2_vasc');
    expect(useRecentCalcsStore.getState().recent).toEqual(['cha2ds2_vasc', 'bmi']);
  });

  it('record 는 중복을 맨 앞으로 이동시킨다 (중복 누적 X)', () => {
    const { record } = useRecentCalcsStore.getState();
    record('bmi');
    record('qsofa');
    record('bmi'); // 다시 사용 → 맨 앞으로
    expect(useRecentCalcsStore.getState().recent).toEqual(['bmi', 'qsofa']);
  });

  it('record 는 빈/공백 code 를 무시한다', () => {
    const { record } = useRecentCalcsStore.getState();
    record('');
    record('   ');
    expect(useRecentCalcsStore.getState().recent).toEqual([]);
  });

  it('remove 가 code 를 제거한다', () => {
    const { record, remove } = useRecentCalcsStore.getState();
    record('bmi');
    record('qsofa');
    remove('bmi');
    expect(useRecentCalcsStore.getState().recent).toEqual(['qsofa']);
  });

  it('clear 가 전체를 비운다', () => {
    const { record, clear } = useRecentCalcsStore.getState();
    record('bmi');
    record('qsofa');
    clear();
    expect(useRecentCalcsStore.getState().recent).toEqual([]);
  });

  it('MAX 상수가 양의 정수로 export 된다', () => {
    expect(typeof MAX_RECENT_CALCS).toBe('number');
    expect(MAX_RECENT_CALCS).toBeGreaterThan(0);
    expect(Number.isInteger(MAX_RECENT_CALCS)).toBe(true);
  });

  it('cap 초과 시 가장 오래된 항목을 폐기한다', () => {
    const { record } = useRecentCalcsStore.getState();
    for (let i = 0; i < MAX_RECENT_CALCS + 5; i++) {
      record(`calc-${i}`);
    }
    const { recent } = useRecentCalcsStore.getState();
    expect(recent).toHaveLength(MAX_RECENT_CALCS);
    // newest-first → 가장 최근(calc-{MAX+4})이 맨 앞
    expect(recent[0]).toBe(`calc-${MAX_RECENT_CALCS + 4}`);
    expect(recent).not.toContain('calc-0');
  });
});
