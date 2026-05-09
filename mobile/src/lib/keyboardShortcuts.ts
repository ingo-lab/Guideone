/**
 * UX01 — G-key keyboard navigation (Linear / Superhuman pattern)
 *
 * Web-only. On iOS / Android, installShortcutListener returns a no-op function
 * immediately. Zero side-effects on native platforms.
 *
 * Usage:
 *   const uninstall = installShortcutListener({ onActivation, onComplete, onTimeout });
 *   // later:
 *   uninstall();
 *
 * Combos: press 'g', then within 1 second press a second key.
 *   g h → /(tabs)        (Home)
 *   g c → /(tabs)/cards
 *   g g → /(tabs)/guidelines
 *   g m → /(tabs)/profile
 *   g l → /(tabs)/learn
 *   g p → /paging/inbox
 *   g s → /search
 *   g k → /bookmarks
 *   ?   → show help (no g prefix)
 */

import { Platform } from 'react-native';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ShortcutEntry {
  combo: string;   // e.g. 'gh'
  route: string;   // e.g. '/(tabs)'
  label: string;   // human-readable Korean label
  hint: string;    // single char hint shown in toast: 'h'
}

export interface InstallOptions {
  /** Called the moment 'g' is pressed — use to show the toast. */
  onActivation?: () => void;
  /** Called when a valid two-key combo fires and navigation occurs. */
  onComplete?: (combo: string) => void;
  /** Called when 'g' was pressed but 1 s elapsed with no second key. */
  onTimeout?: () => void;
  /**
   * Injectable navigate function — defaults to expo-router's router.push.
   * Provide a mock in tests to avoid expo-router dependency in the test env.
   */
  _navigateFn?: (route: string) => void;
}

// ---------------------------------------------------------------------------
// Shortcut map
// ---------------------------------------------------------------------------

/** Map of two-char combo → route path */
export const G_SHORTCUT_MAP: Record<string, string> = {
  gh: '/(tabs)',
  gc: '/(tabs)/cards',
  gg: '/(tabs)/guidelines',
  gm: '/(tabs)/profile',
  gl: '/(tabs)/learn',
  gp: '/paging/inbox',
  gs: '/search',
  gk: '/bookmarks',
};

const LABELS: Record<string, string> = {
  gh: '홈',
  gc: '카드',
  gg: '가이드라인',
  gm: '내 정보',
  gl: '학습',
  gp: '페이지',
  gs: '검색',
  gk: '즐겨찾기',
};

export const SHORTCUTS_LIST: ShortcutEntry[] = Object.entries(G_SHORTCUT_MAP).map(
  ([combo, route]) => ({
    combo,
    route,
    label: LABELS[combo] ?? combo,
    hint: combo[1], // second character (after 'g')
  }),
);

// ---------------------------------------------------------------------------
// Default navigator — lazily loaded so expo-router is not imported at
// module evaluation time, making this library fully unit-testable without
// a working expo-router environment.
// ---------------------------------------------------------------------------

function defaultNavigate(route: string): void {
  // Lazy require avoids top-level side-effects from expo-router initialization
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { router } = require('expo-router') as { router: { push: (r: unknown) => void } };
  router.push(route as Parameters<typeof router.push>[0]);
}

// ---------------------------------------------------------------------------
// Listener installation
// ---------------------------------------------------------------------------

const PENDING_TIMEOUT_MS = 1000;

/**
 * Install the global keyboard shortcut listener.
 * Safe to call multiple times — each call registers its own handler and
 * returns its own cleanup function.
 *
 * Returns an uninstall function.  Call it in useEffect cleanup.
 */
export function installShortcutListener(opts?: InstallOptions): () => void {
  // Native platforms: absolute no-op
  if (Platform.OS !== 'web') return () => {};

  // Guard for SSR / non-browser environments
  if (typeof window === 'undefined') return () => {};

  const navigate = opts?._navigateFn ?? defaultNavigate;

  let pendingG = false;
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  const clearPending = () => {
    pendingG = false;
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    // Ignore shortcuts while the user is typing in an input field
    const target = e.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable)
    ) {
      return;
    }

    // '?' opens the help modal (no 'g' prefix required)
    if (e.key === '?') {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('guideone:show-shortcuts'));
      }
      clearPending();
      return;
    }

    // First key of the combo: 'g'
    if (!pendingG && (e.key === 'g' || e.key === 'G')) {
      e.preventDefault();
      pendingG = true;
      opts?.onActivation?.();
      timeoutId = setTimeout(() => {
        clearPending();
        opts?.onTimeout?.();
      }, PENDING_TIMEOUT_MS);
      return;
    }

    // Second key of the combo
    if (pendingG) {
      const combo = `g${e.key.toLowerCase()}`;
      const route = G_SHORTCUT_MAP[combo];

      if (route) {
        e.preventDefault();
        navigate(route);
        opts?.onComplete?.(combo);
      }

      clearPending();
    }
  };

  window.addEventListener('keydown', handleKeyDown);

  return () => {
    window.removeEventListener('keydown', handleKeyDown);
    if (timeoutId !== null) clearTimeout(timeoutId);
  };
}
