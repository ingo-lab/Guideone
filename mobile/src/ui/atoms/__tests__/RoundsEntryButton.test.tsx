/**
 * RoundsEntryButton atom — Round 116 re-skin verification tests.
 *
 * Round 114: initial implementation
 * Round 116: brand-teal active state (was emerald-500, now brand-600 #0B5C5C)
 *
 * Tests cover:
 *   - Inactive: white bg, brand-50 icon square, brand-700 icon color
 *   - Active (mock session): brand-600 bg, white text
 *   - Loading: ActivityIndicator with brand-600 color
 *   - onStartNew fires when inactive and pressed
 *   - onResume fires with sessionId when active and pressed
 *   - A11Y label includes patient count when active
 */

import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import type { RoundsSession } from '@/features/rounds/types';
import { RoundsEntryButton } from '../RoundsEntryButton';

// expo-haptics — no-op mock
jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Heavy: 'heavy' },
}));

// ---------------------------------------------------------------------------
// Test fixture factory
// ---------------------------------------------------------------------------

function makeSession(overrides: Partial<RoundsSession> = {}): RoundsSession {
  return {
    id: 'session-001',
    startedAt: Date.now() - 15 * 60 * 1000, // 15 min ago
    status: 'active',
    departmentCode: null,
    roleMode: 'r2',
    patientIds: ['p1', 'p2', 'p3'],
    totalLookups: 4,
    totalMemos: 2,
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// Inactive state
// ---------------------------------------------------------------------------

describe('RoundsEntryButton — inactive state', () => {
  it('renders with white background when no active session', () => {
    const { root } = render(
      <RoundsEntryButton
        activeSession={null}
        onStartNew={jest.fn()}
        onResume={jest.fn()}
      />
    );
    const pressable = root.findAll((node: any) => {
      const s = node.props?.style;
      return s && s.backgroundColor === '#FFFFFF';
    });
    expect(pressable.length).toBeGreaterThan(0);
  });

  it('icon square has brand-50 background (#E6F4F4) when inactive', () => {
    const { root } = render(
      <RoundsEntryButton
        activeSession={null}
        onStartNew={jest.fn()}
        onResume={jest.fn()}
      />
    );
    const iconSquares = root.findAll((node: any) => {
      const s = node.props?.style;
      return s && s.backgroundColor === '#E6F4F4';
    });
    expect(iconSquares.length).toBeGreaterThan(0);
  });

  it('shows "회진 모드 시작" title when inactive', () => {
    render(
      <RoundsEntryButton
        activeSession={null}
        onStartNew={jest.fn()}
        onResume={jest.fn()}
      />
    );
    expect(screen.getByText('회진 모드 시작')).toBeTruthy();
  });

  it('shows default sub-text when no yesterday count', () => {
    render(
      <RoundsEntryButton
        activeSession={null}
        onStartNew={jest.fn()}
        onResume={jest.fn()}
      />
    );
    expect(screen.getByText('환자별 카드 · 점수 · 메모 한곳에')).toBeTruthy();
  });

  it('shows yesterday patient count in sub-text when provided', () => {
    render(
      <RoundsEntryButton
        activeSession={null}
        onStartNew={jest.fn()}
        onResume={jest.fn()}
        yesterdayPatientCount={5}
      />
    );
    expect(screen.getByText('환자별 카드·점수·메모 · 어제 5명')).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// Active state — brand-teal (Round 116 re-skin)
// ---------------------------------------------------------------------------

describe('RoundsEntryButton — active state (brand-teal round 116)', () => {
  it('applies brand-600 (#0B5C5C) background when session is active', () => {
    const session = makeSession();
    const { root } = render(
      <RoundsEntryButton
        activeSession={session}
        onStartNew={jest.fn()}
        onResume={jest.fn()}
      />
    );
    const filledViews = root.findAll((node: any) => {
      const s = node.props?.style;
      return s && s.backgroundColor === '#0B5C5C';
    });
    // The Pressable itself gets brand-600 bg
    expect(filledViews.length).toBeGreaterThan(0);
  });

  it('title text is white when active', () => {
    const session = makeSession();
    render(
      <RoundsEntryButton
        activeSession={session}
        onStartNew={jest.fn()}
        onResume={jest.fn()}
      />
    );
    // Active title shows patient count
    const titleEl = screen.getByText(/회진 중 · 환자 3명/);
    expect(titleEl.props.style).toMatchObject({ color: '#FFFFFF' });
  });

  it('shows patient count in active title', () => {
    const session = makeSession({ patientIds: ['p1', 'p2', 'p3', 'p4', 'p5'] });
    render(
      <RoundsEntryButton
        activeSession={session}
        onStartNew={jest.fn()}
        onResume={jest.fn()}
      />
    );
    expect(screen.getByText(/환자 5명/)).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// Loading state
// ---------------------------------------------------------------------------

describe('RoundsEntryButton — loading state', () => {
  it('renders ActivityIndicator when loading=true', () => {
    const { root } = render(
      <RoundsEntryButton
        activeSession={null}
        onStartNew={jest.fn()}
        onResume={jest.fn()}
        loading
      />
    );
    const indicator = root.findAll((node: any) => node.type === 'ActivityIndicator');
    expect(indicator.length).toBe(1);
  });

  it('ActivityIndicator uses brand-600 color (#0B5C5C)', () => {
    const { root } = render(
      <RoundsEntryButton
        activeSession={null}
        onStartNew={jest.fn()}
        onResume={jest.fn()}
        loading
      />
    );
    const indicator = root.findAll((node: any) => node.type === 'ActivityIndicator')[0];
    expect(indicator.props.color).toBe('#0B5C5C');
  });

  it('does not show title text while loading', () => {
    render(
      <RoundsEntryButton
        activeSession={null}
        onStartNew={jest.fn()}
        onResume={jest.fn()}
        loading
      />
    );
    expect(screen.queryByText('회진 모드 시작')).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// Press behavior
// ---------------------------------------------------------------------------

describe('RoundsEntryButton — press handlers', () => {
  it('calls onStartNew when inactive button is pressed', async () => {
    const onStartNew = jest.fn();
    render(
      <RoundsEntryButton
        activeSession={null}
        onStartNew={onStartNew}
        onResume={jest.fn()}
      />
    );
    // Use accessibilityLabel to find the pressable
    fireEvent.press(screen.getByRole('button', { name: '회진 시작 버튼' }));
    await new Promise((r) => setTimeout(r, 0));
    expect(onStartNew).toHaveBeenCalledTimes(1);
  });

  it('calls onResume with sessionId when active button is pressed', async () => {
    const onResume = jest.fn();
    const session = makeSession({ id: 'session-abc' });
    render(
      <RoundsEntryButton
        activeSession={session}
        onStartNew={jest.fn()}
        onResume={onResume}
      />
    );
    fireEvent.press(screen.getByRole('button', { name: /이어가기/ }));
    await new Promise((r) => setTimeout(r, 0));
    expect(onResume).toHaveBeenCalledWith('session-abc');
  });

  it('does not call onStartNew before any interaction', () => {
    const onStartNew = jest.fn();
    render(
      <RoundsEntryButton
        activeSession={null}
        onStartNew={onStartNew}
        onResume={jest.fn()}
      />
    );
    expect(onStartNew).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// Accessibility
// ---------------------------------------------------------------------------

describe('RoundsEntryButton — accessibility', () => {
  it('inactive a11y label is "회진 시작 버튼"', () => {
    render(
      <RoundsEntryButton
        activeSession={null}
        onStartNew={jest.fn()}
        onResume={jest.fn()}
      />
    );
    const btn = screen.getByRole('button', { name: '회진 시작 버튼' });
    expect(btn).toBeTruthy();
  });

  it('active a11y label includes patient count', () => {
    const session = makeSession({ patientIds: ['p1', 'p2'] });
    render(
      <RoundsEntryButton
        activeSession={session}
        onStartNew={jest.fn()}
        onResume={jest.fn()}
      />
    );
    const btn = screen.getByRole('button', { name: /현재 환자 2명/ });
    expect(btn).toBeTruthy();
  });

  it('inactive a11y label mentions yesterday count when provided', () => {
    render(
      <RoundsEntryButton
        activeSession={null}
        onStartNew={jest.fn()}
        onResume={jest.fn()}
        yesterdayPatientCount={7}
      />
    );
    const btn = screen.getByRole('button', { name: /어제 환자 7명/ });
    expect(btn).toBeTruthy();
  });

  it('has accessibilityRole="button"', () => {
    render(
      <RoundsEntryButton
        activeSession={null}
        onStartNew={jest.fn()}
        onResume={jest.fn()}
      />
    );
    const btn = screen.getByRole('button');
    expect(btn.props.accessibilityRole).toBe('button');
  });
});
