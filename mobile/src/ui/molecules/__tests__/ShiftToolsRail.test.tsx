const mockPush = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush }) }));

import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import { ShiftToolsRail } from '../ShiftToolsRail';

beforeEach(() => mockPush.mockClear());

describe('ShiftToolsRail', () => {
  it('state=null(학생·연구자) → null 렌더', () => {
    render(<ShiftToolsRail state={null} testID="rail" />);
    expect(screen.queryByTestId('rail')).toBeNull();
  });

  it('당직(oncall) 상태 → 야간 키트 라벨 렌더', () => {
    render(<ShiftToolsRail state="oncall" />);
    expect(screen.getByText('콜 기록')).toBeTruthy();
    expect(screen.getByText('약물 용량')).toBeTruthy();
  });

  it('오프(off) 상태 → 학습 도구 라벨 렌더', () => {
    render(<ShiftToolsRail state="off" />);
    expect(screen.getByText('복습 큐')).toBeTruthy();
    expect(screen.getByText('니모닉')).toBeTruthy();
  });

  it('도구 탭 → 해당 라우트로 router.push', () => {
    render(<ShiftToolsRail state="oncall" />);
    fireEvent.press(screen.getByLabelText('콜 기록 열기'));
    expect(mockPush).toHaveBeenCalledWith('/call-log');
  });
});
