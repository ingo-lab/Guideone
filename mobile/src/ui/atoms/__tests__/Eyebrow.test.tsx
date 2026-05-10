/**
 * Eyebrow atom — Round 116 design system tests.
 *
 * Tests behavior and style contracts; no snapshots.
 * Each test covers one logical behavior as per the acceptance criteria.
 */

import { render, screen } from '@testing-library/react-native';
import React from 'react';

import { Eyebrow } from '../Eyebrow';

// ---------------------------------------------------------------------------
// Rendering + content
// ---------------------------------------------------------------------------

describe('Eyebrow — rendering', () => {
  it('renders children text', () => {
    render(<Eyebrow>Clinical Tools</Eyebrow>);
    expect(screen.getByText('Clinical Tools')).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// Default color (fg-tertiary = #8B95A1)
// ---------------------------------------------------------------------------

describe('Eyebrow — default color', () => {
  it('applies fg-tertiary (#8B95A1) when no color prop is given', () => {
    render(<Eyebrow>Label</Eyebrow>);
    const text = screen.getByText('Label');
    expect(text.props.style).toMatchObject({ color: '#8B95A1' });
  });
});

// ---------------------------------------------------------------------------
// Custom color prop
// ---------------------------------------------------------------------------

describe('Eyebrow — custom color', () => {
  it('applies the supplied color override', () => {
    render(<Eyebrow color="#0F7575">Brand Label</Eyebrow>);
    const text = screen.getByText('Brand Label');
    expect(text.props.style).toMatchObject({ color: '#0F7575' });
  });

  it('applies brand-600 when explicitly passed', () => {
    render(<Eyebrow color="#0B5C5C">Emphasis</Eyebrow>);
    const text = screen.getByText('Emphasis');
    expect(text.props.style).toMatchObject({ color: '#0B5C5C' });
  });
});

// ---------------------------------------------------------------------------
// Typography: uppercase + letter-spacing
// ---------------------------------------------------------------------------

describe('Eyebrow — typography', () => {
  it('applies uppercase text transform', () => {
    render(<Eyebrow>Section Title</Eyebrow>);
    const text = screen.getByText('Section Title');
    expect(text.props.style).toMatchObject({ textTransform: 'uppercase' });
  });

  it('applies letter-spacing 1.8 (≈ 0.18em at 10px)', () => {
    render(<Eyebrow>Spaced</Eyebrow>);
    const text = screen.getByText('Spaced');
    expect(text.props.style).toMatchObject({ letterSpacing: 1.8 });
  });

  it('applies 800 font weight', () => {
    render(<Eyebrow>Heavy</Eyebrow>);
    const text = screen.getByText('Heavy');
    expect(text.props.style).toMatchObject({ fontWeight: '800' });
  });

  it('applies 10px font size', () => {
    render(<Eyebrow>Small</Eyebrow>);
    const text = screen.getByText('Small');
    expect(text.props.style).toMatchObject({ fontSize: 10 });
  });
});

// ---------------------------------------------------------------------------
// Accessibility
// ---------------------------------------------------------------------------

describe('Eyebrow — accessibility', () => {
  it('has accessibilityRole="text"', () => {
    render(<Eyebrow>Accessible Label</Eyebrow>);
    const text = screen.getByText('Accessible Label');
    expect(text.props.accessibilityRole).toBe('text');
  });
});
