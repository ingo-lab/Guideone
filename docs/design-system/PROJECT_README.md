# GuideOne Design System

> 한국 임상진료지침과 임상 도구를 토스처럼 쉽게 한 손에 모은 의료인용 앱.
> A Toss-inspired clinical companion app that puts Korean medical guidelines
> and bedside calculators one tap away.

---

## What is GuideOne?

GuideOne is a clinical-companion app for Korean medical professionals — med
students, interns, residents, fellows, attendings — designed to be pulled
out **mid-rounds, on-call, or in clinic**. The product is the deliberate
opposite of the dense gray reference apps that dominate this space.

### Launch features (Phase 1)

| Feature | What it does | SaMD posture |
|---|---|---|
| **가이드라인 검색** Guideline search | Metadata + deep-links to Korean medical-society sites. No full text stored. | Reference only — copyright-safe. |
| **점수 계산기** Score calculators | CHADS₂-VASc · GRACE · qSOFA · etc. Score + interpretation only. | **Never** prescribing recommendations. |
| **약물 계산기** Drug calculators | Dose, renal adjustment, pediatric dosing. | Inputs from clinician; output a number, not a Rx. |
| **진단 기준** Diagnostic criteria | STEMI · sepsis · AKI checklists. | Checklist UI; no dx pronouncement. |
| **회진 모드** Rounds Mode | Per-shift session with patient-list scratchpad. | Clinician-owned notes. |
| **메모** Notes | Quick personal scratch tied to cards. | Not a chart. |
| **Disclaimer footer** | Auto-rendered on every clinical screen. ESLint enforces presence (`require-disclaimer-footer`). | F120 / F121 / F250 / F350 SaMD-avoidance rules. |

### Roadmap

- **HIRA 보험 청구 카드** — what's covered (급여/선별/비급여/전액본인/폐기).
- **카카오톡 봇** — query guidelines from the ward via KakaoTalk.
- **AI-assisted search** — natural-language keywords → guideline match.
  Full-case input intentionally **excluded** for SaMD safety.
- **Reviewer sign-off workflow** — every published card requires a
  physician-reviewer sign-off.

### Platforms

| Platform | Stack |
|---|---|
| iOS / Android | Expo + React Native + NativeWind v4 |
| Desktop web | Same Expo Router build (web target) — **left rail at ≥768 px** |
| KakaoTalk bot | Roadmap |

---

## Sources read for this design system

| Source | Path | Notes |
|---|---|---|
| Mobile + web codebase | local mount `0 Guideone/` (read-only) | Expo Router app, NativeWind v4, Zustand stores, `src/ui/{atoms,molecules,organisms}`. |
| GitHub repo | `ingo-lab/Guideone` | Same codebase, alternate access path. |
| Design tokens | `0 Guideone/mobile/tailwind.config.ts` + `tokens.css` | NativeWind v4 `@theme` directive. |
| Type / color spec | `0 Guideone/mobile/src/i18n/ko.json`, `docs/DESIGN.md` (where present) | |
| App icons | `0 Guideone/mobile/assets/images/*.png` | Copied to `assets/`. |
| Lucide icon set | bundled via `lucide-react-native` (declared in package.json) | Used everywhere — see ICONOGRAPHY. |

> **Reader does not need access** to the original codebase to use this
> design system — every value, asset, and pattern is captured here.
> Paths are recorded in case you do.

---

## CONTENT FUNDAMENTALS

GuideOne writes copy **the way a fellow doctor would whisper an answer** —
short, calm, never breathless. The voice is professional but never sterile.

### Voice in one paragraph

Polite Korean (`해요체` / `~세요`). Never barks orders. The app never says
"do" or "give" or "prescribe" — it shows scores, criteria, and source
links, then steps back. The clinician decides.

### Korean conventions

- **Honorific level:** `해요체` for UI ("저장해요" → softened to "저장"
  on buttons; full sentences in body copy use `~세요`).
- **Pronouns:** the app addresses the user as **`{name}님`** ("안녕하세요,
  {{name}}님"). It never says "you" / "당신". It refers to itself in third
  person ("본 앱은…") only inside legal/disclaimer copy.
- **Code-mixing:** English medical terms keep their English form
  (`STEMI`, `qSOFA`, `Class I`, `LOE A`, `eGFR`). Numbers and units stay
  Latin (`120 mg`, `30 분`). Korean and English never share a word.
- **Word break:** `word-break: keep-all` is global. Korean words must
  not break mid-character.
- **Bilingual:** every clinical-meaning string ships ko + en. The footer
  disclaimer is the canonical example.

### Tone rules (F250 / F350 — enforced in code)

The codebase has an ESLint rule `no-clinical-action-verbs` that bans
prescribing language in **all UI strings** and component labels:

| ❌ Banned | ✅ Replacement |
|---|---|
| 처방하세요 / Prescribe | 점수 확인 / View score |
| 투여하세요 / Administer | 용량 계산 / Dose calculator |
| 진단합니다 / Diagnose | 기준 확인 / Criteria check |
| Recommend / 권고합니다 (in app voice) | 가이드라인에 따르면 / Per guideline |

The app **quotes** guideline language; it never **issues** language.

### Casing

- **Korean:** sentence case always. No all-caps Korean.
- **English:** sentence case for body, Title Case for screen titles,
  ALL CAPS reserved for: `STAT` urgency tier, `LOE A/B/C`, eyebrow labels
  (`KOREAN GUIDELINES`, letter-spaced widely).
- **Numerals:** tabular nums (`font-variant-numeric: tabular-nums`) on
  every number that may animate or align (scores, doses, dates).

### Microcopy examples (verbatim from `i18n/ko.json`)

```
홈 greeting:        "안녕하세요, {{name}}님"
Search empty:       "검색해서 가이드라인을 찾아보세요"
No results:         "검색 결과 없음 / 다른 키워드로 검색해보세요"
Demo badge:         "DEMO · 로컬 데이터"
Footer (ko):        "교육·참고용 · 진료 판단은 의료진의 책임입니다"
Footer (en):        "For educational & reference use only. All clinical
                     decisions are the responsibility of the treating
                     clinician."
Onboarding bullet:  "본 앱은 의료기기가 아닙니다"
Urgency tooltip:    "STAT = 즉시 처치 필요 (5분 escalation)"
Rounds CTA active:  "회진 중 — 환자 {n}명"
Rounds CTA empty:   "회진 시작 / 오늘 회진을 시작하세요"
```

### Emoji & symbols

- **No decorative emoji** in product UI. None.
- **Recommendation glyphs** are unicode marks used as iconography, never
  as decoration: `✓` Class I · `▲` IIa · `◇` IIb · `✕` III.
- Loading / empty states use Lucide line icons, not emoji.
- The KakaoTalk-bot surface is the **only** place an emoji may appear,
  and only if KakaoTalk's own UI demands it.

---

## VISUAL FOUNDATIONS

Toss-style minimalism applied to a clinical reference tool. The job of
every pixel is to **look calmer than the chart room**.

### Color

Three color systems live in parallel and **must not mix semantics**:

1. **Brand teal (`--brand-*`)** — trust, source attribution, the logo.
   Used sparingly — eyebrow chips, source-link underlines, checked
   states for guideline filters.
2. **Accent emerald (`--accent-*`)** — "alive, action available". The
   primary CTA color (`bg-emerald-500`), the active tab color
   (`#059669` / dark `#34D399`), and the "Rounds Mode" pulse. Reserved
   for **1–2 hero spots per screen**.
3. **Encoded clinical/coverage palettes** — `--rec-*` and `--ins-*` map
   to specific medical meanings (Class I/IIa/IIb/III, LOE A/B/C,
   급여/선별/비급여). These colors are **part of the data**; never
   reuse them for decoration.

Backgrounds are off-white (`#F2F4F6`) for sectioning; pure white only
for cards/elevated surfaces. No tints. No vibrant gradients.

### Typography

- **Display + body:** Pretendard Variable (Korean + Latin in one
  family). Weight 800 for hero numbers and screen titles, 700 for
  card titles, 600 for emphasized body, 400 for body.
- **Mono:** JetBrains Mono — code, dose strings (`5 mg/kg`),
  guideline IDs.
- **Tracking:** −0.025em on 24 px+ headings (Korean reads tight).
  Body text uses 0 tracking. Eyebrows uppercase Latin only with
  `letter-spacing: 0.18em`.
- **Line height:** generous — 1.5 for body, 1.27 for headings. Korean
  at tight leading looks dense and unfriendly.

### Spacing & layout

- 4 / 8 px scale. Screen horizontal padding is `--space-5` (20 px)
  on mobile, `--space-8` (32 px) on web wide.
- Section gap is `--space-8` (32 px) — generous, on purpose.
- Cards float in white space. There is **no** dense table grid.
- Web ≥ 768 px switches the bottom tab bar to a **220 px left rail**.

### Backgrounds

Flat fills only. **No** full-bleed photos, **no** decorative
illustrations, **no** repeating textures, **no** gradients in product
UI. The only acceptable non-flat surface is the splash icon's subtle
light-blue radial halo (#EAF4FF → #FFFFFF).

### Corner radii

| Use | Radius |
|---|---|
| Pill / chip / tab | `--radius-full` (9999 px) |
| Input / small button | `--radius-md` (10 px) |
| List row / control | `--radius-lg` (14 px) |
| Card (standard) | `--radius-2xl` (20 px) |
| Card (hero / Rounds CTA) | `--radius-3xl` (24 px) |

### Cards

- Background `#FFFFFF`, no border, `--shadow-sm`.
- Hero cards (Rounds CTA, primary action): `--shadow-md`.
- **Never** combine border + shadow — pick one.
- **Never** put a colored left-border on a card. (Avoided AI trope.)

### Shadows

Only two layers in production:

```
--shadow-sm: 0 1px 2px rgba(15,25,40,.04), 0 1px 3px rgba(15,25,40,.06);
--shadow-md: 0 4px 6px rgba(15,25,40,.05), 0 10px 15px rgba(15,25,40,.08);
```

Inner shadows aren't used. Modal/sheet uses `--shadow-lg`.

### Animation

- **Press:** `Animated.spring → scale 0.97`, no bounce in
  (`bounciness: 0`), gentle bounce out (`bounciness: 4, speed: 40`).
  Source: `RoundsEntryButton.tsx` — this is the canonical motion.
- **Haptics:** every primary press fires `Haptics.impactAsync(Medium)`
  via `<HapticTab>`. Soft `Light` on tab switches.
- **Transitions:** 150 ms ease-out for color/opacity. Never ease-in
  (feels sluggish in clinical use).
- **No** parallax, no entrance animations on lists, no pulse
  decoration. The only pulse is the white dot on the active Rounds
  CTA (informational, indicates session running).

### Hover / press states

| State | Treatment |
|---|---|
| Hover (web) | Background shifts one step darker (e.g. `bg-emerald-500` → `bg-emerald-600`). No opacity change. |
| Press (touch) | `scale: 0.97` spring + `active:bg-emerald-600` color step. Haptic Medium. |
| Disabled | `opacity: 0.5`, no color change, pointer-events disabled. |
| Focus (web a11y) | 2 px `--accent-500` ring, offset 2 px. Required on every interactive element. |

### Borders & dividers

`1 px solid var(--bg-tertiary)` (`#E5E8EB`). Used for input
outlines, list-row dividers, and the top edge of the tab bar. Never
used inside cards.

### Transparency / blur

Only used for the **disclaimer footer** (`bg-white/95`) so the row
behind shows through faintly during scroll. No backdrop blur — kept
crisp for low-end Android devices common in Korean residency
hardware pools.

### Imagery

The product avoids photography. When needed (marketing surfaces,
not in-app), photos are **warm, naturally-lit, low-contrast**, with
people shown from behind or in soft focus — never staged stock
"doctor pointing at chart" tropes. No grain. No filter.

### Fixed elements

- **Disclaimer footer** is fixed-bottom on every clinical screen.
- **Primary CTA** sits above the footer, never under it.
- **Tab bar / left rail** is fixed.
- A FAB is **not** used; primary action is the Rounds CTA in the
  home content stream.

---

## Index — files in this design system

```
README.md                    — this file
SKILL.md                     — Claude Skills entry point
colors_and_type.css          — CSS custom properties + @font-face
ICONOGRAPHY.md               — icon system reference
assets/                      — logos, app icons, favicons (PNG)
preview/                     — Design System tab cards (one per token group)
ui_kits/
  mobile/                    — iOS UI kit
    index.html               — interactive click-thru prototype
    README.md
    atoms.jsx                — Icon · Pill · PrimaryBtn · Card · Eyebrow · DisclaimerFooter · AppHeader · TabBar · SearchBar
    HomeScreen.jsx           — greeting · Rounds CTA · quick entry · recent
    Screens.jsx              — SearchScreen · GuidelineScreen · ScoreScreen
    ios-frame.jsx            — iOS device chrome
```

**Web UI kit** is intentionally not shipped in this iteration. The codebase
re-uses the same React Native components on web with Expo Router (just a
220 px left rail at ≥ 768 px instead of a bottom bar). When we need a
desktop kit we'll fork the mobile one and swap `<TabBar>` for a left-rail
component.

See **ICONOGRAPHY.md** for the icon system, and **SKILL.md** if you
want to drop this folder into Claude Code as an Agent Skill.

---

## ⚠️ Caveats from this build

- **Pretendard Variable** is loaded from a CDN
  (`cdn.jsdelivr.net/gh/orioncactus/pretendard`) because the codebase
  ships only a `.TODO` placeholder — no real `.ttf`. Swap to local
  binaries before any offline / production use.
- **Brand mark wordmark** was not present in the codebase; the app
  icon (blue chevron) is what shipped. A wordmark "GuideOne" is set
  in Pretendard 800 throughout.
- Korean trademark / typeface licenses are the user's responsibility.
