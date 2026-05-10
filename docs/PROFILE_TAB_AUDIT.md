# Profile Tab Audit — Round 131

## Status per screen

| Screen | Status | Notes |
|---|---|---|
| `(tabs)/profile` | A | All sections wired; stats card live; API key mask live; PIN row navigates |
| `profile/language` | A | Persists via `useSettingsStore.setLang`; dark mode added Round 131 |
| `profile/theme` | A | Persists via `useSettingsStore.setTheme`; dark-aware back button |
| `profile/font-scale` | A | Persists via `useSettingsStore.setFontScale`; dark mode added Round 131 |
| `profile/specialty` | A | 24-specialty picker + 11-dept preset grid; wired to `useAuthStore` |
| `profile/hospital` | A | Protocol config wired to `useHospitalConfigStore`; community to `useAuthStore` |
| `profile/license` | A | Tier/status display + nav to sub-screens; `DisclaimerFooter` present |
| `profile/license/student` | A | `.ac.kr` + student-number validation; immediate tier elevation |
| `profile/license/physician` | A | Camera + gallery picker; `submitPhysicianVerification` wires to auth store |
| `profile/subscriptions` | A | Full subscription list + unread dots + unsubscribe confirm + mark-all-read |
| `profile/ai-features` | A | Toggle + cache count + `clearAll` wired; key mask loaded from secureStorage |
| `profile/anthropic-key` | A | `setAnthropicKey`/`clearAnthropicKey` via secureStorage; format validation |
| `profile/search-history` | A | Reads `useRecentSearchesStore`; tap-to-re-search; individual + bulk delete |
| `profile/security` | A | Screen-shield toggle, memo lock, app lock all wired to stores; nav to sub-routes |
| `profile/pin-setup` | A | 6-digit PIN with PBKDF2 hash, shake-on-mismatch, auto-dismiss success |
| `security/devices` | ? | Route exists — not audited in Round 131 |
| `security/activity` | ? | Route exists — not audited in Round 131 |
| `security/recovery` | ? | Route exists — not audited in Round 131 |

## Fixed in Round 131

- **Stats card** — replaced hardcoded `47 / 23 / 8` with live values:
  - Searches: `useRecentSearchesStore.queries.length`
  - Cards (proxy): `useGuidelinesIndex` total (no per-card view-log store yet)
  - Bookmarks: `useBookmarksStore` count
- **API key row** — Labs section "Claude API 키" previously showed the static label `'설정'`. Now loads the real key mask (`sk-ant-…••••`) asynchronously on mount via `getAnthropicKey()`. Shows `'미설정'` when no key is registered.
- **PIN row** — "PIN + 생체인증" row previously fired a "coming soon Phase 1" alert. Now navigates to `/profile/pin-setup`, which was already fully implemented (PBKDF2, shake animation, success screen).
- **language.tsx dark mode** — `bg-bg-primary`, text colors, and option cards were all missing `dark:` variants. Added full dark-mode support.
- **font-scale.tsx dark mode** — Same as language.tsx. Added dark-aware back-icon color, card backgrounds, text colors, disclaimer footer.

## Remaining gaps (deferred to later rounds)

- **Stats card — cards-opened count**: No view-history log store exists yet. Currently showing `guidelinesTotal` (index count) as a proxy. Phase 1 will need a `useCardViewStore` or equivalent.
- **`security/devices`, `security/activity`, `security/recovery`**: Sub-routes exist but were not audited. May be stubs.
- **Biometric auth** (Layer 4 in security.tsx): Disabled switch, `Phase 1` label. Needs `expo-local-authentication`.
- **Data export** (`/data-export`) and **notifications** (`/updates`): Routes linked from profile but not in this audit scope.
- **Stats card — search count resets on store clear**: `useRecentSearchesStore` caps at 20 and loses history on clear. A separate cumulative counter would make the stat more meaningful.
- **`anthropic-key.tsx`** — Uses `Stack.Screen options={{ title: … }}` (native header shown). All other profile sub-pages use `headerShown: false` with a custom header. Minor visual inconsistency.
