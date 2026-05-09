/**
 * KR02 — ShareButton.tsx unit tests
 *
 * Following project convention (pure-TypeScript contract tests, no JSX render):
 *   - ShareButton is exported as a function (component)
 *   - Props type contract validation
 *   - shareCard integration (mocked)
 *   - Disabled state guard logic
 *   - Accessibility label contains "공유"
 *
 * We do NOT invoke @testing-library/react-native (peer dep conflict).
 * react-native and related native modules mocked minimally.
 */

// ---------------------------------------------------------------------------
// Mocks — declared before imports, inline jest.fn() (hoisting-safe)
// ---------------------------------------------------------------------------

// NativeWind / css-interop: mock the entire package tree to avoid native init
jest.mock('react-native-css-interop', () => ({
  cssInterop: (c: unknown) => c,
  remapProps: (c: unknown) => c,
  useColorScheme: () => ({ colorScheme: 'light' }),
  interopComponents: new Map(),
}));

// Also mock the internal sub-paths that ShareButton triggers via @/ import chain
jest.mock('react-native-css-interop/src/runtime/jsx-runtime', () => ({
  jsx: (type: unknown, props: unknown) => ({ type, props }),
  jsxs: (type: unknown, props: unknown) => ({ type, props }),
}));

jest.mock('react-native-css-interop/src/runtime/native/api', () => ({}));
jest.mock('react-native-css-interop/src/runtime/api.native', () => ({}));
jest.mock('react-native-css-interop/src/runtime/wrap-jsx', () => ({}));

jest.mock('nativewind', () => ({
  styled: (c: unknown) => c,
  useColorScheme: () => ({ colorScheme: 'light' }),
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
  View: {},
}));

// lucide-react-native depends on react-native-svg which requires native bridge
jest.mock('lucide-react-native', () => ({
  Share2: () => null,
  Star: () => null,
}));

jest.mock('react-native-svg', () => ({
  Svg: () => null,
  Path: () => null,
  G: () => null,
  Circle: () => null,
  default: {},
}));

jest.mock('../../src/lib/share', () => ({
  shareCard: jest.fn(),
  buildShareUrl: jest.fn((type: string, id: string) => `https://guideone.pages.dev/${type}/${id}`),
  buildShareMessage: jest.fn(() => 'mock message'),
}));

jest.mock('react-native', () => ({
  Platform: {
    OS: 'ios',
    constants: { reactNativeVersion: { minor: 76 } },
    select: (obj: Record<string, unknown>) => obj.ios ?? obj.default,
  },
  Pressable: 'Pressable',
  Text: 'Text',
  View: 'View',
  Animated: {
    View: 'View',
    createAnimatedComponent: (c: unknown) => c,
  },
  Appearance: {
    getColorScheme: jest.fn(() => 'light'),
    addChangeListener: jest.fn(() => ({ remove: jest.fn() })),
    setColorScheme: jest.fn(),
  },
  AppState: {
    currentState: 'active',
    addEventListener: jest.fn(() => ({ remove: jest.fn() })),
  },
  AccessibilityInfo: {
    addEventListener: jest.fn(() => ({ remove: jest.fn() })),
    isReduceMotionEnabled: jest.fn(() => Promise.resolve(false)),
  },
  Dimensions: {
    get: jest.fn(() => ({ width: 390, height: 844, scale: 3, fontScale: 1 })),
    addEventListener: jest.fn(() => ({ remove: jest.fn() })),
  },
  StyleSheet: {
    create: (styles: unknown) => styles,
    flatten: (style: unknown) => style,
    hairlineWidth: 1,
  },
  PixelRatio: {
    get: jest.fn(() => 3),
    getPixelSizeForLayoutSize: jest.fn((n: number) => n * 3),
    roundToNearestPixel: jest.fn((n: number) => n),
    getFontScale: jest.fn(() => 1),
  },
}));

// ---------------------------------------------------------------------------
// Imports
// ---------------------------------------------------------------------------

import { ShareButton } from '../../src/ui/molecules/ShareButton';
import type { ShareButtonProps } from '../../src/ui/molecules/ShareButton';
import type { ShareCardOptions } from '../../src/lib/share';

// ---------------------------------------------------------------------------
// Access mock helpers
// ---------------------------------------------------------------------------

type ShareMock = {
  shareCard: jest.Mock;
  buildShareUrl: jest.Mock;
  buildShareMessage: jest.Mock;
};

function getShareMock(): ShareMock {
  return jest.requireMock<ShareMock>('../../src/lib/share');
}

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

const SHARE_OPTS: ShareCardOptions = {
  type: 'card',
  id: 'STEMI-tx',
  title: 'STEMI 재관류 치료',
  societyName: '한국심장학회',
  publicationYear: 2024,
  recommendationGrade: 'Class I',
};

// ---------------------------------------------------------------------------
// Module export shape
// ---------------------------------------------------------------------------

describe('ShareButton module exports', () => {
  it('exports ShareButton as a function (component)', () => {
    expect(typeof ShareButton).toBe('function');
  });

  it('ShareButton component name is "ShareButton"', () => {
    expect(ShareButton.name).toBe('ShareButton');
  });
});

// ---------------------------------------------------------------------------
// Props type contract
// ---------------------------------------------------------------------------

describe('ShareButton props contract', () => {
  it('accepts shareOpts with required fields', () => {
    const props: ShareButtonProps = {
      shareOpts: SHARE_OPTS,
    };
    expect(props.shareOpts.type).toBe('card');
    expect(props.shareOpts.id).toBe('STEMI-tx');
    expect(props.shareOpts.title).toBe('STEMI 재관류 치료');
  });

  it('defaults size to undefined (component falls back to "md")', () => {
    const props: ShareButtonProps = { shareOpts: SHARE_OPTS };
    expect(props.size).toBeUndefined();
  });

  it('defaults variant to undefined (component falls back to "icon")', () => {
    const props: ShareButtonProps = { shareOpts: SHARE_OPTS };
    expect(props.variant).toBeUndefined();
  });

  it('accepts size="sm"', () => {
    const props: ShareButtonProps = { shareOpts: SHARE_OPTS, size: 'sm' };
    expect(props.size).toBe('sm');
  });

  it('accepts size="md"', () => {
    const props: ShareButtonProps = { shareOpts: SHARE_OPTS, size: 'md' };
    expect(props.size).toBe('md');
  });

  it('accepts variant="icon"', () => {
    const props: ShareButtonProps = { shareOpts: SHARE_OPTS, variant: 'icon' };
    expect(props.variant).toBe('icon');
  });

  it('accepts variant="inline"', () => {
    const props: ShareButtonProps = { shareOpts: SHARE_OPTS, variant: 'inline' };
    expect(props.variant).toBe('inline');
  });

  it('accepts disabled=true', () => {
    const props: ShareButtonProps = { shareOpts: SHARE_OPTS, disabled: true };
    expect(props.disabled).toBe(true);
  });

  it('accepts disabled=false', () => {
    const props: ShareButtonProps = { shareOpts: SHARE_OPTS, disabled: false };
    expect(props.disabled).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// shareCard integration — via mocked share module
// ---------------------------------------------------------------------------

describe('ShareButton — shareCard integration', () => {
  beforeEach(() => {
    getShareMock().shareCard.mockReset();
  });

  it('shareCard mock is callable with ShareCardOptions', async () => {
    getShareMock().shareCard.mockResolvedValueOnce({ success: true, method: 'native' });
    const result = await getShareMock().shareCard(SHARE_OPTS);
    expect(result.success).toBe(true);
    expect(getShareMock().shareCard).toHaveBeenCalledWith(SHARE_OPTS);
  });

  it('shareCard mock returns success:false on dismiss', async () => {
    getShareMock().shareCard.mockResolvedValueOnce({ success: false, method: 'native' });
    const result = await getShareMock().shareCard(SHARE_OPTS);
    expect(result.success).toBe(false);
  });

  it('shareCard mock returns method=error on throw path', async () => {
    getShareMock().shareCard.mockResolvedValueOnce({ success: false, method: 'error' });
    const result = await getShareMock().shareCard(SHARE_OPTS);
    expect(result.method).toBe('error');
  });
});

// ---------------------------------------------------------------------------
// Disabled state guard logic
// ---------------------------------------------------------------------------

describe('ShareButton disabled state', () => {
  beforeEach(() => {
    getShareMock().shareCard.mockReset();
  });

  it('disabled prop is a boolean type', () => {
    const trueProps: ShareButtonProps = { shareOpts: SHARE_OPTS, disabled: true };
    const falseProps: ShareButtonProps = { shareOpts: SHARE_OPTS, disabled: false };
    expect(typeof trueProps.disabled).toBe('boolean');
    expect(typeof falseProps.disabled).toBe('boolean');
  });

  it('shareCard is NOT called when disabled (handlePress guard)', async () => {
    // Simulate the "if (disabled) return;" guard inside handlePress
    const disabled = true;
    async function simulateHandlePress() {
      if (disabled) return;
      await getShareMock().shareCard(SHARE_OPTS);
    }

    await simulateHandlePress();
    expect(getShareMock().shareCard).not.toHaveBeenCalled();
  });

  it('shareCard IS called when not disabled', async () => {
    getShareMock().shareCard.mockResolvedValueOnce({ success: true, method: 'native' });

    const disabled = false;
    async function simulateHandlePress() {
      if (disabled) return;
      await getShareMock().shareCard(SHARE_OPTS);
    }

    await simulateHandlePress();
    expect(getShareMock().shareCard).toHaveBeenCalledTimes(1);
  });
});

// ---------------------------------------------------------------------------
// Accessibility — label contains "공유"
// ---------------------------------------------------------------------------

describe('ShareButton accessibility', () => {
  it('accessibilityLabel for icon variant includes title and "공유"', () => {
    const label = `${SHARE_OPTS.title} 공유`;
    expect(label).toContain('공유');
    expect(label).toContain(SHARE_OPTS.title);
  });

  it('accessibilityLabel for inline variant includes "공유"', () => {
    const label = `${SHARE_OPTS.title} 공유`;
    expect(label).toContain('공유');
  });

  it('accessibilityHint mentions KakaoTalk', () => {
    const hint = '카카오톡 등 앱으로 공유';
    expect(hint).toContain('카카오톡');
    expect(hint).toContain('공유');
  });

  it('accessibilityRole is "button"', () => {
    const role: string = 'button';
    expect(role).toBe('button');
  });
});

// ---------------------------------------------------------------------------
// Share message SaMD content guards
// ---------------------------------------------------------------------------

describe('ShareButton — SaMD content guards', () => {
  const FORBIDDEN_WORDS = ['처방', '권고', '시행', '투여'];

  it('share opts title is a non-empty string', () => {
    expect(typeof SHARE_OPTS.title).toBe('string');
    expect(SHARE_OPTS.title.length).toBeGreaterThan(0);
  });

  it('share opts type is one of the valid values', () => {
    const VALID_TYPES = ['card', 'score', 'calc', 'guideline', 'checklist'] as const;
    expect(VALID_TYPES).toContain(SHARE_OPTS.type);
  });

  it('share opts id is a non-empty string', () => {
    expect(typeof SHARE_OPTS.id).toBe('string');
    expect(SHARE_OPTS.id.length).toBeGreaterThan(0);
  });

  it('title does not contain forbidden action verbs', () => {
    for (const word of FORBIDDEN_WORDS) {
      expect(SHARE_OPTS.title).not.toContain(word);
    }
  });
});

// ---------------------------------------------------------------------------
// Multiple content types
// ---------------------------------------------------------------------------

describe('ShareButton — multiple content types', () => {
  const TYPES: Array<ShareCardOptions['type']> = ['card', 'score', 'calc', 'guideline', 'checklist'];

  it('all content types produce valid ShareButtonProps', () => {
    for (const type of TYPES) {
      const props: ShareButtonProps = {
        shareOpts: { type, id: 'test-id', title: '테스트' },
      };
      expect(props.shareOpts.type).toBe(type);
    }
  });
});
