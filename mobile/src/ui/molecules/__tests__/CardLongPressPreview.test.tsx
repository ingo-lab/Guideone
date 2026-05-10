/**
 * CardLongPressPreview molecule tests — Round 129.
 *
 * Tests:
 *   1. Renders children (the pressable surface)
 *   2. Normal tap fires onTap (does NOT open modal)
 *   3. Long-press opens modal and shows preview content
 *   4. Backdrop close button dismisses the modal
 *   5. "자세히 보기" calls onTap AND closes the modal
 */

import { act, fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import { Text } from 'react-native';

import { CardLongPressPreview } from '../CardLongPressPreview';

// expo-haptics is a native module — mock as a no-op
jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Heavy: 'heavy' },
}));

const PREVIEW = {
  eyebrow: 'KSC · 2023',
  title: 'ST 분절 상승 심근경색 관리 지침',
  body: 'STEMI · 순환기내과',
  metaRows: [
    { label: '허가 유형', value: 'Open Access' },
    { label: '지역', value: '국내 (KR)' },
    { label: 'ICD-10', value: 'I21.0' },
  ],
};

// ---------------------------------------------------------------------------
// 1. Renders children
// ---------------------------------------------------------------------------

describe('CardLongPressPreview — renders children', () => {
  it('renders the wrapped child content', () => {
    render(
      <CardLongPressPreview preview={PREVIEW} onTap={jest.fn()}>
        <Text>guideline row child</Text>
      </CardLongPressPreview>,
    );
    expect(screen.getByText('guideline row child')).toBeTruthy();
  });

  it('renders multiple children without error', () => {
    render(
      <CardLongPressPreview preview={PREVIEW} onTap={jest.fn()}>
        <Text>child A</Text>
        <Text>child B</Text>
      </CardLongPressPreview>,
    );
    expect(screen.getByText('child A')).toBeTruthy();
    expect(screen.getByText('child B')).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// 2. Normal tap fires onTap
// ---------------------------------------------------------------------------

describe('CardLongPressPreview — normal tap', () => {
  it('fires onTap when the wrapper is pressed normally', () => {
    const onTap = jest.fn();
    render(
      <CardLongPressPreview preview={PREVIEW} onTap={onTap}>
        <Text>row</Text>
      </CardLongPressPreview>,
    );

    fireEvent.press(screen.getByText('row'));
    expect(onTap).toHaveBeenCalledTimes(1);
  });

  it('does NOT open the modal on a normal tap', () => {
    render(
      <CardLongPressPreview preview={PREVIEW} onTap={jest.fn()}>
        <Text>row</Text>
      </CardLongPressPreview>,
    );

    fireEvent.press(screen.getByText('row'));
    // Modal title should NOT be visible
    expect(screen.queryByText(PREVIEW.title)).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// 3. Long-press opens modal
// ---------------------------------------------------------------------------

describe('CardLongPressPreview — long-press opens modal', () => {
  it('opens the modal on long-press', async () => {
    render(
      <CardLongPressPreview preview={PREVIEW} onTap={jest.fn()}>
        <Text>row</Text>
      </CardLongPressPreview>,
    );

    await act(async () => {
      fireEvent(screen.getByText('row'), 'longPress');
    });

    expect(screen.getByText(PREVIEW.title)).toBeTruthy();
  });

  it('shows eyebrow, body, and metaRows inside the modal', async () => {
    render(
      <CardLongPressPreview preview={PREVIEW} onTap={jest.fn()}>
        <Text>row</Text>
      </CardLongPressPreview>,
    );

    await act(async () => {
      fireEvent(screen.getByText('row'), 'longPress');
    });

    // eyebrow (uppercased by Eyebrow component style, text value unchanged)
    expect(screen.getByText('KSC · 2023')).toBeTruthy();
    // body
    expect(screen.getByText('STEMI · 순환기내과')).toBeTruthy();
    // meta labels + values
    expect(screen.getByText('허가 유형')).toBeTruthy();
    expect(screen.getByText('Open Access')).toBeTruthy();
    expect(screen.getByText('ICD-10')).toBeTruthy();
    expect(screen.getByText('I21.0')).toBeTruthy();
  });

  it('shows "자세히 보기" button inside the modal', async () => {
    render(
      <CardLongPressPreview preview={PREVIEW} onTap={jest.fn()}>
        <Text>row</Text>
      </CardLongPressPreview>,
    );

    await act(async () => {
      fireEvent(screen.getByText('row'), 'longPress');
    });

    expect(screen.getByText('자세히 보기')).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// 4. Backdrop close dismisses the modal
// ---------------------------------------------------------------------------

describe('CardLongPressPreview — modal close', () => {
  it('closes modal when the backdrop is pressed', async () => {
    render(
      <CardLongPressPreview preview={PREVIEW} onTap={jest.fn()}>
        <Text>row</Text>
      </CardLongPressPreview>,
    );

    // Open
    await act(async () => {
      fireEvent(screen.getByText('row'), 'longPress');
    });
    expect(screen.getByText(PREVIEW.title)).toBeTruthy();

    // Close via backdrop (accessibilityLabel="미리보기 닫기")
    await act(async () => {
      fireEvent.press(screen.getByLabelText('미리보기 닫기'));
    });

    expect(screen.queryByText(PREVIEW.title)).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// 5. "자세히 보기" calls onTap and closes modal
// ---------------------------------------------------------------------------

describe('CardLongPressPreview — 자세히 보기', () => {
  it('calls onTap and closes the modal when "자세히 보기" is pressed', async () => {
    const onTap = jest.fn();
    render(
      <CardLongPressPreview preview={PREVIEW} onTap={onTap}>
        <Text>row</Text>
      </CardLongPressPreview>,
    );

    // Open modal
    await act(async () => {
      fireEvent(screen.getByText('row'), 'longPress');
    });

    // Press the detail button
    await act(async () => {
      fireEvent.press(screen.getByText('자세히 보기'));
    });

    // onTap must be called
    expect(onTap).toHaveBeenCalledTimes(1);
    // Modal must be gone
    expect(screen.queryByText(PREVIEW.title)).toBeNull();
  });

  it('does not call onTap when the modal is closed via backdrop', async () => {
    const onTap = jest.fn();
    render(
      <CardLongPressPreview preview={PREVIEW} onTap={onTap}>
        <Text>row</Text>
      </CardLongPressPreview>,
    );

    await act(async () => {
      fireEvent(screen.getByText('row'), 'longPress');
    });

    await act(async () => {
      fireEvent.press(screen.getByLabelText('미리보기 닫기'));
    });

    // Backdrop close should NOT trigger navigation
    expect(onTap).not.toHaveBeenCalled();
  });
});
