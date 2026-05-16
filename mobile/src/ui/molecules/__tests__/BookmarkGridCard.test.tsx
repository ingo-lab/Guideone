/**
 * BookmarkGridCard molecule tests — Round 178 (F340 partial).
 *
 * Tests:
 *   1. Renders title text
 *   2. Renders type badge label
 *   3. onPress fires on normal tap
 *   4. onLongPress fires on long-press
 *   5. Memo indicator is visible when memo is present
 *   6. Memo indicator is absent when memo is undefined
 *   7. Category snippet renders when categorySnapshot is set
 *   8. Category snippet absent when categorySnapshot is absent
 */

import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import type { BookmarkV2Entry } from '@/stores/bookmarks';
import { BookmarkGridCard } from '../BookmarkGridCard';

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

function makeEntry(overrides: Partial<BookmarkV2Entry> = {}): BookmarkV2Entry {
  return {
    id: 'test-id-001',
    targetType: 'score',
    targetId: 'CHA2DS2_VASC',
    titleSnapshot: 'CHA₂DS₂-VASc 점수',
    categorySnapshot: '심혈관',
    createdAt: 1_700_000_000_000,
    lastAccessedAt: 1_700_000_000_000,
    accessCount: 3,
    memo: undefined,
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// 1. Renders title
// ---------------------------------------------------------------------------

describe('BookmarkGridCard — renders title', () => {
  it('shows the titleSnapshot text', () => {
    render(
      <BookmarkGridCard
        entry={makeEntry()}
        onPress={jest.fn()}
        onLongPress={jest.fn()}
      />,
    );
    expect(screen.getByText('CHA₂DS₂-VASc 점수')).toBeTruthy();
  });

  it('falls back to targetId when titleSnapshot is absent', () => {
    render(
      <BookmarkGridCard
        entry={makeEntry({ titleSnapshot: undefined })}
        onPress={jest.fn()}
        onLongPress={jest.fn()}
      />,
    );
    expect(screen.getByText('CHA2DS2_VASC')).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// 2. Renders type badge
// ---------------------------------------------------------------------------

describe('BookmarkGridCard — type badge', () => {
  it('renders the correct badge label for score type', () => {
    render(
      <BookmarkGridCard
        entry={makeEntry({ targetType: 'score' })}
        onPress={jest.fn()}
        onLongPress={jest.fn()}
      />,
    );
    expect(screen.getByText('점수')).toBeTruthy();
  });

  it('renders the correct badge label for card type', () => {
    render(
      <BookmarkGridCard
        entry={makeEntry({ targetType: 'card' })}
        onPress={jest.fn()}
        onLongPress={jest.fn()}
      />,
    );
    expect(screen.getByText('카드')).toBeTruthy();
  });

  it('renders the correct badge label for guideline type', () => {
    render(
      <BookmarkGridCard
        entry={makeEntry({ targetType: 'guideline' })}
        onPress={jest.fn()}
        onLongPress={jest.fn()}
      />,
    );
    expect(screen.getByText('가이드라인')).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// 3. onPress fires
// ---------------------------------------------------------------------------

describe('BookmarkGridCard — onPress', () => {
  it('calls onPress when the tile is pressed', () => {
    const onPress = jest.fn();
    render(
      <BookmarkGridCard
        entry={makeEntry()}
        onPress={onPress}
        onLongPress={jest.fn()}
      />,
    );
    fireEvent.press(screen.getByRole('button'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('does not call onLongPress on a normal tap', () => {
    const onLongPress = jest.fn();
    render(
      <BookmarkGridCard
        entry={makeEntry()}
        onPress={jest.fn()}
        onLongPress={onLongPress}
      />,
    );
    fireEvent.press(screen.getByRole('button'));
    expect(onLongPress).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// 4. onLongPress fires
// ---------------------------------------------------------------------------

describe('BookmarkGridCard — onLongPress', () => {
  it('calls onLongPress when the tile is long-pressed', () => {
    const onLongPress = jest.fn();
    render(
      <BookmarkGridCard
        entry={makeEntry()}
        onPress={jest.fn()}
        onLongPress={onLongPress}
      />,
    );
    fireEvent(screen.getByRole('button'), 'longPress');
    expect(onLongPress).toHaveBeenCalledTimes(1);
  });
});

// ---------------------------------------------------------------------------
// 5 & 6. Memo indicator
// ---------------------------------------------------------------------------

describe('BookmarkGridCard — memo indicator', () => {
  it('shows the memo indicator dot when memo is present', () => {
    render(
      <BookmarkGridCard
        entry={makeEntry({ memo: '참고: 외래 초진 적용' })}
        onPress={jest.fn()}
        onLongPress={jest.fn()}
      />,
    );
    expect(screen.getByLabelText('메모 있음')).toBeTruthy();
  });

  it('does NOT show the memo indicator when memo is undefined', () => {
    render(
      <BookmarkGridCard
        entry={makeEntry({ memo: undefined })}
        onPress={jest.fn()}
        onLongPress={jest.fn()}
      />,
    );
    expect(screen.queryByLabelText('메모 있음')).toBeNull();
  });

  it('does NOT show the memo indicator when memo is empty string', () => {
    render(
      <BookmarkGridCard
        entry={makeEntry({ memo: '' })}
        onPress={jest.fn()}
        onLongPress={jest.fn()}
      />,
    );
    expect(screen.queryByLabelText('메모 있음')).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// 7 & 8. Category snippet
// ---------------------------------------------------------------------------

describe('BookmarkGridCard — category snippet', () => {
  it('renders categorySnapshot when present', () => {
    render(
      <BookmarkGridCard
        entry={makeEntry({ categorySnapshot: '심혈관' })}
        onPress={jest.fn()}
        onLongPress={jest.fn()}
      />,
    );
    expect(screen.getByText('심혈관')).toBeTruthy();
  });

  it('does not render a category element when categorySnapshot is absent', () => {
    render(
      <BookmarkGridCard
        entry={makeEntry({ categorySnapshot: undefined })}
        onPress={jest.fn()}
        onLongPress={jest.fn()}
      />,
    );
    expect(screen.queryByText('심혈관')).toBeNull();
  });
});
