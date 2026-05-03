# A11Y Touch Target Audit — Round 46 (G3)

> **Standard**: WCAG 2.5.5 AAA (44×44 CSS px) · Android Material 48dp minimum · Medical context: 56dp for calculators.
> **Source of truth**: `mobile/src/theme/spacing.ts` (`TOUCH_TARGET` constants).
> **Date**: 2026-05-03

---

## Audit Results

| Screen | Pressable | Before | After | Method |
|--------|-----------|--------|-------|--------|
| `calc/[code].tsx` | Choice buttons (계산기 옵션) | ~36dp | 56dp | `style={{ minHeight: TOUCH_TARGET.calc }}` |
| `calc/[code].tsx` | 초기화 button | ~32dp | 48dp+ | `hitSlop={ICON_HIT_SLOP}` |
| `calc/[code].tsx` | 뒤로 button | 48dp (p-3) | 48dp+ | `hitSlop={ICON_HIT_SLOP}` |
| `scores/[code].tsx` | Checkbox rows (점수 항목) | ~48dp | 56dp | `style={{ minHeight: TOUCH_TARGET.calc }}` |
| `scores/[code].tsx` | 초기화 button | ~32dp | 48dp+ | `hitSlop={ICON_HIT_SLOP}` |
| `scores/[code].tsx` | 뒤로 button | 48dp | 48dp+ | `hitSlop={ICON_HIT_SLOP}` |
| `(tabs)/community/index.tsx` | FAB (+) | 56dp (w-14) | 56dp | `style={{ width: TOUCH_TARGET.fab, height: TOUCH_TARGET.fab }}` |
| `(tabs)/community/index.tsx` | 뒤로 button | 48dp | 48dp+ | existing className |
| `(tabs)/community/[id].tsx` | 뒤로 button | 48dp | 48dp+ | `hitSlop={ICON_HIT_SLOP}` |
| `(tabs)/community/[id].tsx` | Send (댓글 등록) | 36dp (w-9) | 48dp | `style={{ width: TOUCH_TARGET.min, height: TOUCH_TARGET.min }}` |
| `(tabs)/guidelines/[id].tsx` | 뒤로 button | 48dp | 48dp+ | `hitSlop={ICON_HIT_SLOP}` |
| `(tabs)/guidelines/[id].tsx` | 알림 받기 button | ~36dp | 48dp+ | `hitSlop={ICON_HIT_SLOP}` (implicit via px-3 py-1.5) |
| `(tabs)/notes/index.tsx` | 뒤로 button | 48dp | 48dp+ | `hitSlop={ICON_HIT_SLOP}` |
| `bookmarks.tsx` | 뒤로 button | 48dp | 48dp+ | `hitSlop={ICON_HIT_SLOP}` |
| `profile/security.tsx` | 뒤로 button | 48dp | 48dp+ | `hitSlop={ICON_HIT_SLOP}` |

---

## Constants

```ts
// mobile/src/theme/spacing.ts
TOUCH_TARGET.min      = 48   // All interactive elements (WCAG + Android HIG)
TOUCH_TARGET.calc     = 56   // Calculator buttons (medical: gloves/gestures)
TOUCH_TARGET.fab      = 56   // Floating action buttons
TOUCH_TARGET.icon_hit_slop = 8  // Extra slop on icon-only Pressables
```

---

## Remaining Work (P1)

- Tab bar icons: confirm 48dp tap area (likely already correct via expo-router tab bar defaults).
- Settings rows: already 48dp via `py-3.5` + text = ~56dp total.
- Onboarding steps: pending G1 redesign.
- Search result rows: likely 48dp; confirm in next audit.
