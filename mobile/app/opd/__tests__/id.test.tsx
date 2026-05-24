/**
 * OPD route [id].tsx — R195 Phase B.5 tests
 *
 * Tests (7):
 *   Mode resolution
 *     1. query param mode=fullscreen → isFullscreen=true (close X button visible)
 *     2. query param mode=sheet     → isFullscreen=false (back chevron visible)
 *     3. no query param + setting 'fullscreen' → fullscreen
 *     4. no query param + setting 'sheet'       → sheet (back chevron)
 *     5. missing id → shows error text
 *
 *   Presentation
 *     6. fullscreen: header title font size is 18sp
 *     7. sheet: header title font size is 17sp
 */

import { render, screen } from '@testing-library/react-native';
import React from 'react';

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

// expo-router — control params
let mockParams: Record<string, string | undefined> = { id: 'C01' };
jest.mock('expo-router', () => ({
  Stack: { Screen: () => null },
  useLocalSearchParams: () => mockParams,
  useRouter: () => ({ back: jest.fn(), push: jest.fn() }),
}));

// Settings store — control opdCardMode
let mockOpdCardMode: 'sheet' | 'fullscreen' = 'sheet';
jest.mock('@/stores/settings', () => ({
  useSettingsStore: (sel: (s: unknown) => unknown) =>
    sel({ lang: 'ko', opdCardMode: mockOpdCardMode }),
}));

// OpdQuickCard — stub, not under test here
jest.mock('@/ui/organisms/OpdQuickCard', () => ({
  OpdQuickCard: () => null,
}));

// DisclaimerFooter — stub
jest.mock('@/ui/molecules/DisclaimerFooter', () => ({
  DisclaimerFooter: () => null,
}));

// Safe area
jest.mock('react-native-safe-area-context', () => {
  const { View } = require('react-native');
  return {
    SafeAreaView: ({ children, ...props }: { children: React.ReactNode }) => (
      <View {...props}>{children}</View>
    ),
  };
});

// lucide icons — keep real but stub strokeWidth issues in test env
jest.mock('lucide-react-native', () => {
  const { View } = require('react-native');
  return {
    ChevronLeft: () => <View />,
    X: () => <View />,
  };
});

import OpdQuickCardScreen from '../[id]';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

beforeEach(() => {
  mockParams = { id: 'C01' };
  mockOpdCardMode = 'sheet';
});

// ---------------------------------------------------------------------------
// 1-2. Query param overrides setting
// ---------------------------------------------------------------------------

describe('OPD route — mode from query param', () => {
  it('shows close button when mode=fullscreen param is set', () => {
    mockParams = { id: 'C01', mode: 'fullscreen' };
    render(<OpdQuickCardScreen />);
    expect(screen.getByLabelText('닫기')).toBeTruthy();
  });

  it('shows back button when mode=sheet param is set', () => {
    mockParams = { id: 'C01', mode: 'sheet' };
    render(<OpdQuickCardScreen />);
    expect(screen.getByLabelText('뒤로')).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// 3-4. Setting fallback (no query param)
// ---------------------------------------------------------------------------

describe('OPD route — mode from settings store', () => {
  it('uses setting fullscreen when no mode param provided', () => {
    mockOpdCardMode = 'fullscreen';
    mockParams = { id: 'C01' };
    render(<OpdQuickCardScreen />);
    expect(screen.getByLabelText('닫기')).toBeTruthy();
  });

  it('uses setting sheet (default) when no mode param provided', () => {
    mockOpdCardMode = 'sheet';
    mockParams = { id: 'C01' };
    render(<OpdQuickCardScreen />);
    expect(screen.getByLabelText('뒤로')).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// 5. Missing id
// ---------------------------------------------------------------------------

describe('OPD route — missing id', () => {
  it('shows error text when id is absent', () => {
    mockParams = {};
    render(<OpdQuickCardScreen />);
    expect(screen.getByText('가이드라인 ID 가 없어요.')).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// 6-7. Header title font sizes
// ---------------------------------------------------------------------------

describe('OPD route — header title font sizes', () => {
  it('fullscreen: title renders at 18sp', () => {
    mockParams = { id: 'C01', mode: 'fullscreen' };
    render(<OpdQuickCardScreen />);
    const title = screen.getByRole('header', { name: '외래 카드' });
    expect(title.props.style?.fontSize).toBe(18);
  });

  it('sheet: title renders at 17sp', () => {
    mockParams = { id: 'C01', mode: 'sheet' };
    render(<OpdQuickCardScreen />);
    const title = screen.getByRole('header', { name: '외래 카드' });
    expect(title.props.style?.fontSize).toBe(17);
  });
});
