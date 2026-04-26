# GuideOne — 첫 빌드 슬라이스 디자인 (STEMI Vertical Slice)

> **상태**: Approved by Darren, 2026-04-26.
> **출처**: brainstorming session. PRD v0 / ARCHITECTURE v0 / DESIGN v0 / features.json v0 / content samples 기반.
> **목표**: 외부 서비스 (Supabase, Anthropic, OpenAI, Kakao) 등록 전, runnable Expo 앱으로 STEMI 한 케이스 end-to-end 데모.
> **다음 단계**: `superpowers:writing-plans` 스킬로 step-by-step 구현 plan 작성.

---

## 1. 결정 요약

| 결정 항목 | 합성안 | 출처 |
|---|---|---|
| 빌드 슬라이스 모양 | A (STEMI vertical) **+ B (견고한 foundation) + C (repository pattern)** | Q1 |
| 인증 | i (guest first) **+ ii (mock Auth UI)** | Q2 |
| 검색 엔진 | γ (minisearch + synonym dict) **+ β (fuzzy) + α (prefix fallback)** | Q3 |
| 화면 범위 | Y (8화면) **+ Z 의 Wells score 1개 + Auth mock UI** = 9화면 + placeholder routes | Q4 |

---

## 2. 아키텍처

### 2.1 폴더 구조

```
0 Guideone/
├─ mobile/                    ← 첫 슬라이스 작업 영역
│  ├─ app/                    expo-router (파일이 라우트)
│  │  ├─ _layout.tsx          providers, theme, i18n
│  │  ├─ index.tsx            진입 가드 (onboarded? → tabs : onboarding)
│  │  ├─ onboarding.tsx
│  │  ├─ auth.tsx             mock auth
│  │  ├─ (tabs)/
│  │  │  ├─ _layout.tsx       TabBar
│  │  │  ├─ index.tsx         Home
│  │  │  ├─ search.tsx
│  │  │  ├─ scores.tsx
│  │  │  ├─ bookmarks.tsx
│  │  │  └─ profile.tsx
│  │  ├─ cards/[id].tsx
│  │  ├─ insurance/[code].tsx
│  │  ├─ scores/[code].tsx
│  │  └─ legal/[type].tsx
│  ├─ src/
│  │  ├─ ui/                  atoms / molecules / organisms
│  │  ├─ features/            screen-specific business logic
│  │  ├─ data/                Repository pattern + seed
│  │  │  ├─ repos/            (interfaces)
│  │  │  ├─ repos/local/      (LocalJsonRepo, LocalSqliteRepo)
│  │  │  └─ seed/             (content/samples 의 정규화 import)
│  │  ├─ i18n/                (ko/en JSON, i18next)
│  │  ├─ stores/              (zustand: auth, settings, onboarding)
│  │  ├─ theme/               (디자인 토큰 → tailwind config)
│  │  └─ lib/                 (date, deepLink, demoBadge)
│  ├─ tests/                  jest + RTL
│  ├─ tailwind.config.ts
│  ├─ app.json (expo)
│  ├─ package.json
│  └─ tsconfig.json (strict)
├─ backend/                   scaffold + /health 만 (deferred)
├─ content/                   기존 samples 그대로 사용
└─ docs/plans/                이 문서
```

### 2.2 Repository pattern (백엔드 swap point)

```ts
// src/data/repos/GuidelineRepo.ts
export interface GuidelineRepo {
  getById(id: string): Promise<GuidelineWithCards | null>;
  getCardById(cardId: string): Promise<CardWithGuideline | null>;
  list(): Promise<GuidelineSummary[]>;
}

// src/data/repos/local/LocalJsonGuidelineRepo.ts
import stemi from '@/data/seed/stemi-card.json';
export class LocalJsonGuidelineRepo implements GuidelineRepo { ... }

// 시험 후 추가 (지금 X):
// HttpGuidelineRepo implements GuidelineRepo
```

화면은 `useGuideline(id)` hook 으로만 접근. RepoProvider 의 한 줄 swap 으로 백엔드 이전.

### 2.3 State 분담

| 데이터 | 저장소 | 영속화 | 시험 후 |
|---|---|---|---|
| Auth (mock) | zustand + secure-store | ✅ | SupabaseAuthAdapter |
| Settings (lang, theme, fontScale) | zustand + AsyncStorage | ✅ | + `/me` PATCH |
| Onboarding state | zustand + AsyncStorage | ✅ | + 서버 disclaimer_accepted_at |
| Cards / Insurance (read seed) | TanStack Query (cache) | ❌ | HTTP repo 로 swap |
| Bookmarks / Notes / view_history | expo-sqlite + Drizzle | ✅ | + pending_sync 백엔드 큐 |
| Search index | minisearch (메모리) | ❌ | pgvector (synonym dict 는 자산으로 이전) |

### 2.4 디자인 토큰

DESIGN.md §2 의 colors / fontFamily / fontSize / spacing / radius 를 `tailwind.config.ts` 에 그대로 매핑. NativeWind v4 dark mode native.

권고 등급 helper:
```ts
recBadge('Class I')  // → { color: rec.classI, icon: 'check', label: '권고' }
```

### 2.5 DEMO 배지 + 면책 가드

- `<DemoBadge>`: 헤더 우상단, "DEMO · 로컬" 작은 배지. `__DEV__ || EXPO_PUBLIC_DEMO_MODE` 일 때만.
- `<DisclaimerFooter>`: 모든 카드/보험/스코어 detail 강제. 자동화 3중 가드 (§4 참조).

---

## 3. 화면 9개 spec

| # | 화면 | route | features | 신규 컴포넌트 |
|---|---|---|---|---|
| S1 | Onboarding | `/onboarding` | F004, F005, F092, F121 | Modal, Checkbox, SegmentPicker, LangToggle |
| S2 | Home | `/(tabs)/` | (gateway) | SearchBar★, QuickEntryGrid★, RecentCardsList★, DemoBadge★ |
| S3 | Search results | `/(tabs)/search` | F010, F011, F012, F013 | FilterRow★, GuidelineCardPreview★, InsuranceCardPreview★ |
| S4 | Card detail | `/cards/[id]` | F020, F021, F022, F023, F120 | GuidelineCardDetail★, AlgorithmStep★, DecisionTree★, DrugList★ |
| S5 | Insurance card | `/insurance/[code]` | F040, F041, F042, F120 | InsuranceCardDetail★, CopayTable★, RenewalWarningBadge★ |
| S6 | Bookmarks | `/(tabs)/bookmarks` | F050, F051, F060 | BookmarkList★, EmptyState★ |
| S7 | Profile | `/(tabs)/profile` | F005, F100, F101, F102 | ProfileHeader★, SettingRow★, ThemeToggle★, FontSizeSlider★ |
| S8 | Auth (mock) | `/auth` | F001/F002/F003 (placeholder pass) | AuthForm★, SocialButton★, DemoModeBanner★ |
| S9 | Legal | `/legal/[type]` | F121 | MarkdownView★, MetaLine★ |
| S10 | Score detail (Wells DVT) | `/scores/wells-dvt` | F031 (1개만) | ScoreCalculator★ (Wells 전용 우선), ScoreInputRow★, ScoreResult★ |

**Score list 화면**: `(tabs)/scores` 에서 Wells 만 진짜, 나머지 ghost item.

**Placeholder routes** (탭 진입은 가능, 본문 "준비 중"): Learn (학생 segment 만), Alerts, Data export.

### 3.1 STEMI 콘텐츠 → section render 매핑

| stemi-card.json 의 card | body section.type | 사용 컴포넌트 |
|---|---|---|
| card_stemi_dx | criteria_list + note | `<CriteriaList>` + `<Note>` |
| card_stemi_initial_tx | algorithm | `<AlgorithmStep>` × 4 |
| card_stemi_reperfusion | decision_tree | `<DecisionTree>` |
| card_stemi_post_reperfusion | drug_list | `<DrugList>` (탭 → 보험) |
| card_stemi_caution | warning_list | `<WarningList>` |

→ 5개 section render 함수만 만들면 STEMI 5장 전부 그려짐.

### 3.2 컴포넌트 인벤토리 (★ = 신규 작성, 16개)

- **Atoms**: Button★, Input, Badge, Icon (lucide), Spinner, Divider, Tag, Checkbox
- **Molecules**: SearchBar★, RecBadge★, InsuranceBadge★, FilterRow★, GuidelineCardPreview★, InsuranceCardPreview★, BookmarkButton, LangToggle, DisclaimerFooter★, DemoBadge★
- **Organisms**: TabBar (expo-router), GuidelineCardDetail★, AlgorithmStep★, DecisionTree★, InsuranceCardDetail★, ScoreCalculator★, EmptyState★, LoadingSkeleton

---

## 4. Data flow

### 4.1 부팅 시퀀스
1. Providers mount (QueryClient, I18n, Theme, Repo)
2. Stores rehydrate (auth, settings, onboarding)
3. SearchIndex.build() — minisearch + synonym dict (~20ms)
4. SQLite migration check (Drizzle)
5. `app/index.tsx` 가드: onboardedAt null → /onboarding else /(tabs)

### 4.2 검색 흐름
```
입력 (debounce 200ms, useDeferredValue)
  → SearchRepo.search({ q, lang, filters })
  → tokenize + synonym expand (양방향: ko↔en)
  → minisearch:
      len < 3 → prefix only
      len ≥ 3 → fuzzy 0.2 + prefix
      boost: title 3x, body 1x
  → top 30, filter (society, doc_type)
  → SQLite insert search_history (clicked 시)
```

### 4.3 Card detail flow
- `useQuery(['card', id])` → repo → seed JSON
- sections.map → renderSection (discriminated union dispatch)
- DrugChip tap → `router.push('/insurance/' + kdc_code)`
- BookmarkButton — optimistic UI, SQLite 영속

### 4.4 보험 카드 갱신 경고
- `daysSinceReview = today - notice_date`
- 90+ 노랑, 180+ 빨강 (F042 acceptance)
- sample data 의 `notice_date "2024-Q1"` → ISO 날짜 augment 필요 (구현 plan 에 작업 항목)

### 4.5 Wells DVT score
- 9 inputs (Radio), Zod schema, 즉시 점수 갱신
- 0이하 low(5%) / 1-2 medium(17%) / 3+ high(53%)

---

## 5. Error handling

| 상황 | 처리 |
|---|---|
| 카드 id 없음 | ErrorState + "검색으로 이동" |
| seed JSON parse 실패 | dev: 빨간 오버레이; prod: Sentry breadcrumb (mock) + EmptyState |
| SQLite migration 실패 | DB reset prompt (DEMO 안전) |
| 검색 0건 | EmptyState + 추천 키워드 chip |
| Bookmark 실패 | rollback + toast |
| Score Zod invalid | field-level error helper |

ErrorBoundary: 화면 단위.

---

## 6. i18n
- ko 기본, en 토글. `i18next.changeLanguage` 즉시 반영.
- 카드/보험 본문은 `body_ko`/`body_en` 직접 참조.
- 보험 카드는 ko only (PRD §6.5).

---

## 7. Testing
- **Unit (~25)**: searchEngine (synonym, fuzzy, prefix), Wells DVT formula, recBadge mapper, repo contract
- **Component (~15)**: RecBadge, GuidelineCardPreview, DisclaimerFooter, AlgorithmStep
- **Integration (~5)**: 검색→카드, cross-link, bookmark toggle, onboarding gate
- **E2E**: 시험 후 Maestro/Detox. 첫 슬라이스는 사람 iOS Sim 검증.

**우선순위**: searchEngine (F010), DisclaimerFooter (F120 절대), bookmarkRepo.

---

## 8. Compliance gates

F120 / F121 자동화 3중 가드:
1. ESLint custom rule — detail screen 에 `<DisclaimerFooter>` import 누락 시 build error
2. Jest snapshot — 5 detail 화면 first render 에 disclaimer 포함
3. CI gate — PR 차단 (시험 후 GitHub Actions)

---

## 9. 첫 슬라이스에 의도적으로 안 만드는 것

- 네트워크 호출 (HTTP 클라이언트 없음, RepoProvider 가 항상 Local)
- 푸시 알림, Anki export, 카카오 봇, nightly sync
- 면허 검증 (Phase 3)
- vector embedding (minisearch 가 자리 차지)
- 30 score (Wells 1개만)
- E2E 자동화

---

## 10. 시험 후 이전 비용 (낮은 순)

| 자산 | 이전 비용 |
|---|---|
| 디자인 토큰, 컴포넌트, 화면 | 0 — 그대로 |
| Repository interface | 0 — `Local → Http` 한 줄 |
| 동의어 dict | 0 — JSON 그대로 백엔드 import |
| Drizzle SQLite schema | 낮음 — Postgres schema 와 거의 동형 |
| Mock authStore | 낮음 — `SupabaseAuthAdapter` 로 교체 |
| 화면별 비즈니스 로직 (features/) | 0 — repo 통해 데이터만 받으므로 |
| ESLint + Jest 가드 | 0 — 그대로 유효 |

---

## 11. 다음 단계

1. ✅ Design doc 저장 + commit (이 문서)
2. → `superpowers:writing-plans` 스킬로 step-by-step 구현 plan 작성
3. → 구현 시작 (subagent-driven-development 또는 직접 진행)

---

## Appendix A — Q&A 결정 로그

- **Q1 (슬라이스 모양)**: A core + B foundation + C repository pattern. 이유: vertical 데모 가치 + 미래 백엔드 swap 시 0-수정.
- **Q2 (Auth)**: i guest first + ii mock UI. Onboarding 에서 segment 받고 guest 로 진입, Profile→Auth 는 mock 흐름. DEMO 배지로 착각 방지.
- **Q3 (검색)**: γ minisearch + 동의어 dict (synonym 양방향) + β fuzzy(0.2, len≥3) + α prefix(len<3). 동의어 dict ~30개 (STEMI 슬라이스용 시드).
- **Q4 (화면)**: Y 8화면 + Z 의 Wells DVT 1개 + Auth mock UI = 9개. Placeholder route 5개.

## Appendix B — 시험 후 마이그레이션 체크리스트 (참고)

1. Apple Developer / Google Play / Supabase / Fly.io / Anthropic / OpenAI / Sentry / Kakao 등록
2. `mobile/.env` 채우기 (EXPO_PUBLIC_API_URL, SUPABASE_URL, ...)
3. `RepoProvider` 의 Local* → Http* 교체
4. `authStore` 를 SupabaseAuthAdapter 로 교체
5. 동의어 dict 를 백엔드 SearchService 로 이전
6. Drizzle SQLite schema → Postgres + pgvector 마이그레이션
7. EAS Build 첫 빌드 (TestFlight + Play Internal)
