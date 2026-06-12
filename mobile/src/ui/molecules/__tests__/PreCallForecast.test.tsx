const mockPush = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush }) }));

import { render, screen } from '@testing-library/react-native';
import React from 'react';

import { PreCallForecast } from '../PreCallForecast';

describe('PreCallForecast', () => {
  it('visible=false → null 렌더', () => {
    render(<PreCallForecast visible={false} testID="pc" />);
    expect(screen.queryByTestId('pc')).toBeNull();
  });

  it('visible=true → 내일 당직 브리핑 + 야간 키트(콜 기록) pre-stage', () => {
    render(<PreCallForecast visible />);
    expect(screen.getByText('내일 당직이에요')).toBeTruthy();
    expect(screen.getByText('콜 기록')).toBeTruthy();
  });
});
