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

  // R291 — onPaste 제공 시: "근무표 붙여넣기" 1차 CTA + "당직 일정 추가" 2차 유지.
  it('onPaste 제공 → 붙여넣기 1차 CTA 렌더 + 탭 → onPaste', () => {
    const onPaste = jest.fn();
    render(
      <ShiftSetupHint visible onAdd={jest.fn()} onPaste={onPaste} onDismiss={jest.fn()} />,
    );
    expect(screen.getByText('근무표 붙여넣기')).toBeTruthy();
    fireEvent.press(screen.getByLabelText('근무표 붙여넣기'));
    expect(onPaste).toHaveBeenCalled();
  });

  it('onPaste 제공 시에도 2차 CTA(onAdd) · 닫기 동작 유지', () => {
    const onAdd = jest.fn();
    const onDismiss = jest.fn();
    render(
      <ShiftSetupHint visible onAdd={onAdd} onPaste={jest.fn()} onDismiss={onDismiss} />,
    );
    fireEvent.press(screen.getByLabelText('당직 일정 추가'));
    expect(onAdd).toHaveBeenCalled();
    fireEvent.press(screen.getByLabelText('안내 닫기'));
    expect(onDismiss).toHaveBeenCalled();
  });
});
