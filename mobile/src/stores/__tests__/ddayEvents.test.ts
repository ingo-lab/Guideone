/**
 * ddayEvents Zustand store — 단위 테스트 ("수련 D-day 카운터", idea-collider #12).
 *
 * 검증:
 *   1. 초기 상태 — 빈 events
 *   2. add — 필드(id/label/dateYmd/category) 채움, append 순서
 *   3. add — 빈 label / 잘못된 날짜 거부(no-op + false)
 *   4. add — PHI label 거부(no-op + false) — 절대 저장 X
 *   5. add — 빈 category → '기타'
 *   6. add — cap(MAX) 초과 시 no-op + false
 *   7. edit — label/date/category 갱신, PHI/잘못된 날짜/미존재 거부
 *   8. remove — id 로 1건 제거, 미존재 시 변화 없음
 *   9. MAX 상수 export
 *  10. persist partialize — { events } 만 직렬화
 *
 * PHI 없음 — label(비-PHI) / dateYmd / category 만 저장.
 */

jest.mock('react-native-url-polyfill/auto', () => {});

import { MAX_DDAY_EVENTS, useDdayEventsStore } from '../ddayEvents';

function resetStore() {
  useDdayEventsStore.setState((s) => ({ ...s, events: [] }));
}

beforeEach(resetStore);

describe('ddayEvents store', () => {
  it('초기 상태는 빈 배열이다', () => {
    expect(useDdayEventsStore.getState().events).toEqual([]);
  });

  it('add 가 항목을 추가하고 필드를 채운다', () => {
    const ok = useDdayEventsStore.getState().add('전문의 시험', '2026-09-01', '시험');
    expect(ok).toBe(true);
    const { events } = useDdayEventsStore.getState();
    expect(events).toHaveLength(1);
    expect(events[0].label).toBe('전문의 시험');
    expect(events[0].dateYmd).toBe('2026-09-01');
    expect(events[0].category).toBe('시험');
    expect(typeof events[0].id).toBe('string');
    expect(events[0].id.length).toBeGreaterThan(0);
  });

  it('add 는 입력 순서로 append 한다', () => {
    const { add } = useDdayEventsStore.getState();
    add('A', '2026-09-01', '시험');
    add('B', '2026-10-01', '학회');
    const { events } = useDdayEventsStore.getState();
    expect(events.map((e) => e.label)).toEqual(['A', 'B']);
  });

  it('add 는 id 를 고유하게 생성한다', () => {
    const { add } = useDdayEventsStore.getState();
    add('A', '2026-09-01', '시험');
    add('A', '2026-09-01', '시험');
    const { events } = useDdayEventsStore.getState();
    expect(events[0].id).not.toBe(events[1].id);
  });

  it('add 는 label 을 trim 한다', () => {
    useDdayEventsStore.getState().add('  학회 마감  ', '2026-09-01', '학회');
    expect(useDdayEventsStore.getState().events[0].label).toBe('학회 마감');
  });

  it('add 는 빈 label 을 거부한다(no-op + false)', () => {
    const ok = useDdayEventsStore.getState().add('   ', '2026-09-01', '시험');
    expect(ok).toBe(false);
    expect(useDdayEventsStore.getState().events).toHaveLength(0);
  });

  it('add 는 잘못된 날짜를 거부한다(no-op + false)', () => {
    const { add } = useDdayEventsStore.getState();
    expect(add('A', 'not-a-date', '시험')).toBe(false);
    expect(add('A', '2026-13-01', '시험')).toBe(false);
    expect(add('A', '2026-02-30', '시험')).toBe(false);
    expect(useDdayEventsStore.getState().events).toHaveLength(0);
  });

  it('add 는 PHI 로 의심되는 label 을 거부한다(no-op + false)', () => {
    const { add } = useDdayEventsStore.getState();
    // 한글 이름 + 번호 패턴 → looksLikePhi true.
    expect(add('홍길동 3', '2026-09-01', '시험')).toBe(false);
    // 주민번호 패턴.
    expect(add('900101-1234567', '2026-09-01', '시험')).toBe(false);
    expect(useDdayEventsStore.getState().events).toHaveLength(0);
  });

  it('add 는 빈 category 를 기타 로 저장한다', () => {
    useDdayEventsStore.getState().add('A', '2026-09-01', '   ');
    expect(useDdayEventsStore.getState().events[0].category).toBe('기타');
  });

  it('add 는 cap 초과 시 no-op + false', () => {
    const { add } = useDdayEventsStore.getState();
    for (let i = 0; i < MAX_DDAY_EVENTS; i += 1) {
      expect(add(`E${i}`, '2026-09-01', '기타')).toBe(true);
    }
    expect(useDdayEventsStore.getState().events).toHaveLength(MAX_DDAY_EVENTS);
    // 상한 도달 후 추가는 거부.
    expect(add('overflow', '2026-09-01', '기타')).toBe(false);
    expect(useDdayEventsStore.getState().events).toHaveLength(MAX_DDAY_EVENTS);
  });

  it('edit 가 label/date/category 를 갱신한다', () => {
    const { add, edit } = useDdayEventsStore.getState();
    add('A', '2026-09-01', '시험');
    const id = useDdayEventsStore.getState().events[0].id;
    const ok = edit(id, '전문의 시험(변경)', '2026-09-02', '학회');
    expect(ok).toBe(true);
    const e = useDdayEventsStore.getState().events[0];
    expect(e.label).toBe('전문의 시험(변경)');
    expect(e.dateYmd).toBe('2026-09-02');
    expect(e.category).toBe('학회');
    expect(e.id).toBe(id); // id 유지
  });

  it('edit 는 PHI / 잘못된 날짜 / 미존재 를 거부한다', () => {
    const { add, edit } = useDdayEventsStore.getState();
    add('A', '2026-09-01', '시험');
    const id = useDdayEventsStore.getState().events[0].id;
    expect(edit(id, '홍길동 3', '2026-09-01', '시험')).toBe(false); // PHI
    expect(edit(id, 'B', '2026-02-30', '시험')).toBe(false); // 잘못된 날짜
    expect(edit('no-such-id', 'B', '2026-09-01', '시험')).toBe(false); // 미존재
    // 원본 보존.
    const e = useDdayEventsStore.getState().events[0];
    expect(e.label).toBe('A');
    expect(e.dateYmd).toBe('2026-09-01');
  });

  it('remove 가 id 로 1건을 제거한다', () => {
    const { add, remove } = useDdayEventsStore.getState();
    add('A', '2026-09-01', '시험');
    add('B', '2026-10-01', '학회');
    const target = useDdayEventsStore.getState().events[0].id;
    remove(target);
    const { events } = useDdayEventsStore.getState();
    expect(events).toHaveLength(1);
    expect(events[0].label).toBe('B');
  });

  it('remove 는 미존재 id 에 변화가 없다', () => {
    const { add, remove } = useDdayEventsStore.getState();
    add('A', '2026-09-01', '시험');
    const before = useDdayEventsStore.getState().events;
    remove('no-such-id');
    // 동일 참조(불필요한 set 회피).
    expect(useDdayEventsStore.getState().events).toBe(before);
  });

  it('MAX_DDAY_EVENTS 상수가 export 되어 있다', () => {
    expect(MAX_DDAY_EVENTS).toBe(100);
  });

  it('persist partialize 는 events 만 직렬화한다', () => {
    const opts = useDdayEventsStore.persist.getOptions();
    const partialized = opts.partialize?.({
      events: [{ id: 'x', label: 'A', dateYmd: '2026-09-01', category: '시험' }],
      add: () => false,
      edit: () => false,
      remove: () => {},
    });
    expect(Object.keys(partialized as object)).toEqual(['events']);
  });
});
