/**
 * ResearchSummaryWidget — render / tap-route / empty-state tests.
 *
 * Verifies:
 *   1. Empty read-later → renders 학회 업데이트 (GUIDELINE_UPDATES is non-empty).
 *   2. Saved papers render as 읽을거리 rows with the count.
 *   3. Tapping the card routes to /(tabs)/research.
 *   4. Fully-empty state (no saved + no updates) shows the empty copy.
 */

const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush, navigate: jest.fn(), back: jest.fn() }),
}));

// Force a fully-empty research feed for the empty-state test (default is non-empty).
jest.mock('@/lib/researchUpdates', () => {
  const actual = jest.requireActual('@/lib/researchUpdates');
  return { ...actual, selectResearchUpdates: jest.fn(actual.selectResearchUpdates) };
});

import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import { ResearchSummaryWidget } from '../ResearchSummaryWidget';
import { selectResearchUpdates } from '@/lib/researchUpdates';
import { useReadLaterStore } from '@/stores/readLater';

const mockedSelect = selectResearchUpdates as jest.MockedFunction<
  typeof selectResearchUpdates
>;

function resetReadLater() {
  useReadLaterStore.setState({ byId: {} });
}

beforeEach(() => {
  resetReadLater();
  mockPush.mockClear();
  mockedSelect.mockReset();
  // Default: real selector (non-empty GUIDELINE_UPDATES feed).
  const actual = jest.requireActual('@/lib/researchUpdates');
  mockedSelect.mockImplementation(actual.selectResearchUpdates);
});

describe('ResearchSummaryWidget', () => {
  it('renders the header and 학회 업데이트 even with no saved papers', () => {
    render(<ResearchSummaryWidget testID="research-widget" />);
    expect(screen.getByTestId('research-widget')).toBeTruthy();
    expect(screen.getByText('연구 요약')).toBeTruthy();
    expect(screen.getByText(/학회 업데이트/)).toBeTruthy();
  });

  it('renders saved papers as 읽을거리 rows with the count', () => {
    useReadLaterStore.getState().toggle({
      cardId: 'c1',
      titleKo: 'STEMI 재관류 전략',
      guidelineTitleKo: 'ESC ACS 2023',
      societyCode: 'ESC',
    });
    render(<ResearchSummaryWidget />);
    expect(screen.getByText('읽을거리 (1)')).toBeTruthy();
    expect(screen.getByText('· STEMI 재관류 전략')).toBeTruthy();
  });

  it('routes to /(tabs)/research when tapped', () => {
    render(<ResearchSummaryWidget testID="research-widget" />);
    fireEvent.press(screen.getByTestId('research-widget'));
    expect(mockPush).toHaveBeenCalledWith('/(tabs)/research');
  });

  it('shows the empty state when nothing saved and no updates', () => {
    mockedSelect.mockReturnValue([]);
    render(<ResearchSummaryWidget />);
    expect(screen.getByText('저장한 읽을거리가 없어요')).toBeTruthy();
  });
});
