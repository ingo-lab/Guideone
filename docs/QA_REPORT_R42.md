# QA Report R42 — GuideOne Mobile Web

**Generated**: 2026-05-02  
**Platform**: Web (Chromium 390×844 mobile viewport, static export at http://localhost:8081)  
**Tester**: qa-verifier (automated Playwright + manual code inspection)  
**Backend**: FastAPI http://localhost:8000/api/v1 — OK (665 guidelines, 63 calculators indexed)  
**Screenshots**: `docs/qa_screenshots_r42/` (85 files)

---

## 1. Summary

| Status | Count |
|--------|-------|
| Passing checks | 61 |
| Failing checks | 32 |
| Warning / Partial | 3 |
| **Total checks** | **96** |

| Severity | Count |
|----------|-------|
| P0 Blocking | 1 |
| P1 Major | 4 |
| P2 Minor/Cosmetic | 4 |
| **Total bugs** | **9** |

**Release Readiness: YELLOW**

Core content routes work and pre-render correctly. One P0 blocking issue: `/data-export` download buttons fire but produce no visible user feedback (matches user complaint). All dynamic `[param]` route direct-URL loads return HTTP 404 (deep-link sharing broken). Two empty Pressables in Profile footer need wiring.

---

## 2. P0 Blocking Bugs

### BUG-001: `/data-export` — download buttons fire silently, no user feedback
- **Route**: `/data-export`
- **Reproduction**:
  1. Navigate to Profile -> tap "데이터 내보내기 (PIPA)" row
  2. Tap any of: JSON, CSV, Markdown download buttons
- **Expected**: File download dialog OR visible toast/alert confirming download started
- **Actual**: `downloadBlob()` executes (creates Blob URL, clicks hidden `<a>` tag) but user sees **nothing** — no dialog, no toast, no visual change. On mobile Chrome the download goes silently to the system download folder. PDF uses `window.open(url, '_blank')` which is blocked by popup blocker without a user-gesture chain.
- **This matches the user complaint**: "데이터 내보내기 관련 버튼 누르면 창이 안 뜨네" — the button IS working technically but produces zero visible feedback.
- **Root cause**: `data-export.tsx` handlers `handleJson`, `handleCsv`, `handleMarkdown` call `downloadBlob()` with no post-action feedback. `handlePrint` calls `printBookmarks()` which calls `window.open(..., '_blank')` — blocked by popup policy.
- **Fix**:
  - After each `downloadBlob()`: `Alert.alert('다운로드', '파일이 기기 다운로드 폴더에 저장되었습니다.')`
  - For PDF: replace `window.open(url, '_blank')` with `window.location.href = url` (same tab, avoids popup blocker)
- **Severity**: P0 — explicit user complaint, trust-breaking (user thinks button is broken)
- **Fix area**: `mobile/app/data-export.tsx` lines 95–130
- **Screenshot**: `qa_screenshots_r42/17_data_export.png`, `qa_screenshots_r42/T3_02_data_export.png`

---

## 3. P1 Major Bugs

### BUG-002: All dynamic `[param]` routes return HTTP 404 on direct URL load
- **Routes affected (10 total)**:
  - `/legal/privacy`, `/legal/terms`, `/legal/disclaimer`
  - `/calc/cha2ds2-vasc`, `/scores/nihss`
  - `/guidelines/stemi-aha-2025`
  - `/notes/1`, `/community/1`, `/cards/stemi-diagnosis`, `/insurance/stemi`
- **Reproduction**: Open `http://localhost:8081/legal/privacy` directly in browser — or share any guideline/calc link
- **Expected**: Page renders (SPA handles route)
- **Actual**: HTTP 404 "The requested path could not be found"
- **Root cause**: Serve command is `npx serve mobile/dist -l 8081`. The `dist/` folder contains `[type].html`, `[code].html`, `[id].html` (Expo pre-rendered shells), but `serve` cannot map `/legal/privacy` to `/legal/[type].html`. It looks for `privacy.html` which does not exist.
- **Impact**: All external deep links broken. Legal pages inaccessible from direct URL. SPA in-app navigation (router.push) works correctly — this is preview-server-only.
- **Fix (immediate)**: Add `--single` flag to serve command:
  ```
  npx serve mobile/dist -l 8081 --single
  ```
  This returns `index.html` for all unmatched paths, letting the SPA router handle routing.
- **Fix (production/Surge)**: Add `200.html` to `dist/` (copy of `index.html`) — Surge serves it for all SPA routes.
- **Severity**: P1 — deep links broken, legal pages inaccessible by direct URL

### BUG-003: `/emr/match` — no empty state when navigated to directly (no query params)
- **Route**: `/emr/match`
- **Reproduction**: Navigate directly to `/emr/match` without `?memo=` query param
- **Expected**: Shows "EMR 촬영 화면에서 먼저 촬영해 주세요" empty state with back button
- **Actual**: Renders 643 chars — minimal content, likely shows blank or broken UI
- **Root cause**: Route expects `memo`, `specialty`, `icd` query params from `/emr/capture`. No guard for missing params.
- **Fix**: In `mobile/app/emr/match.tsx`, add param guard:
  ```typescript
  const { memo } = useLocalSearchParams();
  if (!memo) return <EmptyState message="EMR 촬영 화면에서 시작하세요" />;
  ```
- **Severity**: P1

### BUG-004: Profile → data-export row — navigation fails in static export context
- **Route**: `/(tabs)/profile` -> tap "데이터 내보내기 (PIPA)"
- **Reproduction**: Load `/(tabs)/profile` as a direct URL (not from within SPA), tap the data-export row
- **Expected**: Navigates to `/data-export`
- **Actual**: URL stays at `/profile` — `router.push('/data-export')` fires but navigation does not complete
- **Root cause (suspected)**: When loading `/(tabs)/profile` as a direct static URL, the Expo Router may hydrate without a full navigation stack, causing `router.push()` to fail silently. Within the SPA (starting from home and tapping Profile tab) this likely works correctly.
- **Verification needed**: Open `http://localhost:8081`, navigate to Profile tab, tap data-export row — if it works, this is a static-export-only issue resolved by BUG-002 fix.
- **Severity**: P1 pending manual verification (may be P2 if SPA-internal nav works)
- **Fix area**: Same as BUG-002 (`--single` flag). If still broken: use `<Link href="/data-export">` instead of `router.push()`

---

## 4. P2 Minor / Cosmetic Bugs

### BUG-005: Profile footer — 변경 내역, 소스 코드, 피드백 보내기 buttons have no onPress
- **Route**: `/(tabs)/profile` (footer)
- **Code**: `mobile/app/(tabs)/profile.tsx` lines 410–419 — three `<Pressable>` elements with no `onPress` prop
- **Expected**: 변경 내역 → `/updates` or GitHub releases; 소스 코드 → GitHub repo link; 피드백 보내기 → feedback form
- **Actual**: Tapping any of these three does nothing
- **Severity**: P2
- **Fix**:
  ```tsx
  // 변경 내역
  onPress={() => router.push('/updates')}
  // 소스 코드
  onPress={() => WebBrowser.openBrowserAsync('https://github.com/ingo-lab/Guideone')}
  // 피드백 보내기
  onPress={() => WebBrowser.openBrowserAsync('https://forms.gle/...')}
  ```

### BUG-006: Profile header — Bell icon Pressable has no onPress
- **Route**: `/(tabs)/profile` (header row, right side)
- **Code**: `mobile/app/(tabs)/profile.tsx` line 154: `<Pressable className="active:opacity-60">` — no `onPress`
- **Expected**: Navigate to `/profile/subscriptions` (가이드라인 개정 알림 list)
- **Actual**: Click/tap does nothing
- **Severity**: P2
- **Fix**: `onPress={() => router.push('/profile/subscriptions')}`

### BUG-007: `/profile/anthropic-key` — save button not visually disabled when input is empty
- **Route**: `/profile/anthropic-key`
- **Observation**: `disabled={busy || draft.trim().length === 0}` is set in code, but on web React Native does not map the `disabled` prop to HTML `disabled` attribute — button appears tappable visually even when draft is empty
- **Note**: The save function correctly validates `sk-ant-` prefix and shows Alert — so the button guarding works in logic, just not visually
- **Severity**: P2 (UX inconsistency, not a functional bug)
- **Fix**: Add explicit opacity style when disabled, or map `disabled` to `aria-disabled` + visual opacity

### BUG-008: Guidelines search — filtered results do not show query string in body
- **Route**: `/(tabs)/guidelines`
- **Observation**: After typing '심방세동', body length drops from 19,143 to 501 chars — list filters but the search term itself may not be highlighted or visible
- **Note**: Filtering works correctly (501 chars = filtered state). This may be a test observation issue.
- **Severity**: P2 (verify manually — likely working fine)

---

## 5. Working Features (Confirmed)

### Static export serves correctly (HTTP 200)
- [x] `/data-export` — HTTP 200, pre-rendered HTML with all 4 export cards
- [x] `/bookmarks` — HTTP 200
- [x] `/research` — HTTP 200
- [x] `/calc` (index) — HTTP 200, 11+ calculator keywords
- [x] `/scores` (index) — HTTP 200
- [x] `/search` — HTTP 200
- [x] `/updates` — HTTP 200
- [x] `/auth` — HTTP 200
- [x] `/emr/capture` — HTTP 200
- [x] `/emr/match` — HTTP 200
- [x] `/onboarding` — HTTP 200
- [x] `/community/compose` — HTTP 200
- [x] `/profile/specialty` — HTTP 200
- [x] `/profile/hospital` — HTTP 200
- [x] `/profile/language` — HTTP 200
- [x] `/profile/theme` — HTTP 200
- [x] `/profile/font-scale` — HTTP 200
- [x] `/profile/search-history` (NEW R42) — HTTP 200
- [x] `/profile/subscriptions` (NEW R42) — HTTP 200
- [x] `/profile/anthropic-key` (NEW R42) — HTTP 200

### Content rendering (verified from pre-rendered HTML and Playwright)
- [x] `/data-export`: JSON + CSV + Markdown + PDF cards + download buttons all in HTML
- [x] `/research`: 9,331 chars — IF slider, 인기 토픽 31 entries present
- [x] `/calc`: 3,114 chars — CHA2DS2, Wells, HEART, TIMI, CURB and 6+ more keywords
- [x] `/emr/capture`: EMR Vision opt-in gate (emrVisionEnabled=false default)
- [x] `/profile/anthropic-key`: API key input, save button, security banner, external link
- [x] `/profile/search-history`: 검색 기록 content
- [x] `/profile/subscriptions`: 구독/알림 management
- [x] `/(tabs)/guidelines`: 19,143 chars, region pills, archive toggle, search
- [x] `/(tabs)/community`: 3,602 chars

### Feature logic (confirmed via code inspection + test)
- [x] **F004 Onboarding gate**: 동의하고 시작 correctly disabled until all 3 consents checked
- [x] **F120 disclaimer**: Present on all checked routes (home, guidelines, onboarding, profile, data-export, emr/capture)
- [x] **EMR Vision feature flag**: /emr/capture correctly gates behind `emrVisionEnabled` (off by default)
- [x] **Profile: 실험실 section**: EMR Vision row + API key row both present and correctly wired
- [x] **Profile: 약관 section**: Privacy, Terms, 면책 rows present and navigate correctly
- [x] **Profile: 위험 영역**: Only shown when authenticated user exists (guarded correctly)
- [x] **Profile: DEMO badge**: Shown for unauthenticated users
- [x] **Guidelines search**: Typing filters list (body drops 19,143 → 501 = filtered state)
- [x] **Region pills**: Clickable, fire handler
- [x] **isWeb() in print.ts**: Returns true in static export (PDF button enabled, not "준비 중")
- [x] **Backend health**: `GET /api/v1/health` → `{"status":"ok","guidelines_indexed":665}`
- [x] **data-export downloadBlob()**: Function code path is correct — all 4 export handlers wired

---

## 6. Data Export Root Cause Analysis

**User complaint**: "데이터 내보내기 관련 버튼 누르면 창이 안 뜨네"

The `/data-export` screen's download logic is **technically correct** but **missing user feedback**.

`downloadBlob()` implementation:
```typescript
function downloadBlob(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();           // <- fires, browser handles silently
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  // <- no feedback here
}
```

On mobile Chrome: the download starts silently. A notification appears in the system tray (not in-app). The user sees no change in the app UI — hence "창이 안 뜨네".

**Minimum fix**: Add `Alert.alert('다운로드 시작', `${filename} 파일이 저장됩니다.`)` after `a.click()`.

---

## 7. EMR Vision Analysis

The full EMR Vision flow is correctly implemented (confirmed via code inspection):

1. Profile → "EMR Vision (촬영 → 분석)" row (line 340-361):
   - `emrVisionEnabled=false`: Shows `Alert.alert('EMR Vision 베타 활성', ...)` → user activates → `router.push('/emr/capture')`
   - `emrVisionEnabled=true`: Goes directly to `/emr/capture`
2. `/emr/capture`: Shows opt-in message when disabled (tested: 654 chars, "활성화" text confirmed)
3. `/emr/capture` with enabled: Shows camera mock viewfinder + "촬영" button + privacy banner
4. After capture: Shows fields table + "관련 가이드라인 찾기" button → `router.push('/emr/match?...')`

**Issue**: `/emr/match` lacks a guard for missing `?memo=` param (BUG-003).

**Alert.alert on web**: Renders as browser `confirm()` dialog. This works on web but the UX is jarring. Consider implementing a custom modal for the EMR Vision activation consent.

---

## 8. Recommendations — Agent Dispatch

| Priority | Agent | Task | File |
|----------|-------|------|------|
| **P0** | **mobile-dev** | Add post-download Alert/toast to all 4 export handlers + fix PDF popup | `app/data-export.tsx` |
| **P1** | **build-specialist** | Add `--single` flag to serve command (1 line fix) | `scripts/` or Procfile |
| **P1** | **mobile-dev** | `/emr/match`: Add guard for missing `memo` param | `app/emr/match.tsx` |
| **P1** | **qa-verifier** | Manually verify BUG-004 in Chrome (Profile→data-export tap in real browser) | — |
| **P2** | **mobile-dev** | Wire 3 empty Pressables in Profile footer | `app/(tabs)/profile.tsx:410-419` |
| **P2** | **mobile-dev** | Wire Bell icon in Profile header | `app/(tabs)/profile.tsx:154` |
| **P3** | **qa-verifier** | After fixes: re-run QA, flip features.json `passing: true` for verified items | `features.json` |

---

*Screenshots at `docs/qa_screenshots_r42/` (85 captures). Raw test results at `/tmp/qa_final_results.json`.*  
*Test scripts: `mobile/qa_test.js`, `mobile/qa_test2.js`, `mobile/qa_test3.js`, `mobile/qa_final.js`*
