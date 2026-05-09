# Sprint 3 Plan — UX Polish + Engagement + Korean Localization

> **목적**: 4개 신규 리서치 (UX_BEST_PATTERNS / KOREAN_SUPERAPP / CONSUMER_HEALTH_APPS / DESIGN_SYSTEM) 의 발견을 단일 sprint plan 으로 통합. Sprint 0-2A (13 features) 위에 쌓는 **premium feel + 한국 사용자 fit + SaMD-safe engagement** layer.
> **작성일**: 2026-05-08
> **연관**: [`UX_BEST_PATTERNS.md`](UX_BEST_PATTERNS.md) · [`KOREAN_SUPERAPP.md`](KOREAN_SUPERAPP.md) · [`CONSUMER_HEALTH_APPS.md`](CONSUMER_HEALTH_APPS.md) · [`DESIGN_SYSTEM.md`](DESIGN_SYSTEM.md)

---

## 1. Convergence — 4 리포트가 동시에 가리키는 곳

### 1.1 공통 패턴 (foundational)

| 패턴 | UX | Korean | Consumer | Design | 결론 |
|---|---|---|---|---|---|
| **Single primary action** | Linear keyboard-first | Toss 1탭 거대 CTA | Apple ring closure | shadcn primary CTA | **즉시 P0** |
| **Streak / consistency** | Anki/FSRS upgrade | 출석체크 친근 톤 | Duolingo streak +60% DAU | — | **즉시 P0** |
| **Color tokens + dark mode** | Notion blocks | — | Apple Health rings | Material 3 / shadcn | **foundational** |
| **Hyper-local social** | Linear personal mode | 당근 6km | Strava segments | — | **분과/의국 leaderboard** |
| **Friendly tone (격려만)** | — | 배민/카카오뱅크 | Duolingo mascot | — | **닥터원 캐릭터 limited zone** |

### 1.2 즉시 적용 가능한 명확한 신호

- **Pretendard Variable** = 정부 표준 폰트 (2024-04부터) — 즉시 적용
- **NativeWind v4 `@theme` directive** = 단일 token 시스템 — 1주 마이그레이션 = 39 컴포넌트 자동 premium
- **Cmd+K Universal Search** = 한국 의료앱 부재 = 차별화
- **G-key navigation** = 회진 중 손-안 보고 이동 = 1주 출시 가능
- **카카오톡 share intent** = 53.5M MAU 즉시 도달

---

## 2. Sprint 3 — 통합 우선순위 18 features

각 feature 점수: `Convergence × Korean fit × Build effort × User value × SaMD safety`. 굵은 글자 = 3+ 리포트 추천.

| # | ID | 기능 | I/E | Sprint | 출처 |
|---|---|---|---|---|---|
| 1 | **DS01** | **NativeWind `@theme` token system + Pretendard** | **3.8** | 3A | Design |
| 2 | **DS02** | **8 atom primitives (Button/Input/Badge/Pill/IconButton/Spinner/Divider/Switch)** | **3.5** | 3A | Design |
| 3 | **DS03** | 4-tier urgency 시각 시스템 통일 (color + icon) | 3.0 | 3A | Design + PG01 위에 |
| 4 | **DS04** | Apple spring-physics motion library (8 named) | 2.5 | 3B | Design |
| 5 | **DS05** | Notion-style 미니멀 empty states (5 variants) | 2.5 | 3A | Design |
| 6 | **UX01** | **G-key navigation (G C/G G/G M)** | **3.5** | 3A | UX |
| 7 | **UX02** | **Cmd+K Universal Search** | **3.0** | 3B | UX |
| 8 | UX03 | Magic Plus FAB (Things 3 위치별 캡처) | 2.5 | 3B | UX |
| 9 | UX04 | FSRS-4.5 → FSRS-5 algorithm upgrade | 3.0 | 3A | UX (round-76 위에) |
| 10 | UX05 | 30-min onboarding coaching (manual ops) | — | 3+ | UX (operations) |
| 11 | **KR01** | **Toss-style 1탭 거대 CTA + 보조 액션 격리** | **3.5** | 3A | Korean |
| 12 | **KR02** | **카카오톡 share intent (카드 임베드)** | **3.0** | 3B | Korean |
| 13 | KR03 | 학회 인증 pill + D-day 갱신 카운터 | 2.5 | 3B | Korean |
| 14 | KR04 | 친근 캐릭터 "닥터원" (격려/empty state 限定) | 2.0 | 3C | Korean |
| 15 | KR05 | 의국 도메인 인증 + 임상지수 36.5°C | 2.0 | 3C | Korean (HM01 위에) |
| 16 | **EN01** | **SR Streak + Freeze + 홈 widget** (+60% DAU) | **3.8** | 3A | Consumer |
| 17 | **EN02** | **Daily 5-min 가이드라인 curation** | **3.3** | 3A | Consumer |
| 18 | EN03 | Three-Ring Daily Visual (Apple Health) | 2.5 | 3B | Consumer |
| 19 | EN04 | Composite "학습 준비도" 0-100 (절대 "임상능력" X) | 2.5 | 3B | Consumer (SaMD critical) |
| 20 | EN05 | 의국·분과 hyper-local leaderboard (Strava segments) | 2.0 | 3C | Consumer |

**Sprint 3A (3주)**: DS01-03+05 + UX01 + UX04 + KR01 + EN01 + EN02 — **9 features, foundational + biggest wins**.
**Sprint 3B (3주)**: DS04 + UX02 + UX03 + KR02 + KR03 + EN03 + EN04 — **7 features, premium feel**.
**Sprint 3C (4주)**: KR04 + KR05 + EN05 — **3 features, brand layer**.

---

## 3. Sprint 3A 상세 명세 (3주, 즉시 시작)

### 3.1 DS01 — NativeWind `@theme` Token System + Pretendard

**Why now**: **Biggest unlock** — 1주 마이그레이션으로 39 컴포넌트 모두 dark mode + WCAG AAA + premium feel 통일.

**MVP scope**:
- `mobile/tokens.css` (신규) — 12 base tokens via NativeWind `@theme` directive
  - `--color-primary`, `--color-surface`, `--color-text-primary`, `--color-text-secondary`
  - `--color-success`, `--color-warning`, `--color-danger`
  - `--color-urgency-stat` (red), `--color-urgency-urgent` (orange), `--color-urgency-callback` (blue), `--color-urgency-fyi` (gray)
  - `--color-border`
- Dark mode auto via `@media (prefers-color-scheme: dark)` + NativeWind v4 native support
- **Pretendard Variable** font 추가 — `mobile/assets/fonts/PretendardVariable.ttf`
- `mobile/global.css` 갱신 — `font-family: 'Pretendard Variable'`
- 기존 hex literal 의 hard-coded 색상 → token 으로 substitute

**Acceptance**:
- 12 tokens 정의됨
- Dark mode 자동 동작 (시스템 설정 따름)
- Pretendard 폰트 한·영 혼용 시 정확히 렌더 (예: "Aspirin 162-325 mg" 한국어 옆 자연스러운 metric)
- 적어도 5 컴포넌트 hex → token 마이그레이션 (HospitalTimerBadge, UrgencySelector, BookmarkButton, DisclaimerFooter, PagingBanner)
- WCAG AA contrast 자동 검증

---

### 3.2 DS02 — 8 Atom Primitives

**Why now**: 35 molecules 가 ad-hoc TouchableOpacity 흩어짐. 일관성 위함.

**MVP scope**:
- `mobile/src/ui/atoms/`:
  - `Button.tsx` — variant: primary/secondary/ghost, size: sm/md/lg, loading state
  - `Input.tsx` — variant: text/textarea/number, error state, placeholder, icon left/right
  - `Badge.tsx` — variant: default/info/success/warning/danger
  - `Pill.tsx` — round, selectable, with icon
  - `IconButton.tsx` — circular, ghost/filled/outline
  - `Spinner.tsx` — sm/md/lg, with optional label
  - `Divider.tsx` — horizontal/vertical, label support
  - `Switch.tsx` — animated, accessible
- shadcn 컴포넌트 패턴 차용 (Radix → React Native 적용)
- 모두 NativeWind tokens 기반 (DS01 의존)

**Acceptance**:
- 8 atoms 모두 dark mode + variant + a11y 지원
- 기존 5 molecules 가 새 atoms 사용하도록 마이그레이션
- Storybook 또는 demo screen 으로 시각 검증
- F350 lint 통과

---

### 3.3 KR01 — Toss-style 1탭 거대 CTA

**Why now**: 한국 사용자는 화면당 1결정 기대. 홈 화면 redesign.

**MVP scope**:
- `mobile/app/(tabs)/index.tsx` UPDATE:
  - 상단 1/3: 거대 56-64dp 단일 primary CTA (department-aware)
    - ER: "지금 환자 보기" → /search
    - 학생: "오늘의 SR 카드" → /learn/sr
    - GP: "재진 체크리스트" → /checklist
    - 인턴: "응급 1-pager" → /search?cat=emergency
  - 중간 1/3: 어제 보던 카드 (이미 있음)
  - 하단 1/3: 4개 보조 액션 (빠른 진입 6 → 4 로 축소)
- 기존 6 빠른진입 → 4 (덜 복잡)

**Acceptance**:
- Department 별로 CTA 텍스트 + 목적지 다름
- 64dp 높이 + 화면 폭 - 32dp
- 1 탭 = 0.3 초 이내 navigation
- Visitor mode = "둘러보기" 단일 CTA

---

### 3.4 EN01 — SR Streak + Freeze + 위젯

**Why now**: Duolingo 위젯 alone +60% DAU 검증. SR 카드 (round-76) 위에 streak layer.

**MVP scope**:
- `mobile/src/stores/srCards.ts` UPDATE — streak state 추가
  - `currentStreak: number`, `longestStreak`, `freezeTokens: number` (max 2), `lastReviewedDate`
- `mobile/app/learn/sr.tsx` UPDATE — top bar 에 🔥 streak 표시 + freeze 사용 옵션
- 자정 cron-like check (앱 열 때): 어제 0개 review + freezeTokens > 0 → 1 token consume + streak 유지
- 0 review + 0 token → streak reset (graceful 메시지: "괜찮아요, 다시 시작해요")
- 매주 일요일 freezeTokens += 1 (max 2)

**Acceptance**:
- streak 계산 정확 (timezone 처리 포함)
- freeze token 동작 (auto-consume on miss day)
- 친근 톤 reset 메시지
- F120 footer 유지

---

### 3.5 EN02 — Daily 5-min 가이드라인 Curation

**Why now**: Decision fatigue 제거 = #1 임상 reference 앱 이탈 원인.

**MVP scope**:
- `mobile/app/(tabs)/learn.tsx` UPDATE — "오늘의 가이드라인 5분" 카드 추가
- Random rotation: 665 가이드라인 중 무작위 1 chapter (deterministic per day)
- Fixed format: 학회명 + 가이드라인 제목 + § 제목 + 핵심 권고 1문장 + "전체 보기" 학회 사이트 deep-link
- "오늘 봤어요" 1탭 ack → SR card 자동 추가 (EDU02 활용)
- 매일 자정 rotation

**Acceptance**:
- 매일 다른 가이드라인 (deterministic — 같은 날 같은 결과)
- 5분 분량 체감 (글자 수 ~250 한국어)
- "오늘 봤어요" → SR 카드 1개 추가

---

### 3.6 UX01 — G-key Navigation

**Why now**: 1주 출시, 회진 손-안 보고 이동.

**MVP scope**:
- 데스크탑 (web 빌드): `g + c` Cards / `g + g` Guidelines / `g + m` My / `g + l` Learn / `g + p` Paging / `g + h` Home
- 모바일 (touch): bottom tab + 길게 누르기 disambiguation
- `mobile/src/lib/keyboardShortcuts.ts` (신규) — global key handler
- 첫 G 누르면 toast: "다음 키: c (cards), g (guidelines), m (my), l (learn), p (paging), h (home)"

**Acceptance**:
- 6 navigation 단축키 모두 동작
- 1초 안에 next-key 안 누르면 reset
- 데스크탑만 (모바일은 자연스럽게 disable)

---

### 3.7 UX04 — FSRS-4.5 → FSRS-5 Upgrade

**Why now**: FSRS-5 (Anki 23.10+) 가 같은 retention 에 review 횟수 ↓.

**MVP scope**:
- `mobile/src/features/sr/fsrs.ts` UPDATE — FSRS-5 weights 적용 (19 weights — 이미 round-76 에 있음)
- 알고리즘 차이: state transition 약간 다름 (forgetting curve 수식)
- Existing cards 마이그레이션: 그대로 동작 (FSRS-5 가 v4.5 로부터 graceful 호환)
- A/B test 없이 그냥 swap

**Acceptance**:
- 30-day retention sim 90% 유지 (round-76 baseline)
- 기존 시드 30 카드 그대로 동작
- 새 weights 명시 (참고: open-spaced-repetition/ts-fsrs 5.0+)

---

## 4. 새 Sprint 3 Features → features.json 추가

### 신규 ID 명명 규칙
- **DS = Design System** (DS01~DS05)
- **UX = UX Patterns** (UX01~UX05)
- **KR = Korean** (KR01~KR05)
- **EN = Engagement** (EN01~EN05)

총 20 신규 features → features.json 에 추가 예정 (Sprint 3 commit 시).

---

## 5. SaMD 가드 (Sprint 3 모든 features 적용)

- F350 ESLint 4 룰 자동 검증 (round-73)
- "임상 능력 / 정확도 / 진단 정확성" 같은 어구 어디에도 X
- 학습 metric (SR retention, 카드 사용 횟수) 만 사용
- 권고/처방/시행/투여 동사 X (compile time enforce)
- F120 면책 footer 모든 화면 유지

---

## 6. 다음 단계 (Sprint 3A 즉시 실행)

1. **2026-05-08 (오늘)**: 4 research files commit + features.json v3 갱신 (20 신규 features)
2. **2026-05-09**: build agent 위임 — DS01 + DS02 (foundational) 병렬 4주
3. **2026-05-12**: KR01 + UX01 + UX04 (1주짜리 quick wins) 병렬
4. **2026-05-15**: EN01 + EN02 시작
5. **2026-05-29**: Sprint 3A demo (9 features 검증)

---

*작성: orchestrator · 검토 예정: ui-ux-designer + product-manager · 다음 갱신: Sprint 3A demo 후*
