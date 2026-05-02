# GuideOne — Responsive Design System (tablet / wide web)

> Added: 2026-05-02. Owner: ui-ux-designer.

---

## 1. Breakpoints

| Name    | Width range  | Columns | Max-width container |
|---------|-------------|---------|---------------------|
| mobile  | < 640 px    | 1       | none (full bleed)   |
| tablet  | 640–1023 px | 2       | none (full bleed)   |
| wide    | >= 1024 px  | 3       | 1280 px centered    |

Defined in `mobile/src/lib/useResponsive.ts`. Uses `useWindowDimensions` — updates live on resize.

---

## 2. New files

| File | Purpose |
|------|---------|
| `mobile/src/lib/useResponsive.ts` | Hook: `{ isMobile, isTablet, isWide, columns, contentMaxWidth, width }` |
| `mobile/src/ui/atoms/ResponsiveContainer.tsx` | Centering shell, no-op on mobile/tablet |
| `docs/DESIGN_RESPONSIVE.md` | This document |

---

## 3. Screen-by-screen changes

### 3.1 가이드라인 목록 `(tabs)/guidelines/index.tsx`

Mobile (< 640):
```
┌──────────────────────┐
│ SEARCH               │
│ [전체][KR][US][EU]…  │  ← horizontal scroll pills
│ [순환기][내분비]…     │
│ ┌────────────────┐   │
│ │ ESC · 2023     │   │
│ │ STEMI 재관류…  │   │
│ └────────────────┘   │
└──────────────────────┘
```

Tablet (640–1023, 2-col):
```
┌─────────────────────────────────────────────┐
│ SEARCH                                       │
│ [전체][KR][US][EU][JP][글로벌]               │
│ [순환기][내분비][감염]…                        │
│ ┌──────────────────┐ ┌──────────────────┐   │
│ │ 순환기 (87개)    │ │ 내분비 (34개)    │   │
│ │ ESC · STEMI      │ │ ADA 2024 당뇨    │   │
│ │ 대한심장학회…    │ │ EASD 2024…       │   │
│ └──────────────────┘ └──────────────────┘   │
└─────────────────────────────────────────────┘
```

Wide (>= 1024, 3-col):
```
┌────────────────────────────────────────────────────────────┐
│  max-width: 1280px, centered                               │
│ ┌────────────┐  ┌────────────┐  ┌────────────┐            │
│ │ 순환기     │  │ 내분비     │  │ 감염       │            │
│ │  87개      │  │  34개      │  │  51개      │            │
│ └────────────┘  └────────────┘  └────────────┘            │
└────────────────────────────────────────────────────────────┘
```

### 3.2 홈 `(tabs)/index.tsx`

Mobile: 3-per-row quick-action tiles, stacked sections.

Tablet / Wide: All 6 quick-action tiles in a single nowrap row. Calc tiles + peer-trending in a 2-col horizontal block.

```
Mobile:              Tablet / Wide:
[🩺][📖][💊]         [🩺][📖][💊][🧮][📝][👥]  ← 1 row
[🧮][📝][👥]

[Calc tiles]         [Calc tiles    ] [Peer trending ]
[Peer trending]      [BSA CrCl MELD ] [1. STEMI…     ]
```

Heading scale: `text-3xl` on mobile/tablet → `text-4xl` on wide.

### 3.3 발견 `(tabs)/explore.tsx`

Region cards:
- Mobile: 3-col flex-wrap
- Tablet: 2-col flex-wrap
- Wide: 5 cards, nowrap, each `flex: 1`

### 3.4 내 정보 `(tabs)/profile.tsx`

Mobile: stacked single column.

Tablet / Wide: 2-col side-by-side.
- Left col: 계정 / 내 분과·병원 / 앱 설정
- Right col: 콘텐츠 / 알림 / 실험실 / 약관·면책

### 3.5 메모 `(tabs)/notes/index.tsx`

Notes list: 2-col (tablet) or 3-col (wide) card columns. Empty state stays centered, full-width.

### 3.6 커뮤니티 `(tabs)/community/index.tsx`

Feed: 2-col (tablet) or 3-col (wide) card columns. Notes distributed round-robin across columns.

### 3.7 가이드라인 상세 `(tabs)/guidelines/[id].tsx`

Mobile / Tablet: stacked single column.

Wide: 60/40 two-column split.
```
┌──────────────────────────┬────────────────────┐
│  In-app viewer (60%)     │ Community notes     │
│  Archive / ancillary     │ Assets              │
│  Visualization           │ Research (PubMed)   │
│                          │ Metadata            │
└──────────────────────────┴────────────────────┘
```

### 3.8 Tab bar `(tabs)/_layout.tsx`

- Native (iOS/Android): always bottom bar, no change.
- Web < 768px: bottom bar.
- Web >= 768px: left rail (220 px wide), tabs become horizontal icon+label rows with `tabBarPosition: 'left'`.

---

## 4. Component additions

### `useResponsive` hook

```ts
const { isMobile, isTablet, isWide, columns, contentMaxWidth, width } = useResponsive();
// columns: 1 | 2 | 3
// contentMaxWidth: 1280 | undefined
```

### `ResponsiveContainer`

```tsx
<ResponsiveContainer>
  <ScrollView>…</ScrollView>
</ResponsiveContainer>
// No-op on mobile/tablet. On wide: centers child at max-width 1280px.
```

Props: `maxWidth?: number`, `className?: string`.

---

## 5. Typography scale

| Breakpoint | h1 (greeting / hero) |
|------------|----------------------|
| mobile     | `text-3xl` (30px)    |
| tablet     | `text-3xl` (30px)    |
| wide       | `text-4xl` (36px)    |

Body, section labels, badges: unchanged across breakpoints (already sized well).

---

## 6. Known limitations

1. `tabBarPosition: 'left'` is an Expo Router / React Navigation v7 feature. If the installed version does not support it, the tab bar will fall back to bottom on web. Monitor for console warnings.
2. `calc(50% - 8px)` and `calc(33.33% - 11px)` style strings work on web but are ignored on native RN. On native, `flex: 1` covers the equivalent layout via the parent flex container.
3. The guideline list group headers do not have a sticky position in the multi-column layout — sticky is intentionally omitted to avoid cross-column stacking conflicts.
4. Wide layout for community/notes uses a round-robin column distribution, which can produce unequal column heights. A masonry algorithm is out of scope for Phase 0.
5. The left-rail tab bar on web does not animate icon transitions — the Expo Router `tabBarPosition: 'left'` option does not support custom active indicator animations without a custom tab bar component.
