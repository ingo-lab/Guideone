/**
 * BackendHealthPill atom — Round 116 design system tests.
 *
 * Tests each state's color contract and label copy.
 * Style assertions target the inline style objects directly since NativeWind
 * className resolution is a no-op in the Jest environment.
 */

import { render, screen } from '@testing-library/react-native';
import React from 'react';

import { BackendHealthPill } from '../BackendHealthPill';

// ---------------------------------------------------------------------------
// 'ok' state
// ---------------------------------------------------------------------------

describe('BackendHealthPill — ok state', () => {
  it('shows "Backend OK" label', () => {
    render(<BackendHealthPill state="ok" />);
    expect(screen.getByText('Backend OK')).toBeTruthy();
  });

  it('applies accent-50 background (#ECFDF5)', () => {
    const { root } = render(<BackendHealthPill state="ok" />);
    // Outer View has the background color
    const outerView = root.findAll((node: any) => node.type === 'View')[0];
    expect(outerView.props.style).toMatchObject({ backgroundColor: '#ECFDF5' });
  });

  it('applies accent-700 text color (#047857)', () => {
    render(<BackendHealthPill state="ok" />);
    const label = screen.getByText('Backend OK');
    expect(label.props.style).toMatchObject({ color: '#047857' });
  });

  it('applies accent-100 border color (#D1FAE5)', () => {
    const { root } = render(<BackendHealthPill state="ok" />);
    const outerView = root.findAll((node: any) => node.type === 'View')[0];
    expect(outerView.props.style).toMatchObject({ borderColor: '#D1FAE5' });
  });

  it('dot indicator has accent-500 color (#10B981)', () => {
    const { root } = render(<BackendHealthPill state="ok" />);
    // Second View is the dot
    const views = root.findAll((node: any) => node.type === 'View');
    const dotView = views[1];
    expect(dotView.props.style).toMatchObject({ backgroundColor: '#10B981' });
  });
});

// ---------------------------------------------------------------------------
// 'offline' state
// ---------------------------------------------------------------------------

describe('BackendHealthPill — offline state', () => {
  it('shows "Backend OFF" label', () => {
    render(<BackendHealthPill state="offline" />);
    expect(screen.getByText('Backend OFF')).toBeTruthy();
  });

  it('applies danger-50 background (#FEF2F2)', () => {
    const { root } = render(<BackendHealthPill state="offline" />);
    const outerView = root.findAll((node: any) => node.type === 'View')[0];
    expect(outerView.props.style).toMatchObject({ backgroundColor: '#FEF2F2' });
  });

  it('applies danger-800 text color (#991B1B)', () => {
    render(<BackendHealthPill state="offline" />);
    const label = screen.getByText('Backend OFF');
    expect(label.props.style).toMatchObject({ color: '#991B1B' });
  });

  it('dot indicator has danger-600 color (#DC2626)', () => {
    const { root } = render(<BackendHealthPill state="offline" />);
    const views = root.findAll((node: any) => node.type === 'View');
    const dotView = views[1];
    expect(dotView.props.style).toMatchObject({ backgroundColor: '#DC2626' });
  });
});

// ---------------------------------------------------------------------------
// 'loading' state
// ---------------------------------------------------------------------------

describe('BackendHealthPill — loading state', () => {
  it('shows "Backend …" label', () => {
    render(<BackendHealthPill state="loading" />);
    expect(screen.getByText('Backend …')).toBeTruthy();
  });

  it('applies neutral gray background (#F2F4F6)', () => {
    const { root } = render(<BackendHealthPill state="loading" />);
    const outerView = root.findAll((node: any) => node.type === 'View')[0];
    expect(outerView.props.style).toMatchObject({ backgroundColor: '#F2F4F6' });
  });

  it('applies fg-secondary text color (#4E5968)', () => {
    render(<BackendHealthPill state="loading" />);
    const label = screen.getByText('Backend …');
    expect(label.props.style).toMatchObject({ color: '#4E5968' });
  });

  it('dot indicator has fg-tertiary color (#8B95A1)', () => {
    const { root } = render(<BackendHealthPill state="loading" />);
    const views = root.findAll((node: any) => node.type === 'View');
    const dotView = views[1];
    expect(dotView.props.style).toMatchObject({ backgroundColor: '#8B95A1' });
  });
});

// ---------------------------------------------------------------------------
// Optional version prop
// ---------------------------------------------------------------------------

describe('BackendHealthPill — version prop', () => {
  it('appends "· vX.Y.Z" when version is provided', () => {
    render(<BackendHealthPill state="ok" version="1.2.3" />);
    expect(screen.getByText('Backend OK · v1.2.3')).toBeTruthy();
  });

  it('does not append version suffix when prop is omitted', () => {
    render(<BackendHealthPill state="ok" />);
    const label = screen.getByText('Backend OK');
    expect(label.props.children).not.toContain('v');
  });

  it('appends version in offline state too', () => {
    render(<BackendHealthPill state="offline" version="2.0.0" />);
    expect(screen.getByText('Backend OFF · v2.0.0')).toBeTruthy();
  });
});
