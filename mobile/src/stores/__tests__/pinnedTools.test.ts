/**
 * pinnedTools Zustand store — 단위 테스트 (Round 208 "도구 핀").
 *
 * 검증 항목:
 *   1. 초기 상태 — 빈 pinned 배열
 *   2. pin — 라우트 추가 (newest-first)
 *   3. pin — 중복 방지 (이미 있으면 변화 없음)
 *   4. unpin — 라우트 제거
 *   5. unpin — 없는 라우트는 무해
 *   6. toggle — 없으면 추가, 있으면 제거
 *   7. isPinned — 핀 여부 정확히 반환
 *   8. cap — MAX 초과 시 가장 오래된 항목 폐기
 *   9. MAX 상수 export 검증
 *
 * 라우트 문자열만 저장. PHI 없음. 순수 상태 + 퍼시스트.
 */

jest.mock('react-native-url-polyfill/auto', () => {});

import { usePinnedToolsStore, MAX_PINNED_TOOLS } from '../pinnedTools';

const R = (n: string): string => `/(tabs)/cards/${n}`;

function resetStore() {
  usePinnedToolsStore.setState((s) => ({ ...s, pinned: [] }));
}

beforeEach(resetStore);

describe('pinnedTools store', () => {
  it('초기 상태는 빈 배열이다', () => {
    expect(usePinnedToolsStore.getState().pinned).toEqual([]);
  });

  it('pin 이 라우트를 추가한다 (newest-first)', () => {
    const { pin } = usePinnedToolsStore.getState();
    pin(R('antibiotics'));
    pin(R('handoff'));
    expect(usePinnedToolsStore.getState().pinned).toEqual([R('handoff'), R('antibiotics')]);
  });

  it('pin 은 중복을 추가하지 않는다', () => {
    const { pin } = usePinnedToolsStore.getState();
    pin(R('antibiotics'));
    pin(R('antibiotics'));
    expect(usePinnedToolsStore.getState().pinned).toEqual([R('antibiotics')]);
  });

  it('unpin 이 라우트를 제거한다', () => {
    const { pin, unpin } = usePinnedToolsStore.getState();
    pin(R('antibiotics'));
    pin(R('handoff'));
    unpin(R('antibiotics'));
    expect(usePinnedToolsStore.getState().pinned).toEqual([R('handoff')]);
  });

  it('unpin 은 없는 라우트에 무해하다', () => {
    const { pin, unpin } = usePinnedToolsStore.getState();
    pin(R('antibiotics'));
    unpin(R('does-not-exist'));
    expect(usePinnedToolsStore.getState().pinned).toEqual([R('antibiotics')]);
  });

  it('toggle 은 없으면 추가하고 있으면 제거한다', () => {
    const { toggle } = usePinnedToolsStore.getState();
    toggle(R('quiz'));
    expect(usePinnedToolsStore.getState().pinned).toContain(R('quiz'));
    toggle(R('quiz'));
    expect(usePinnedToolsStore.getState().pinned).not.toContain(R('quiz'));
  });

  it('isPinned 가 핀 여부를 정확히 반환한다', () => {
    const { pin, isPinned } = usePinnedToolsStore.getState();
    expect(isPinned(R('osce'))).toBe(false);
    pin(R('osce'));
    expect(usePinnedToolsStore.getState().isPinned(R('osce'))).toBe(true);
  });

  it('MAX 상수가 양의 정수로 export 된다', () => {
    expect(typeof MAX_PINNED_TOOLS).toBe('number');
    expect(MAX_PINNED_TOOLS).toBeGreaterThan(0);
    expect(Number.isInteger(MAX_PINNED_TOOLS)).toBe(true);
  });

  it('cap 초과 시 가장 오래된 항목을 폐기한다', () => {
    const { pin } = usePinnedToolsStore.getState();
    for (let i = 0; i < MAX_PINNED_TOOLS + 5; i++) {
      pin(R(`tool-${i}`));
    }
    const { pinned } = usePinnedToolsStore.getState();
    expect(pinned).toHaveLength(MAX_PINNED_TOOLS);
    // newest-first → 가장 최근(tool-{MAX+4})이 맨 앞, 가장 오래된 tool-0..4 는 폐기됨
    expect(pinned[0]).toBe(R(`tool-${MAX_PINNED_TOOLS + 4}`));
    expect(pinned).not.toContain(R('tool-0'));
    expect(pinned).not.toContain(R('tool-4'));
    expect(pinned).toContain(R('tool-5'));
  });
});
