/**
 * TeachingCasesWidget — render / tap-route tests.
 *
 * No teaching-cases data source exists yet, so the widget is a CTA card.
 * Verifies:
 *   1. Renders the 교육 사례 CTA card (its de-facto "empty"/no-data state).
 *   2. Tapping routes to /(tabs)/teach.
 */

const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush, navigate: jest.fn(), back: jest.fn() }),
}));

import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import { TeachingCasesWidget } from '../TeachingCasesWidget';

beforeEach(() => {
  mockPush.mockClear();
});

describe('TeachingCasesWidget', () => {
  it('renders the 교육 사례 CTA card (no-data fallback)', () => {
    render(<TeachingCasesWidget testID="teach-widget" />);
    expect(screen.getByTestId('teach-widget')).toBeTruthy();
    expect(screen.getByText('교육 사례')).toBeTruthy();
    expect(screen.getByText('분과 교육 사례를 모아 보세요')).toBeTruthy();
  });

  it('routes to /(tabs)/teach when tapped', () => {
    render(<TeachingCasesWidget testID="teach-widget" />);
    fireEvent.press(screen.getByTestId('teach-widget'));
    expect(mockPush).toHaveBeenCalledWith('/(tabs)/teach');
  });
});
