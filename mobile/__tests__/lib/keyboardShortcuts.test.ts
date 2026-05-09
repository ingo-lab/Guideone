/**
 * @jest-environment jsdom
 *
 * UX01 — keyboardShortcuts unit tests
 *
 * Covers:
 *   - 'g' alone → onActivation called, no navigation
 *   - 'g' + second key → route navigated, onComplete called
 *   - 'g' alone then 1.1 s timeout → onTimeout called, pendingG cleared
 *   - 'g' pressed inside <input> → ignored
 *   - '?' pressed → custom event dispatched
 *   - Invalid combo after 'g' → no navigation, pendingG cleared
 *   - Uninstall removes the listener
 *   - Native (Platform.OS !== 'web') → returns no-op, nothing registered
 */

// ---------------------------------------------------------------------------
// react-native mock — Platform.OS = 'web' for the main suite.
// ---------------------------------------------------------------------------
jest.mock('react-native', () => ({
  Platform: { OS: 'web' },
}));

// ---------------------------------------------------------------------------
// Import under test
// ---------------------------------------------------------------------------
import { installShortcutListener, G_SHORTCUT_MAP, SHORTCUTS_LIST } from '../../src/lib/keyboardShortcuts';

// ---------------------------------------------------------------------------
// Test helpers
// ---------------------------------------------------------------------------

/** Simulate a KeyboardEvent on window. */
function pressKey(
  key: string,
  target: Partial<Pick<HTMLElement, 'tagName' | 'isContentEditable'>> = {},
) {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
  Object.defineProperty(event, 'target', {
    value: { tagName: 'BODY', isContentEditable: false, ...target },
    writable: false,
    configurable: true,
  });
  window.dispatchEvent(event);
  return event;
}

// ---------------------------------------------------------------------------
// Setup / teardown
// ---------------------------------------------------------------------------

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

// ---------------------------------------------------------------------------
// 1. Exports sanity
// ---------------------------------------------------------------------------

describe('module exports', () => {
  it('G_SHORTCUT_MAP has exactly 8 combos', () => {
    expect(Object.keys(G_SHORTCUT_MAP)).toHaveLength(8);
  });

  it('SHORTCUTS_LIST has exactly 8 entries', () => {
    expect(SHORTCUTS_LIST).toHaveLength(8);
  });

  it('each SHORTCUTS_LIST entry has combo, route, label, hint', () => {
    for (const entry of SHORTCUTS_LIST) {
      expect(typeof entry.combo).toBe('string');
      expect(typeof entry.route).toBe('string');
      expect(typeof entry.label).toBe('string');
      expect(typeof entry.hint).toBe('string');
      expect(entry.hint).toHaveLength(1);
    }
  });

  it('gh maps to /(tabs)', () => {
    expect(G_SHORTCUT_MAP['gh']).toBe('/(tabs)');
  });

  it('gk maps to /bookmarks', () => {
    expect(G_SHORTCUT_MAP['gk']).toBe('/bookmarks');
  });
});

// ---------------------------------------------------------------------------
// 2. 'g' alone — activation only, no nav
// ---------------------------------------------------------------------------

describe("pressing 'g' alone", () => {
  it('calls onActivation immediately', () => {
    const onActivation = jest.fn();
    const mockNav = jest.fn();
    const uninstall = installShortcutListener({ onActivation, _navigateFn: mockNav });

    pressKey('g');
    expect(onActivation).toHaveBeenCalledTimes(1);
    expect(mockNav).not.toHaveBeenCalled();

    uninstall();
  });

  it('does not call onComplete or onTimeout yet', () => {
    const onComplete = jest.fn();
    const onTimeout = jest.fn();
    const uninstall = installShortcutListener({ onComplete, onTimeout, _navigateFn: jest.fn() });

    pressKey('g');
    expect(onComplete).not.toHaveBeenCalled();
    expect(onTimeout).not.toHaveBeenCalled();

    uninstall();
  });
});

// ---------------------------------------------------------------------------
// 3. 'g' + second key → navigation (all 8 combos)
// ---------------------------------------------------------------------------

describe("'g' + second key combos", () => {
  const cases: [string, string][] = [
    ['h', '/(tabs)'],
    ['c', '/(tabs)/cards'],
    ['g', '/(tabs)/guidelines'],
    ['m', '/(tabs)/profile'],
    ['l', '/(tabs)/learn'],
    ['p', '/paging/inbox'],
    ['s', '/search'],
    ['k', '/bookmarks'],
  ];

  for (const [key, route] of cases) {
    it(`g + ${key} → navigates to '${route}'`, () => {
      const mockNav = jest.fn();
      const onComplete = jest.fn();
      const uninstall = installShortcutListener({ onComplete, _navigateFn: mockNav });

      pressKey('g');
      pressKey(key);

      expect(mockNav).toHaveBeenCalledWith(route);
      expect(onComplete).toHaveBeenCalledWith(`g${key}`);

      uninstall();
    });
  }

  it('uppercase G also activates the combo', () => {
    const mockNav = jest.fn();
    const uninstall = installShortcutListener({ _navigateFn: mockNav });
    pressKey('G');
    pressKey('h');
    expect(mockNav).toHaveBeenCalledWith('/(tabs)');
    uninstall();
  });

  it('uppercase second key is lowercased for matching', () => {
    const mockNav = jest.fn();
    const uninstall = installShortcutListener({ _navigateFn: mockNav });
    pressKey('g');
    pressKey('H'); // uppercase H should still match 'gh'
    expect(mockNav).toHaveBeenCalledWith('/(tabs)');
    uninstall();
  });
});

// ---------------------------------------------------------------------------
// 4. Timeout — g pressed, 1.1 s passes with no second key
// ---------------------------------------------------------------------------

describe('timeout behaviour', () => {
  it('calls onTimeout after 1 second with no second key', () => {
    const onTimeout = jest.fn();
    const uninstall = installShortcutListener({ onTimeout, _navigateFn: jest.fn() });

    pressKey('g');
    expect(onTimeout).not.toHaveBeenCalled();

    jest.advanceTimersByTime(1100);
    expect(onTimeout).toHaveBeenCalledTimes(1);

    uninstall();
  });

  it('after timeout, a second key press does NOT navigate (pendingG cleared)', () => {
    const mockNav = jest.fn();
    const uninstall = installShortcutListener({ _navigateFn: mockNav });

    pressKey('g');
    jest.advanceTimersByTime(1100);

    pressKey('c'); // pendingG cleared — should not navigate
    expect(mockNav).not.toHaveBeenCalled();

    uninstall();
  });

  it('does NOT timeout if second key is pressed in time', () => {
    const onTimeout = jest.fn();
    const mockNav = jest.fn();
    const uninstall = installShortcutListener({ onTimeout, _navigateFn: mockNav });

    pressKey('g');
    jest.advanceTimersByTime(500); // within 1 s
    pressKey('h');

    jest.advanceTimersByTime(600); // would have timed out, but combo complete
    expect(onTimeout).not.toHaveBeenCalled();

    uninstall();
  });
});

// ---------------------------------------------------------------------------
// 5. Input field guard — ignore when typing in an input
// ---------------------------------------------------------------------------

describe('input field guard', () => {
  it("ignores 'g' when target is an INPUT element", () => {
    const onActivation = jest.fn();
    const uninstall = installShortcutListener({ onActivation, _navigateFn: jest.fn() });

    pressKey('g', { tagName: 'INPUT' });
    expect(onActivation).not.toHaveBeenCalled();

    uninstall();
  });

  it("ignores 'g' when target is a TEXTAREA element", () => {
    const onActivation = jest.fn();
    const uninstall = installShortcutListener({ onActivation, _navigateFn: jest.fn() });

    pressKey('g', { tagName: 'TEXTAREA' });
    expect(onActivation).not.toHaveBeenCalled();

    uninstall();
  });

  it("ignores 'g' when target is contentEditable", () => {
    const onActivation = jest.fn();
    const uninstall = installShortcutListener({ onActivation, _navigateFn: jest.fn() });

    pressKey('g', { tagName: 'DIV', isContentEditable: true });
    expect(onActivation).not.toHaveBeenCalled();

    uninstall();
  });
});

// ---------------------------------------------------------------------------
// 6. '?' dispatches custom event
// ---------------------------------------------------------------------------

describe("'?' key", () => {
  it("dispatches 'guideone:show-shortcuts' custom event on window", () => {
    const customEventListener = jest.fn();
    window.addEventListener('guideone:show-shortcuts', customEventListener);

    const uninstall = installShortcutListener({ _navigateFn: jest.fn() });
    pressKey('?');

    expect(customEventListener).toHaveBeenCalledTimes(1);

    window.removeEventListener('guideone:show-shortcuts', customEventListener);
    uninstall();
  });

  it("'?' does not trigger navigation", () => {
    const mockNav = jest.fn();
    const uninstall = installShortcutListener({ _navigateFn: mockNav });
    pressKey('?');
    expect(mockNav).not.toHaveBeenCalled();
    uninstall();
  });
});

// ---------------------------------------------------------------------------
// 7. Invalid combo — no nav, pendingG cleared
// ---------------------------------------------------------------------------

describe('invalid second key', () => {
  it('unknown combo does not navigate', () => {
    const mockNav = jest.fn();
    const onComplete = jest.fn();
    const uninstall = installShortcutListener({ onComplete, _navigateFn: mockNav });

    pressKey('g');
    pressKey('z'); // 'gz' is not in G_SHORTCUT_MAP

    expect(mockNav).not.toHaveBeenCalled();
    expect(onComplete).not.toHaveBeenCalled();

    uninstall();
  });

  it('after unknown combo, next g + h still works', () => {
    const mockNav = jest.fn();
    const uninstall = installShortcutListener({ _navigateFn: mockNav });

    pressKey('g');
    pressKey('z'); // clears pendingG

    pressKey('g');
    pressKey('h');
    expect(mockNav).toHaveBeenCalledWith('/(tabs)');

    uninstall();
  });
});

// ---------------------------------------------------------------------------
// 8. Uninstall removes the listener
// ---------------------------------------------------------------------------

describe('uninstall', () => {
  it('uninstall() prevents further keydown handling', () => {
    const onActivation = jest.fn();
    const uninstall = installShortcutListener({ onActivation, _navigateFn: jest.fn() });

    pressKey('g');
    expect(onActivation).toHaveBeenCalledTimes(1);

    uninstall();
    onActivation.mockClear();

    pressKey('g');
    expect(onActivation).not.toHaveBeenCalled();
  });

  it('installShortcutListener returns a function', () => {
    const uninstall = installShortcutListener({ _navigateFn: jest.fn() });
    expect(typeof uninstall).toBe('function');
    uninstall();
  });
});

// ---------------------------------------------------------------------------
// 9. Native platform — absolute no-op
//    Uses jest.isolateModules + jest.doMock to load a fresh copy of the
//    module with Platform.OS set to a native value.
// ---------------------------------------------------------------------------

describe('native platform (iOS / Android)', () => {
  /**
   * The library's Platform.OS guard is tested by loading a fresh module copy
   * via jest.resetModules() + require() after re-mocking react-native.
   * We verify that installShortcutListener's returned function is a no-op
   * (does not register a keydown listener) when Platform.OS !== 'web'.
   */

  afterEach(() => {
    // Restore original mocks so the web suite tests still work after this group
    jest.resetModules();
    jest.mock('react-native', () => ({ Platform: { OS: 'web' } }));
  });

  it('on iOS: returns a callable no-op; does not add a keydown listener', () => {
    // Re-mock react-native as iOS, then require a fresh module
    jest.resetModules();
    jest.mock('react-native', () => ({ Platform: { OS: 'ios' } }));

    const spy = jest.spyOn(window, 'addEventListener');
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { installShortcutListener: iosInstall } = require('../../src/lib/keyboardShortcuts') as typeof import('../../src/lib/keyboardShortcuts');

    const onActivation = jest.fn();
    const uninstall = iosInstall({ onActivation, _navigateFn: jest.fn() });

    const keydownCalls = spy.mock.calls.filter((c) => c[0] === 'keydown');
    expect(keydownCalls).toHaveLength(0); // no keydown listener added
    expect(typeof uninstall).toBe('function');
    expect(() => uninstall()).not.toThrow();

    spy.mockRestore();
  });

  it('on Android: returns a callable no-op; does not add a keydown listener', () => {
    jest.resetModules();
    jest.mock('react-native', () => ({ Platform: { OS: 'android' } }));

    const spy = jest.spyOn(window, 'addEventListener');
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { installShortcutListener: androidInstall } = require('../../src/lib/keyboardShortcuts') as typeof import('../../src/lib/keyboardShortcuts');

    const uninstall = androidInstall({ _navigateFn: jest.fn() });

    const keydownCalls = spy.mock.calls.filter((c) => c[0] === 'keydown');
    expect(keydownCalls).toHaveLength(0);
    expect(typeof uninstall).toBe('function');
    expect(() => uninstall()).not.toThrow();

    spy.mockRestore();
  });

  it('no-op returned value is a function (not null/undefined)', () => {
    jest.resetModules();
    jest.mock('react-native', () => ({ Platform: { OS: 'ios' } }));
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { installShortcutListener: iosInstall } = require('../../src/lib/keyboardShortcuts') as typeof import('../../src/lib/keyboardShortcuts');

    const result = iosInstall({ _navigateFn: jest.fn() });
    expect(typeof result).toBe('function');
    result(); // must not throw
  });
});

// ---------------------------------------------------------------------------
// 10. Multiple listeners can coexist (e.g. HMR remounts)
// ---------------------------------------------------------------------------

describe('multiple listener instances', () => {
  it('each returned function only removes its own listener', () => {
    const onA = jest.fn();
    const onB = jest.fn();

    const uninstallA = installShortcutListener({ onActivation: onA, _navigateFn: jest.fn() });
    const uninstallB = installShortcutListener({ onActivation: onB, _navigateFn: jest.fn() });

    pressKey('g');
    expect(onA).toHaveBeenCalledTimes(1);
    expect(onB).toHaveBeenCalledTimes(1);

    // Let the pending-g timeout clear before removing A
    jest.advanceTimersByTime(1100);
    uninstallA();
    onA.mockClear();
    onB.mockClear();

    pressKey('g');
    expect(onA).not.toHaveBeenCalled(); // A removed
    expect(onB).toHaveBeenCalledTimes(1); // B still active

    jest.advanceTimersByTime(1100);
    uninstallB();
  });
});

// ---------------------------------------------------------------------------
// 11. UX02 — Cmd+K / Ctrl+K open command palette
// ---------------------------------------------------------------------------

describe('UX02 — Cmd+K / Ctrl+K command palette trigger', () => {
  function pressKeyMeta(key: string, metaKey = false, ctrlKey = false) {
    const event = new KeyboardEvent('keydown', {
      key,
      metaKey,
      ctrlKey,
      bubbles: true,
      cancelable: true,
    });
    Object.defineProperty(event, 'target', {
      value: { tagName: 'BODY', isContentEditable: false },
      writable: false,
      configurable: true,
    });
    window.dispatchEvent(event);
    return event;
  }

  function pressKeyMetaInInput(key: string, metaKey = false, ctrlKey = false) {
    const event = new KeyboardEvent('keydown', {
      key,
      metaKey,
      ctrlKey,
      bubbles: true,
      cancelable: true,
    });
    Object.defineProperty(event, 'target', {
      value: { tagName: 'INPUT', isContentEditable: false },
      writable: false,
      configurable: true,
    });
    window.dispatchEvent(event);
    return event;
  }

  it('Cmd+K calls onOpenCommandPalette', () => {
    const onOpenCommandPalette = jest.fn();
    const uninstall = installShortcutListener({
      _navigateFn: jest.fn(),
      onOpenCommandPalette,
    });

    pressKeyMeta('k', true, false);
    expect(onOpenCommandPalette).toHaveBeenCalledTimes(1);

    uninstall();
  });

  it('Ctrl+K calls onOpenCommandPalette', () => {
    const onOpenCommandPalette = jest.fn();
    const uninstall = installShortcutListener({
      _navigateFn: jest.fn(),
      onOpenCommandPalette,
    });

    pressKeyMeta('k', false, true);
    expect(onOpenCommandPalette).toHaveBeenCalledTimes(1);

    uninstall();
  });

  it('Cmd+K fires even inside an INPUT (Linear pattern — search from anywhere)', () => {
    const onOpenCommandPalette = jest.fn();
    const uninstall = installShortcutListener({
      _navigateFn: jest.fn(),
      onOpenCommandPalette,
    });

    pressKeyMetaInInput('k', true, false);
    expect(onOpenCommandPalette).toHaveBeenCalledTimes(1);

    uninstall();
  });

  it("plain 'k' without meta does NOT open command palette", () => {
    const onOpenCommandPalette = jest.fn();
    const uninstall = installShortcutListener({
      _navigateFn: jest.fn(),
      onOpenCommandPalette,
    });

    pressKey('k'); // no metaKey or ctrlKey
    expect(onOpenCommandPalette).not.toHaveBeenCalled();

    uninstall();
  });

  it('Cmd+K does NOT navigate (no G-key side effect)', () => {
    const mockNav = jest.fn();
    const uninstall = installShortcutListener({ _navigateFn: mockNav });

    pressKeyMeta('k', true, false);
    expect(mockNav).not.toHaveBeenCalled();

    uninstall();
  });
});

// ---------------------------------------------------------------------------
// 12. UX02 — '/' key opens command palette (when not in input)
// ---------------------------------------------------------------------------

describe('UX02 — "/" key command palette trigger', () => {
  it("'/' key calls onOpenCommandPalette when not in input", () => {
    const onOpenCommandPalette = jest.fn();
    const uninstall = installShortcutListener({
      _navigateFn: jest.fn(),
      onOpenCommandPalette,
    });

    pressKey('/');
    expect(onOpenCommandPalette).toHaveBeenCalledTimes(1);

    uninstall();
  });

  it("'/' inside INPUT is ignored (standard browser typing)", () => {
    const onOpenCommandPalette = jest.fn();
    const uninstall = installShortcutListener({
      _navigateFn: jest.fn(),
      onOpenCommandPalette,
    });

    pressKey('/', { tagName: 'INPUT' });
    expect(onOpenCommandPalette).not.toHaveBeenCalled();

    uninstall();
  });

  it("'/' clears any pending-g state (no combo conflict)", () => {
    const mockNav = jest.fn();
    const onOpenCommandPalette = jest.fn();
    const uninstall = installShortcutListener({
      _navigateFn: mockNav,
      onOpenCommandPalette,
    });

    // Press 'g' to start a combo, then '/'
    pressKey('g');
    pressKey('/');

    // '/' should open command palette, not navigate
    expect(onOpenCommandPalette).toHaveBeenCalledTimes(1);
    expect(mockNav).not.toHaveBeenCalled();

    uninstall();
  });

  it("'/' does NOT conflict with 'g' + 's' (G-key still works after '/')", () => {
    const mockNav = jest.fn();
    const onOpenCommandPalette = jest.fn();
    const uninstall = installShortcutListener({
      _navigateFn: mockNav,
      onOpenCommandPalette,
    });

    pressKey('/');
    expect(onOpenCommandPalette).toHaveBeenCalledTimes(1);
    onOpenCommandPalette.mockClear();

    // G-key still works after a '/' press
    pressKey('g');
    pressKey('s');
    expect(mockNav).toHaveBeenCalledWith('/search');

    uninstall();
  });
});

// ---------------------------------------------------------------------------
// 13. UX02 — default event dispatch (no onOpenCommandPalette injected)
// ---------------------------------------------------------------------------

describe('UX02 — default event dispatch', () => {
  it('Cmd+K dispatches guideone:open-command-palette to window when no callback injected', () => {
    const eventListener = jest.fn();
    window.addEventListener('guideone:open-command-palette', eventListener);

    function pressKeyMetaRaw(key: string, metaKey: boolean, ctrlKey: boolean) {
      const event = new KeyboardEvent('keydown', { key, metaKey, ctrlKey, bubbles: true, cancelable: true });
      Object.defineProperty(event, 'target', {
        value: { tagName: 'BODY', isContentEditable: false },
        writable: false,
        configurable: true,
      });
      window.dispatchEvent(event);
    }

    const uninstall = installShortcutListener({ _navigateFn: jest.fn() });

    pressKeyMetaRaw('k', true, false);
    expect(eventListener).toHaveBeenCalledTimes(1);

    window.removeEventListener('guideone:open-command-palette', eventListener);
    uninstall();
  });
});
