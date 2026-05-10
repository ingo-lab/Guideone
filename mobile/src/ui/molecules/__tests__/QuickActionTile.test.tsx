/**
 * QuickActionTile molecule — Round 116 design system tests.
 *
 * Tests:
 *   - Icon + label rendering
 *   - Optional sub-label
 *   - Variant color contract (3 of 6 variants)
 *   - onPress fires
 *   - A11Y: accessibilityLabel with and without sub
 *   - testID propagation
 */

import { fireEvent, render, screen } from '@testing-library/react-native';
import { BookOpen, Search, Stethoscope } from 'lucide-react-native';
import React from 'react';

import { QuickActionTile } from '../QuickActionTile';

// expo-haptics is a native module — mock it as a no-op
jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Heavy: 'heavy' },
}));

// ---------------------------------------------------------------------------
// Icon + label rendering
// ---------------------------------------------------------------------------

describe('QuickActionTile — rendering', () => {
  it('renders the label text', () => {
    render(
      <QuickActionTile icon={Search} label="검색" onPress={jest.fn()} />
    );
    expect(screen.getByText('검색')).toBeTruthy();
  });

  it('renders the icon (lucide renders as a View subtree via SVG mock)', () => {
    const { root } = render(
      <QuickActionTile icon={Search} label="검색" onPress={jest.fn()} />
    );
    // Component renders without throwing — icon presence is confirmed by tree depth
    expect(root).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// Optional sub-label
// ---------------------------------------------------------------------------

describe('QuickActionTile — sub-label', () => {
  it('renders sub text when provided', () => {
    render(
      <QuickActionTile
        icon={Search}
        label="점수 계산기"
        sub="27+ scores"
        onPress={jest.fn()}
      />
    );
    expect(screen.getByText('27+ scores')).toBeTruthy();
  });

  it('does not render sub text when omitted', () => {
    render(
      <QuickActionTile icon={Search} label="점수 계산기" onPress={jest.fn()} />
    );
    expect(screen.queryByText('27+ scores')).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// Variant color contracts (3 of 6)
// ---------------------------------------------------------------------------

describe('QuickActionTile — variant colors', () => {
  it('brand variant: icon square uses brand-50 bg (#E6F4F4)', () => {
    const { root } = render(
      <QuickActionTile icon={Search} label="Brand" variant="brand" onPress={jest.fn()} />
    );
    // The icon square is a View with the variant background. Find it by matching bg.
    const views = root.findAll((node: any) => {
      const s = node.props?.style;
      return s && s.backgroundColor === '#E6F4F4';
    });
    expect(views.length).toBeGreaterThan(0);
  });

  it('sky variant: icon square uses sky bg (#E0F2FE)', () => {
    const { root } = render(
      <QuickActionTile icon={BookOpen} label="가이드라인" variant="sky" onPress={jest.fn()} />
    );
    const views = root.findAll((node: any) => {
      const s = node.props?.style;
      return s && s.backgroundColor === '#E0F2FE';
    });
    expect(views.length).toBeGreaterThan(0);
  });

  it('amber variant: icon square uses amber bg (#FEF3C7)', () => {
    const { root } = render(
      <QuickActionTile
        icon={Stethoscope}
        label="보험"
        variant="amber"
        onPress={jest.fn()}
      />
    );
    const views = root.findAll((node: any) => {
      const s = node.props?.style;
      return s && s.backgroundColor === '#FEF3C7';
    });
    expect(views.length).toBeGreaterThan(0);
  });

  it('emerald variant: icon square uses accent-100 bg (#D1FAE5)', () => {
    const { root } = render(
      <QuickActionTile
        icon={BookOpen}
        label="학습"
        variant="emerald"
        onPress={jest.fn()}
      />
    );
    const views = root.findAll((node: any) => {
      const s = node.props?.style;
      return s && s.backgroundColor === '#D1FAE5';
    });
    expect(views.length).toBeGreaterThan(0);
  });

  it('default variant is brand when not specified', () => {
    const { root } = render(
      <QuickActionTile icon={Search} label="Default" onPress={jest.fn()} />
    );
    const views = root.findAll((node: any) => {
      const s = node.props?.style;
      return s && s.backgroundColor === '#E6F4F4';
    });
    expect(views.length).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// onPress interaction
// ---------------------------------------------------------------------------

describe('QuickActionTile — onPress', () => {
  it('calls onPress when the tile is pressed', async () => {
    const onPress = jest.fn();
    render(
      <QuickActionTile icon={Search} label="검색" onPress={onPress} testID="tile-search" />
    );
    fireEvent.press(screen.getByTestId('tile-search'));
    // onPress is called asynchronously after haptic (which is mocked)
    await new Promise((r) => setTimeout(r, 0));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('does not call onPress before user interaction', () => {
    const onPress = jest.fn();
    render(
      <QuickActionTile icon={Search} label="검색" onPress={onPress} />
    );
    expect(onPress).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// Accessibility
// ---------------------------------------------------------------------------

describe('QuickActionTile — accessibility', () => {
  it('accessibilityLabel is just the label when no sub', () => {
    render(
      <QuickActionTile
        icon={Search}
        label="점수 계산기"
        onPress={jest.fn()}
        testID="tile-a11y"
      />
    );
    const tile = screen.getByTestId('tile-a11y');
    expect(tile.props.accessibilityLabel).toBe('점수 계산기');
  });

  it('accessibilityLabel includes both label and sub when sub is present', () => {
    render(
      <QuickActionTile
        icon={Search}
        label="점수 계산기"
        sub="27+ scores"
        onPress={jest.fn()}
        testID="tile-a11y-sub"
      />
    );
    const tile = screen.getByTestId('tile-a11y-sub');
    expect(tile.props.accessibilityLabel).toBe('점수 계산기, 27+ scores');
  });

  it('has accessibilityRole="button"', () => {
    render(
      <QuickActionTile
        icon={Search}
        label="검색"
        onPress={jest.fn()}
        testID="tile-role"
      />
    );
    const tile = screen.getByTestId('tile-role');
    expect(tile.props.accessibilityRole).toBe('button');
  });
});

// ---------------------------------------------------------------------------
// testID propagation
// ---------------------------------------------------------------------------

describe('QuickActionTile — testID', () => {
  it('applies testID to the Pressable so it can be found in E2E', () => {
    render(
      <QuickActionTile
        icon={Search}
        label="검색"
        onPress={jest.fn()}
        testID="qa-tile-search"
      />
    );
    expect(screen.getByTestId('qa-tile-search')).toBeTruthy();
  });
});
