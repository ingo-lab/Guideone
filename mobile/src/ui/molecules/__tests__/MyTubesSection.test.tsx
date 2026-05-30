/**
 * MyTubesSection — "내 관" 컨테이너 렌더/상호작용 테스트 (round-203).
 *
 * 검증 항목:
 *   1. 관·제안 없으면 빈 상태 안내
 *   2. 관이 있으면 이름 + 사용량 렌더
 *   3. 반복 동선이 쌓이면 제안 + '관으로 만들기' → 누르면 관 생성
 *   4. 관 누르면 recordTraversal + 첫 스텝으로 router.push
 */

const mockPush = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush, navigate: jest.fn(), back: jest.fn() }) }));
jest.mock('react-native-url-polyfill/auto', () => {});
jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  notificationAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Heavy: 'heavy' },
  NotificationFeedbackType: { Success: 'success', Warning: 'warning', Error: 'error' },
}));

import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import { MyTubesSection } from '../MyTubesSection';
import { SUGGESTION_MIN_REPEATS, type TubeStep } from '@/lib/myTubes';
import { useMyTubesStore } from '@/stores/myTubes';

const PATH: TubeStep[] = [
  { key: '/cards/antibiotics', label: '경험적 항생제 참고' },
  { key: '/scores/dose', label: '용량 계산' },
];

function resetStore() {
  useMyTubesStore.setState((s) => ({ ...s, tubes: [], recentSequences: [] }));
}

beforeEach(() => {
  resetStore();
  mockPush.mockClear();
});

describe('MyTubesSection', () => {
  it('관·제안 없으면 빈 상태 안내를 보인다', () => {
    render(<MyTubesSection />);
    expect(screen.getByTestId('mytubes-empty')).toBeTruthy();
  });

  it('관이 있으면 이름과 사용량을 렌더한다', () => {
    useMyTubesStore.getState().createTube('감염 회진', PATH);
    render(<MyTubesSection />);
    expect(screen.getByText('감염 회진')).toBeTruthy();
    expect(screen.getByText('1회 / 30일')).toBeTruthy();
  });

  it('반복 동선이 쌓이면 제안을 보이고, 누르면 관이 생성된다', () => {
    const s = useMyTubesStore.getState();
    for (let i = 0; i < SUGGESTION_MIN_REPEATS; i++) s.recordSequence(PATH);
    render(<MyTubesSection />);
    expect(screen.getByTestId('mytubes-suggestion')).toBeTruthy();

    fireEvent.press(screen.getByLabelText('이 동선을 관으로 만들기'));
    expect(useMyTubesStore.getState().tubes).toHaveLength(1);
  });

  it('관을 누르면 recordTraversal + 첫 스텝으로 이동', () => {
    const id = useMyTubesStore.getState().createTube('감염 회진', PATH);
    render(<MyTubesSection />);
    fireEvent.press(screen.getByLabelText('감염 회진 열기'));
    expect(mockPush).toHaveBeenCalledWith('/cards/antibiotics');
    const tube = useMyTubesStore.getState().tubes.find((t) => t.id === id);
    expect(tube?.traversals.length).toBeGreaterThanOrEqual(2);
  });
});
