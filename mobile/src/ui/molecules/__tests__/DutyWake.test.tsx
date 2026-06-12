const mockPush = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush }) }));

import { render, screen } from '@testing-library/react-native';
import React from 'react';

import { DutyWake } from '../DutyWake';

describe('DutyWake', () => {
  it('visible=false → null 렌더', () => {
    render(<DutyWake visible={false} testID="dw" />);
    expect(screen.queryByTestId('dw')).toBeNull();
  });

  it('visible=true → 당직 항적 + 잔여 closure(콜 기록) 렌더', () => {
    render(<DutyWake visible />);
    expect(screen.getByText('어제 당직 마무리')).toBeTruthy();
    expect(screen.getByText('콜 기록')).toBeTruthy();
  });
});
