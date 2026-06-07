/**
 * StudyProgressWidget — render / tap-route / empty-state tests.
 *
 * Verifies:
 *   1. Empty state when there are no SR cards.
 *   2. Due count + streak render when cards exist.
 *   3. Tapping routes to /learn/sr.
 */

const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush, navigate: jest.fn(), back: jest.fn() }),
}));

import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import { StudyProgressWidget } from '../StudyProgressWidget';
import { useSrCardsStore } from '@/stores/srCards';

function resetSrCards() {
  useSrCardsStore.getState().clearAll();
}

beforeEach(() => {
  resetSrCards();
  mockPush.mockClear();
});

describe('StudyProgressWidget', () => {
  it('shows the empty state when there are no cards', () => {
    render(<StudyProgressWidget testID="study-widget" />);
    expect(screen.getByTestId('study-widget')).toBeTruthy();
    expect(screen.getByText('아직 학습 카드가 없어요')).toBeTruthy();
  });

  it('renders due count and streak when cards exist', () => {
    // addCard() seeds a brand-new card → state 'new' → counts as due today.
    useSrCardsStore
      .getState()
      .addCard({ cardType: 'guideline', refId: 'g1', front: '심부전 정의', back: '...' });
    useSrCardsStore.setState((s) => ({ streak: { ...s.streak, current: 4 } }));

    render(<StudyProgressWidget />);
    expect(screen.getByText('1장')).toBeTruthy();
    expect(screen.getByText('오늘의 카드')).toBeTruthy();
    expect(screen.getByText('4일')).toBeTruthy();
    expect(screen.getByText('연속 학습')).toBeTruthy();
  });

  it('routes to /learn/sr when tapped', () => {
    render(<StudyProgressWidget testID="study-widget" />);
    fireEvent.press(screen.getByTestId('study-widget'));
    expect(mockPush).toHaveBeenCalledWith('/learn/sr');
  });
});
