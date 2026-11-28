# Store Metadata — App Store & Google Play Listing + Data Safety

> **Status**: 2026-06-08 (beta-submission source of truth). Supersedes the older
> draft at [`docs/store/metadata.md`](./store/metadata.md). Listing copy + the
> data-safety / privacy classification below are written to **match real app
> behavior** (verified against the codebase on 2026-06-08). A mismatch between
> this form and actual behavior is the #1 store-rejection cause, so the
> Data-Safety section (§4) is the load-bearing part of this doc.
>
> **Before submit**: medical reviewer (의사) + 변호사 sign-off on descriptions and
> the data-safety mapping. See §6 checklist.
>
> **Cross-link**: account/secret/build prerequisites live in
> [`docs/STEP3-EXTERNAL-CHECKLIST.md`](./STEP3-EXTERNAL-CHECKLIST.md)
> (Apple/Play accounts, EAS, Supabase, Cloud Run). Native-build runbook:
> [`docs/DEPLOY_MOBILE.md`](./DEPLOY_MOBILE.md) /
> [`docs/DEPLOY_GOOGLE_PLAY.md`](./DEPLOY_GOOGLE_PLAY.md).

---

## 0. F250 / SaMD copy guard (applies to ALL store text)

Store listings are public marketing copy and are **subject to the same F250
ban-word guard as in-app strings**. Never use action verbs (`권고`, `시행`,
`처방`, `투여`, `진단하세요`, `prescribe`, `recommend treatment`, `diagnose`)
in descriptions, screenshots, or promo text. Frame everything as **"임상
참고·교육용 도구" / "reference and educational tool"**. Scores output **values
only**; the app is **not** a diagnostic or treatment device.

---

## 1. App Identity

| Field | Value |
|---|---|
| **App name** | GuideOne |
| **Bundle ID** (iOS + Android) | `com.ingolab.guideone` |
| **Primary category** | Medical |
| **Secondary category** | Education / Reference |
| **Owner / publisher** | INGO Lab (`ingo-lab`) |
| **Target audience** | 의대생 · 전공의(인턴/레지던트) · 임상의 · 의학 연구자 (adults, professional/educational) |
| **Content rating intent** | iOS 17+, Google Play 18+ — medical *reference / educational* content, **not** medical advice and **not** a medical device |
| **Support email** | support@guideone.app |
| **Languages** | 한국어 (primary), English (secondary) |

### Subtitle / short description

| Locale | Text (≤30 chars iOS subtitle / ≤80 Play short) |
|---|---|
| **KR (subtitle)** | 임상 가이드라인·점수·계산기 참고 |
| **KR (Play short)** | 한국 임상 가이드라인 665개 인덱스 + 임상 점수·계산기·참고 도구. 교육·참고용. |
| **EN (subtitle)** | Clinical reference for clinicians |
| **EN (Play short)** | Index of 665 Korean clinical guidelines plus score & dosing reference tools. Educational. |

> **Content-rating note.** GuideOne presents medical *reference* and *educational*
> material. It does **not** provide diagnosis, treatment, or prescribing advice,
> is **not** classified as a medical device (의료기기) by Korea's MFDS, and does
> not collect patient health information (PHI). On Apple's questionnaire answer
> "Medical/Treatment Information: Infrequent/Mild" (reference only) → 17+. On
> Google Play, classify as Reference content (not advice) → 18+.

---

## 2. Store Descriptions

### 2.1 Korean — full description (≤4000 chars)

```
GuideOne 은 한국 학회의 임상 가이드라인을 링크 기반으로 인덱싱하고,
저작권에 안전한 임상 참고·교육 도구를 모아둔 의대생·전공의·임상의용
레퍼런스 앱입니다.

본 앱은 의료기기가 아니며, 진단·치료 결정을 대신하지 않습니다.
모든 출력은 학습 및 참고 자료이며, 임상 판단의 책임은 환자를 직접
진료하는 의료진에게 있습니다.

【 가이드라인 인덱스 (665개) 】
대한 학회들의 공식 임상 가이드라인을 키워드·증상·ICD-10 코드로 검색.
가이드라인 본문은 앱에 저장하지 않고 학회 공식 사이트로 바로 연결합니다
(저작권 준수). 인터넷이 끊겨도 번들 인덱스로 검색이 가능합니다.

【 임상 점수 (30종) 】
GCS, CHA2DS2-VASc, CURB-65, Child-Pugh, APACHE II, Wells 등 국제 표준
임상 점수. 점수 값만 표시하며, 진단명이나 처치를 제시하지 않습니다.

【 약물 용량 참고 】
신기능(Cockcroft-Gault CrCl) 기반 용량 참고 등 학습용 계산. 출력값은
참고 자료이며 처방 근거가 아닙니다.

【 보험 코드 빠른 조회 】
건강보험심사평가원(HIRA) 코드 카탈로그 빠른 조회. 정기 갱신.

【 회진 보드 (환자 식별 정보 미입력) 】
회진 시 별칭(alias)만으로 정리하는 보드. 환자 실명·등록번호·주민번호는
입력 단계에서 자동 차단되며, 모든 회진 데이터는 사용자 기기에만 저장됩니다.

【 커뮤니티 】
역할·병원 단위의 익명 게시판 (작성 글은 기기 보관 + 게시 시에만 전송).

【 12가지 실무 도구 】
· 수련 로그북 — 술기·증례 카운트 기록
· 캐디 카드 — 보고 있는 진단에 흔히 함께 여는 도구를 미리 제시(검색 0)
· 당직 콜 기록 — 콜 로그·집계
· 집중 리더 — 체크리스트 한 줄씩 집중 진행
· 복습 큐 — 간격 반복(SR) 복습 카드
· 단위 변환 — 임상 단위 변환기
· 약어 사전 — 의학 약어 검색
· 체크리스트 빌더 — 나만의 체크리스트 작성
· EBM 통계 — NNT·민감도/특이도 등 근거 통계 계산
· 니모닉 — 암기 보조 모음
· 역할 추천 도구 — 역할(본과/인턴/전공의/교수)별 자주 쓰는 도구 추천
· D-day — 시험·당직 등 카운트다운

【 의료기기·진단 도구 아님 】
GuideOne 은 식품의약품안전처 의료기기 인증 대상이 아닙니다. 점수·계산기는
값만 출력하고, 액션(권고/시행/처방) 표현을 컴파일 단계에서 차단합니다.

【 개인정보·환자 정보 】
환자 식별 정보(PHI)는 입력하지 않도록 설계되었습니다. 회진·메모 등 사용자
데이터의 대부분은 사용자 기기에만 저장되며 서버로 전송되지 않습니다.
서버로는 검색어·학습 질문 텍스트만 전송되며(베타는 계정 없이 사용), 환자 식별
정보는 전송되지 않습니다. 자세한 내용은 앱 내 개인정보처리방침을 참고하세요.

【 출처·저작권 】
모든 가이드라인은 학회 공식 사이트의 링크로 연결되며, 본문은 앱에 저장되지
않습니다.

문의: support@guideone.app
```

### 2.2 English — full description (≤4000 chars)

```
GuideOne is a reference app for medical students, residents, and clinicians.
It indexes Korean clinical guidelines by deep-link and bundles copyright-safe
clinical reference and educational tools.

GuideOne is NOT a medical device and does NOT make diagnostic, treatment, or
prescribing decisions. All output is for learning and reference only; clinical
judgment remains the responsibility of the treating clinician.

[ Guideline index (665) ]
Search official Korean medical-society guidelines by keyword, symptom, or
ICD-10 code. Guideline full text is never stored in the app — entries deep-link
to the issuing society's official site (copyright-safe). A bundled index keeps
search working offline.

[ Clinical scores (30) ]
GCS, CHA2DS2-VASc, CURB-65, Child-Pugh, APACHE II, Wells, and more. Scores
output a numeric value only — no diagnosis, no recommended action.

[ Drug-dosing reference ]
Renal-function (Cockcroft-Gault CrCl) based dosing reference and related
educational calculations. Output is reference material, not a prescribing basis.

[ Insurance-code lookup ]
Fast lookup of Korea HIRA insurance codes. Periodically refreshed.

[ Rounds board (no patient identifiers) ]
Organize rounds using aliases only. Patient names / record numbers / national
IDs are blocked at input, and all rounds data stays on your device.

[ Community ]
Role- and hospital-scoped anonymous boards.

[ 12 utility tools ]
Training logbook · Caddie card (anticipatory tool surfacing) · On-call log ·
Focus reader · Review queue (spaced repetition) · Unit converter · Abbreviation
dictionary · Checklist builder · EBM statistics (NNT, sensitivity/specificity) ·
Mnemonics · Role-based tool recommendations · D-day countdown.

[ Not a diagnostic device ]
GuideOne is outside Korea MFDS medical-device classification. Action verbs
(prescribe / administer / recommend treatment) are blocked at compile time.

[ Privacy / patient data ]
GuideOne is designed PHI-zero. Most user data stays on-device only and is not
transmitted. Only search/learning query text and login (email/password) are
sent to the backend; patient-identifying information is never transmitted.

Sources / copyright: all guidelines deep-link to the official society site;
full text is not stored in the app.

Contact: support@guideone.app
```

---

## 3. Keywords

### 3.1 Korean (Apple ≤100 chars, comma-separated)
```
임상가이드라인,진료지침,의대생,전공의,임상점수,점수계산기,약물용량,보험코드,의학약어,복습
```

### 3.2 English (Apple ≤100 chars, comma-separated)
```
clinical guidelines,medical reference,residents,medical students,clinical scores,drug dosing,EBM,mnemonics
```

### 3.3 Google Play
Play has no keyword field — weave the above terms naturally into the short and
full descriptions (already done in §2).

---

## 4. Data Safety (Google Play) / Privacy (Apple) — VERIFIED

> **This is the accuracy-critical section.** Classification below was verified
> against the codebase on 2026-06-08. Source files cited per row.

### 4.1 Overall posture

- **Device-local by default.** The large majority of user data lives only on
  the device: **58 persisted Zustand stores** (of 63 store modules) persist via
  AsyncStorage, and sensitive ones persist via **expo-secure-store** (iOS
  Keychain / Android Keystore) — `auth`, `pin`, plus
  `followup / guidelinesFilter / hospitalProtocols / paperRecommendations /
  roundsTimer / studyCards / userPosts / tutorial`. These never leave the device
  except by an explicit user action. (`mobile/src/stores/*.ts`)
- **Transmitted, with purpose, no PHI.** A small set of features call the
  backend or third parties. None send patient-identifying data by design:
  - **Unified search** — `GET /api/v1/search/unified?q=&type=&limit=`, optional
    `&segment=<role>` for role-aware ordering. Sends the user's **search query
    text** + optional role segment. (`mobile/src/lib/queries/useUnifiedSearch.ts`)
  - **AI tutor ask** — `POST /api/v1/education/tutor/ask`. Sends the user's
    **question/prompt text**. (`mobile/src/lib/queries/useTutorAsk.ts`)
  - **MCQ generation** — `POST /api/v1/education/questions/generate`. Sends the
    **education topic/prompt text**. (`mobile/src/lib/queries/useMcqGenerate.ts`)
  - **Handoff / protocol AI assist** — `…/protocols…`. Sends user-entered
    handoff/protocol **text**. (`mobile/src/lib/queries/useHospitalProtocols.ts`)
  - **Auth** — Supabase email/password login + signup metadata
    (display name, role segment, optional school/hospital).
    (`mobile/src/lib/supabase.ts`, `mobile/src/stores/auth.ts`)
  - **Literature search** — PubMed (NCBI E-utilities) public queries; sends the
    **literature search term** to a public NIH endpoint.
    (`mobile/src/lib/pubmed.ts`)
  - Every backend call carries a non-identifying `X-Hospital-Code` tenant header
    (a hospital code, not a user identifier). (`mobile/src/lib/api.ts`)
- **PHI-zero design.** Rounds/community/checklist free-text passes through
  `isPhiSafeAlias` / `redactPhi` guards before storage; patient names, MRNs, and
  national IDs are blocked. (`mobile/src/features/rounds/aliasGuard.ts`,
  `mobile/src/features/rounds/store.ts`)

### 4.2 Data-type table

| Data type | Collected? | Shared (3rd party)? | Purpose | Where it lives | In transit encrypted? | User can delete? |
|---|---|---|---|---|---|---|
| **Email address** | Yes (account) | Processor only (Supabase) | Account login / identity | Supabase (auth) + secure-store token on device | Yes (HTTPS) | Yes — in-app 계정 탈퇴 (PIPA §39) |
| **Password** | Yes (account) | Processor only (Supabase) | Authentication | Hashed server-side; never stored in plaintext | Yes (HTTPS) | Yes — account deletion |
| **Role segment / display name / school·hospital** | Yes (optional profile) | Processor only (Supabase) | Content curation by role | Supabase user metadata + device | Yes (HTTPS) | Yes |
| **Search query text** | Transient (not stored server-side as profile) | Processor only (backend; AI/embedding processors for AI features) | Return search results | Sent to backend; on-device recent-searches store | Yes (HTTPS) | Yes — clear recent searches / account deletion |
| **AI prompt text** (tutor / MCQ / handoff assist) | Transient | Processor only (backend → AI model provider) | Generate the requested educational response | Sent to backend; not retained as profile | Yes (HTTPS) | N/A (not stored as user record) |
| **Literature search term** | Transient | Yes — public NIH/NCBI PubMed endpoint | Literature lookup | Sent to PubMed; results cached on device | Yes (HTTPS) | Yes (device cache) |
| **App content & activity** (bookmarks, notes, logbook, call-log, D-day, checklists, review/SR cards, score history, rounds board, preferences) | Yes (created in-app) | **No — device-local only** | Core app functionality | On device (AsyncStorage / secure-store) | N/A (not transmitted) | Yes — per-store reset + account deletion cascade |
| **PIN credential** | Yes (if user sets one) | No | Local app lock | Device secure-store only | N/A | Yes — cleared on account deletion |
| **Push token** (if/when enabled) | Conditional | Processor only (Apple/Google push) | Notification delivery | Device + push service | Yes | Yes |
| **Crash / error logs** | **Not currently collected** (see §4.3) | — (Sentry disclosed in policy if enabled) | Quality / stability | — | — | — |
| **Patient health information (PHI)** | **Never** | Never | — | Blocked at input by alias guards | — | — |
| **Precise location** | **Never** | Never | — | — | — | — |
| **Advertising ID** | **Never** | Never | — | — | — | — |

### 4.3 Analytics / Ads / Tracking SDKs — finding

- **No advertising SDK. No ad ID. No data sold. No third-party analytics SDK**
  (no Firebase Analytics, Google Analytics/GA4, Segment, Amplitude, Mixpanel,
  PostHog, AppsFlyer, Adjust, Heap, FullStory, Smartlook, Crashlytics, Datadog,
  Bugsnag). Verified by grepping `mobile/package.json`.
- **One caveat — `@sentry/react-native` is a declared dependency** (in
  `mobile/package.json`, installed in `node_modules`) **and is disclosed as an
  intended error-monitoring processor in the privacy policy**
  (`mobile/src/legal/content.ts` → §2.3 / §7 / §8, "Functional Software, Inc.
  (Sentry) — 에러·성능 모니터링, PII 자동 마스킹"). **However it is NOT currently
  wired into the running app**: there is no `Sentry.init`, no `import` from
  `@sentry/react-native` in app code, and it is not in `app.json` plugins.
  - **Submission stance**: declare crash/error reporting as **collected (with
    PII auto-masking, processor: Sentry)** only **once it is actually
    initialized**. If you ship the first beta with Sentry still un-wired, declare
    crash logs as **not collected** to keep the form truthful — and either
    initialize Sentry + flip the declaration, or remove the dependency, before
    enabling it. Do **not** check "no third-party SDK at all" without this
    Sentry nuance.
- **EMR-vision (image OCR) is opt-in and OFF by default.** The `emr-vision`
  feature is feature-flag gated (`emrVisionEnabled` defaults `false`, Phase-0
  mock — no live upload yet). Its design (`mobile/src/features/emr-vision/`)
  never persists or uploads raw images, and masks PHI on-device before any
  extraction. If/when enabled for beta, add a Data-Safety entry for "Photos
  (transient, on-device masked, not stored)" and disclose the Claude Vision
  processor.

### 4.4 Deletion & retention
- In-app **계정 탈퇴** triggers PIPA §39 erasure: clears the auth user and
  cascades a reset across personal stores (bookmarks, notes, score history,
  recent searches, read-later, community reactions, user posts, paging,
  note-comments, PIN). (`mobile/src/stores/auth.ts` → `deleteAccount`)
- **Sign-out preserves** local data (PIPA §39 data separation) — only the
  session is cleared.
- Retention specifics (server logs, grace period) are governed by the in-app
  privacy policy (`mobile/src/legal/content.ts`).

---

## 5. Medical Compliance Disclosures

- **Not a medical device (SaMD-avoidance).** GuideOne provides reference and
  educational material only. It does not diagnose, does not rank diagnoses, and
  does not recommend treatment/prescriptions. Clinical scores output **values
  only**; the scoring contract enforces `recommendationKo: never` at compile
  time, and ESLint (F350) rejects action verbs in clinical strings. (CLAUDE.md
  Rule C / F250)
- **Disclaimer (교육·참고용).** Every clinical surface renders the
  DisclaimerFooter (F120). Canonical text:
  *"본 정보는 의학 교육 및 참고용입니다. 진단·치료 결정은 반드시 담당 의료진의
  임상 판단을 따르세요."* (`mobile/src/lib/queries/useUnifiedSearch.ts`
  `DEFAULT_DISCLAIMER`)
- **Copyright posture.** Guideline body text is **0-byte stored** — the app
  holds metadata + official deep-links only; full text opens on the issuing
  society's site. A backend license gate blocks redistribution of
  unknown/proprietary PDFs. (`mobile/src/lib/api.ts`)
- **PHI-zero design.** No patient-identifying information is collected; alias
  guards block names / MRNs / national IDs at input.
  (`mobile/src/features/rounds/aliasGuard.ts`)
- **App Review note (Apple — paste into Review Information):**
  ```
  GuideOne is an educational reference app for Korean clinical guidelines. It is
  NOT a medical device under Korea MFDS classification: it provides no diagnostic
  recommendations, outputs scores/dosages as values only (no prescriptive
  language; compile-time guard recommendationKo: never), and deep-links to the
  original society guidelines instead of redistributing content. No PHI is
  collected — patient identifiers are blocked at input. Most user data is stored
  on-device only; only search/learning query text and email/password login are
  transmitted, over HTTPS.
  ```

---

## 6. Submission Checklist

> Account / build / secret prerequisites: see
> [`docs/STEP3-EXTERNAL-CHECKLIST.md`](./STEP3-EXTERNAL-CHECKLIST.md) (👤 USER
> items: Apple Developer $99, Play Console $25, EAS `eas init`, Supabase,
> Cloud Run URL). This section covers the **listing/compliance** side only.

### 6.1 Copy & compliance
- [ ] Medical reviewer (의사) sign-off on KR + EN descriptions
- [ ] 변호사 sign-off on privacy policy + medical disclaimer + data-safety mapping
- [ ] F250 ban-word guard green (in-app build + this doc's store copy)
- [ ] F350 ESLint rules (action verbs / disclaimer / citation / quote length) pass
- [ ] DisclaimerFooter present on 100% of clinical screens (F120)

### 6.2 Data Safety / Privacy form
- [ ] Google Play **Data safety** form filled from §4.2 table
- [ ] Apple **App Privacy** "nutrition labels" filled from §4.2 table
- [ ] **Sentry decision made** (§4.3): if shipping un-wired → declare crash logs
      *not collected*; if wired → declare *collected, PII-masked, processor Sentry*
- [ ] Confirm "Data sold: No", "Advertising: No", "Third-party analytics: No"
- [ ] EMR-vision photo entry added **only if** the flag is enabled for beta

### 6.3 Still needs the user (👤)
- [ ] Apple Developer + Google Play accounts (identity verification, ~1–3 days)
- [ ] **Privacy policy URL** publicly hosted (KR + EN) and entered in both stores
      (in-app text is ready in `mobile/src/legal/content.ts`; needs a public URL)
- [ ] Support URL + Marketing URL hosted
- [ ] Screenshots (iOS 6.5"/6.7"; Android phone + tablet) — score screen must
      show value-only output; capture a DisclaimerFooter in frame
- [ ] Feature graphic (Play, 1024×500); app icon 1024×1024 (icon already in repo)
- [x] Apple reviewer demo account — N/A (베타는 로그인 없음, E1e A안 2026-07-14)

### 6.4 Pre-submit verification (technical)
- [ ] EAS production build green (`eas build --profile production`)
- [ ] TestFlight + Play Internal beta (≥5 testers)
- [ ] Demo/offline path works with zero backend credentials (bundled-seed fallback)

---

## 7. Accuracy caveats to confirm before submission

1. **Sentry (§4.3)** — currently a dependency + policy disclosure but **not
   initialized**. Decide: initialize (then declare crash-log collection) or ship
   un-wired (declare not collected). Do not let the form and reality diverge.
2. **Server-side retention of query/AI text** — this doc states it is *not
   retained as a user profile*; confirm the actual backend retention before
   finalizing the Apple/Play "Data used to track you" answers.
3. **Privacy-policy processors are partly "예정"** — the in-app policy lists some
   processors (Supabase/Anthropic/OpenAI/Fly.io/Kakao) as 향후 도입 예정. The
   data-safety form must reflect what is *actually live at submission time*, not
   the full planned set.
4. **Score/guideline counts** verified 2026-06-08: 30 clinical scores, 665
   bundled guidelines. Re-check before submit if content changes.
```
