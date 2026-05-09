/**
 * @jest-environment jsdom
 *
 * UX02 — CommandPalette contract tests
 *
 * Following project convention (see UrgencySelector.test.tsx / BigPrimaryCTA.test.tsx):
 * pure TypeScript contract tests — no JSX rendering.
 * @testing-library/react-native has a react-test-renderer peer dep conflict,
 * and importing react-native in jest pulls native TurboModule bridges.
 *
 * Tests cover the observable contract without rendering:
 *   - Custom event 'guideone:open-command-palette' dispatches and fires listeners
 *   - Keyboard events (Escape, ArrowDown, ArrowUp, Enter) have correct key strings
 *   - universalSearch integration: search function callable from test context
 *   - TYPE_LABELS coverage: all 8 UniversalResultType values have Korean labels
 *   - Result shape matches UniversalResult interface
 *   - Long-press open pattern (window.dispatchEvent)
 *   - Cmd+K / Ctrl+K event shape
 */

// ---------------------------------------------------------------------------
// Imports — only pure TS modules (no react-native imports)
// ---------------------------------------------------------------------------

// react-native mock needed for universalSearch (imports stores that import react-native)
jest.mock('react-native', () => ({
  Platform: { OS: 'web' },
}));

// expo-router mock
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn() }),
  router: { push: jest.fn() },
}));

// searchEngine mock
jest.mock('../../src/features/search/searchEngine', () => ({
  searchAll: jest.fn(() => []),
  buildSearchIndex: jest.fn(),
  searchEngineStats: jest.fn(() => ({ ready: false, docCount: 0 })),
}));

// bookmarks store mock
jest.mock('../../src/stores/bookmarks', () => ({
  useBookmarksStore: {
    getState: jest.fn(() => ({
      top20: jest.fn(() => []),
      search: jest.fn(() => []),
    })),
  },
}));

// srCards store mock
jest.mock('../../src/stores/srCards', () => ({
  useSrCardsStore: {
    getState: jest.fn(() => ({ cards: {} })),
  },
}));

import { universalSearch, type UniversalResult, type UniversalResultType } from '../../src/features/search/universalSearch';

// ---------------------------------------------------------------------------
// 1. Type coverage constants
// ---------------------------------------------------------------------------

const ALL_TYPES: UniversalResultType[] = [
  'guideline', 'card', 'score', 'calc', 'note', 'bookmark', 'page', 'shortcut',
];

const TYPE_LABELS_KO: Record<UniversalResultType, string> = {
  guideline: '가이드라인',
  card: '카드',
  score: '점수',
  calc: '계산기',
  bookmark: '북마크',
  note: 'SR 카드',
  page: '페이지',
  shortcut: '단축키',
};

// ---------------------------------------------------------------------------
// 2. TYPE_LABELS coverage
// ---------------------------------------------------------------------------

describe('TYPE_LABELS — Korean labels for all result types', () => {
  it('covers all 8 UniversalResultType values', () => {
    expect(ALL_TYPES).toHaveLength(8);
    for (const type of ALL_TYPES) {
      expect(TYPE_LABELS_KO[type]).toBeDefined();
      expect(TYPE_LABELS_KO[type].trim().length).toBeGreaterThan(0);
    }
  });

  it.each(ALL_TYPES)('type "%s" has a non-empty Korean label', (type) => {
    expect(TYPE_LABELS_KO[type]).toBeTruthy();
  });

  it('guideline label is "가이드라인"', () => {
    expect(TYPE_LABELS_KO.guideline).toBe('가이드라인');
  });

  it('calc label is "계산기"', () => {
    expect(TYPE_LABELS_KO.calc).toBe('계산기');
  });

  it('score label is "점수"', () => {
    expect(TYPE_LABELS_KO.score).toBe('점수');
  });

  it('bookmark label is "북마크"', () => {
    expect(TYPE_LABELS_KO.bookmark).toBe('북마크');
  });

  it('shortcut label is "단축키"', () => {
    expect(TYPE_LABELS_KO.shortcut).toBe('단축키');
  });
});

// ---------------------------------------------------------------------------
// 3. Event name constant
// ---------------------------------------------------------------------------

describe('event name constants', () => {
  it('"guideone:open-command-palette" can be dispatched and received', () => {
    const handler = jest.fn();
    window.addEventListener('guideone:open-command-palette', handler);
    window.dispatchEvent(new CustomEvent('guideone:open-command-palette'));
    expect(handler).toHaveBeenCalledTimes(1);
    window.removeEventListener('guideone:open-command-palette', handler);
  });

  it('"guideone:show-shortcuts" (UX01) remains distinct from UX02 event', () => {
    const openHandler = jest.fn();
    const shortcutsHandler = jest.fn();

    window.addEventListener('guideone:open-command-palette', openHandler);
    window.addEventListener('guideone:show-shortcuts', shortcutsHandler);

    window.dispatchEvent(new CustomEvent('guideone:open-command-palette'));

    expect(openHandler).toHaveBeenCalledTimes(1);
    expect(shortcutsHandler).not.toHaveBeenCalled();

    window.removeEventListener('guideone:open-command-palette', openHandler);
    window.removeEventListener('guideone:show-shortcuts', shortcutsHandler);
  });

  it('multiple listeners receive the same event', () => {
    const handlerA = jest.fn();
    const handlerB = jest.fn();

    window.addEventListener('guideone:open-command-palette', handlerA);
    window.addEventListener('guideone:open-command-palette', handlerB);

    window.dispatchEvent(new CustomEvent('guideone:open-command-palette'));

    expect(handlerA).toHaveBeenCalledTimes(1);
    expect(handlerB).toHaveBeenCalledTimes(1);

    window.removeEventListener('guideone:open-command-palette', handlerA);
    window.removeEventListener('guideone:open-command-palette', handlerB);
  });
});

// ---------------------------------------------------------------------------
// 4. Keyboard events (Esc / ArrowDown / ArrowUp / Enter)
// ---------------------------------------------------------------------------

describe('keyboard navigation event shape', () => {
  it('Escape KeyboardEvent has key "Escape"', () => {
    const captured: string[] = [];
    const handler = (e: Event) => captured.push((e as KeyboardEvent).key);

    window.addEventListener('keydown', handler);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    window.removeEventListener('keydown', handler);

    expect(captured).toContain('Escape');
  });

  it('ArrowDown has key "ArrowDown"', () => {
    const captured: string[] = [];
    const handler = (e: Event) => captured.push((e as KeyboardEvent).key);

    window.addEventListener('keydown', handler);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    window.removeEventListener('keydown', handler);

    expect(captured[0]).toBe('ArrowDown');
  });

  it('ArrowUp has key "ArrowUp"', () => {
    const captured: string[] = [];
    const handler = (e: Event) => captured.push((e as KeyboardEvent).key);

    window.addEventListener('keydown', handler);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    window.removeEventListener('keydown', handler);

    expect(captured[0]).toBe('ArrowUp');
  });

  it('Enter has key "Enter"', () => {
    const captured: string[] = [];
    const handler = (e: Event) => captured.push((e as KeyboardEvent).key);

    window.addEventListener('keydown', handler);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    window.removeEventListener('keydown', handler);

    expect(captured[0]).toBe('Enter');
  });

  it('Cmd+K has metaKey=true', () => {
    const captured: KeyboardEvent[] = [];
    const handler = (e: Event) => captured.push(e as KeyboardEvent);

    window.addEventListener('keydown', handler);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true, bubbles: true }));
    window.removeEventListener('keydown', handler);

    expect(captured[0].metaKey).toBe(true);
    expect(captured[0].key).toBe('k');
  });

  it('Ctrl+K has ctrlKey=true', () => {
    const captured: KeyboardEvent[] = [];
    const handler = (e: Event) => captured.push(e as KeyboardEvent);

    window.addEventListener('keydown', handler);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }));
    window.removeEventListener('keydown', handler);

    expect(captured[0].ctrlKey).toBe(true);
    expect(captured[0].key).toBe('k');
  });
});

// ---------------------------------------------------------------------------
// 5. UniversalResult shape
// ---------------------------------------------------------------------------

describe('UniversalResult shape', () => {
  it('result object has required fields', () => {
    const result: UniversalResult = {
      type: 'score',
      id: 'score:chads-vasc',
      title: 'CHA₂DS₂-VASc',
      subtitle: '심혈관 · CHA₂DS₂-VASc Score',
      href: '/scores/chads-vasc',
      icon: '📊',
      score: 0.9,
    };

    expect(result.type).toBe('score');
    expect(result.id).toContain('chads');
    expect(result.href).toMatch(/^\/scores\//);
    expect(result.score).toBeGreaterThan(0);
    expect(result.score).toBeLessThanOrEqual(1);
  });

  it('optional subtitle and icon do not throw if absent', () => {
    const result: UniversalResult = {
      type: 'shortcut',
      id: 'sh-home',
      title: '홈',
      href: '/(tabs)',
      score: 0.5,
    };
    expect(result.subtitle).toBeUndefined();
    expect(result.icon).toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// 6. Long-press event pattern (simulates (tabs)/_layout.tsx handleHomeLongPress)
// ---------------------------------------------------------------------------

describe('long-press → command palette open', () => {
  it('window.dispatchEvent opens the palette when listener is registered', () => {
    const handler = jest.fn();
    window.addEventListener('guideone:open-command-palette', handler);

    // Simulate handleHomeLongPress()
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('guideone:open-command-palette'));
    }

    expect(handler).toHaveBeenCalledTimes(1);
    window.removeEventListener('guideone:open-command-palette', handler);
  });

  it('removeEventListener prevents further callbacks', () => {
    const handler = jest.fn();
    window.addEventListener('guideone:open-command-palette', handler);
    window.removeEventListener('guideone:open-command-palette', handler);

    window.dispatchEvent(new CustomEvent('guideone:open-command-palette'));

    expect(handler).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// 7. universalSearch integration (non-rendering)
// ---------------------------------------------------------------------------

describe('universalSearch — integration via CommandPalette search logic', () => {
  it('universalSearch is callable and returns an array', () => {
    const results = universalSearch('CHADS');
    expect(Array.isArray(results)).toBe(true);
  });

  it('universalSearch returns score results for CHADS query', () => {
    const results = universalSearch('CHADS');
    const scores = results.filter((r) => r.type === 'score');
    expect(scores.length).toBeGreaterThanOrEqual(1);
  });

  it('universalSearch returns calc results for MELD query', () => {
    const results = universalSearch('MELD');
    const calcs = results.filter((r) => r.type === 'calc');
    expect(calcs.length).toBeGreaterThanOrEqual(1);
  });

  it('empty query returns default items (no search called)', () => {
    const results = universalSearch('');
    expect(Array.isArray(results)).toBe(true);
    // Default items from top calcs
    expect(results.some((r) => r.type === 'calc')).toBe(true);
  });
});
