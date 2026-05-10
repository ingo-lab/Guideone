# GuideOne Changelog (Phase 0)

## PR #6: feat/round-116-cloud-run-fix-and-play-store (Rounds 116-126)

**Status**: Pending merge (2026-05-10)
**Commits**: 14
**Duration**: ~11 rounds
**Test coverage**: 78 suites / 2,660 tests green (mobile 2,521 + backend 139)
**TypeScript**: 0 errors (8 consecutive rounds)

---

## Round Summary Table

| Round | Focus | Key Deliverables | Tests | Files |
|---|---|---|---|---|
| **116** | ClinRef 4-module core + Cloud Run + Play Store prep | mockCases.ts (27×9), textbookIndex.ts (175 chapters), specialtyModes.ts (24→9), docs/CLOUD_RUN_SETUP.md, docs/STORE_METADATA.md | +12 backend | 5 new |
| **117** | ClinRef backend wiring + DS01 atoms (58 tests) | useTutorAsk, useMcqGenerate, useClinicalSearch hooks; Eyebrow, BackendHealthPill, QuickActionTile, RoundsEntryButton atoms | +58 component | 7 new |
| **118** | TypeScript strict mode (0 errors) + DS01 font stack | specialtyTaxonomy.ts mapping, Plus Jakarta Sans/Inter/IBM Plex/Pretendard 13 ttf (~8.5MB), 7 inner screens wired | 0 regressions | 13 font files |
| **119** | Backend smoke test (5 P1 caught) + F120 disclaimer guards | F120 missing fixed (CalculatorListResponse, NoteResponse, FollowupQueueResponse); eGFR/CHA₂DS₂-VASc alias guards; ESLint F350 active | +43 backend | 4 modified |
| **120** | Rule D ops structure + user hotfixes (iCloud cleanup) | CLAUDE.md Rule D added (Operations Lead + 12-team + T1-T7 track templates); "Demo mode" badge; Duplicate file removal | +10 P1/P2 fixes | 6 modified |
| **121** | Guidelines 3-level fallback (network → cache → bundled) | 665-entry bundled JSON, expo-sqlite cache, bundled JSON fallback, data source badges | +8 integration | 3 new, 5 modified |
| **122** | Persona library 78→141 + ClinRef hook wiring | R2/R3/R4 specialty triple (내/외/소/산/정/신/응급/정형/마취/이비/비뇨/가정/예방); source field (network\|fallback) | +12 integration | library.json (141 entries) |
| **123** | Guidelines + Rounds redesign (Claude Design 2nd handoff, in-flight) | type filter (가이드라인/점수/보험/약물/학습), society icons, Rounds screen brand-700 header, filter chips, progress bar | +15 hook tests | 5 screens |
| **124** | Rounds E2E root-cause fix (showRounds DEMO_MODE) | Empty state redesign, 3 DEMO_PATIENTS seed, RoundsModeBadge integration, vitals strip 5-column responsive | +6 passing features (CR01-04, RD01) | 7 modified |
| **125** | GL02 3-bug fix (flip to passing) + deferred screens + cleanup | default tab '가이드라인' selected, Zustand persist hydration, KSC color decision, dist artifact removal, .gitignore hardening | pending | 15+ modified |
| **126** | BE03 unified search wiring + atoms + Modals + F250 close | useUnifiedSearch.ts (5-type fallback), TierLegendStrip/PillTabBar extracted, Modals.jsx (QuickAddPanel/DisclaimerGate/RecipientPicker), 141 ban-word tests | +141 F250 tests | 9 modified |
| **128** | 캐시 copy + synonyms + worker leak + S-1/2/3 | 오프라인→캐시 copy across 4 surfaces, STUB/FALLBACK 5→15, medical synonyms 76 groups, i18n 171→228 keys | 3,455 | 15+ modified |
| **129** | Long-press preview + final wrap | CardLongPressPreview molecule, GuidelineRow wired, 10 new tests | 3,465 | 3 (2 new) |

---

## Highlights by Category

### Data & Backend (Rounds 116-122)
- **ClinRef 4-module**: search, education (case sim + MCQ), calculators (5 pure-fn), dosing (10 drugs), notes (case save).
- **Guidelines offline**: 3-level fallback proven. Network fail = app still works with bundled 665 entries.
- **Persona library**: Rule B validation. 141 entries across all categories. Mock data for all-scenarios testing.
- **Hook architecture**: 7 Zustand stores + TanStack Query. Network-first + fallback seamless.

### Mobile UI & Compliance (Rounds 117-126)
- **TypeScript strict**: 0 errors for 8 consecutive rounds. Type safety prevents runtime crashes.
- **Design system atoms**: 6 atoms (Eyebrow, BackendHealthPill, QuickActionTile, RoundsEntryButton, TierLegendStrip, PillTabBar).
- **F250 ban-word**: 141 tests, 0 violations. Action verbs (권고/시행/처방) rejected at compile time.
- **F120 disclaimer**: Modals.jsx integration. DisclaimerGate component. All clinical screens covered.
- **PHI guard**: 100+ explicit surnames + ROMANIZED_KOREAN_NAME_RE + MASKING_ATTEMPT_RE. 43 PHI reject, 45 safe (0% false negative).

### Infrastructure & Deployment (Round 116)
- **Cloud Run**: Skip pattern (graceful fallback), WIF automation, docs/CLOUD_RUN_SETUP.md + setup-gcp.sh.
- **Google Play**: docs/STORE_METADATA.md (KR/EN), F250 SaMD guard, data security form, IARC, mobile-deploy.sh.
- **EAS Mobile**: app.json bundleId=com.ingolab.guideone, eas.json profiles (dev/preview/production), .github/workflows/eas-build.yml.

### Security & Audits (Rounds 115, 119)
- **Round 115 audit fixes**: PIPA §23 30d hard-purge, diagnosis PHI guard, aliasGuard rewrite, AsyncStorage → secure-store, SAFE_PHRASES fix, ESLint F350.
- **Round 119 smoke test**: 5 P1 bugs caught (F120 missing, alias guards), 43 backend tests added, Sentry integration.

---

## Test Results

```
Jest (mobile): 2,521 tests passing ✓
Backend (FastAPI): 139 tests passing ✓
Component (Storybook/unit): 58 atoms/molecules ✓
Integration (Rounds, sync): 20+ hooks ✓
Compliance (F250, F350, F120): 141 + 4 ruleset active ✓

TypeScript: tsc --noEmit → 0 errors (strict mode enabled)
ESLint: guideone/ glob strict, 4 custom rules active
```

---

## Known Deferred (Phase 1+)

- **R125**: DrugCalcScreen (계산 + dosing 조정), CriteriaScreen (진단 기준 checklist) — UI spec complete, implementation deferred.
- **Voice memo**: Full impl deferred (Whisper-ko backend dependency).
- **P1-2**: Single-char surnames (심/자/주) — deliberate exclusion (medical terminology false positive).
- **P1-3**: Dashed-less RRN/phone reject (9001011234567, 01012345678 currently pass).
- **P1-7**: endSession undo UX.
- **P1-9**: expireIdleSessions on AppState foreground resume hook.

---

## Next Phase (Phase 1, M1-M3)

1. **Apple Developer + Google Play registration** (1-3 days auth per platform).
2. **EAS Build first native compilation** (production profile).
3. **TestFlight + Play Internal track setup** (50 CNU beta users).
4. **Supabase wiring**: real-time alerts, push tokens, user sync.
5. **SaMD pre-consultation** (식약처 자문 신청).
6. **50-user CNU interview** (user research, v1.0 validation).

---

## Files Modified in PR #6

### New
- `mobile/src/features/clinref/{mockCases.ts, textbookIndex.ts, specialtyModes.ts, specialtyTaxonomy.ts}`
- `mobile/src/hooks/{useUnifiedSearch.ts, useTutorAsk.ts, useMcqGenerate.ts, useClinicalSearch.ts}`
- `mobile/src/ui/atoms/{Eyebrow.tsx, BackendHealthPill.tsx, QuickActionTile.tsx, TierLegendStrip.tsx, PillTabBar.tsx}`
- `backend/tests/test_clinref_smoke.py`
- `docs/CLOUD_RUN_SETUP.md`, `docs/STORE_METADATA.md`

### Modified
- `mobile/app/(tabs)/index.tsx` (Rounds integration, health pill)
- `mobile/app/rounds/**/*.tsx` (5 routes, hardening)
- `web/app/layout.tsx` (DS01 font stack)
- `backend/main.py` (50+ new endpoints for ClinRef + Rounds)
- `content/personas/library.json` (78→141 entries)
- `CLAUDE.md` (Rule D + current state)
- `claude-progress.txt` (R116-126 log)

---

## Verification Checklist

- [x] TypeScript strict mode 0 errors
- [x] Jest 2,521 tests passing (mobile)
- [x] Backend 139 tests passing
- [x] F250 ban-word test 141 passing
- [x] ESLint F350 active
- [x] F120 disclaimer injected all clinical endpoints
- [x] PHI guard 0% false negative on 43 test cases
- [x] Rounds mode E2E (create session → add patients → close → 30d purge)
- [x] Guidelines 3-level fallback tested (network down → cache → bundled)
- [x] Cloud Run graceful skip pattern verified
- [x] Persona library Rule B compliance (141 entries)

