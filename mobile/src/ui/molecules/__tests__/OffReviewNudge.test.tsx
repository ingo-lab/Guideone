import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import { OffReviewNudge } from '../OffReviewNudge';

describe('OffReviewNudge', () => {
  it('count<=0 → null 렌더', () => {
    render(<OffReviewNudge count={0} onOpen={jest.fn()} testID="n" />);
    expect(screen.queryByTestId('n')).toBeNull();
  });

  it('count>0 → 변경 수 포함 텍스트 렌더', () => {
    render(<OffReviewNudge count={3} onOpen={jest.fn()} />);
    expect(screen.getByText(/3/)).toBeTruthy();
  });

  it('탭 → onOpen', () => {
    const onOpen = jest.fn();
    render(<OffReviewNudge count={3} onOpen={onOpen} />);
    fireEvent.press(screen.getByTestId('home-off-review'));
    expect(onOpen).toHaveBeenCalled();
  });
});
