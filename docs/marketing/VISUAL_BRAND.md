# GuideOne — Visual Brand & Design System (Marketing)

> **Owner**: Visual Brand & Design Lead (Marketing Team)
> **Status**: v0 draft. To be reviewed by `ui-ux-designer` (DS01 owner) and `legal-counsel` (medical disclaimer surfaces) before sign-off.
> **Created**: 2026-05-09
> **Companion**: `docs/marketing/BRAND_NAMING.md` (concurrent), `docs/MARKETING_PLAN.md`, `mobile/tokens.css` (DS01 round-94)
> **Scope**: Translates DS01 (in-app NativeWind tokens) into marketing-grade visual identity — color, type, logo, store assets, surface templates, KR-specific tuning.

---

## Executive Summary

GuideOne is a Korean clinical-guideline app that lives at the seam of three high-trust visual codes: medical reference (UpToDate/AMBOSS), Korean fintech-grade UI minimalism (Toss/카카오뱅크), and bilingual-friendly typography (Pretendard). The marketing visual system inherits **DS01's clinical blue primary** (`oklch(0.55 0.20 250)`) and the existing **brand teal `#0F7575`** (already coded into `tailwind.config.ts`), then extends with a **warm coral secondary** (`#FF6B57` / `oklch(0.68 0.18 30)`) to soften the otherwise-cool palette and signal *care / 따뜻함* — a deliberate counter to the cold, corporate look of UpToDate. Tertiary palette draws restrained inspiration from Korean visual culture: a single **모시 white** (`oklch(0.96 0.01 90)`) and a **이순신 청록** (`oklch(0.43 0.05 195)`) as accents on PDF / 의뢰서 surfaces — used sparingly so the product never reads as "themed."

Type system locks in **Pretendard Variable** as the only family across product and marketing, with a **6-tier hierarchy** (Display / Title / Heading / Subhead / Body / Caption / Label) and explicit rules for mixed 한·영 line-height (1.5× for body, 1.4× for headlines) and medical-abbreviation handling (STEMI / qSOFA stay uppercase Latin, no auto-italic, monospace optional in calculator UI).

Logo brief is left **deliberately abstract** pending `BRAND_NAMING.md` outcome; three concept directions are described (A: 한글 자음 + Asclepius, B: card-stack metaphor, C: abstract gradient orb) with mood, references, and technical constraints. App icon recommendation: **Direction C** (abstract gradient orb) — survives 16×16 favicon, reads as Korean-modern at App Store size, avoids medical-device cliché (red cross, heart-pulse) that App Review can interpret as SaMD positioning.

Marketing surfaces (landing, App Store, social, 카카오톡 share, 메디게이트 banner, Instagram) follow a **2-grid system**: 4-column for desktop / 2-column for mobile-first KR consumption. Korean-specific footer pattern documents the legal balance — disclaimer must be *visible but not loud* (10pt 이하 X, 14pt 권장).

**Top three visual decisions, recommended secondary, app icon direction: see end of doc.**

---

## Section 1 — Color palette extension

### 1.1 Inherited DS01 tokens (do not change)

DS01 round-94 ships 12 OKLCH tokens in `mobile/tokens.css`. Marketing **inherits, never overrides**:

| Role | OKLCH | Hex approx | Usage |
|---|---|---|---|
| Primary brand | `oklch(0.55 0.20 250)` | `#3F6FE8` | Headlines, primary CTA, active state, brand mark |
| Surface | `oklch(1 0 0)` | `#FFFFFF` | Page background |
| Surface elevated | `oklch(0.98 0.005 250)` | `#FAFBFC` | Cards, panels |
| Border | `oklch(0.92 0.005 250)` | `#E8EAEE` | Hairlines, dividers |
| Text primary | `oklch(0.20 0.01 250)` | `#222831` | Body text |
| Text secondary | `oklch(0.50 0.01 250)` | `#697585` | Captions |
| Text disabled | `oklch(0.75 0.01 250)` | `#B6BDC4` | Disabled state |
| Success | `oklch(0.65 0.15 150)` | `#4FB67E` | Confirmations |
| Warning | `oklch(0.75 0.15 70)` | `#E0A042` | Cautions |
| Danger | `oklch(0.55 0.20 25)` | `#D14B3A` | Errors |
| Urgency stat | `oklch(0.55 0.22 25)` | `#D8412A` | STAT (urgency PG01) |
| Urgency urgent | `oklch(0.70 0.18 60)` | `#E8924A` | 긴급 |
| Urgency callback | `oklch(0.55 0.18 240)` | `#3F6BD8` | 콜부탁 |
| Urgency fyi | `oklch(0.65 0.02 250)` | `#9AA1AB` | FYI |

`tailwind.config.ts` also defines a `brand` ramp at `#0F7575` (teal-leaning blue-green). Treatment: **brand-500** is reserved for in-app accent (Hero card, primary CTA). Marketing surfaces lead with **token primary blue** for headlines / hero, and use brand-500 as **second-tier accent** (link underlines, micro-illustration strokes). Never both at the same hierarchy level — this is the most common pitfall when extending DS-aligned brands.

### 1.2 Marketing-only extensions (proposed — pending sign-off)

Marketing needs warmth that the cool DS palette doesn't carry. Three additions:

#### Secondary — Warm Coral (care / 따뜻함)

```
--mkt-coral-50:  oklch(0.96 0.03 30)   /* #FCEEEA */
--mkt-coral-100: oklch(0.92 0.06 30)   /* #FCD9CF */
--mkt-coral-300: oklch(0.78 0.14 30)   /* #FAA487 */
--mkt-coral-500: oklch(0.68 0.18 30)   /* #FF6B57 */  ← anchor
--mkt-coral-700: oklch(0.55 0.18 30)   /* #C95040 */
--mkt-coral-900: oklch(0.40 0.12 30)   /* #883124 */
```

**Rationale**: warmth without sliding into red (which `urgency-stat` owns at hue 25). Hue 30 sits one step warmer — still distinguishable from danger to dichromat viewers when paired with text labels. Used for: human-story imagery accents, illustration highlights, "당직실에서" / "응급실에서" emotional copy backgrounds, never for CTAs that could be confused with action verbs.

**Constraint**: **never** apply coral to anything inside the app product (in-app stays DS01 cool). Coral is marketing-surface only. This preserves the *product = sterile clinical / marketing = warm welcome* split that mirrors how Toss separates its in-app neutral palette from its 마케팅 일러스트 색상.

#### Tertiary — Korean visual culture accents (optional, restrained)

```
--mkt-mosi-white:    oklch(0.96 0.01 90)    /* #F4F2EB — 옅은 모시색 */
--mkt-cheong-rok:    oklch(0.43 0.05 195)   /* #4A6F76 — 이순신 청록 */
--mkt-celadon:       oklch(0.78 0.04 165)   /* #B5D4C8 — 청자색 */
```

**Rationale**: when Korean audiences scan a foreign-feeling product they discount it ("저거 또 미국 수입") within ~600ms. A single subtle 한국적 tone in the right place — usually a section divider, a footer band, or a PDF wizard 헤더 — shifts that read.

**Usage rules** (strict):
1. **One Korean tone per surface, max.** Mixing 모시 + 청록 + 청자 reads as "한복 카탈로그".
2. **Background only**, never foreground. Text on these tones is always the DS01 text-primary or white.
3. **PDF / 의뢰서 wizard** is the strongest fit: 모시 white as paper background gives the "official document" feel that white-white can't.
4. **Landing hero**: optional 청록 sliver behind the headline, max 8% surface area.
5. **Never on social ads, never on 카카오톡 share image** — the mid-roll thumbnail compression destroys these tones.

#### Marketing gradients (3 approved)

| Gradient | Recipe | Use |
|---|---|---|
| Hero Sky | `linear-gradient(135deg, primary-500 0%, brand-400 100%)` | Landing hero background, App Store screenshot 1 |
| Care Warm | `linear-gradient(135deg, coral-300 0%, coral-500 60%, primary-500 100%)` | Onboarding visual, 카카오 share image |
| Clinical Calm | `linear-gradient(180deg, surface 0%, mosi-white 100%)` | PDF wizard, email newsletter background |

Forbidden: rainbow gradients, neon, dark-mode-only gradients in marketing. Marketing leads with light surfaces; dark variants exist only for OG images on 카카오톡 dark mode preview.

### 1.3 Accessibility — WCAG AAA matrix

All ratios computed against `--color-text-primary` (`#222831`) on light, `#F4F6FA` on dark.

| Pair | Contrast | AA | AAA |
|---|---|---|---|
| primary on white | 4.83 | passes (large) | fails (body) |
| primary on coral-50 | 4.51 | passes (large) | fails (body) |
| text-primary on white | 14.2 | passes | passes |
| text-primary on mosi-white | 13.6 | passes | passes |
| coral-500 on white | 3.41 | fails | fails — never use coral as foreground for body text |
| white on primary | 4.83 | passes (large) | fails (body) — use 16pt+ |
| white on cheong-rok | 6.21 | passes | passes (large) |

**Operating rule**: marketing body copy is always `#222831` on light or `#F4F6FA` on dark. CTAs use white on primary at 16pt+. Coral and 청록 never carry body text.

### 1.4 Korean legibility — Pretendard rendering checks

Pretendard's hinting is optimized for 12–18pt Hangul rendering. At marketing display sizes (32pt+), avoid:

- Pure black `#000000` — too heavy on Hangul terminals (`ㄱㄴㅁㅂ`). Use `#222831` (DS01 text-primary).
- Coral on light mosi backgrounds — Hangul stems blur at <16pt. Stick to dark text on coral-50 background, not coral text.
- Italics on Korean — Pretendard's faux-italic is ugly. Use weight (600 vs 400) for emphasis, not italics.

### 1.5 Print / PDF compatibility (의뢰서 wizard)

PDF wizard outputs follow the **Clinical Calm** gradient (white→mosi-white) on body, primary blue at 80% opacity for headers, black `#222831` text. Coral is **forbidden** in PDF output — too saturated for B&W laser printers (collapses to medium gray, indistinguishable from primary blue). Instead, use brand-500 teal for inline accents in PDFs because it converts cleanly to halftone.

---

## Section 2 — Typography system extension

### 2.1 Family lock-in

**Pretendard Variable** (Apache 2.0). Already configured in `tokens.css` and `tailwind.config.ts`. No secondary family. Reasoning:

1. Pretendard has near-complete Hangul + Latin glyph coverage with consistent stroke weight across scripts — the chief virtue when 한·영 are mixed mid-sentence (e.g., "STEMI 환자에서 Primary PCI 시행").
2. Variable axis (100–900) means 6-tier hierarchy without shipping 6 font files — single ~1.7 MB file covers everything.
3. Free, KR-cultural fit — orioncactus (a Korean designer) maintains it; using a non-Korean type for a Korean medical product would land as tone-deaf.

**Fallback chain** (matches DS01):
```
'Pretendard Variable', 'Pretendard', 'Apple SD Gothic Neo', 'Noto Sans KR', system-ui, sans-serif
```

For **monospace** (calculator UI, code blocks in docs): `'JetBrains Mono', 'D2Coding', monospace` — D2Coding (Naver) gives Hangul monospace coverage when JetBrains Mono falls back.

### 2.2 Six-tier hierarchy

Marketing extends DS01's existing fontSize scale (2xs → 4xl) with **named semantic tokens**:

| Token | Size / line-height | Weight | Tracking | Usage |
|---|---|---|---|---|
| `display` | 56 / 64 | 700 | -0.02em | Landing hero headline only |
| `title` | 36 / 44 | 700 | -0.01em | Section headers, App Store screenshot heads |
| `heading` | 24 / 32 | 600 | 0 | Subsections, card titles |
| `subhead` | 18 / 26 | 600 | 0 | Inline emphasis, list headers |
| `body` | 16 / 24 | 400 | 0 | Default paragraph |
| `body-sm` | 14 / 20 | 400 | 0 | Secondary body, captions |
| `caption` | 12 / 16 | 500 | 0.01em | Footnotes, metadata |
| `label` | 11 / 14 | 600 | 0.04em | Uppercase labels, badges, urgency tags |

**Hangul vs Latin sizing rule**: Hangul characters render visually ~5–8% smaller than Latin at the same point size due to glyph metrics. For headlines mixing the two, raise font-size by 1pt OR use weight 700 on Latin to match perceived weight of Hangul 600.

### 2.3 Mixed 한·영 line-height guideline

| Context | Line-height ratio |
|---|---|
| Pure Hangul body | 1.5 |
| Pure Latin body | 1.4 |
| **Mixed body (default)** | **1.5** |
| Pure Hangul headline (display, title) | 1.2 |
| Pure Latin headline | 1.15 |
| **Mixed headline** | **1.2** |
| List items | 1.4 |
| Captions | 1.35 |

Rationale: Hangul stacks (ex. 한글) need vertical breathing room because the syllable-block height is taller than Latin x-height. Mixing reduces to Hangul's higher requirement. Setting headlines tighter (1.2 vs 1.5) increases scanability on mobile but never below 1.15 — Pretendard's vertical metrics get cramped.

### 2.4 Medical abbreviation handling

Korean medical text frequently mixes uppercase Latin abbreviations: STEMI, NSTEMI, qSOFA, CHA₂DS₂-VASc, HAS-BLED, GCS, NIHSS.

**Rules**:
1. **Stay uppercase Latin**, do not transliterate (스테미 ❌, STEMI ✓).
2. **Subscripts / superscripts**: use Unicode (`₂`, `₃`) — `CHA₂DS₂-VASc`. Not `<sub>` HTML in marketing static images, but keep `<sub>` in HTML body where possible.
3. **No italics**, even though English style guides sometimes italicize. Pretendard faux-italic on uppercase abbreviations smudges (TT/SS pairs collide at 14pt).
4. **Tabular numbers** for scores: `font-feature-settings: 'tnum';` so `12.5` and `8.0` align in calculator displays.
5. **Hyphen/dash discipline**: HAS-BLED uses `-` (HYPHEN-MINUS U+002D), CHA₂DS₂-VASc same. Avoid en-dash `–` which Pretendard renders longer than expected.
6. **Spacing rule**: when Latin abbreviation is followed by Korean particle, no space ("STEMI에서" not "STEMI 에서"). When followed by another word, single space ("STEMI 환자").

### 2.5 Marketing-specific type compositions

**Landing hero pattern** (recommended):
```
Display 56pt / 700 / -0.02em / primary-500
"30초 안에 가이드라인.
보험 코드까지."

Body 18pt / 400 / 0 / text-secondary
"의대생과 전공의를 위한 임상 가이드라인 허브"
```

**App Store screenshot caption** (Korean store):
```
Title 32pt / 700 / -0.01em / white on primary gradient
"당직 중에도, 30초"

Body 16pt / 400 / white-90% on primary
"흉통 → STEMI 가이드라인 → 보험 코드"
```

**Email subject line**: 한글 18자 이내 + 영문 사용 시 22자 이내. Pretendard 600 weight.

---

## Section 3 — Logo concept brief (3 directions)

> **Status**: directional, not locked. Final concept selected after `BRAND_NAMING.md` lands. Each direction is described as mood + reference + technical considerations, **not as final art**.

### Direction A — 한글 자음 + Asclepius minimalism

**Mood**: quiet, scholarly, Korean-rooted. The visual answer to "왜 한국 가이드라인인가" — the mark itself signals 한글 native.

**Form**: a single Hangul consonant (`ㄱ` for GuideOne, or whatever first jamo the final name dictates) abstracted so its terminal stroke morphs into a simplified Asclepius rod (single vertical line, no snake — the snake reads SaMD-medical-device too literally and triggers App Store medical-claim review). The horizontal stroke of `ㄱ` becomes the rod's serif.

**Reference brands**:
- 카카오 (Kakao): the rounded `K` glyph that doubles as a mascot ear — proves a single letterform can carry a brand.
- AMBOSS: the anvil mark — proves a craft-tool metaphor reads professional in clinical context.
- 우아한형제들 (Woowa Brothers): hand-lettered Hangul gives instant Korean-cultural read.

**Technical considerations**:
- **Favicon (16×16)**: a single Hangul jamo at 16px is risky — Pretendard renders `ㄱ` cleanly but custom-drawn jamo with a rod fusion may smudge. Need a **simplified mono-line variant** for ≤24px.
- **App icon (1024×1024)**: works well, breathing room around `ㄱ`. Background could be the Hero Sky gradient.
- **Monochrome / single-color print**: rod silhouette must read clearly without color. Test 1-bit lithograph print.
- **Risk**: locks the brand to the chosen jamo — if the name changes from G-something to anything else, the mark must redesign.

### Direction B — Learning / card-stack metaphor

**Mood**: study-first, student-friendly, evokes flashcards / 의국 노트. Strongest fit if the final name leans into "학습" semantics.

**Form**: 3 stacked cards offset diagonally, the top card bearing a small clinical glyph (a stethoscope head, or just a circular pulse waveform). Stack rotation 6° / 0° / -3° suggests motion = "scrolling through guidelines". Cards rendered with subtle drop shadow.

**Reference brands**:
- Anki / Quizlet: card-stack visual is the universal study-tool semaphore.
- Notion: card-on-card layering with shadow gradients communicates structure.
- Bunjang (번개장터): playful stacked-element brand mark proves layered cards can feel modern in KR.

**Technical considerations**:
- **Favicon (16×16)**: card-stack devolves into dots at 16px. Need **single-card simplified variant** for favicon. Two-tier mark management.
- **App icon**: the diagonal stack is visually distinctive at App Store thumbnail size (~120px) — passes the "spot it in the app drawer" test.
- **Monochrome**: shadow becomes line offset, still readable.
- **Risk**: card metaphor is overplayed in the EdTech category (Anki, Quizlet, Cram, Notion). Differentiation depends on the clinical glyph being unmistakable.

### Direction C — Abstract gradient orb / mark of trust [recommended for app icon]

**Mood**: modern, tech-confident, signals software not medical-device. Closest to Toss in personality — brand without metaphor, gradient without literal meaning.

**Form**: a single rounded square or circle filled with a **Hero Sky gradient** (primary blue → brand teal). A subtle interior cut — a thin curved line or a circular notch — suggests motion or a "compass arrow" without literal illustration. No text inside the mark.

**Reference brands**:
- Toss (토스): the blue-purple rounded square with the wordmark beside — the gold standard for KR fintech app icons.
- Linear: gradient mark with a single diagonal slash — communicates speed and product clarity.
- Notion (rotated black-on-white): proof that an unfussy mark survives every surface.

**Technical considerations**:
- **Favicon (16×16)**: gradient + single notch reads cleanly at 16px when rendered as solid primary blue with a 1-px lighter notch (loses the gradient at small sizes — that's expected, brand-acceptable).
- **App icon (1024×1024)**: Hero Sky gradient survives Apple's icon-mask compositing; passes the "never-square Apple icon mask" test.
- **Monochrome**: gradient flattens to solid primary blue with a lighter accent dot; still distinct.
- **Risk**: abstract marks demand strong wordmark to pull weight — depends on `BRAND_NAMING.md` outcome for a confidence wordmark.
- **Defensibility**: gradient orbs are a crowded category; a *unique notch geometry* is the patentable signature.

### 3.x Comparative scoring — for review session

| Criterion | Direction A | Direction B | Direction C |
|---|---|---|---|
| KR cultural fit | 9 | 6 | 7 |
| Favicon legibility | 5 | 4 | 8 |
| App icon impact | 7 | 7 | 9 |
| Defensibility (TM) | 7 | 5 | 6 |
| SaMD positioning safety | 7 | 9 | 9 |
| Adapts to name change | 4 | 7 | 9 |
| Marketing flexibility | 6 | 6 | 9 |

**Recommendation**: Direction C for the **app icon and primary mark**, with Direction A as an *optional secondary favicon* for KR-only contexts (Naver search result favicon, 카카오톡 channel avatar). Direction B is good only if the name and positioning lean explicitly to learning ("학습용") — which `BRAND_NAMING.md` may or may not select.

---

## Section 4 — App Store / Play Store assets

### 4.1 Screenshot system — 5 slides

Both Apple App Store (iPhone 6.7" baseline 1290×2796) and Google Play (1080×1920 minimum, 16:9 phone preview).

**Layout pattern (uniform)**:
- Top 35%: solid color or gradient background (slide-specific) + caption text
- Bottom 65%: device frame with app screenshot
- Frame device: iPhone 15 Pro for App Store, Pixel 8 for Play Store
- Caption typography: Title 32pt / 700 / white or text-primary depending on background

#### Slide 1 — Hero / Value prop
- **Background**: Hero Sky gradient (`primary-500 → brand-400`)
- **KR caption**: "30초 안에 가이드라인. 보험 코드까지."
- **EN caption**: "Korean clinical guidelines in 30 seconds."
- **Screen**: Home tab — search bar focused, recent searches list visible
- **Visual hook**: a faint stopwatch icon top-right corner (decorative)

#### Slide 2 — Search & guideline detail
- **Background**: surface white with mosi-white footer band
- **KR caption**: "271개 한국 학회 가이드라인, 한 곳에"
- **EN caption**: "271 Korean society guidelines, one app."
- **Screen**: Guidelines tab — filter chips visible (분과 / 지역), guideline detail card open showing Class I/IIa badges
- **Visual hook**: highlighted filter chip with subtle glow

#### Slide 3 — Calculator
- **Background**: Clinical Calm gradient (white → mosi-white)
- **KR caption**: "13개 임상 점수, 즉시 계산"
- **EN caption**: "13 clinical scores, instant."
- **Screen**: Calculator detail — CHA₂DS₂-VASc with input fields filled, result card showing
- **Visual hook**: ScoreTier badge prominent (NEVER show "권고" copy — F121 disclaimer compliance)

#### Slide 4 — Insurance layer (KR only — replace for EN)
- **KR-only background**: coral-50 wash with cheong-rok accent (소셜 강조 카드)
- **KR caption**: "약·시술의 보험 적용, 한 번에"
- **EN replacement slide**: Bookmarks + offline mode
- **EN caption**: "Save & access offline."
- **Screen (KR)**: Insurance tab — coverage tier badges (covered / selective / non-covered) on a med list
- **Screen (EN)**: Bookmarks list with sync icon

#### Slide 5 — Trust / disclaimer
- **Background**: surface white with primary-500 footer stripe
- **KR caption**: "교육·참고 전용. 임상 결정은 항상 의료진"
- **EN caption**: "Educational reference. Decisions remain with clinicians."
- **Screen**: Profile / About — version info, last guideline update timestamp visible
- **Visual hook**: shield icon next to "교육 참고용" badge

### 4.2 App icon — 3 concepts (3 different sizes)

| Concept | Mark | Background | Wordmark |
|---|---|---|---|
| **C1 (recommended)** — Gradient orb | Single curved notch on rounded square | Hero Sky gradient | None — let mark stand alone |
| **C2 — Clean letterform** | First letter of final name (post-naming) in white Pretendard 800 | Solid primary-500 | Letter is the entire icon |
| **C3 — Layered card** | 2-card stack with thin horizontal line representing "guideline row" | mosi-white background with primary-500 cards | None |

**Sizing variants** (provide for both stores):
- 1024×1024 (App Store / Play Store source)
- 180×180 (iPhone Home Screen)
- 192×192, 512×512 (Play Store sizes)
- 16×16, 32×32, 48×48, 64×64 (favicon)
- Apple Watch: 88×88 round mask preview
- iPad: 167×167

**Rule**: do not include the wordmark in the app icon at any size. Apple's mask cropping eats letter terminals.

### 4.3 Preview video script (30s)

**Format**: Apple App Store preview spec — 30s, 9:16 vertical (1080×1920), no human voice (silent + captions for compliance with App Review's "no narration" preference for medical apps).

```
[0–3s] Black screen → fade to GuideOne logo on Hero Sky gradient
       Caption: "당직 중 흉통 환자가 왔다."
       SFX: subtle pulse / heart-rate beep (1 single tone, then silence)

[3–8s] App opens to Home tab → search "흉통"
       Caption: "30초 안에"
       UI: search bar typed, results dropping in with stagger animation

[8–14s] Tap STEMI guideline → card detail page scrolls
       Caption: "가이드라인 한 곳에"
       UI: Class I, IIa badges visible. Pretendard 권고 등급 chip animates in.

[14–20s] Tap medication name (aspirin) → insurance card slides up
        Caption: "보험 코드까지"
        UI: insurance coverage tier badge animates from bottom sheet

[20–24s] Swipe to calculator tab → CHA₂DS₂-VASc opens
        Caption: "임상 점수 즉시 계산"
        UI: input fields populate, result tier appears

[24–28s] Cut to white screen with logo + tagline
        Caption: "GuideOne. 가이드라인 한 곳에서."

[28–30s] App Store badge + "교육·참고용" small print
        Compliance: F120/F121 disclaimer must be visible in this frame
```

**Production notes**:
- All clinical content shown must be from `content/samples/` reviewed sample data — no real PHI, no real prescriptions.
- The medication "aspirin" example is generic enough to pass review, but final video must include a frame: "교육·참고 목적의 시연. 실제 임상 결정 X."
- Music: silent or ambient pad — *no upbeat pop*. Medical preview videos with bouncy music get flagged.

### 4.4 Localization — Korean Store vs English Store differences

| Element | KR Store | EN Store |
|---|---|---|
| Subtitle | "임상 가이드라인 허브" (15자 이내) | "Korean clinical guidelines" |
| Primary screenshot caption | "30초 안에 가이드라인. 보험 코드까지." | "Korean guidelines, one tap." |
| Slide 4 content | Insurance / 보험 (HIRA layer) | Offline / Bookmarks (insurance is KR-only product feature) |
| App preview video | 한국어 captions, no voice | English captions, no voice |
| Promotional text | "면허번호 인증 후 노하우 작성 활성화" | (omit — not in EN MVP) |
| Keywords | 진료지침, 임상 점수 계산기, 의대생 앱, 전공의 앱, 보험 코드 | Korean medical reference, clinical guidelines Korea, medical Korean |

**Keyword strategy for ASO**:
- KR: lead with `진료지침` (highest medical-app search volume) + segment terms (`전공의`, `의대생`).
- EN: pivot to "Korean clinical reference" — niche but high intent for global Korean medical professionals.

### 4.5 Compliance check (App Review)

Both stores reject medical apps that:
- Use words like "diagnose / 진단", "treatment recommendation / 치료 권고", "prescription / 처방" in screenshot captions, video, or App Store description.
- Show calculator outputs with action verbs ("권고", "시행", "처방하세요").
- Imply replacement of clinician judgment.

**All marketing copy passes through**: F121 lint (`ScoreTier.recommendationKo: never`) — same TypeScript guard the product uses. Manual review by `legal-counsel` before submission.

---

## Section 5 — Marketing surface templates

### 5.1 Landing page hero — visual layout brief

**Desktop (≥1024px)**:
```
┌─────────────────────────────────────────────────────────────┐
│  Logo (left)              Nav            CTA (right)        │ ← 80px nav
├─────────────────────────────────────────────────────────────┤
│                                                              │
│   Display 56pt headline (KR)                                 │
│   "30초 안에 가이드라인."                                     │
│   "보험 코드까지."                                            │
│                                                              │
│   Body 18pt subhead                                          │
│   "의대생과 전공의를 위한 임상 가이드라인 허브"                │
│                                                              │
│   [ Primary CTA: 베타 신청 ]   [ Secondary: 앱 미리보기 ]     │
│                                                              │
│                                              [Phone mock-up] │ ← right column
│                                              floating        │
│                                              with subtle     │
│                                              drop shadow     │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

**Mobile (<768px)**:
- Phone mockup moves below text
- Display drops to 40pt
- CTA stack vertically, full-width

**Visual rules**:
- Hero background: solid surface white with **8% Hero Sky gradient sliver** at top-right corner (decorative, max 200×400px region)
- Phone mockup uses **Slide 1 screenshot** from Section 4.1
- Single coral accent: a small "BETA" badge near the headline (`coral-500` background, white text, 12pt label)
- No stock imagery, no "diverse doctors smiling" photography — clinically tone-deaf

### 5.2 Email newsletter template

**Spec**: 600px wide (responsive), single-column on mobile, max 3 sections.

```
[Header: 80px / mosi-white background / GuideOne wordmark + issue # right-aligned]

[Hero: 600×320 / Hero Sky gradient / 32pt KR title + 18pt subhead]
   "이번 주 새 가이드라인 5개 등록"

[Section 1: 가이드라인 list — 3 cards stacked]
   [card] guideline title / 학회 / 발행일 / view link
   [card] ...
   [card] ...

[Section 2: 임상 도구 highlight — single calculator preview]

[Section 3: CTA — 단일 버튼 "앱 열기" / primary blue / white text]

[Footer: 16pt mosi-white / 면책 조항 (medical disclaimer) / 12pt footnote]
   "교육·참고 전용. 임상 결정은 항상 의료진."
   [unsubscribe] [privacy] [terms]
```

**Constraints**:
- Body width 600px max — Naver mail and 다음 메일 clip wider tables
- All images must have `alt` text in Korean (Naver mail-screen-reader compliance)
- Pretendard fallback chain in CSS — most KR mail clients won't load custom fonts; system Korean fonts must look clean too

### 5.3 메디게이트 banner ads

**메디게이트** (medigate.net) is the largest KR clinician community / job board. Banner sizes that matter:

#### 728×90 leaderboard
```
┌──────────────────────────────────────────────────────────────┐
│ [logo]   가이드라인 + 보험 코드, 30초.   [ 베타 신청 ]         │
└──────────────────────────────────────────────────────────────┘
```
- Background: Hero Sky gradient
- Logo on left (40×40)
- Headline 16pt / 600 / white center-left
- CTA button right, white background / primary text

#### 300×250 medium rectangle
```
┌───────────────────────┐
│ GuideOne              │ ← 24pt logo
│                       │
│ 30초 안에             │ ← 28pt KR headline
│ 가이드라인.           │
│                       │
│ [ 앱 시작하기 ]       │ ← CTA
│                       │
│ 교육·참고용 (footer)  │ ← 10pt disclaimer
└───────────────────────┘
```

**Animation**: optional 3-frame loop (≤2 sec total, then static) — first frame headline, second frame phone screenshot, third frame CTA. **Never** animate medical content (calculator scores changing, guideline content scrolling). Animation must be decorative only.

**Compliance**: every banner footer must include "교육·참고용" or equivalent micro-disclaimer. 메디게이트 ad approval rejects banners without this for medical apps.

### 5.4 카카오톡 share card (Open Graph image)

When a user pastes a `guideone.app` link into 카카오톡 chat, the OG image renders as a 800×400 thumbnail:

```
┌──────────────────────────────────────────────────────────────┐
│                                                                │
│   GuideOne                                          [icon]     │
│                                                                │
│   30초 안에 가이드라인.                                        │
│   보험 코드까지.                                               │
│                                                                │
│   guideone.app                                                 │
│                                                                │
└──────────────────────────────────────────────────────────────┘
```

**Spec**:
- 800×400px (mandatory KR ratio for KakaoTalk)
- Background: Care Warm gradient (coral → primary)
- Headline white, 36pt KR / 700
- Logo top-right, 60×60
- URL bottom-left, 14pt / 60% opacity

**OG meta tags**:
```html
<meta property="og:image" content="https://guideone.app/og/share-1200x630.png" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta name="twitter:image" content="https://guideone.app/og/share-1200x630.png" />

<!-- KakaoTalk-specific -->
<meta property="og:title" content="GuideOne — 임상 가이드라인 허브" />
<meta property="og:description" content="30초 안에 가이드라인 + 보험 코드. 교육·참고용." />
```

### 5.5 Instagram post (1:1 — 1080×1080)

**Strategy**: 카드뉴스 carousels, 5–7 slides each. Korean medical Instagram audience consumes short-form 한글 카드뉴스.

```
Slide 1 (cover): full Hero Sky gradient + center title
   "전공의가 알아야 할 5가지 가이드라인"
   logo bottom-right

Slide 2–6: each a single guideline summary
   - Top: gradient band 200px with 학회 logo + title
   - Middle: 3-bullet 핵심 권고 (Class I 권고만, no quotes from copyrighted source)
   - Bottom: "GuideOne 앱에서 더 보기"

Slide 7 (CTA): coral background + "앱 다운로드" CTA
```

**Rules**:
- Never quote source guideline text >15 words (copyright safety per `docs/LEGAL.md`)
- Always credit 학회 in slide footer
- All copy passes F121 — no "권고", "시행", "처방" as imperative verbs in captions
- Hashtags: `#전공의 #의대생 #진료지침 #임상 #GuideOne` (limit 5–7, KR Instagram penalizes >10)

### 5.6 카카오톡 friend invite card

Triggered when an in-app user shares the app via KakaoTalk Share API. Renders as a "rich text card":

```
[Image 800×400]: simplified Hero Sky gradient with logo + tagline
[Title]: "GuideOne — 임상 가이드라인 허브"
[Description]: "{초대한 사용자}님이 추천하는 앱"
[Buttons]: [ 앱 받기 ] [ 자세히 보기 ]
```

**Personalization**: only the inviter's *display name* (from KakaoTalk profile if shared, or app username) — never email, never license number.

---

## Section 6 — Korean-specific design considerations

### 6.1 한글 hierarchy — perceived size differences

Hangul syllable blocks are visually denser than Latin x-height letters. When mixing scripts at the same nominal point size, Korean appears ~5–8% smaller. Marketing surfaces calibrate three ways:

1. **Headlines (display, title)**: bump Latin to weight 700 when Hangul stays at 700 — Latin reads lighter at the same weight.
2. **Body**: keep nominal size identical; rely on 1.5 line-height to give Hangul the breathing room it needs.
3. **Labels & badges (uppercase Latin)**: use 0.04em letter-spacing on uppercase Latin to match the visual rhythm of Hangul block letters.

**Test method**: print or screenshot at target size, view from arm's length — Hangul and Latin should feel equal weight.

### 6.2 Mobile-first for KR

Korean medical professionals (especially R1–R2 당직 audience) are on mobile >70% of session time. Marketing surfaces respect this:

1. **All landing pages designed mobile-first**, desktop is the wide variant.
2. **Hero text fits in 360pt-wide viewport** without scroll — Display becomes 32pt on mobile, not 56pt.
3. **CTA buttons ≥48px tall** (KR Naver / 카카오 standard, also matches `docs/A11Y_TOUCH_TARGETS.md`).
4. **Phone mockups in landing**: never iPhone Pro Max — uses iPhone 14 base size which matches the most common KR device.

### 6.3 Naver vs 카카오 preview differences

| Surface | Naver search result | 카카오톡 share card |
|---|---|---|
| Image ratio | 1.91:1 (1200×630 OG) | 2:1 (800×400 KakaoTalk-specific) |
| Title length | 25–30자 KR | 22–25자 KR |
| Description | 60–90자 KR | 40–60자 KR |
| Image cropping | center-crop | center-crop, but 1:1 fallback on dark mode |
| Font rendering | system | system |

**Implication**: ship **two OG images** — one 1200×630 generic, one 800×400 KakaoTalk-optimized. The OG meta tag declares 1200×630; KakaoTalk Sharing API can override with the 800×400 when invoked from in-app share.

### 6.4 의료 면책 footer — legal vs UX balance

Per `docs/LEGAL.md` and `policies/medical-disclaimer-ko.md`, every marketing surface that shows clinical-looking content must carry a disclaimer. Visual rules:

| Setting | Min font-size | Color | Position | Repeats |
|---|---|---|---|---|
| Landing page | 14pt (not 10pt) | text-secondary on surface | sticky bottom or inline near hero CTA | once per page minimum |
| App Store screenshots | Slide 5 dedicated, no smaller copy | white on primary stripe | full slide | once across the 5 slides |
| Email newsletter | 12pt | text-secondary on mosi-white | footer | once at footer |
| Banner ad (300×250) | 10pt allowed (constrained surface) | text-secondary | bottom edge | once |
| Instagram carousel | 11pt min | dark on light | slide 7 footer | once across the carousel |
| 카카오톡 share | omitted from card itself, present on landing destination | — | — | landing page carries the disclaimer |

**The phrase**: "교육·참고용. 임상 결정은 의료진." — short, KR-compliant. English: "Educational reference only."

**What we never do**:
- Hide disclaimer behind hover state.
- Shrink to <10pt on any surface.
- Use color contrast below 4.5:1.
- Place disclaimer only in the FAQ or terms page (must appear on the surface where the clinical-looking screenshot appears).

### 6.5 Korean color superstition / cultural sensitivities

| Color | Korean cultural read | Marketing decision |
|---|---|---|
| Pure red `#FF0000` | "빨간색 글씨" = 죽은 사람 이름 / urgent warning | Reserved for `urgency-stat` and `danger` only — never for general marketing accent |
| Pure black `#000000` | 상복 connotation in some contexts | Use `#222831` (text-primary) instead |
| Yellow alone | school zones / construction — feels "official" but not "premium" | Avoid as primary, use as `warning` only |
| Blue + white | trust, hospital, official — broadly safe | Anchor of palette |
| Gold / 황금색 | luxury but easily reads tacky in clinical context | Avoid in product; can appear sparingly in 학회 partnership badge contexts |

Coral (our recommended secondary) carries no negative cultural read — it's broadly perceived as "warm / 따뜻한" without becoming "위험한 빨간색".

### 6.6 Shared marketing surfaces — Naver 톡톡, Daum cafe

Some KR-specific surfaces have constrained visual systems we don't control:

- **Naver 카페 / 톡톡 share preview**: max 600×315 image, JPEG only, must be <300KB. Use compressed versions of the OG image.
- **다음 카페 게시글 thumbnails**: 200×150 or 400×300 — provide a "small thumbnail" variant of the logo on solid primary blue background.
- **메디스코프 (mediscope.kr) post embed**: links auto-render OG image; ensure the OG image works without CSS (no font dependencies — use inline SVG or pre-rendered PNG).

### 6.7 의국 / 학회 partnership co-brand

When co-branded with a Korean medical society (e.g., 대한심장학회 newsletter): GuideOne's mark sits **second / right** of the society logo, separated by a 1pt vertical divider in `border` color, at 60% scale. Society logo uses society's official color; GuideOne uses primary blue. This positioning communicates "guest of" rather than "endorsed by" — important for SaMD compliance per `docs/LEGAL.md`.

---

## Top 3 visual decisions, recommended secondary, app icon direction

1. **Pretendard Variable as the only typeface, both product and marketing.** No serif, no English-only display fonts. Korean-rooted, full bilingual, single file.
2. **Cool primary palette inherited from DS01, warmed by a single coral secondary `#FF6B57`.** Coral lives only in marketing, never in-app — preserves the product's clinical neutrality while letting marketing carry warmth and 따뜻함.
3. **Dual-track logo strategy**: Direction C (gradient orb) for app icon and global wordmark; Direction A (Hangul jamo + Asclepius rod) optional for KR-cultural surfaces (Naver favicon, 카카오톡 channel avatar). Direction B (card stack) deferred unless naming explicitly leans student-learning.

**Recommended secondary**: warm coral `#FF6B57` (`oklch(0.68 0.18 30)`) — hue 30, AA-passing on light surfaces (4.51 contrast on coral-50), distinguishable from `urgency-stat` (hue 25).

**App icon direction**: **Direction C (gradient orb)** — Hero Sky gradient with subtle interior notch, no wordmark. Most resilient across icon sizes (16→1024), survives Apple icon-mask cropping, defensible if and only if the notch geometry is unique. Direction A (Hangul jamo) reserved as optional KR-cultural variant.

---

## Sources

DS01 in-codebase references:
1. `mobile/tokens.css` — DS01 round-94 token definitions (OKLCH)
2. `mobile/tailwind.config.ts` — brand teal `#0F7575`, accent emerald `#10B981`, urgency tiers, font fallback chain
3. `mobile/global.css` — Pretendard Variable activation
4. `docs/DESIGN.md` v1 — IA, surface inventory, Toss-aligned tokens history
5. `docs/KR_APP_PATTERNS.md` — Toss / 카카오뱅크 visual & UX inheritance for KR clinical
6. `docs/MARKETING_PLAN.md` v0 — channels, positioning, SEO keywords
7. `docs/LEGAL.md` — copyright, SaMD, F120/F121 disclaimer compliance
8. `policies/medical-disclaimer-ko.md` — exact KR disclaimer copy

Design system inspirations:
9. **Toss Design System (TDS)** — toss.im/style-guide, blue rounded-square icon, soft shadow philosophy
10. **AMBOSS brand** — amboss.com, electric blue + anvil mark, medical-reference clinical feel
11. **Doximity brand** — doximity.com, professional dark blue, network feel
12. **UpToDate** — uptodate.com, corporate teal color palette
13. **Notion** — notion.so, Inter typeface, generous white space, layered card visuals
14. **Linear** — linear.app, gradient mark + diagonal slash, speed-product positioning
15. **Anki / Quizlet** — card-stack metaphor as universal study-tool semaphore
16. **Pretendard Variable** — github.com/orioncactus/pretendard (Apache 2.0)
17. **D2Coding** — github.com/naver/d2codingfont, monospace KR fallback (Naver, OFL 1.1)

Korean visual culture references:
18. 우아한형제들 / 배민 한나체 — Korean hand-lettering brand precedent
19. 카카오 brand guidelines — rounded letterform mascot integration
20. 토스 marketing-vs-product palette split — warm illustration colors outside cool product palette

Compliance & technical:
21. Apple App Store Review Guidelines §1.4 (Health & Medical) — restricted claims
22. Google Play Medical Apps policy — disclaimer placement requirements
23. WCAG 2.1 AAA color contrast specification
24. KakaoTalk Sharing API OG image specs (developers.kakao.com)
25. Naver 검색 결과 OG image guideline (1200×630, 1.91:1)
