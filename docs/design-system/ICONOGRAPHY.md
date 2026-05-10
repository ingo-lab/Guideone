# Iconography — GuideOne

GuideOne uses a **single line-icon system end-to-end**, with a small set
of unicode glyphs reserved for clinically encoded grades, and the app's
own chevron mark for brand surfaces.

## 1. Primary icon set — Lucide

The codebase imports `lucide-react-native` (mobile) / `lucide-react`
(web). Every screen-level icon comes from this set — `Home`, `Library`,
`NotebookPen`, `Stethoscope`, `Users`, `Compass`, `UserRound`,
`BookOpen`, `Pill`, `ClipboardList`, `Search`, `Bookmark`,
`Star`, `ChevronRight`, etc.

**Default rendering**

| Property | Value |
|---|---|
| Stroke width | `2` (default), `2.6` for **focused tab** state |
| Size | `24` for nav/list, `20` for inline, `18` for chips, `26` for hero CTA |
| Color | inherits from `currentColor` — never hardcoded |
| Fill | none — Lucide is line-only and we keep it that way |

**Loading on the web** (used in this design system):

```html
<script src="https://unpkg.com/lucide@latest"></script>
<i data-lucide="stethoscope"></i>
<script>lucide.createIcons();</script>
```

Or per-icon SVG via `https://unpkg.com/lucide-static/icons/<name>.svg`.

## 2. Clinical glyphs — unicode (encoded, not decorative)

These four marks are used **only** as recommendation-grade indicators
inside a card. They carry meaning and are colored from `--rec-*`.

| Glyph | Meaning | Token |
|---|---|---|
| `✓` | Class I — strong recommendation | `--rec-classI` `#16A34A` |
| `▲` | Class IIa — recommendation | `--rec-classIIa` `#84CC16` |
| `◇` | Class IIb — consider | `--rec-classIIb` `#F59E0B` |
| `✕` | Class III — do not | `--rec-classIII` `#DC2626` |

LOE letters (`A` `B` `C`) are typeset in Pretendard 800, not iconified.

## 3. Brand mark

The blue chevron app icon (`assets/logo-icon.png`) is the only place
the brand mark appears. There is no separate wordmark file — "GuideOne"
is set in Pretendard ExtraBold 800 with `letter-spacing: -0.025em` next
to the mark when needed.

App-icon variants in `assets/`:

- `logo-icon.png` — full app icon (1024 × 1024, light blue field)
- `logo-adaptive-fg.png` / `logo-adaptive-bg.png` — Android adaptive
- `logo-mono.png` — Android themed (monochrome)
- `logo-splash.png` — splash screen
- `favicon.png` — web favicon

## 4. Emoji policy

**Do not use decorative emoji in product UI.** The string files
(`i18n/ko.json`) contain a `paging.urgency` `emoji` slot that ships
empty (`""`) — it exists for future bot surfaces only.

The KakaoTalk-bot output (roadmap) is the only surface where an emoji
may appear, because KakaoTalk's own UI conventions demand it. Even
there, we limit to neutral marks (✅ ❗) and never to faces.

## 5. Substitution flag

> **Heads-up:** Lucide is the codebase's actual icon set, so this
> design system uses it directly via CDN. **No substitution.** If you
> ship offline, vendor `lucide.min.js` (~80 KB) instead of the CDN URL.

## Usage cheatsheet

```html
<!-- Tab bar / nav -->
<i data-lucide="home"          style="width:24px;height:24px;"></i>
<i data-lucide="library"       style="width:24px;height:24px;"></i>
<i data-lucide="notebook-pen"  style="width:24px;height:24px;"></i>
<i data-lucide="users"         style="width:24px;height:24px;"></i>
<i data-lucide="compass"       style="width:24px;height:24px;"></i>

<!-- Action -->
<i data-lucide="search"        style="width:20px;height:20px;"></i>
<i data-lucide="bookmark"      style="width:20px;height:20px;"></i>
<i data-lucide="clipboard-list" style="width:26px;height:26px;color:white;"></i>

<!-- Clinical inline -->
<span style="color:var(--rec-classI);font-weight:800;">✓ Class I</span>
<span style="color:var(--rec-classIIa);font-weight:800;">▲ Class IIa</span>
```
