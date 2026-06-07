/**
 * callLog Zustand store — 단위 테스트 ("당직 콜 지진계", idea-collider #3).
 *
 * 검증:
 *   1. 초기 상태 — 빈 events
 *   2. log — append-only, 필드(id/at/category) 채움, severity/ward 선택 포함
 *   3. log — 빈 category → '기타'
 *   4. log — ward 가 PHI 로 의심되면 drop(미저장), 비-PHI ward 는 저장
 *   5. remove — id 로 1건 제거
 *   6. clear — 전체 비우기
 *   7. cap — MAX 초과 시 가장 오래된(앞) 항목부터 폐기
 *   8. MAX 상수 export 검증
 *   9. persist-shape — partialize 가 { events } 만 직렬화
 *
 * PHI 없음 — category / 비-PHI ward / severity / timestamp 만 저장.
 */

jest.mock('react-native-url-polyfill/auto', () => {});

import { MAX_CALL_EVENTS, useCallLogStore } from '../callLog';

function resetStore() {
  useCallLogStore.setState((s) => ({ ...s, events: [] }));
}

beforeEach(resetStore);

describe('callLog store', () => {
  it('초기 상태는 빈 배열이다', () => {
    expect(useCallLogStore.getState().events).toEqual([]);
  });

  it('log 가 append-only 로 항목을 추가하고 필드를 채운다', () => {
    const { log } = useCallLogStore.getState();
    log('활력징후');
    log('통증');
    const { events } = useCallLogStore.getState();
    expect(events).toHaveLength(2);
    expect(events[0].category).toBe('활력징후');
    expect(typeof events[0].id).toBe('string');
    expect(events[0].id.length).toBeGreaterThan(0);
    expect(typeof events[0].at).toBe('number');
    expect(events[1].category).toBe('통증');
  });

  it('log 는 id 를 고유하게 생성한다', () => {
    const { log } = useCallLogStore.getState();
    log('통증');
    log('통증');
    const { events } = useCallLogStore.getState();
    expect(events[0].id).not.toBe(events[1].id);
  });

  it('log 는 severity 와 비-PHI ward 를 포함한다', () => {
    const { log } = useCallLogStore.getState();
    log('통증', { ward: 'ER', severity: 'high' });
    const { events } = useCallLogStore.getState();
    expect(events[0].ward).toBe('ER');
    expect(events[0].severity).toBe('high');
  });

  it('log 는 옵션 없으면 ward/severity 를 생략한다', () => {
    const { log } = useCallLogStore.getState();
    log('약물문의');
    const { events } = useCallLogStore.getState();
    expect(events[0].ward).toBeUndefined();
    expect(events[0].severity).toBeUndefined();
  });

  it('log 는 빈 category 를 기타 로 저장한다', () => {
    const { log } = useCallLogStore.getState();
    log('');
    expect(useCallLogStore.getState().events[0].category).toBe('기타');
  });

  it('log 는 PHI 로 의심되는 ward 를 drop 한다', () => {
    const { log } = useCallLogStore.getState();
    // 한글 이름 + 번호 패턴 → looksLikePhi true → ward drop.
    log('통증', { ward: '홍길동 3' });
    // 주민번호 패턴 → drop.
    log('통증', { ward: '900101-1234567' });
    const { events } = useCallLogStore.getState();
    expect(events[0].ward).toBeUndefined();
    expect(events[1].ward).toBeUndefined();
    // 카테고리 기록 자체는 유지(콜은 남고 PHI 라벨만 버림).
    expect(events).toHaveLength(2);
  });

  it('remove 가 id 로 1건을 제거한다', () => {
    const { log } = useCallLogStore.getState();
    log('통증');
    log('낙상');
    const target = useCallLogStore.getState().events[0].id;
    useCallLogStore.getState().remove(target);
    const { events } = useCallLogStore.getState();
    expect(events).toHaveLength(1);
    expect(events[0].category).toBe('낙상');
  });

  it('clear 가 전체를 비운다', () => {
    const { log, clear } = useCallLogStore.getState();
    log('통증');
    clear();
    expect(useCallLogStore.getState().events).toEqual([]);
  });

  it('cap 초과 시 가장 오래된 항목부터 폐기한다', () => {
    const { log } = useCallLogStore.getState();
    for (let i = 0; i < MAX_CALL_EVENTS + 5; i += 1) {
      log('기타', { ward: `w${i}` });
    }
    const { events } = useCallLogStore.getState();
    expect(events).toHaveLength(MAX_CALL_EVENTS);
    // 앞쪽(가장 오래된) 5건이 폐기되어 w5 가 첫 항목.
    expect(events[0].ward).toBe('w5');
    expect(events[events.length - 1].ward).toBe(`w${MAX_CALL_EVENTS + 4}`);
  });

  it('MAX_CALL_EVENTS 상수가 export 되어 있다', () => {
    expect(MAX_CALL_EVENTS).toBe(1000);
  });

  it('persist partialize 는 events 만 직렬화한다', () => {
    const opts = useCallLogStore.persist.getOptions();
    const partialized = opts.partialize?.({
      events: [{ id: 'x', at: 1, category: '통증' }],
      log: () => {},
      remove: () => {},
      clear: () => {},
    });
    expect(Object.keys(partialized as object)).toEqual(['events']);
  });
});
