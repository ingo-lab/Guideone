/**
 * PointDiscussionPill tests — Round 334.
 *
 * Tests:
 *   1. count === 0 → returns null
 *   2. count > 0 → pill rendered with label
 *   3. onPress fires when pill is pressed
 *   4. No F250 banned action verbs in rendered Korean strings
 */

import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import { PointDiscussionPill } from '../PointDiscussionPill';

// Mock expo-router (not used in this component but may be pulled transitively)
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn() }),
  useLocalSearchParams: () => ({}),
}));

// Mock zustand settings store
jest.mock('@/stores/settings', () => ({
  useSettingsStore: (selector: (s: { lang: 'ko' }) => unknown) =>
    selector({ lang: 'ko' }),
}));

// ---------------------------------------------------------------------------
// 1. count === 0 → null
// ---------------------------------------------------------------------------

describe('PointDiscussionPill — count 0', () => {
  it('renders nothing when count is 0', () => {
    const { toJSON } = render(
      <PointDiscussionPill
        guidelineId="G01"
        pointKey="dx-criteria.1"
        count={0}
        onPress={jest.fn()}
      />,
    );
    expect(toJSON()).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// 2. count > 0 → pill visible
// ---------------------------------------------------------------------------

describe('PointDiscussionPill — count > 0', () => {
  it('renders pill with count label when count > 0', () => {
    render(
      <PointDiscussionPill
        guidelineId="G01"
        pointKey="dx-criteria.1"
        count={5}
        onPress={jest.fn()}
      />,
    );
    // Label should include the count "5"
    expect(screen.getByText(/5/)).toBeTruthy();
  });

  it('renders with guidelineId only (no pointKey)', () => {
    render(
      <PointDiscussionPill
        guidelineId="G01"
        count={3}
        onPress={jest.fn()}
      />,
    );
    expect(screen.getByText(/3/)).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// 3. onPress fires
// ---------------------------------------------------------------------------

describe('PointDiscussionPill — onPress', () => {
  it('calls onPress when the pill is pressed', () => {
    const onPress = jest.fn();
    render(
      <PointDiscussionPill
        guidelineId="G01"
        count={2}
        onPress={onPress}
      />,
    );
    fireEvent.press(screen.getByRole('button'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

// ---------------------------------------------------------------------------
// 4. F250 — no banned action verbs in rendered Korean text
// ---------------------------------------------------------------------------

const KO_BANNED = ['처방', '권고', '시행', '투여', '처치', '하세요', '권장', '추천'];

describe('PointDiscussionPill — F250 clean', () => {
  it('contains no banned action verbs in rendered text', () => {
    const { toJSON } = render(
      <PointDiscussionPill
        guidelineId="G01"
        count={7}
        onPress={jest.fn()}
      />,
    );

    const json = JSON.stringify(toJSON());
    for (const verb of KO_BANNED) {
      expect(json).not.toContain(verb);
    }
  });
});
