import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import { ContextChips } from '../ContextChips';

describe('ContextChips', () => {
  it('자동 + 5개 맥락 칩을 렌더한다', () => {
    render(<ContextChips value={null} onChange={() => {}} />);
    expect(screen.getByText('자동')).toBeTruthy();
    expect(screen.getByText('당직')).toBeTruthy();
    expect(screen.getByText('회진')).toBeTruthy();
    expect(screen.getByText('외래')).toBeTruthy();
  });
  it('칩을 누르면 해당 mode 로 onChange 한다', () => {
    const onChange = jest.fn();
    render(<ContextChips value={null} onChange={onChange} />);
    fireEvent.press(screen.getByText('회진'));
    expect(onChange).toHaveBeenCalledWith('rounds');
  });
  it('자동을 누르면 null 로 onChange 한다', () => {
    const onChange = jest.fn();
    render(<ContextChips value="rounds" onChange={onChange} />);
    fireEvent.press(screen.getByText('자동'));
    expect(onChange).toHaveBeenCalledWith(null);
  });
});
