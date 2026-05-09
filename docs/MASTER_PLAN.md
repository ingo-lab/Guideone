# GuideOne — Master Plan

> **Living document.** 매 round 끝에 갱신. 최신 상태 = 이거 한 장.
> **Last updated**: 2026-05-10 (Round 113 시작, Round 112 완료)
> **Maintained by**: progress-keeper + 매 turn 의 작업자

본 문서는 [`CLAUDE.md`](../CLAUDE.md) 의 "현재 상태" 섹션을 보강하는 trackable plan. 전체 그림 + 진행 위치 + 다음 step 을 한 번에.

---

## 🎯 현재 위치 (2026-05-10)

**Phase 0 demo → Phase 1 베타 전환 중**.

3 트랙 동시 진행:
- 🔧 **Backend (Cloud Run)** — 인프라 코드 완료 (Round 111), 사용자 GCP 셋업 대기
- 📱 **Mobile native (EAS)** — 인프라 코드 완료 (Round 112), 사용자 Apple/Google 가입 대기
- 🏥 **회진 모드 (활동 모드)** — research + design agent 동시 진행 중 (Round 113)

---

## 📊 5 트랙 진행 매트릭스

| 트랙 | Phase 0 | Phase 1 | 현재 상태 | 다음 step |
|---|---|---|---|---|
| **Frontend Web** | ✅ Cloudflare Pages 배포 | + custom domain `guideone.app` | Round 110c stable | Phase 1 시 custom domain |
| **Frontend Mobile (native)** | ⏳ EAS infra ready (R112) | TestFlight + Play Internal | code 0% diff, infra 100% | 사용자 Apple ($99) + Google ($25) 가입 |
| **Backend API** | ⏳ Cloud Run infra ready (R111) | + Secret Manager + custom domain | code ready, GCP 미연결 | 사용자 GCP 프로젝트 + WIF 셋업 |
| **DB (Supabase)** | (미연결) | Supabase Postgres + RLS | 미시작 | Backend 연결 후 |
| **AI (Anthropic + OpenAI)** | (미연결) | Claude Sonnet/Haiku + embed | 미시작 | Backend 연결 후 |

---

## 🚦 즉시 사용자 작업 (외부 의존성)

**병렬로 가능 — 모두 동시 시작 추천**:

### 🟢 Track A: Backend (GCP Cloud Run) — ~30분 작업, 결과 즉시
가이드: [`docs/DEPLOY_CLOUD_RUN.md`](./DEPLOY_CLOUD_RUN.md)
1. GCP 프로젝트 생성 + 결제 계정 (5분, 카드만)
2. gcloud CLI 인증 (3분)
3. 셋업 명령 일괄 (10분, 모두 복사 가능 명령)
4. GitHub Secrets + Variables (3분)
5. main 빈 commit push → 첫 deploy (~5분)

→ 완료 시 backend URL 알려주면 자동으로 `EXPO_PUBLIC_API_URL` 등록 + frontend rebuild.

### 🟡 Track B: Mobile native (EAS + Apple/Google) — 1-3일 본인인증
가이드: [`docs/DEPLOY_MOBILE.md`](./DEPLOY_MOBILE.md)
1. Expo 계정 가입 (1분, 무료)
2. **Apple Developer 가입 신청** ($99/년, 1-3일 본인인증) — **빨리 시작할수록 좋음**
3. **Play Console 가입 신청** ($25 일회, ~1일)
4. EAS init + project link
5. 계정 활성화 후: App Store Connect / Play Console 앱 생성

→ 인증 완료 후 첫 native 빌드.

### 🟣 Track C: 데이터/콘텐츠 검수
- `policies/privacy-policy-ko.md` 변호사 자문 (별도)
- `content/samples/stemi-card.json` 의학 reviewer sign-off (별도)

---

## 🔨 Round-by-round (최근 5 round)

| Round | 날짜 | Track | 상태 | 결과 |
|---|---|---|---|---|
| 110/110b/110c | 2026-05-09/10 | infra | ✅ shipped | Production deploy 복구 (Metro watchFolders + wrangler ASCII), Vercel 정리 |
| 111 | 2026-05-10 | backend | ✅ infra ready | GCP Cloud Run 워크플로우 + WIF + 사용자 가이드 |
| 112 | 2026-05-10 | mobile | ✅ infra ready | EAS Build app.json + eas.json + workflow + store metadata 초안 |
| 113a | 2026-05-10 | rounds-mode research | ✅ shipped | `ROUNDS_MODE_RESEARCH.md` 860 lines |
| 113b | 2026-05-10 | rounds-mode design | ✅ shipped | `ROUNDS_MODE_DESIGN.md` 1691 lines, 8 화면 + 17 컴포넌트 spec |
| 114 | 2026-05-10 | rounds-mode implement | ✅ shipped | 27 새 파일, 4609 lines, 121 새 tests, 2129/2129 passing, F250 grep ✓ |
| 114-audit | 2026-05-10 | rounds-mode audit | ⚠️ fix-first | 통합 6 P0 + 4 H + 6 M findings |
| 115 | 2026-05-10 | rounds-mode hardening | ✅ shipped | 6 P0 모두 close: cleanup wire-up + diagnosis PHI + aliasGuard 100 성씨 + secureStorage + SAFE_PHRASES fix + F350 glob. 2248/2248 tests (+119), expo export ✓ |
| (current) | 2026-05-10 | Alt 앱 research | ✅ done — pending user confirm | `ALT_APP_REFERENCE.md` 434 lines. Top candidate: 알렌의 서재 (Allen) ~40%. P0 features = 검색 highlight / PDF 필기 / 임상 vignette quiz |
| (next) | TBD | Alt-inspired implement | 🟡 awaiting user | Round 116 — 알렌의 서재 confirm 후 P0-1 / P0-3 design + implement. PDF 필기 (P0-2) 는 저작권 우회 (사용자 본인 PDF 만) |
| (later) | TBD | rounds-mode polish | 🟡 pending | Round 117+ — Voice memo, bottom-sheet, stats screen, mode-switcher organism, P1 audit fix (RRN/phone, idle resume hook) |

### Round 115 핵심 (audit close)

**6 P0 모두 close**:
1. ✅ PIPA §23 30일 hard-purge 호출 — `_layout.tsx` 의 `useRoundsStore.persist.onFinishHydration()` 사용
2. ✅ diagnosis 필드 PHI 가드 — `addPatient` 의 diagnosis 도 `isPhiSafeAlias` + `redactPhi`
3. ✅ aliasGuard 100+ 성씨 explicit list + romanized + masking. **43 PHI reject + 45 safe accept**
4. ✅ AsyncStorage → secureStorage (expo-secure-store on native, IndexedDB+AES-GCM on web)
5. ✅ SAFE_PHRASES 자기모순 해소 — KOREAN_NAME_RE `{2,3}` 좁힘. 18개 SAFE 모두 `isPhiSafeAlias` 통과
6. ✅ F350 ESLint 4룰 — `app/rounds/**`, `src/features/rounds/**`, 12 UI glob 추가

**검증**:
- Jest: **2248/2248 passing** (baseline 2129, +119 new)
- TypeScript strict: 0 error in rounds files
- F250 grep: 0 action verbs
- ESLint F350: active on rounds (`--print-config` 검증)
- expo export --platform web: ✓

**Deferred (Round 116+)**:
- P1-2: 심/자/주 single-char surnames (의학 용어 false positive 회피로 deliberate exclusion)
- P1-3: dashed-less RRN/phone reject (현재 `9001011234567`, `01012345678` 통과)
- P1-7: endSession undo UX (이미 completed 상태일 때 cancel 무의미)
- P1-9: expireIdleSessions on AppState foreground resume hook
- privacy-policy-ko.md §민감정보 (변호사 자문 별도)

### Round 114 audit 핵심 발견

**🔴 P0 차단 (6개) — Round 115 에서 fix**:

| # | Severity | 영역 | 파일 |
|---|---|---|---|
| 1 | 🔴 critical | 30일 PIPA auto-purge 미호출 | `mobile/app/_layout.tsx` (1줄 추가) |
| 2 | 🔴 critical | diagnosis 필드 PHI 가드 0 | `mobile/src/features/rounds/store.ts:155,236` |
| 3 | 🔴 critical | aliasGuard false negative 57% (47/27 통과) | `mobile/src/features/rounds/aliasGuard.ts:40` |
| 4 | 🔴 critical | AsyncStorage 평문 → secureStorage 교체 | `mobile/src/features/rounds/store.ts:360` |
| 5 | ⚠️ ux-fatal | SAFE_PHRASES vs aliasGuard 자기모순 ("안정" 등 3개 reject) | `aliasGuard.ts` regex 조정 |
| 6 | ⚠️ governance | F350 ESLint 4룰 rounds 디렉토리 미적용 | `mobile/eslint.config.js:28-85` |

**🟡 H/M (Round 116 또는 Phase 1)**:
- H2: KSN/KDA 가이드라인 URL 일부 404 (link rot, 콘텐츠 fix)
- H3: patient `[id]` deep-link 노출 — auth 가드 0 (Phase 1, backend 후)
- C5: 시계 조작 (NTP/backend 시간, Phase 1)
- C6: LONG_HANGUL_RE 7자 false positive (간단 fix)

자세한 내용:
- [`docs/research/ROUND_114_SECURITY_AUDIT.md`](./research/ROUND_114_SECURITY_AUDIT.md) (624 lines, security-auditor)
- [`docs/research/ROUND_114_REVIEW.md`](./research/ROUND_114_REVIEW.md) (228 lines, code-reviewer)

### Phase 0 데모 운영 가드 (Round 115 fix 전)

audit 결과 fix-first 이지만 **현재 prod 가 위험한 건 아님** — 둘 다 audit 가 명시: "Phase 0 데모 한정 OK, 실 환자 데이터 미입력 가정 시 demo 한정 ship 가능". 현재 사용자 = 의대생/전공의 본인 학습 용도, PHI 입력 안 함.

단 신뢰 ↑ 위해 critical 6개 빠른 fix 권장 (~1시간).

### Round 113a 핵심 결정 (research)

회진 모드 spec 의 핵심 design decisions (mobile-dev 가 따라야 함):

1. **Lifecycle**: 회진 세션 90분 timeout, 24시간 후 auto-delete (PIPA + SaMD 안전).
2. **PHI 가드**: 환자 카드 = 침상번호 + 초성 1자 + 진단 hashtag 만 (alias-only).
3. **Layout**: portrait, thumb-zone FAB, 검색바 하단 floating.
4. **Post-rounds task tray**: 회진 후 task 추적 = 인턴 페르소나의 #1 가치 (retention engine).
5. **KakaoTalk 통합 X**: 의도적 분리 (카톡=사회적, GuideOne=임상).
6. **한국 특화 3 feature**: cheat sheet (간단 lookup) + Q&A prep (회진 발표 도움) + task tray.

자세한 내용: [`docs/research/ROUNDS_MODE_RESEARCH.md`](./research/ROUNDS_MODE_RESEARCH.md).

전체 round 트레일은 [`claude-progress.txt`](../claude-progress.txt) 참조.

---

## 🧩 시스템 아키텍처 (현재 vs target)

### 현재 (Phase 0, 2026-05-10)
```
사용자 ─┬─ web browser ─→ Cloudflare CDN → CF Pages (mobile web bundle)
        ├─ iOS         ─→ ⏳ App Store (미설정)
        ├─ Android     ─→ ⏳ Play Store (미설정)
        └─ 카톡         ─→ ⏳ Kakao i OB (미설정)

CF Pages → 자체 동작 (offline data, 인덱스 JSON 번들 inline)
        ↓ ⏳ "Backend OFF" 배지 — Cloud Run 셋업 후 해결
        ↓
        Backend FastAPI (⏳ 미배포, GCP Cloud Run Seoul 예정)
        ├─ Supabase Postgres (⏳)
        ├─ Upstash Redis (⏳)
        ├─ Anthropic + OpenAI (⏳)
        └─ HIRA / DUR / 식약처 / PubMed (⏳)
```

### Phase 1 target (~5월 중순)
```
사용자 ─┬─ web (guideone.app) ─→ CF Pages
        ├─ iOS (TestFlight)    ─→ EAS Build
        ├─ Android (Play Int.) ─→ EAS Build
        └─ 카톡                  ─→ Kakao i OB → backend webhook

       Backend api.guideone.app (Cloud Run Seoul, custom domain)
        ├─ Supabase Postgres + pgvector (Seoul region)
        ├─ Upstash Redis (Seoul edge)
        ├─ Claude Sonnet/Haiku + OpenAI embed
        └─ External (HIRA/DUR/식약처/PubMed) cron sync
```

자세한 다이어그램 + platform 비교: 채팅 history 의 "Part 2 — 시스템 다이어그램".

---

## 🎨 모드 시스템 (Round 108 + 113)

GuideOne 의 mode system 은 **2-차원 직교 (orthogonal)**:

### 차원 1: Role 모드 (Round 108) — 누구
| Mode | 페르소나 | 홈 화면 차이 |
|---|---|---|
| 실습생 | 본과3/4 | 학습 중심, KMLE 모의고사 |
| 인턴 | PGY-1 | rotation 지원 (ER/IM/Sx) |
| 레지던트 | R1-R4 | 분과별 daily flow |
| 교수님 | 펠로우/스태프 | teaching + 진료 plan |
| 연구자 | 임상/기초/통계 | PubMed + IRB + evidence |

### 차원 2: Activity 모드 (Round 113) — 무엇 하는 중
| Mode | 시나리오 | 상태 |
|---|---|---|
| **회진** (Rounds) | 입원 환자 회진 | ✅ design 완료 (R113), 🔵 implement 중 (R114) |
| 외래 (Outpatient) | 외래 환자 진료 | ⏳ Phase 1+ |
| 응급 (ER) | 응급실 환자 trauma/triage | ⏳ Phase 1+ |
| 학습 (Study) | 강의/시험 준비 | ⏳ Phase 1+ |
| (default) 자유 모드 | 모드 안 잡힘 | 항상 사용 가능 |

**진짜 모델 = 3-축**: ROLE (5) × DEPARTMENT (9) × ACTIVITY MODE (4). 기존 9 dept × 5 role 과 100% backward-compatible. 세 차원 모두 개별 toggle 가능.

**조합**: R1 내과 + 회진 모드 = "내과 R1 회진" UX.
- Role 이 home + 알림 우선순위 결정
- Department 가 default content slice
- Activity 가 화면 mode + 빠른 단축키 결정
- 모두 동시 active 가능

### 회진 모드 5 핵심 결정 (Round 113 design)

1. **진입**: 홈 화면 큰 CTA + 모드 스위처 "활동 모드" 섹션 + 음성 명령
2. **데이터**: RoundsSession + RoundsPatient + RoundsLookup — device-local, PHI 0, 30일 auto-purge
3. **환자 식별**: alias 만 (침대번호 + 초성 1자 + 진단 hashtag) — 이름/MRN/생년월일 X
4. **가이드라인**: 진단 → top 3 자동 surfacing. 본문 0 byte, 딥링크만
5. **종료**: explicit "회진 종료" 버튼 필수. 종료 시 summary + 30초 undo

자세한 spec: [`docs/research/ROUNDS_MODE_DESIGN.md`](./research/ROUNDS_MODE_DESIGN.md) (1691 lines).
배경 + 페르소나: [`docs/research/ROUNDS_MODE_RESEARCH.md`](./research/ROUNDS_MODE_RESEARCH.md) (860 lines).

---

## 📜 무조건 적용 Rules (CLAUDE.md 의 Rule A/B/C)

매 turn 마다 자동 적용:

- **Rule A**: research + design + build agent 무조건 병렬. 단일 sequential X.
- **Rule B**: 신규 user-facing feature 는 페르소나 5+ 명 daily-life impact 검증.
- **Rule C**: F250 (recommendationKo: never) + F350 (ESLint 4 룰) + F120 (DisclaimerFooter) + 가이드라인 본문 0 byte.

자세한 내용은 [`CLAUDE.md`](../CLAUDE.md) 의 "🛡️ 무조건 적용 Rules" 섹션.

---

## 📋 Living TODO (Phase 0 + Phase 1)

### 🔥 P0 — 지금 차단 항목
- [x] 회진 모드 design (Round 113) — 산출 2551 lines
- [x] 회진 모드 implement (Round 114) — 27 파일, 121 tests
- [x] 회진 모드 audit (Round 114-audit) — security 🔴 + code-review ⚠️
- [x] 회진 모드 hardening (Round 115) — 6 P0 close, 2248 tests
- [x] Alt 앱 research — Allen ~40%, P0 features 3개
- [ ] Alt 앱 user confirm + Round 116 design + implement
- [ ] Backend 첫 deploy (사용자 GCP 셋업 후)
- [ ] Mobile 첫 native build (사용자 Apple/Google 가입 후)

### 🟡 P1 — Phase 0 마무리
- [ ] Privacy Policy URL public 호스팅 (`guideone.pages.dev/policies/privacy`)
- [ ] DisclaimerFooter (F120) 누락 화면 audit
- [ ] 한국어 + 영어 i18n 보강
- [ ] Sentry DSN 등록 (frontend + backend)
- [ ] Onboarding 의 PHI 입력 금지 안내 강화

### 🟢 P2 — Phase 1 베타
- [ ] Supabase Auth (이메일 + Apple SSO)
- [ ] Supabase Postgres + pgvector 스키마 + RLS
- [ ] Anthropic + OpenAI key + Secret Manager
- [ ] HIRA OpenAPI ingest cron
- [ ] DUR API 약물 상호작용 ingest
- [ ] Kakao i Open Builder skill webhook
- [ ] Custom domain (`guideone.app` + `api.guideone.app`)
- [ ] App Store + Play Store 정식 출시

### 🔵 P3 — Phase 2 진화
- [ ] 외래/응급/학습 활동 모드
- [ ] EMR vendor (BESTCare/CIS) 연동
- [ ] 음성 입력 (voice memo) 베타
- [ ] AI summary (Claude Sonnet)
- [ ] 의료 reviewer sign-off workflow
- [ ] 분기별 가이드라인 갱신 cron

---

## 🚪 Exit gates (Phase 1 → Phase 2 전환)

각 항목 통과해야 Phase 2 진입:
- [ ] 베타 사용자 50명, daily active ≥ 30%
- [ ] Crash-free rate ≥ 99.5% (Sentry)
- [ ] 가이드라인 lookup latency p50 < 1s, p95 < 3s
- [ ] App Store + Play Store 통과 (rejection 0)
- [ ] 의료 reviewer 5명 sign-off ≥ 80% 카드
- [ ] 변호사 자문 (Privacy + Medical disclaimer + ToS) sign-off
- [ ] 식약처 SaMD 회피 confirmed (자체 검토 + 변호사)

---

## 🔁 Trigger — master plan 갱신 시점

- 매 round 끝 (✅ / ⏳ marker 갱신)
- 새 트랙 시작 시 (라벨 추가)
- Phase 전환 시 (Phase 0→1, 1→2)
- 외부 의존성 unlock 시 (Apple Developer 활성, GCP credit, 등)

---

*다음 갱신 트리거: 회진 모드 design + research agent 완료 (예상 ~15분 후).*
