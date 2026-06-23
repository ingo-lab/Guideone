/**
 * GuidelineAccessCard — molecule 단위 테스트(프레젠테이셔널).
 * useGuidelineAccess 훅 mock — 집계 로직은 guidelineAccessProgress 순수 테스트가 커버.
 */
import { render, screen } from '@testing-library/react-native';
import React from 'react';

import type { GuidelineAccessSummary } from '@/features/guidelineReview/guidelineAccessProgress';
import { useGuidelineAccess } from '@/hooks/useGuidelineAccess';
import { GuidelineAccessCard } from '../GuidelineAccessCard';

jest.mock('@/stores/settings', () => ({
  useSettingsStore: (selector: (s: { lang: 'ko' }) => unknown) =>
    selector({ lang: 'ko' }),
}));

jest.mock('@/hooks/useGuidelineAccess', () => ({
  useGuidelineAccess: jest.fn(),
}));

const mockHook = useGuidelineAccess as jest.MockedFunction<typeof useGuidelineAccess>;

function summary(over: Partial<GuidelineAccessSummary> = {}): GuidelineAccessSummary {
  return { totalGuidelines: 0, totalAccesses: 0, staleCount: 0, rows: [], ...over };
}

describe('GuidelineAccessCard', () => {
  it('북마크 0 → empty 안내', () => {
    mockHook.mockReturnValue(summary());
    render(<GuidelineAccessCard testID="gac" />);
    expect(screen.getByText(/회독 진도가 잡혀요/)).toBeTruthy();
  });

  it('요약(개수·총 열람) + stale 카운트 렌더', () => {
    mockHook.mockReturnValue(
      summary({
        totalGuidelines: 3,
        totalAccesses: 12,
        staleCount: 1,
        rows: [
          { bookmarkId: 'a', title: '심근경색 지침', accessCount: 5, daysSinceAccess: 40, stale: true },
          { bookmarkId: 'b', title: '심방세동 지침', accessCount: 4, daysSinceAccess: 1, stale: false },
        ],
      }),
    );
    render(<GuidelineAccessCard testID="gac" />);
    expect(screen.getByText('3개 · 총 12회 열람')).toBeTruthy();
    expect(screen.getByText('복습 우선 1')).toBeTruthy();
    expect(screen.getByText('심근경색 지침')).toBeTruthy();
    expect(screen.getByText('오래됨')).toBeTruthy(); // stale 배지
    expect(screen.getByText('5회 · 40일 전')).toBeTruthy();
  });
});
