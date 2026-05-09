/**
 * KR02 — share.ts unit tests
 *
 * Following project convention (pure-TypeScript contract tests, no JSX):
 *   - buildShareUrl: URL defaults
 *   - buildShareMessage: field composition, SaMD guards
 *   - shareCard: RN Share mock, web navigator.share mock, clipboard fallback
 *
 * RN modules mocked minimally (no requireActual) to avoid native bridge calls.
 *
 * IMPORTANT: jest.mock() is hoisted to the top of the file by Babel, so
 * variables declared above jest.mock() are NOT available inside the factory.
 * We use jest.fn() directly inside the factory and access it later via
 * jest.requireMock().
 */

// ---------------------------------------------------------------------------
// Mocks — factories use inline jest.fn() (hoisting-safe)
// ---------------------------------------------------------------------------

jest.mock('react-native', () => ({
  Share: {
    share: jest.fn(),
    sharedAction: 'sharedAction',
    dismissedAction: 'dismissedAction',
  },
  Platform: { OS: 'ios' },
}));

// ---------------------------------------------------------------------------
// Imports (after mocks)
// ---------------------------------------------------------------------------

import {
  buildShareUrl,
  buildShareMessage,
  shareCard,
} from '../../src/lib/share';
import type { ShareCardOptions } from '../../src/lib/share';

// ---------------------------------------------------------------------------
// Helpers — access the mocked Share.share via jest.requireMock
// ---------------------------------------------------------------------------

type RNMock = {
  Share: { share: jest.Mock; sharedAction: string; dismissedAction: string };
  Platform: { OS: string };
};

function getRNMock(): RNMock {
  return jest.requireMock<RNMock>('react-native');
}

const CARD_OPTS: ShareCardOptions = {
  type: 'card',
  id: 'STEMI-tx',
  title: 'STEMI 재관류 치료',
  societyName: '한국심장학회',
  publicationYear: 2024,
  recommendationGrade: 'Class I',
};

const SCORE_OPTS: ShareCardOptions = {
  type: 'score',
  id: 'WELLS-PE',
  title: 'Wells PE Score',
  societyName: '호흡기',
};

// ---------------------------------------------------------------------------
// buildShareUrl
// ---------------------------------------------------------------------------

describe('buildShareUrl()', () => {
  it('produces correct URL for type=card', () => {
    expect(buildShareUrl('card', 'STEMI-tx')).toBe(
      'https://guideone.pages.dev/card/STEMI-tx',
    );
  });

  it('produces correct URL for type=score', () => {
    expect(buildShareUrl('score', 'WELLS-PE')).toBe(
      'https://guideone.pages.dev/score/WELLS-PE',
    );
  });

  it('produces correct URL for type=guideline', () => {
    expect(buildShareUrl('guideline', 'KSC-2024-AMI')).toBe(
      'https://guideone.pages.dev/guideline/KSC-2024-AMI',
    );
  });

  it('produces correct URL for type=calc', () => {
    expect(buildShareUrl('calc', 'CrCl')).toBe(
      'https://guideone.pages.dev/calc/CrCl',
    );
  });

  it('produces correct URL for type=checklist', () => {
    expect(buildShareUrl('checklist', 'STEMI-pre-cath')).toBe(
      'https://guideone.pages.dev/checklist/STEMI-pre-cath',
    );
  });
});

// ---------------------------------------------------------------------------
// buildShareMessage — field composition
// ---------------------------------------------------------------------------

describe('buildShareMessage() — field composition', () => {
  it('includes title wrapped in brackets', () => {
    const msg = buildShareMessage(CARD_OPTS);
    expect(msg).toContain('[STEMI 재관류 치료]');
  });

  it('includes societyName', () => {
    const msg = buildShareMessage(CARD_OPTS);
    expect(msg).toContain('한국심장학회');
  });

  it('includes publicationYear', () => {
    const msg = buildShareMessage(CARD_OPTS);
    expect(msg).toContain('2024');
  });

  it('includes recommendationGrade', () => {
    const msg = buildShareMessage(CARD_OPTS);
    expect(msg).toContain('Class I');
  });

  it('includes GuideOne URL with default base', () => {
    const msg = buildShareMessage(CARD_OPTS);
    expect(msg).toContain('https://guideone.pages.dev/card/STEMI-tx');
  });

  it('uses custom url when provided', () => {
    const msg = buildShareMessage({ ...CARD_OPTS, url: 'https://custom.example.com/x' });
    expect(msg).toContain('https://custom.example.com/x');
    expect(msg).not.toContain('guideone.pages.dev');
  });

  it('defaults URL to https://guideone.pages.dev/{type}/{id} if not provided', () => {
    const msg = buildShareMessage(SCORE_OPTS);
    expect(msg).toContain('https://guideone.pages.dev/score/WELLS-PE');
  });

  it('omits double blank lines when societyName and publicationYear are absent', () => {
    const msg = buildShareMessage({ type: 'score', id: 'X', title: '테스트 도구' });
    const lines = msg.split('\n');
    const hasDoubleBlank = lines.some((l, i) => l === '' && lines[i + 1] === '');
    expect(hasDoubleBlank).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// buildShareMessage — SaMD guards (no action verbs)
// ---------------------------------------------------------------------------

describe('buildShareMessage() — SaMD copy guards', () => {
  const FORBIDDEN = ['처방', '권고', '시행', '투여'];

  it('does not contain forbidden action verbs', () => {
    const msg = buildShareMessage(CARD_OPTS);
    for (const word of FORBIDDEN) {
      expect(msg).not.toContain(word);
    }
  });

  it('includes the educational disclaimer footer', () => {
    const msg = buildShareMessage(CARD_OPTS);
    expect(msg).toContain('교육·참고용');
    expect(msg).toContain('의료진 책임');
  });

  it('includes "GuideOne 에서 보기:" label', () => {
    const msg = buildShareMessage(CARD_OPTS);
    expect(msg).toContain('GuideOne 에서 보기:');
  });
});

// ---------------------------------------------------------------------------
// shareCard — native (iOS/Android) path
// Platform.OS = 'ios' from mock → takes native branch → calls Share.share
// ---------------------------------------------------------------------------

describe('shareCard() — native path (Platform.OS=ios)', () => {
  beforeEach(() => {
    getRNMock().Platform.OS = 'ios';
    getRNMock().Share.share.mockReset();
  });

  it('calls Share.share exactly once', async () => {
    getRNMock().Share.share.mockResolvedValueOnce({ action: 'sharedAction' });
    await shareCard(CARD_OPTS);
    expect(getRNMock().Share.share).toHaveBeenCalledTimes(1);
  });

  it('Share.share is called with title matching card title', async () => {
    getRNMock().Share.share.mockResolvedValueOnce({ action: 'sharedAction' });
    await shareCard(CARD_OPTS);
    const calls = getRNMock().Share.share.mock.calls as Array<Array<Record<string, string>>>;
    expect(calls[0][0].title).toBe('STEMI 재관류 치료');
  });

  it('Share.share is called with non-empty message', async () => {
    getRNMock().Share.share.mockResolvedValueOnce({ action: 'sharedAction' });
    await shareCard(CARD_OPTS);
    const calls = getRNMock().Share.share.mock.calls as Array<Array<Record<string, string>>>;
    expect(typeof calls[0][0].message).toBe('string');
    expect(calls[0][0].message.length).toBeGreaterThan(0);
  });

  it('Share.share is called with the correct default URL', async () => {
    getRNMock().Share.share.mockResolvedValueOnce({ action: 'sharedAction' });
    await shareCard(CARD_OPTS);
    const calls = getRNMock().Share.share.mock.calls as Array<Array<Record<string, string>>>;
    expect(calls[0][0].url).toBe('https://guideone.pages.dev/card/STEMI-tx');
  });

  it('returns success:true when sharedAction', async () => {
    getRNMock().Share.share.mockResolvedValueOnce({ action: 'sharedAction' });
    const result = await shareCard(CARD_OPTS);
    expect(result.success).toBe(true);
    expect(result.method).toBe('native');
  });

  it('returns success:false when dismissed (non-sharedAction)', async () => {
    getRNMock().Share.share.mockResolvedValueOnce({ action: 'dismissedAction' });
    const result = await shareCard(CARD_OPTS);
    expect(result.success).toBe(false);
  });

  it('returns success:false and method=error when Share.share throws', async () => {
    getRNMock().Share.share.mockRejectedValueOnce(new Error('native crash'));
    const result = await shareCard(CARD_OPTS);
    expect(result.success).toBe(false);
    expect(result.method).toBe('error');
  });

  it('uses custom url when provided', async () => {
    getRNMock().Share.share.mockResolvedValueOnce({ action: 'sharedAction' });
    const customUrl = 'https://example.com/custom';
    await shareCard({ ...CARD_OPTS, url: customUrl });
    const calls = getRNMock().Share.share.mock.calls as Array<Array<Record<string, string>>>;
    expect(calls[0][0].url).toBe(customUrl);
  });
});

// ---------------------------------------------------------------------------
// shareCard — web path (navigator.share + clipboard)
// Temporarily set Platform.OS = 'web' via the mocked module object.
// ---------------------------------------------------------------------------

describe('shareCard() — web path (navigator.share + clipboard)', () => {
  beforeEach(() => {
    getRNMock().Platform.OS = 'web';
    getRNMock().Share.share.mockReset();
  });

  afterEach(() => {
    getRNMock().Platform.OS = 'ios';
  });

  it('calls navigator.share when available', async () => {
    const mockNavShare = jest.fn().mockResolvedValueOnce(undefined);
    const origNavigator = global.navigator;
    Object.defineProperty(global, 'navigator', {
      value: { share: mockNavShare, clipboard: undefined },
      configurable: true,
      writable: true,
    });

    try {
      const result = await shareCard(CARD_OPTS);
      expect(mockNavShare).toHaveBeenCalledTimes(1);
      expect(result.success).toBe(true);
      expect(result.method).toBe('navigator.share');
    } finally {
      Object.defineProperty(global, 'navigator', {
        value: origNavigator,
        configurable: true,
        writable: true,
      });
    }
  });

  it('falls back to clipboard when navigator.share throws', async () => {
    const mockNavShare = jest.fn().mockRejectedValueOnce(new Error('not allowed'));
    const mockWriteText = jest.fn().mockResolvedValueOnce(undefined);
    const origNavigator = global.navigator;
    Object.defineProperty(global, 'navigator', {
      value: { share: mockNavShare, clipboard: { writeText: mockWriteText } },
      configurable: true,
      writable: true,
    });

    try {
      const result = await shareCard(CARD_OPTS);
      expect(mockWriteText).toHaveBeenCalledTimes(1);
      expect(result.success).toBe(true);
      expect(result.method).toBe('clipboard');
    } finally {
      Object.defineProperty(global, 'navigator', {
        value: origNavigator,
        configurable: true,
        writable: true,
      });
    }
  });

  it('returns error when no navigator.share and no clipboard', async () => {
    const origNavigator = global.navigator;
    Object.defineProperty(global, 'navigator', {
      value: { share: undefined, clipboard: undefined },
      configurable: true,
      writable: true,
    });

    try {
      const result = await shareCard(CARD_OPTS);
      expect(result.success).toBe(false);
      expect(result.method).toBe('error');
    } finally {
      Object.defineProperty(global, 'navigator', {
        value: origNavigator,
        configurable: true,
        writable: true,
      });
    }
  });
});
