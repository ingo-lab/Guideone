/**
 * logbook Zustand store — 단위 테스트 (Round 215 "자동 수련 로그북").
 *
 * 검증:
 *   1. 초기 상태 — 빈 entries
 *   2. record — append-only, 필드(toolCode/category/at) 채움
 *   3. record — 선택 dxTag 포함/생략
 *   4. record — 빈/공백 code 무시, 빈 category → '기타'
 *   5. clear — 전체 비우기
 *   6. cap — MAX 초과 시 가장 오래된(앞) 항목부터 폐기
 *   7. MAX 상수 export 검증
 *
 * PHI 없음 — code / category / 비-PHI tag / timestamp 만 저장.
 */

jest.mock('react-native-url-polyfill/auto', () => {});

import { MAX_LOGBOOK_ENTRIES, useLogbookStore } from '../logbook';

function resetStore() {
  useLogbookStore.setState((s) => ({ ...s, entries: [] }));
}

beforeEach(resetStore);

describe('logbook store', () => {
  it('초기 상태는 빈 배열이다', () => {
    expect(useLogbookStore.getState().entries).toEqual([]);
  });

  it('record 가 append-only 로 항목을 추가하고 필드를 채운다', () => {
    const { record } = useLogbookStore.getState();
    record('cha2ds2_vasc', '심혈관');
    record('gcs', '신경');
    const { entries } = useLogbookStore.getState();
    expect(entries).toHaveLength(2);
    expect(entries[0].toolCode).toBe('cha2ds2_vasc');
    expect(entries[0].category).toBe('심혈관');
    expect(typeof entries[0].at).toBe('number');
    expect(entries[1].toolCode).toBe('gcs');
  });

  it('record 는 dxTag 를 포함하거나 생략한다', () => {
    const { record } = useLogbookStore.getState();
    record('meld', '간', '간경변');
    record('gcs', '신경');
    const { entries } = useLogbookStore.getState();
    expect(entries[0].dxTag).toBe('간경변');
    expect(entries[1].dxTag).toBeUndefined();
  });

  it('record 는 빈/공백 code 를 무시한다', () => {
    const { record } = useLogbookStore.getState();
    record('', '심혈관');
    record('   ', '심혈관');
    expect(useLogbookStore.getState().entries).toEqual([]);
  });

  it('record 는 빈 category 를 기타 로 저장한다', () => {
    const { record } = useLogbookStore.getState();
    record('bmi', '');
    expect(useLogbookStore.getState().entries[0].category).toBe('기타');
  });

  it('clear 가 전체를 비운다', () => {
    const { record, clear } = useLogbookStore.getState();
    record('gcs', '신경');
    clear();
    expect(useLogbookStore.getState().entries).toEqual([]);
  });

  it('cap 초과 시 가장 오래된 항목부터 폐기한다', () => {
    const { record } = useLogbookStore.getState();
    for (let i = 0; i < MAX_LOGBOOK_ENTRIES + 5; i += 1) {
      record(`tool-${i}`, '기타');
    }
    const { entries } = useLogbookStore.getState();
    expect(entries).toHaveLength(MAX_LOGBOOK_ENTRIES);
    // 앞쪽(가장 오래된) 5건이 폐기되어 tool-5 가 첫 항목.
    expect(entries[0].toolCode).toBe('tool-5');
    expect(entries[entries.length - 1].toolCode).toBe(`tool-${MAX_LOGBOOK_ENTRIES + 4}`);
  });

  it('MAX_LOGBOOK_ENTRIES 상수가 export 되어 있다', () => {
    expect(MAX_LOGBOOK_ENTRIES).toBe(2000);
  });
});
