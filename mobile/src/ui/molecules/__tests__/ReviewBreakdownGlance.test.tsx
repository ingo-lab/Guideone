/**
 * ReviewBreakdownGlance — molecule 단위 테스트(프레젠테이셔널).
 * useReviewBreakdown 훅 mock — 집계 로직은 reviewBreakdown 순수 테스트가 커버.
 */
import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import type { ReviewBreakdown } from '@/features/sr/reviewBreakdown';
import { useReviewBreakdown } from '@/hooks/useReviewBreakdown';
import { ReviewBreakdownGlance } from '../ReviewBreakdownGlance';

jest.mock('@/stores/settings', () => ({
  useSettingsStore: (selector: (s: { lang: 'ko' }) => unknown) =>
    selector({ lang: 'ko' }),
}));

jest.mock('@/hooks/useReviewBreakdown', () => ({
  useReviewBreakdown: jest.fn(),
}));

const mockHook = useReviewBreakdown as jest.MockedFunction<typeof useReviewBreakdown>;

describe('ReviewBreakdownGlance', () => {
  it('due 0 → empty 안내', () => {
    mockHook.mockReturnValue({ total: 0, counts: [] } as ReviewBreakdown);
    render(<ReviewBreakdownGlance testID="rbg" />);
    expect(screen.getByText('오늘 복습할 카드가 없어요')).toBeTruthy();
  });

  it('총합 + 출처별 칩(시험 오답·가이드라인 복습) 렌더', () => {
    mockHook.mockReturnValue({
      total: 9,
      counts: [
        { source: 'examWrong', count: 5 },
        { source: 'guidelineReview', count: 3 },
        { source: 'score', count: 1 },
      ],
    } as ReviewBreakdown);
    render(<ReviewBreakdownGlance testID="rbg" />);
    expect(screen.getByText('복습 9장')).toBeTruthy();
    expect(screen.getByText('시험 오답')).toBeTruthy();
    expect(screen.getByText('가이드라인 복습')).toBeTruthy();
    expect(screen.getByText('5')).toBeTruthy();
  });

  it("'복습 시작' 탭 → onStart", () => {
    mockHook.mockReturnValue({
      total: 2,
      counts: [{ source: 'examWrong', count: 2 }],
    } as ReviewBreakdown);
    const onStart = jest.fn();
    render(<ReviewBreakdownGlance onStart={onStart} testID="rbg" />);
    fireEvent.press(screen.getByLabelText('복습 시작'));
    expect(onStart).toHaveBeenCalled();
  });
});
