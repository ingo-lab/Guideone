import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import { ShiftSetupHint } from '../ShiftSetupHint';

describe('ShiftSetupHint', () => {
  it('visible=false → null 렌더', () => {
    render(<ShiftSetupHint visible={false} onAdd={jest.fn()} onDismiss={jest.fn()} testID="h" />);
    expect(screen.queryByTestId('h')).toBeNull();
  });

  it('visible=true → 코치 CTA 렌더', () => {
    render(<ShiftSetupHint visible onAdd={jest.fn()} onDismiss={jest.fn()} />);
    expect(screen.getByText('당직 일정 추가')).toBeTruthy();
  });

  it('CTA 탭 → onAdd', () => {
    const onAdd = jest.fn();
    render(<ShiftSetupHint visible onAdd={onAdd} onDismiss={jest.fn()} />);
    fireEvent.press(screen.getByLabelText('당직 일정 추가'));
    expect(onAdd).toHaveBeenCalled();
  });

  it('닫기 탭 → onDismiss', () => {
    const onDismiss = jest.fn();
    render(<ShiftSetupHint visible onAdd={jest.fn()} onDismiss={onDismiss} />);
    fireEvent.press(screen.getByLabelText('안내 닫기'));
    expect(onDismiss).toHaveBeenCalled();
  });
});
