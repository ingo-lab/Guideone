const mockPush = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush }) }));

import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import { NextStepRail } from '../NextStepRail';

beforeEach(() => mockPush.mockClear());

describe('NextStepRail', () => {
  it('r2 야간(oncall)이면 당직 다음 걸음 라벨들을 렌더한다', () => {
    render(<NextStepRail segment="r2" now={new Date('2026-05-30T22:00:00+09:00')} />);
    expect(screen.getByText('당직 모드')).toBeTruthy();
    expect(screen.getByText('경험적 항생제 참고')).toBeTruthy();
  });
  it('You-are-here 헤더에 현재 맥락(당직)을 표시한다', () => {
    render(<NextStepRail segment="r2" now={new Date('2026-05-30T22:00:00+09:00')} />);
    expect(screen.getByText('📍 지금 · 당직')).toBeTruthy();
  });
  it('manual 맥락이 있으면 헤더와 스텝이 그 맥락(회진)을 따른다', () => {
    render(
      <NextStepRail
        segment="r2"
        now={new Date('2026-05-30T22:00:00+09:00')}
        manual="rounds"
      />,
    );
    expect(screen.getByText('📍 지금 · 회진')).toBeTruthy();
    expect(screen.getByText('회진 프렙')).toBeTruthy();
  });
  it('스텝을 누르면 해당 라우트로 push 한다', () => {
    render(<NextStepRail segment="r2" now={new Date('2026-05-30T22:00:00+09:00')} />);
    fireEvent.press(screen.getByText('당직 모드'));
    expect(mockPush).toHaveBeenCalledWith('/cards/night-mode');
  });
  it('segment 가 null 이면 아무것도 렌더하지 않는다', () => {
    const { toJSON } = render(<NextStepRail segment={null} now={new Date()} />);
    expect(toJSON()).toBeNull();
  });
});
