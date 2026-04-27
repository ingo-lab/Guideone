# Design Depth Recommendations — GuideOne Demo Layer
**Date**: 2026-04-27
**Author**: ui-ux-designer
**Audience**: Darren + mobile-dev (시험 후 sprint)

---

## Top 5 Improvements, Ranked by Demo Impact

---

### #1 — Pretendard Font Actually Loaded via expo-font

**What**
Load Pretendard variable font through `expo-font` / `useFonts` in `_layout.tsx`, replacing the fallback `system-ui`. Apply it to the NativeWind `font-sans` chain. Add a `SplashScreen.preventAutoHideAsync()` guard so the splash stays visible until fonts resolve, then fade out.

**Why for this user**
Korean medical terms like "관상동맥성형술", "심실조기박동" contain dense Hangul syllables that require a humanist sans with generous sidebearings. The system font on mid-range Galaxy devices (Noto Sans KR) has noticeably tighter tracking at small sizes and renders `font-extrabold` without true variable-weight interpolation. Pretendard at 700–800 weight matches Toss's feel exactly and is the single fastest perceptual upgrade a Korean user will notice. In a demo context with medical faculty in the room, "느낌이 잘 만든 앱같다" starts here.

**Implementation sketch**
- `mobile/app/_layout.tsx`: import `useFonts` from `expo-font`, load `Pretendard-Regular.otf`, `Pretendard-SemiBold.otf`, `Pretendard-Bold.otf`, `Pretendard-ExtraBold.otf` from `assets/fonts/`. Add `SplashScreen` guard.
- `mobile/tailwind.config.ts`: already has `fontFamily.sans: ['Pretendard', ...]` — no token change needed. NativeWind will resolve the name once the font is registered.
- Font files: download Pretendard from the official GitHub release (OFL license, no redistribution restrictions). Place under `mobile/assets/fonts/`.
- No new third-party runtime dep. `expo-font` is already in the Expo SDK 52 bundle.

**Effort**: S (2–3 hours, font download + one layout hook)

**Privacy/safety check**: Font files are local assets. No network call, no PII surface. Clean.

---

### #2 — Skeleton Loaders Matching Final Layout (Card Detail + Search Results)

**What**
Replace the bare `ActivityIndicator` spinner on the card detail loading state with a layout-accurate skeleton: a shimmering rectangle for the provenance line, a wider rectangle for the 30px title, two body-section placeholders, and a footer row. Add an identical skeleton for Search results (5 card-preview rows).

**Why for this user**
Interns and students access the app under cognitive load at 3 AM. A spinner with "불러오는 중…" creates anxiety ("is it broken?") whereas a skeleton communicates "content is coming, this is where it will be." This is table stakes for any Toss-class Korean app and is the single biggest signal to demo watchers that the app is production-grade. The current `ActivityIndicator` in `cards/[id].tsx` line 258–263 is a placeholder that stands out negatively.

**Implementation sketch**
- New file: `mobile/components/skeletons/CardDetailSkeleton.tsx`. Use `Animated.Value` cycling 0→1 with `Animated.loop` + `interpolate` to drive `backgroundColor` between `#E5E8EB` and `#F2F4F6` (bg-tertiary → bg-secondary). No third-party shimmer lib needed — react-native-reanimated's `withRepeat(withTiming(...))` is cleaner and already installed.
- `mobile/components/skeletons/SearchResultSkeleton.tsx`: 5 rows, same animation.
- Replace the `if (cardQ.isLoading)` block in `cards/[id].tsx` (line 256) with `<CardDetailSkeleton />`.
- Reanimated pattern: `useSharedValue(0)` → `useAnimatedStyle` → `withRepeat(withTiming(1, {duration: 900}), -1, true)` → interpolate to color pair.

**Effort**: S–M (4–6 hours for both skeletons)

**Privacy/safety check**: Pure local animation, no data. Clean.

---

### #3 — Bookmark Spring Microinteraction + Haptic Confirm

**What**
On the Bookmark icon in `cards/[id].tsx`, replace the instant state flip with a Reanimated spring scale pulse (1.0 → 1.35 → 1.0, 200ms) and fire `Haptics.impactAsync(ImpactFeedbackStyle.Medium)` on toggle. Show a brief toast ("즐겨찾기 추가됨") instead of the current `Alert.alert`, which blocks the entire screen.

**Why for this user**
The current `Alert.alert` on bookmark (line 313–315) fires a full iOS system dialog, interrupting the reading flow. During a busy ward round, this is the kind of friction that teaches residents to avoid the feature. A spring + haptic + non-blocking toast communicates "saved" in under 300ms without demanding attention. This is the exact pattern Toss uses for every micro-confirm. It also makes the demo feel dramatically more polished when shown on a physical iPhone.

**Implementation sketch**
- `mobile/app/cards/[id].tsx` `onBookmark()`: remove `Alert.alert`. Add `Haptics.impactAsync(ImpactFeedbackStyle.Medium)` from `expo-haptics` (already in Expo SDK, no extra install). Trigger a Reanimated `withSpring` on a `useSharedValue` scale value.
- `mobile/components/atoms/BookmarkButton.tsx` (extract from inline): accepts `isBookmarked`, `onPress`, `scale` animated value. Renders `Animated.View` wrapping the `Bookmark` icon.
- Toast: a lightweight in-app toast molecule — a `View` positioned `absolute bottom-20` with `withTiming` opacity 0→1→0 over 2s. No third-party toast lib needed; keep it internal to avoid PII surface risk.
- `mobile/components/molecules/Toast.tsx`: `message: string`, `visible: boolean` props. Called from a screen-level `useToast` hook that lives in `stores/ui.ts` (Zustand slice).

**Effort**: M (6–8 hours including extraction + toast)

**Privacy/safety check**: `expo-haptics` is a device-only API, no network. Toast is local state. No PII. Clean.

---

### #4 — Onboarding Flow with Segment Picker (3 screens)

**What**
Build the three-screen onboarding flow at `/onboarding`: (1) medical disclaimer with three checkboxes and "동의하고 시작", (2) segment selection cards (본과생 / 인턴·전공의 / 전문의 / 연구자), (3) a personalized welcome screen that uses the chosen segment to set greeting copy and tab visibility. Gate the flow with `AsyncStorage` flag `onboarding_complete`; once set, skip directly to Home.

**Why for this user**
The disclaimer is a legal requirement (F120/F121) and a regulatory moat — skipping it puts the app at SaMD classification risk. More practically, the segment picker is the single personalization signal that controls whether the Learn tab appears (학생 segment only per F-030) and which "peer trending" cohort label is shown on Home ("이번 주 인턴이 많이 본" vs. "이번 주 본과생이 많이 본"). For a demo, showing "this app knows who you are" in the first 30 seconds is a strong proof of concept. Right now the disclaimer is entirely absent from the running app.

**Implementation sketch**
- New directory: `mobile/app/onboarding/` with `index.tsx` (disclaimer), `segment.tsx` (picker), `welcome.tsx` (personalized intro).
- `mobile/app/_layout.tsx`: read `AsyncStorage` key `onboarding_complete` in a root layout effect; if absent, redirect to `/onboarding` before rendering the tab navigator.
- `mobile/stores/settings.ts` (Zustand): add `segment: 'student' | 'intern_resident' | 'attending' | 'researcher' | null` field with `setSegment()`. Persist via `expo-secure-store` (not AsyncStorage) to keep it alongside the token store pattern already in use.
- `mobile/app/(tabs)/_layout.tsx`: conditionally render the Learn tab only when `segment === 'student'`.
- Transition: `fade_from_bottom` for the first onboarding screen (defined in DESIGN.md §10), `slide_from_right` for the segment and welcome screens.
- Screen 1 checkbox pattern: three controlled `Pressable` + checkmark rows. "동의하고 시작" button disabled until all three are checked (drives `disabled` + `opacity-40` on the Button atom).

**Effort**: L (12–16 hours for all three screens + navigation gating)

**Privacy/safety check**: Segment is stored locally in `expo-secure-store`. No PII collected in this flow (no name, no email, no license number). The disclaimer checkboxes create a local consent record — do not transmit to any analytics endpoint before user has completed onboarding. Clean.

---

### #5 — Accessible `accessibilityLabel` Pass on All Interactive Elements

**What**
Add Korean `accessibilityLabel` and `accessibilityRole` props to every `Pressable`, icon button, toggle, and badge across Home, Card Detail, and Score Detail. Fix the lang toggle in `cards/[id].tsx` (currently unlabeled radio group) and the bookmark button (currently reads as generic "button" with no state).

**Why for this user**
Medical schools and teaching hospitals increasingly run accessibility reviews before endorsing clinical apps. More immediately: VoiceOver on iPhone reads the STEMI card's bookmark button as "button" with no hint about current state. The language toggle reads nothing. The score checkboxes in `scores/[code].tsx` have no `accessibilityState: { checked }` so toggling is invisible to assistive tech. This is a WCAG 2.2 AA gap that medical faculty reviewers will catch in a formal demo. It also requires zero new libraries.

**Implementation sketch**
- `mobile/app/(tabs)/index.tsx`: Bell icon Pressable → `accessibilityLabel="알림"` `accessibilityRole="button"`. Search bar Pressable → `accessibilityLabel="가이드라인 검색"` `accessibilityRole="button"`. Quick action cards → `accessibilityLabel={q.label + " " + q.sub}`.
- `mobile/app/cards/[id].tsx`: Bookmark Pressable → `accessibilityLabel={isBookmarked ? "즐겨찾기 해제" : "즐겨찾기 추가"}` `accessibilityRole="button"` `accessibilityState={{ checked: isBookmarked }}`. Lang toggle Pressables → `accessibilityRole="radio"` `accessibilityState={{ checked: bodyLang === 'ko' }}` / `{ checked: bodyLang === 'en' }`. Wrap both in a `View` with `accessibilityRole="radiogroup"`.
- `mobile/app/scores/[code].tsx`: each checklist Pressable → `accessibilityRole="checkbox"` `accessibilityState={{ checked: Boolean(inputs[item.key]) }}` `accessibilityLabel={item.labelKo + (item.detailKo ? ", " + item.detailKo : "")}`.
- No new dependencies. No PII surface.

**Effort**: S (3–4 hours for a focused pass across the three screens)

**Privacy/safety check**: Accessibility labels are static strings. No user data involved. Clean.

---

## Summary Table

| # | Improvement | Effort | Demo Visibility |
|---|---|---|---|
| 1 | Pretendard font loaded | S | Immediate — every screen |
| 2 | Skeleton loaders | S–M | Card load + search |
| 3 | Bookmark spring + haptic + toast | M | Card detail interaction |
| 4 | Onboarding flow + segment picker | L | First launch impression |
| 5 | Accessibility label pass | S | Assistive tech / faculty review |

---

## If We Only Do ONE Thing

Load Pretendard via `expo-font` in `_layout.tsx`. Every single screen instantly looks like a product that was made with care rather than a prototype — the weight contrast between `font-extrabold` headings and `font-semibold` body text becomes crisp and readable on Korean text, the Toss-style hierarchy lands as intended, and faculty reviewers reading dense terms like "관상동맥성형술 1혈관" will feel the difference without being able to articulate why. It is a two-hour change that multiplies the perceived quality of every other design decision already in the codebase.
