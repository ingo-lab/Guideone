/**
 * RS01 — ShareButton atom unit tests
 *
 * Tests the ShareButton atom at mobile/src/ui/atoms/ShareButton.tsx.
 * This is a lightweight atom distinct from the KR02 molecule at
 * mobile/src/ui/molecules/ShareButton.tsx.
 *
 * The atom accepts payload: SharePayload (not individual type/id/titleKo props).
 * It delegates share sheet rendering to the ShareSheet molecule, which is
 * mocked here to isolate the atom under test.
 *
 * Coverage:
 *   1. Renders without crashing (smoke test)
 *   2. Renders with size="sm"
 *   3. Renders with size="md"
 *   4. Renders with variant="icon"
 *   5. Renders with variant="pill"
 *   6. Has accessible label containing "공유"
 *
 * Mocking strategy:
 *   - react-native-url-polyfill/auto: side-effect mock
 *   - @/ui/molecules/ShareSheet: null no-op (avoids Modal/QRCode/safe-area deps)
 *   - expo-haptics: silent no-op
 *   - react-native-reanimated: minimal shim
 *   - lucide-react-native: null-render shim
 */

// Side-effect import mock — must come before any other imports
jest.mock('react-native-url-polyfill/auto', () => {});

// ---------------------------------------------------------------------------
// Mocks (hoisting-safe: declared before imports)
// ---------------------------------------------------------------------------

// ShareSheet is a molecule that uses Modal, useSafeAreaInsets, QRCodeModal etc.
// Mock it as a pure no-op to isolate the atom.
jest.mock('@/ui/molecules/ShareSheet', () => ({
  ShareSheet: () => null,
}));

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn().mockResolvedValue(undefined),
  ImpactFeedbackStyle: { Light: 'Light', Medium: 'Medium', Heavy: 'Heavy' },
}));

jest.mock('react-native-reanimated', () => ({
  default: {},
  useSharedValue: (v: number) => ({ value: v }),
  useAnimatedStyle: (fn: () => object) => fn(),
  withTiming: (v: number) => v,
  withSequence: (..._args: unknown[]) => 1,
  createAnimatedComponent: (c: unknown) => c,
  View: 'View',
}));

jest.mock('lucide-react-native', () => ({
  Share2: () => null,
  Link: () => null,
  QrCode: () => null,
  Check: () => null,
}));

jest.mock('react-native-svg', () => ({
  Svg: () => null,
  Path: () => null,
  G: () => null,
  Circle: () => null,
  default: {},
}));

// NativeWind mocks
jest.mock('react-native-css-interop', () => ({
  cssInterop: (c: unknown) => c,
  remapProps: (c: unknown) => c,
  useColorScheme: () => ({ colorScheme: 'light' }),
  interopComponents: new Map(),
}));

jest.mock('nativewind', () => ({
  styled: (c: unknown) => c,
  useColorScheme: () => ({ colorScheme: 'light' }),
}));

// ---------------------------------------------------------------------------
// Imports (after mocks)
// ---------------------------------------------------------------------------

import React from 'react';
import { render, screen } from '@testing-library/react-native';

import { ShareButton } from '../ShareButton';
import type { ShareButtonProps } from '../ShareButton';
import type { SharePayload } from '../../../lib/sharing';

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

function makePayload(overrides: Partial<SharePayload> = {}): SharePayload {
  return {
    type: overrides.type ?? 'guideline',
    id: overrides.id ?? 'test-gl-001',
    titleKo: overrides.titleKo ?? '고혈압 임상 참고',
    summary: overrides.summary ?? '수축기 혈압 140 mmHg 이상일 때 참고 자료',
    deepLink: overrides.deepLink ?? 'guideone://guideline/test-gl-001',
    webFallback: overrides.webFallback ?? 'https://guideone.app/guideline/test-gl-001',
  };
}

const DEFAULT_PAYLOAD = makePayload();

// ---------------------------------------------------------------------------
// Module existence
// ---------------------------------------------------------------------------

describe('ShareButton atom — module shape', () => {
  it('exports ShareButton as a named export', () => {
    expect(typeof ShareButton).toBe('function');
  });

  it('ShareButton component name is "ShareButton"', () => {
    expect(ShareButton.name).toBe('ShareButton');
  });
});

// ---------------------------------------------------------------------------
// Props contract (type-level + runtime)
// ---------------------------------------------------------------------------

describe('ShareButton atom — props contract', () => {
  it('accepts payload as required prop', () => {
    const props: ShareButtonProps = { payload: DEFAULT_PAYLOAD };
    expect(props.payload.type).toBe('guideline');
    expect(props.payload.id).toBe('test-gl-001');
  });

  it('accepts size="sm"', () => {
    const props: ShareButtonProps = { payload: DEFAULT_PAYLOAD, size: 'sm' };
    expect(props.size).toBe('sm');
  });

  it('accepts size="md"', () => {
    const props: ShareButtonProps = { payload: DEFAULT_PAYLOAD, size: 'md' };
    expect(props.size).toBe('md');
  });

  it('accepts variant="icon"', () => {
    const props: ShareButtonProps = { payload: DEFAULT_PAYLOAD, variant: 'icon' };
    expect(props.variant).toBe('icon');
  });

  it('accepts variant="pill"', () => {
    const props: ShareButtonProps = { payload: DEFAULT_PAYLOAD, variant: 'pill' };
    expect(props.variant).toBe('pill');
  });

  it('accepts disabled=true', () => {
    const props: ShareButtonProps = { payload: DEFAULT_PAYLOAD, disabled: true };
    expect(props.disabled).toBe(true);
  });

  it('accepts optional onShare callback', () => {
    const props: ShareButtonProps = { payload: DEFAULT_PAYLOAD, onShare: jest.fn() };
    expect(typeof props.onShare).toBe('function');
  });
});

// ---------------------------------------------------------------------------
// 1. Renders without crashing (smoke test)
// ---------------------------------------------------------------------------

describe('ShareButton atom — smoke test', () => {
  it('renders without crashing with minimal props', () => {
    expect(() => {
      render(<ShareButton payload={DEFAULT_PAYLOAD} />);
    }).not.toThrow();
  });
});

// ---------------------------------------------------------------------------
// 2. size="sm"
// ---------------------------------------------------------------------------

describe('ShareButton atom — size="sm"', () => {
  it('renders with size="sm" without crashing', () => {
    expect(() => {
      render(<ShareButton payload={DEFAULT_PAYLOAD} size="sm" />);
    }).not.toThrow();
  });
});

// ---------------------------------------------------------------------------
// 3. size="md"
// ---------------------------------------------------------------------------

describe('ShareButton atom — size="md"', () => {
  it('renders with size="md" without crashing', () => {
    expect(() => {
      render(<ShareButton payload={DEFAULT_PAYLOAD} size="md" />);
    }).not.toThrow();
  });
});

// ---------------------------------------------------------------------------
// 4. variant="icon"
// ---------------------------------------------------------------------------

describe('ShareButton atom — variant="icon"', () => {
  it('renders with variant="icon" without crashing', () => {
    expect(() => {
      render(<ShareButton payload={DEFAULT_PAYLOAD} variant="icon" />);
    }).not.toThrow();
  });
});

// ---------------------------------------------------------------------------
// 5. variant="pill"
// ---------------------------------------------------------------------------

describe('ShareButton atom — variant="pill"', () => {
  it('renders with variant="pill" without crashing', () => {
    expect(() => {
      render(<ShareButton payload={DEFAULT_PAYLOAD} variant="pill" />);
    }).not.toThrow();
  });

  it('pill variant renders the "공유" text label', () => {
    render(<ShareButton payload={DEFAULT_PAYLOAD} variant="pill" />);
    expect(screen.getByText('공유')).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// 6. Accessible label contains "공유"
// ---------------------------------------------------------------------------

describe('ShareButton atom — accessibility label', () => {
  it('renders a button with accessibilityRole="button"', () => {
    render(<ShareButton payload={DEFAULT_PAYLOAD} />);
    const btn = screen.getByRole('button');
    expect(btn).toBeTruthy();
  });

  it('accessibilityLabel includes the content titleKo', () => {
    const payload = makePayload({ titleKo: '심부전 임상 참고 자료' });
    render(<ShareButton payload={payload} />);
    const btn = screen.getByRole('button', { name: /심부전 임상 참고 자료/ });
    expect(btn).toBeTruthy();
  });

  it('accessibilityLabel includes "공유"', () => {
    render(<ShareButton payload={DEFAULT_PAYLOAD} />);
    const btn = screen.getByRole('button', { name: /공유/ });
    expect(btn).toBeTruthy();
  });

  it('accessibilityLabel follows the "{titleKo} 공유" pattern', () => {
    const payload = makePayload({ titleKo: '당뇨병 참고' });
    render(<ShareButton payload={payload} />);
    const btn = screen.getByRole('button', { name: '당뇨병 참고 공유' });
    expect(btn).toBeTruthy();
  });
});
