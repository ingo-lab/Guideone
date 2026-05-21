# GuideOne Beta Launch Checklist

> Generated 2026-05-21. PR #74 (`feat/round-191-personal-library`) 9-round cumulative cycle 완료.
> Validation: **212 / 248 (85.5%)** persona friction resolved — beta launch verdict **GO**.
> Source-of-truth: [`docs/validation-r5-cumulative.md`](./validation-r5-cumulative.md)

이 체크리스트는 **PR #74 merge → 실제 베타 사용자 손에 GuideOne 이 도달하기까지 사용자 manual action** 을 단일 리스트로 정리.

---

## Section 1 — 완료 (PR #74 9 라운드 누적)

### Shipped commits (newest first)

| Commit | Round | 내용 |
|---|---|---|
| `8b3db4e` | R196 Phase E | NICU dose v2 — Bhutani bili + TPN + fluid d1-5 + GA-corrected dose helper + 10 NICU drugs |
| `d7e9107` | R196 Phase A.6 | 2026-01-29 KACPR full revision seed (RecentlyChangedBadge 5년 cycle hit) |
| `ca599af` | R196 polish | β16-β19 surgical fixes (FSRS preview tooltip · deep link guard · Mg dose unit clarity · OPD CTA · board prep sort · NICU v2 indicator) |
| `898be5f` | R195 Phase D | 분과 보드 prep SR cards — 35 cards × 7 specialties (내과/외과/소아/산부/응급/가정/신경) + R3/R4 segment gate + 27 tests |
| `b2f6d76` | R195 Phase C.1 | drugDose test count sync (Phase C registry expansion) |
| `6eacc44` | R195 Phase C | extended dose calc + drug registry — 12 new CalcDefs + 25 new DrugEntry (소아/NICU/산부/감염) + 91 tests |
| `637e7f1` | R195 Phase B.5.1 | package-lock sync (expo-clipboard dep) |
| `f435515` | R195 Phase B.5 | `expo-clipboard` real copy + toast + haptic + OPD fullscreen + 17 tests |
| `b1ae8ef` | R195 Phase B | `OpdQuickCard` organism + `app/opd/[id].tsx` + `opdNotes` Zustand store + 31 tests |
| `58cded9` | R195 Phase A.5 | 50 Tier A guidelines seeded with `published_date` (10 within 6mo recently-changed window) |
| `d718783` | R195 Phase A | `F080 RecentlyChangedBadge` atom + helpers + GuidelineRow / detail wiring |
| `7423c18` | R194 UX audit | "Phase 0" / "데모 모드" / "Round 33" 등 stale leak purge |
| `b89a777` | R191 docs | outreach 트래킹 로그 (10 학회) |
| `a38f9dc` | R191 docs | 신장 중심 학회 outreach 타겟 리스트 |
| `4c9f87f` | R193 Phase 1 | KOGL Type 1 audit infrastructure + LEGAL compliance guide |
| `812bbc2` | R191 docs | society outreach email template + home pill version cleanup |
| `2c9710e` | R191 fix | `react-native-pdf` Platform extension split |
| `c9f4433` | R191 feat | F011 Personal Library — local PDF import + match + in-app viewer |

### Stats

- ✅ **Tests passing**: 6,585+ jest tests (mobile + backend), 0 failures
- ✅ **TypeScript strict**: 0 errors
- ✅ **CI**: Cloudflare Pages deploy 직전 4 runs 연속 ✅
- ✅ **F250 SaMD guard**: 가이드 본문 0 byte 저장, "권고/시행/처방/투여" 0 violations (141 ban-word tests)
- ✅ **F120 면책**: DisclaimerFooter 모든 임상 화면 (Phase B/D 카드 + Personal Library 포함)
- ✅ **Friction reduction**: 212 / 248 (85.5%) persona — beta launch GO

### Validation trajectory

| Round | Cumulative | % | Δ |
|---|---|---|---|
| baseline | 0 | 0% | — |
| Phase A only | 88 | 35.5% | +88 |
| + A.5 + B | 142 | 57.3% | +54 |
| + B.5 + C | 184 | 74.2% | +42 |
| + D | 194 | 78.2% | +10 |
| + R196 polish | 200 | 80.6% | +6 |
| **+ A.6 + E** | **212** | **85.5%** | **+12** |

Full per-persona detail: [`docs/validation-r5-cumulative.md`](./validation-r5-cumulative.md). Earlier waves: [phase-a](./phase-a-validation-r195.md), [r2](./validation-r2-cumulative.md), [r3](./validation-r3-cumulative.md), [r4](./validation-r4-final.md).

---

## Section 2 — 사용자 manual actions (필수, 베타 가기 전 모두 ☑)

### T1 — GitHub + Supabase 인프라

GuideOne 백엔드 wiring 마무리.

- [ ] **GitHub Actions Secrets** (Settings → Secrets and variables → Actions → New repository secret):
  - `EXPO_PUBLIC_SUPABASE_URL` = `https://capzyuedkiguohcfvqhp.supabase.co`
  - `EXPO_PUBLIC_SUPABASE_ANON_KEY` = `sb_publishable_...` (Supabase Dashboard → Project Settings → API → `anon public` key)
- [ ] **Supabase Dashboard** → Authentication → URL Configuration → Redirect URLs 추가:
  - `guideone://auth/callback`
- [x] **Google OAuth credentials** — 이미 저장 완료 ✅

**예상 소요**: 10 분 (Supabase Dashboard 열려있다면).

---

### T2 — Apple Developer 등록

iOS TestFlight 베타 배포 prerequisite.

- [ ] **$99 / year membership** 가입 완료 (Apple 본인 인증 1-3 영업일 대기 — 이미 신청했다면 status 확인)
- [ ] **App Store Connect → My Apps → "+" New App** 생성:
  - Platform: iOS
  - Bundle ID: `com.guideone.app` (또는 본인 도메인 — `com.{본인}.guideone` 권장)
  - SKU: `guideone-mobile`
  - Name: `GuideOne` (또는 `GuideOne — 한국 임상지침`)
  - Primary Language: Korean

**예상 소요**: Apple 인증 1-3일 + 등록 15 분.

---

### T3 — Google Play 등록

Android Play Internal 베타 배포 prerequisite.

- [ ] **$25 1회 등록비** 완료 (~24 시간 본인 인증)
- [ ] **Play Console → Create app**:
  - App name: `GuideOne`
  - Default language: Korean (KR)
  - Type: App
  - Free / Paid: Free (베타)
- [ ] **데이터 보안 양식** 작성 — 의료 정보 분류 (Health and Fitness → Medical references)
  - 데이터 수집 항목: 이메일 (OAuth), 사용 통계 (analytics — disable 가능)
  - 제3자 공유: 없음
- [ ] **IARC rating** 신청 → 의료 앱 분류 (성인용 콘텐츠 X)

**예상 소요**: 1-2 시간 (양식 위주, 인증 ~24h).

---

### T4 — EAS Build (Expo)

실제 native 빌드 + 스토어 업로드.

- [ ] `cd mobile && npx eas login` (Expo 계정 로그인)
- [ ] `npx eas init` — 기존 init 이면 skip (config 이미 있음)
- [ ] **iOS production 빌드**:
  ```
  npx eas build --platform ios --profile production
  ```
  → 빌드 완료 후 자동 TestFlight 업로드 (또는 manual `npx eas submit -p ios`)
- [ ] **Android production 빌드**:
  ```
  npx eas build --platform android --profile production
  ```
  → `npx eas submit -p android --track internal` → Play Internal track 업로드

자세한 단계: [`docs/DEPLOY_MOBILE.md`](./DEPLOY_MOBILE.md), [`docs/DEPLOY_GOOGLE_PLAY.md`](./DEPLOY_GOOGLE_PLAY.md), [`docs/EAS_BUILD_READY.md`](./EAS_BUILD_READY.md).

**예상 소요**: 빌드 큐 30-45 분 × 2 플랫폼 + 업로드 review (Apple 24-48h / Google 2-6h).

---

### T5 — PR #74 머지

GuideOne main 으로 9 라운드 흡수.

- [ ] **CI 모두 ✅ 확인** — 현재 직전 4 runs 연속 success
- [ ] **Squash merge 권장** — 9 라운드 단일 commit 으로 main 깔끔 유지
- [ ] **Merge 후 자동 Cloudflare Pages 재배포** (~5 분)
- [ ] PR description "Test plan" 박스 ☑ 처리

**예상 소요**: 5 분 (merge 버튼만 + CI 확인).

---

## Section 3 — 베타 사용자 모집 (학회 outreach 활성화)

T1-T5 모두 ☑ 되면 즉시 outreach 시작. 자료는 이미 R191 라운드에 준비 완료.

### 발신자 정보 (메일 템플릿에 채울 값)

- **이름**: 정보금
- **소속**: 충남대학교 의과대학 본과 1학년
- **이메일**: bokeumi03@gmail.com
- **프로젝트**: GuideOne — 한국 임상지침 색인 + 임상 도구 모바일 앱

### 준비된 자료

- [`docs/society-intro-email-template.md`](./society-intro-email-template.md) — 한국어 + 영문 ver.
- [`docs/society-outreach-targets-nephrology.md`](./society-outreach-targets-nephrology.md) — 10 대상 학회 + 사무국 이메일 + 핵심 인용 가이드라인
- [`docs/society-outreach-log.md`](./society-outreach-log.md) — 발신 / 회신 / follow-up 트래킹 로그

### Day 1 발송 — Tier A (3 곳)

| 학회 | 사무국 이메일 | 핵심 인용 가이드라인 |
|---|---|---|
| **대한신장학회 (KSN)** | `ksn@ksn.or.kr` | 2024 당뇨병콩팥병 진료지침 |
| **대한이식학회 (KST)** | `mykst@mykst.org` | 2023 신장이식 면역억제 가이드 |
| **대한고혈압학회 (KSH)** | `ksh@koreanhypertension.org` | 2022 한국 고혈압 진료지침 |

**Day 1 체크리스트**:
- [ ] 3 학회 각각 한국어 템플릿 §3-§5 본인 정보 + 핵심 인용 채워서 발송
- [ ] 발송 직후 `docs/society-outreach-log.md` 에 발신 시각 + Tier 기록
- [ ] 베타 협조 요청 부탁사항 (§3 끝 추가 문단) 반드시 포함

### Day 2-3 발송 — Tier B (3 곳)

| 학회 | 비고 |
|---|---|
| 대한당뇨병학회 (KDA) | targets doc 의 Tier B 섹션 참조 |
| 한국지질·동맥경화학회 (KSoLA) | targets doc 의 Tier B 섹션 참조 |
| 대한내과학회 (KAIM) | targets doc 의 Tier B 섹션 참조 |

> 정확한 사무국 이메일은 발송 직전 [`docs/society-outreach-targets-nephrology.md`](./society-outreach-targets-nephrology.md) Tier B 섹션에서 재확인.

### 본교 warm intro (가장 강력한 경로)

- [ ] **충남대학교 의과대학 신장내과 교수님 1분** → 30분 미팅 요청
- [ ] 미팅 흐름: 본인 자기소개 → GuideOne 시연 (TestFlight 링크 보여드림) → 학회 임원 소개 부탁
- [ ] 학회 직접 메일보다 교수님 warm intro → 회신율 5-10× 차이

---

## Section 4 — KOGL 1유형 호스팅 (별도 라운드, beta 후)

베타 launch 와 **병렬** 진행 가능. KOGL 1유형 가이드라인을 직접 호스팅하면 95% UNKNOWN-license PDF → 일부 self-hosted 로 전환 가능.

### 준비된 자료

- [`docs/LEGAL_KOGL.md`](./LEGAL_KOGL.md) — KOGL 1유형 4 가지 의무 (출처 / 수정금지 마크 / 상업 허용 / 책임배제) + 코드 강제 가드
- [`docs/kogl-license-audit.md`](./kogl-license-audit.md) — 14 후보 가이드 체크리스트
- [`scripts/audit-kogl-candidates.py`](../scripts/audit-kogl-candidates.py) — 자동 audit helper

### 현재 상태

Phase 1 verification — 본인이 직접 각 PDF 첫 페이지의 KOGL 마크 확인 후 체크박스 마킹 필요. (14 후보 × 1-2 분 = 15-30 분).

- [ ] `docs/kogl-license-audit.md` 14 후보 각각:
  - [ ] PDF 첫 페이지에서 KOGL 1유형 마크 (출처표시 / 상업적이용허용 / 변경금지) 시각 확인
  - [ ] 체크박스 마킹
- [ ] 통과한 N 개 후보 → Phase 2 (Cloudflare R2 호스팅 + license_type='kogl_t1' 업데이트) 다음 라운드 schedule

---

## Section 5 — 베타 출시 후 (R197+ 우선순위)

페르소나 시뮬레이션 잔존 36명 → **실제 베타 사용자 30-50명 피드백을 먼저** 받아본 후 우선순위 재조정.

페르소나 doc 가 가리키는 후보 backlog:

| Phase | 대상 personas | 추정 incremental |
|---|---|---|
| **F** — multi-guideline 비교 view | 12 personas (β10 carry — R3/R4 분과 cross-guideline) | +6-10 |
| **G** — PubMed alert + 통계 cheat | 13 연구자 (β12 carry) | +5-8 |
| **H** — 마취/정신 board cards | 5 시즌 carry (Phase D 미커버) | +3-5 |
| **I** — i18n EN 본격 | 4 외국교 / multi-language | +2-4 |
| **KOGL Phase 2** — 5-7 PDF 첫 wave R2 호스팅 | 라이선스 transparency, 신뢰도 ↑ | meta |
| **회신 후 license_type update** | 가이드 7개 (KSN/KSH) 학회 동의 후 | meta |

> 위 phase 순서는 베타 피드백 결과로 재정렬. 페르소나 simulation < 진짜 사용자 발견 friction.

---

## Section 6 — 마케팅 포지셔닝 (4축, research wave 2 발견)

베타 outreach 메시지에 활용 가능한 차별점:

| vs | 차별점 |
|---|---|
| **메디게이트 (130,755명)** | 의사 SNS 강하나 **가이드라인 검색 부재** — GuideOne 이 백색 공간 차지 |
| **UpToDate** | **가격 + 영어 장벽** — GuideOne 은 무료 + 한국어 우선 + 한국 학회 1차 자료 우선 |
| **ChatGPT / LLM 직접** | 의료 회색지대 — GuideOne 은 **F250 SaMD 가드 + 출처표시 정확성 + 가이드 본문 직접 인용 X (메타+deep link 만)** |
| **학회 PDF 직접 다운** | 30초 답 latency (검색 → 클릭 → 다운 → 열기 → Ctrl+F) — GuideOne 은 5초 lookup + 회진/외래 통합 워크플로우 |

위 4축 메시지는 베타 사용자 onboarding (Welcome 화면) 및 학회 미팅 시 첫 슬라이드로 사용.

---

## 빠른 reference

- Validation 누적: [`docs/validation-r5-cumulative.md`](./validation-r5-cumulative.md)
- 학회 outreach: [`docs/society-outreach-targets-nephrology.md`](./society-outreach-targets-nephrology.md), [`docs/society-intro-email-template.md`](./society-intro-email-template.md), [`docs/society-outreach-log.md`](./society-outreach-log.md)
- 배포 가이드: [`docs/DEPLOY_MOBILE.md`](./DEPLOY_MOBILE.md), [`docs/DEPLOY_GOOGLE_PLAY.md`](./DEPLOY_GOOGLE_PLAY.md), [`docs/EAS_BUILD_READY.md`](./EAS_BUILD_READY.md)
- 법적 + 면책: [`docs/LEGAL.md`](./LEGAL.md), [`docs/LEGAL_KOGL.md`](./LEGAL_KOGL.md)
- PR #74: https://github.com/ingo-lab/Guideone/pull/74

---

**Last updated**: 2026-05-21 · 9-round cumulative cycle 완료 · 85.5% friction resolved · beta launch GO
