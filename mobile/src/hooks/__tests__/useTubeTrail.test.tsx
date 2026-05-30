/**
 * useTubeTrail — 내비게이션 트레일 → store 기록 훅 테스트 (round-203).
 *
 * 검증 항목:
 *   1. 탭 루트 복귀 시 누적 동선이 store.recentSequences 에 1건 기록
 *   2. 같은 화면 연속(중복)은 시퀀스를 부풀리지 않음
 *   3. <2 스텝이면 기록 없음(경계만 찍고 끝)
 */

let mockPathname = '/cards';
jest.mock('expo-router', () => ({ usePathname: () => mockPathname }));
jest.mock('react-native-url-polyfill/auto', () => {});

import { renderHook } from '@testing-library/react-native';

import { useTubeTrail } from '../useTubeTrail';
import { useMyTubesStore } from '@/stores/myTubes';

function resetStore() {
  useMyTubesStore.setState((s) => ({ ...s, tubes: [], recentSequences: [] }));
}

function go(rerender: (p: unknown) => void, path: string) {
  mockPathname = path;
  rerender({});
}

beforeEach(() => {
  resetStore();
  mockPathname = '/cards';
});

describe('useTubeTrail', () => {
  it('탭 루트 복귀 시 동선 1건이 store 에 기록된다', () => {
    const { rerender } = renderHook(() => useTubeTrail());
    go(rerender, '/cards/antibiotics');
    go(rerender, '/scores/dose');
    go(rerender, '/cards'); // 경계 → 방출
    const seqs = useMyTubesStore.getState().recentSequences;
    expect(seqs).toHaveLength(1);
    expect(seqs[0].map((s) => s.key)).toEqual(['/cards/antibiotics', '/scores/dose']);
  });

  it('연속 중복 화면은 시퀀스를 부풀리지 않는다', () => {
    const { rerender } = renderHook(() => useTubeTrail());
    go(rerender, '/cards/antibiotics');
    go(rerender, '/cards/antibiotics');
    go(rerender, '/scores/dose');
    go(rerender, '/cards');
    expect(useMyTubesStore.getState().recentSequences[0]).toHaveLength(2);
  });

  it('<2 스텝이면 기록하지 않는다', () => {
    const { rerender } = renderHook(() => useTubeTrail());
    go(rerender, '/cards/antibiotics');
    go(rerender, '/cards'); // 1 스텝만 → 방출 없음
    expect(useMyTubesStore.getState().recentSequences).toHaveLength(0);
  });
});
