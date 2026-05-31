/**
 * ExpandableSection molecule tests.
 *
 * A reusable collapsible section: a Pressable header (title + optional count
 * badge + chevron) toggling visibility of arbitrary children.
 *
 * Tests:
 *   1. Renders the title
 *   2. Children are visible when open (defaultOpen defaults to true)
 *   3. Pressing the header hides children
 *   4. count badge shows "N개" when count is provided, hidden otherwise
 *   5. respects defaultOpen={false} (children hidden initially, press reveals)
 *   6. A11Y: accessibilityRole="button" + accessibilityState.expanded reflects state
 *   7. testID propagates to the header Pressable
 */

import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import { Text } from 'react-native';

import { ExpandableSection } from '../ExpandableSection';

const Child = () => <Text testID="es-child">자식 내용</Text>;

// ---------------------------------------------------------------------------
// 1. Title rendering
// ---------------------------------------------------------------------------

describe('ExpandableSection — title', () => {
  it('renders the title text', () => {
    render(
      <ExpandableSection title="오늘의 복습">
        <Child />
      </ExpandableSection>,
    );
    expect(screen.getByText('오늘의 복습')).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// 2 + 3. Open by default, press toggles children visibility
// ---------------------------------------------------------------------------

describe('ExpandableSection — toggle', () => {
  it('shows children when open (default)', () => {
    render(
      <ExpandableSection title="섹션">
        <Child />
      </ExpandableSection>,
    );
    expect(screen.queryByTestId('es-child')).toBeTruthy();
  });

  it('hides children after pressing the header', () => {
    render(
      <ExpandableSection title="섹션" testID="es-header">
        <Child />
      </ExpandableSection>,
    );
    expect(screen.queryByTestId('es-child')).toBeTruthy();

    fireEvent.press(screen.getByTestId('es-header'));
    expect(screen.queryByTestId('es-child')).toBeNull();
  });

  it('re-shows children when header pressed twice', () => {
    render(
      <ExpandableSection title="섹션" testID="es-header">
        <Child />
      </ExpandableSection>,
    );
    fireEvent.press(screen.getByTestId('es-header')); // collapse
    expect(screen.queryByTestId('es-child')).toBeNull();

    fireEvent.press(screen.getByTestId('es-header')); // expand
    expect(screen.queryByTestId('es-child')).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// 4. count badge
// ---------------------------------------------------------------------------

describe('ExpandableSection — count badge', () => {
  it('shows "N개" when count is provided', () => {
    render(
      <ExpandableSection title="학습 카드" count={10}>
        <Child />
      </ExpandableSection>,
    );
    expect(screen.getByText('10개')).toBeTruthy();
  });

  it('shows "0개" when count is 0', () => {
    render(
      <ExpandableSection title="학습 카드" count={0}>
        <Child />
      </ExpandableSection>,
    );
    expect(screen.getByText('0개')).toBeTruthy();
  });

  it('does not render a count badge when count is omitted', () => {
    render(
      <ExpandableSection title="학습 카드">
        <Child />
      </ExpandableSection>,
    );
    expect(screen.queryByText('0개')).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// 5. defaultOpen={false}
// ---------------------------------------------------------------------------

describe('ExpandableSection — defaultOpen', () => {
  it('hides children initially when defaultOpen is false', () => {
    render(
      <ExpandableSection title="섹션" defaultOpen={false}>
        <Child />
      </ExpandableSection>,
    );
    expect(screen.queryByTestId('es-child')).toBeNull();
  });

  it('reveals children when header pressed after defaultOpen={false}', () => {
    render(
      <ExpandableSection title="섹션" defaultOpen={false} testID="es-header">
        <Child />
      </ExpandableSection>,
    );
    expect(screen.queryByTestId('es-child')).toBeNull();

    fireEvent.press(screen.getByTestId('es-header'));
    expect(screen.queryByTestId('es-child')).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// 6. Accessibility
// ---------------------------------------------------------------------------

describe('ExpandableSection — accessibility', () => {
  it('header has accessibilityRole="button"', () => {
    render(
      <ExpandableSection title="섹션" testID="es-header">
        <Child />
      </ExpandableSection>,
    );
    expect(screen.getByTestId('es-header').props.accessibilityRole).toBe('button');
  });

  it('accessibilityState.expanded is true when open', () => {
    render(
      <ExpandableSection title="섹션" testID="es-header">
        <Child />
      </ExpandableSection>,
    );
    expect(screen.getByTestId('es-header').props.accessibilityState?.expanded).toBe(true);
  });

  it('accessibilityState.expanded flips to false after collapse', () => {
    render(
      <ExpandableSection title="섹션" testID="es-header">
        <Child />
      </ExpandableSection>,
    );
    fireEvent.press(screen.getByTestId('es-header'));
    expect(screen.getByTestId('es-header').props.accessibilityState?.expanded).toBe(false);
  });
});
