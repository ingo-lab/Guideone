/**
 * TierLegendStrip molecule tests.
 *
 * Tests:
 *   1. Renders each item label
 *   2. Each dot has the correct hexColor background
 *   3. Empty items array renders without crashing
 *   4. A11Y: each pill wrapper has accessibilityRole="text"
 */

import { render, screen } from '@testing-library/react-native';
import React from 'react';

import {
  TierLegendStrip,
  type TierLegendItem,
} from '../TierLegendStrip';

const SAMPLE_ITEMS: TierLegendItem[] = [
  { key: '급여',    label: '급여',   hexColor: '#0F7575' },
  { key: '선별급여', label: '선별급여', hexColor: '#B45309' },
  { key: '비급여',  label: '비급여',  hexColor: '#9333EA' },
  { key: '100/100', label: '전액본인', hexColor: '#E11D48' },
];

// ---------------------------------------------------------------------------
// 1. Renders each item label
// ---------------------------------------------------------------------------

describe('TierLegendStrip — label rendering', () => {
  it('renders all item labels', () => {
    render(<TierLegendStrip items={SAMPLE_ITEMS} />);
    expect(screen.getByText('급여')).toBeTruthy();
    expect(screen.getByText('선별급여')).toBeTruthy();
    expect(screen.getByText('비급여')).toBeTruthy();
    expect(screen.getByText('전액본인')).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// 2. Each dot has the correct hexColor background
// ---------------------------------------------------------------------------

describe('TierLegendStrip — dot colors', () => {
  it('renders a dot with the correct backgroundColor for each item', () => {
    const { root } = render(<TierLegendStrip items={SAMPLE_ITEMS} />);

    for (const item of SAMPLE_ITEMS) {
      const dots = root.findAll((node: any) => {
        const s = node.props?.style;
        return (
          s &&
          s.backgroundColor === item.hexColor &&
          s.width === 6 &&
          s.height === 6 &&
          s.borderRadius === 3
        );
      });
      expect(dots.length).toBeGreaterThan(0);
    }
  });
});

// ---------------------------------------------------------------------------
// 3. Empty items array renders without crashing
// ---------------------------------------------------------------------------

describe('TierLegendStrip — empty state', () => {
  it('renders without error when items is empty', () => {
    expect(() => render(<TierLegendStrip items={[]} />)).not.toThrow();
  });

  it('renders no text nodes when items is empty', () => {
    render(<TierLegendStrip items={[]} />);
    // None of the sample labels should appear
    expect(screen.queryByText('급여')).toBeNull();
    expect(screen.queryByText('비급여')).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// 4. A11Y: each pill wrapper has accessibilityRole="text"
// ---------------------------------------------------------------------------

describe('TierLegendStrip — accessibility', () => {
  it('each pill has accessibilityRole="text" and matching accessibilityLabel', () => {
    render(<TierLegendStrip items={SAMPLE_ITEMS} />);

    for (const item of SAMPLE_ITEMS) {
      // getByRole('text', {name}) matches accessibilityRole + accessibilityLabel
      const el = screen.getByRole('text', { name: item.label });
      expect(el).toBeTruthy();
    }
  });
});
