# GuideOne — Mobile UI kit

Click-thru recreation of the GuideOne iOS app. Built from the original
Expo / React Native codebase at `0 Guideone/mobile/`.

## Files

- `index.html` — interactive prototype (Home → Search → Guideline → Score)
- `ios-frame.jsx` — iOS device chrome (starter component)
- `atoms.jsx` — `Icon`, `Pill`, `PrimaryBtn`, `Card`, `Eyebrow`,
  `DisclaimerFooter`, `AppHeader`, `TabBar`, `SearchBar`, color tokens
- `HomeScreen.jsx` — greeting, Rounds CTA, quick entry, recent cards
- `Screens.jsx` — `SearchScreen`, `GuidelineScreen`, `ScoreScreen`

## Patterns lifted from the codebase

- Tab order matches `app/(tabs)/_layout.tsx` after Round 26 IA change:
  홈 · 가이드라인 · 메모 · 커뮤니티 · 발견 · 내 정보.
- Active tab uses `accent-600` (#059669), stroke-width 2.6.
- The Rounds CTA mirrors `RoundsEntryButton.tsx` — emerald-500 inactive,
  emerald-600 active, white pulse dot when a session is running.
- `<DisclaimerFooter>` is fixed-bottom on every screen, per the F120 /
  F121 / F350 SaMD-avoidance rules.
- All Korean copy matches `i18n/ko.json` verbatim.

## Known cuts vs production

- No real navigation library — stack is mocked in the host page.
- Haptics, dark mode, and the web "left rail" form-factor are out of scope
  here (covered by the web UI kit).
- No actual guideline data — three KSC / KSID / KSN cards are hardcoded.
