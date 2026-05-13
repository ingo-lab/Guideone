/**
 * Round 160 — Rounds tab entry point.
 *
 * This file exists so expo-router registers `(tabs)/rounds` as a valid
 * tab route. The actual rounds session UI lives at `/rounds/*`.
 *
 * On mount, immediately navigate to the rounds session index. This keeps
 * the tab bar wired to a `(tabs)/rounds` route while handing off rendering
 * to the dedicated rounds stack.
 *
 * Tab visibility is controlled in `(tabs)/_layout.tsx` via
 * `hideRoundsTab(segment)` — researcher and private segments see
 * `href: null` and never reach this screen.
 */

import { Redirect } from 'expo-router';

export default function RoundsTabRedirect() {
  return <Redirect href="/rounds/start" />;
}
