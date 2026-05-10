/**
 * PillTabBar molecule tests.
 *
 * Tests:
 *   1. Renders each tab label
 *   2. Active tab has brand-700 (#084848) background
 *   3. onChange fires with the correct key
 *   4. count badge is appended to label text when present
 *   5. A11Y: accessibilityRole="tab" and selected state on each tab
 */

import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import { PillTabBar, type PillTab } from '../PillTabBar';

const SAMPLE_TABS: PillTab[] = [
  { key: '전체',   label: '전체' },
  { key: '가이드',  label: '가이드' },
  { key: '커뮤니티', label: '커뮤니티' },
  { key: '학회',   label: '학회' },
];

// ---------------------------------------------------------------------------
// 1. Renders each tab label
// ---------------------------------------------------------------------------

describe('PillTabBar — label rendering', () => {
  it('renders all tab labels', () => {
    render(<PillTabBar tabs={SAMPLE_TABS} active="전체" onChange={jest.fn()} />);
    expect(screen.getByText('전체')).toBeTruthy();
    expect(screen.getByText('가이드')).toBeTruthy();
    expect(screen.getByText('커뮤니티')).toBeTruthy();
    expect(screen.getByText('학회')).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// 2. Active tab has brand-700 (#084848) background
// ---------------------------------------------------------------------------

describe('PillTabBar — active styling', () => {
  it('active tab pressable has backgroundColor #084848', () => {
    const { root } = render(
      <PillTabBar tabs={SAMPLE_TABS} active="가이드" onChange={jest.fn()} />,
    );

    // Find Pressables whose style has the brand-700 bg
    const activePressables = root.findAll((node: any) => {
      const s = node.props?.style;
      return s && s.backgroundColor === '#084848';
    });
    expect(activePressables.length).toBeGreaterThan(0);
  });

  it('inactive tabs have backgroundColor #F2F4F6', () => {
    const { root } = render(
      <PillTabBar tabs={SAMPLE_TABS} active="전체" onChange={jest.fn()} />,
    );

    // Each Pressable renders as Pressable (function) + Component (class) + View (host)
    // We match only the host View nodes (type === 'View') with the pill bg
    const inactivePillViews = root.findAll((node: any) => {
      const s = node.props?.style;
      return (
        node.type === 'View' &&
        s &&
        s.backgroundColor === '#F2F4F6' &&
        s.borderRadius === 9999
      );
    });
    // 3 inactive tabs (all except '전체'), 1 host View each
    expect(inactivePillViews.length).toBe(3);
  });
});

// ---------------------------------------------------------------------------
// 3. onChange fires with the correct key
// ---------------------------------------------------------------------------

describe('PillTabBar — interaction', () => {
  it('calls onChange with the correct key when a tab is pressed', () => {
    const onChange = jest.fn();
    render(<PillTabBar tabs={SAMPLE_TABS} active="전체" onChange={onChange} />);

    fireEvent.press(screen.getByText('학회'));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('학회');
  });

  it('calls onChange with the active tab key when active tab is re-pressed', () => {
    const onChange = jest.fn();
    render(<PillTabBar tabs={SAMPLE_TABS} active="전체" onChange={onChange} />);

    fireEvent.press(screen.getByText('전체'));
    expect(onChange).toHaveBeenCalledWith('전체');
  });
});

// ---------------------------------------------------------------------------
// 4. count badge appended when present
// ---------------------------------------------------------------------------

describe('PillTabBar — count badge', () => {
  it('appends count to the label text when count is provided', () => {
    const tabs: PillTab[] = [
      { key: 'all', label: '전체', count: 42 },
      { key: 'guide', label: '가이드' },
    ];
    render(<PillTabBar tabs={tabs} active="all" onChange={jest.fn()} />);

    expect(screen.getByText('전체 42')).toBeTruthy();
  });

  it('renders label without number when count is not provided', () => {
    const tabs: PillTab[] = [{ key: 'guide', label: '가이드' }];
    render(<PillTabBar tabs={tabs} active="guide" onChange={jest.fn()} />);

    expect(screen.getByText('가이드')).toBeTruthy();
    // Should NOT have appended a number
    expect(screen.queryByText('가이드 0')).toBeNull();
  });

  it('handles count=0 by appending "0"', () => {
    const tabs: PillTab[] = [{ key: 'empty', label: '빈탭', count: 0 }];
    render(<PillTabBar tabs={tabs} active="empty" onChange={jest.fn()} />);

    expect(screen.getByText('빈탭 0')).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// 5. A11Y: accessibilityRole=tab and selected state
// ---------------------------------------------------------------------------

describe('PillTabBar — accessibility', () => {
  it('all tabs have accessibilityRole="tab"', () => {
    render(<PillTabBar tabs={SAMPLE_TABS} active="전체" onChange={jest.fn()} />);

    // getByRole finds elements by accessibilityRole
    const allTabs = screen.getAllByRole('tab');
    expect(allTabs.length).toBe(SAMPLE_TABS.length);
  });

  it('active tab has accessibilityState.selected=true', () => {
    render(<PillTabBar tabs={SAMPLE_TABS} active="커뮤니티" onChange={jest.fn()} />);

    const allTabs = screen.getAllByRole('tab');
    const activeTab = allTabs.find(
      (el) => el.props.accessibilityState?.selected === true,
    );
    expect(activeTab).toBeTruthy();
    expect(activeTab?.props.accessibilityLabel).toBe('커뮤니티');
  });

  it('inactive tabs have accessibilityState.selected=false', () => {
    render(<PillTabBar tabs={SAMPLE_TABS} active="전체" onChange={jest.fn()} />);

    const allTabs = screen.getAllByRole('tab');
    const inactiveTabs = allTabs.filter(
      (el) => el.props.accessibilityState?.selected === false,
    );
    expect(inactiveTabs.length).toBe(3);
  });
});
