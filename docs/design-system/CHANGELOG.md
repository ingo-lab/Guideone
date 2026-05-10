# Design System Implementation Changelog

## 2026-05-10 — Round 116: First implementation pass

Source: `Claude Design` handoff bundle
([api.anthropic.com/v1/design/h/lHeVDaMkVZcVDCNsKKRDMg](https://api.anthropic.com/v1/design/h/lHeVDaMkVZcVDCNsKKRDMg))

### Applied to mobile codebase

**Removed**:
- `BigPrimaryCTA` instance from home (`mobile/app/(tabs)/index.tsx`)
  — design system mandates ONE hero CTA per screen
- Deprecated `#0a7ea4` blue tint from `mobile/constants/theme.ts`
  and `mobile/components/themed-text.tsx`

**Added (atoms)**:
- `mobile/src/ui/atoms/Eyebrow.tsx` — uppercase letter-spaced section labels
- `mobile/src/ui/atoms/BackendHealthPill.tsx` — top-of-home status pill
  (replaces inline `pillTone` ternary in home)

**Added (molecules)**:
- `mobile/src/ui/molecules/QuickActionTile.tsx` — colored-icon tile for
  4-tile 2×2 grid

**Modified**:
- `mobile/src/ui/atoms/RoundsEntryButton.tsx` — re-skinned per design:
  white card when inactive, brand-600 (`#0B5C5C`) fill when active,
  brand-tinted shadow on active session
- `mobile/app/(tabs)/index.tsx` — re-ordered home sections to match
  HomeScreen.jsx: Search → Rounds → Quick actions → Continuation card

### Color system reaffirmed

Three parallel color systems, **MUST NOT mix semantics**:

| System | Tokens | Use |
|---|---|---|
| Brand teal | `--brand-50…900` (`#E6F4F4` → `#022222`) | Trust / source attribution / Rounds Mode active state |
| Accent emerald | `--accent-50…900` (`#ECFDF5` → `#064E3B`) | "Alive, action available" — primary CTAs, active tabs |
| Recommendation | `--rec-classI/IIa/IIb/III/levelA/B/C` | Encoded clinical meaning |
| Insurance | `--ins-covered/selective/non/full100/deprecated` | Encoded coverage meaning |

### Typography stack

Loaded via `colors_and_type.css`:
- **Display**: Plus Jakarta Sans (500/600/700/800)
- **Body**: Inter (400/500/600/700)
- **Numeric**: IBM Plex Mono (tabular nums)
- **Korean**: Pretendard Variable (45–920)

Mobile native uses system font fallback; web uses the imported families.

### Open follow-ups

- [ ] Wire up actual web font loading in `mobile/app/_layout.tsx`
- [ ] Replace `BigPrimaryCTA` callsites in non-home screens
  (or deprecate the component entirely)
- [ ] Apply Eyebrow + colored icons to `(tabs)/explore.tsx`,
  `(tabs)/profile.tsx`, etc.
- [ ] Generate brand mark wordmark (currently icon-only)
- [ ] Bundle Pretendard locally instead of CDN (for offline / production)

## Reference

See:
- `docs/design-system/README.md` — handoff bundle README
- `docs/design-system/PROJECT_README.md` — full design specification (KO)
- `docs/design-system/colors_and_type.css` — token source of truth (CSS vars)
- `docs/design-system/ui-prototypes/` — HTML/JSX prototypes
