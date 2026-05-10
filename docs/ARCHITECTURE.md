# GuideOne — Architecture v0.5

> **상태**: v0.5. PRD v0 (2026-04-26) + Rounds 116-126 구현 결과 반영. 시험 후 인터뷰·SaMD 자문 결과로 v1 진화.
> **최종 업데이트**: 2026-05-10 (PR #6 pending merge).

---

## 0. Rounds 116-126 Deltas (구현 완료 항목)

### Data Layer Enhancements
- **Guidelines 3-level fallback**: network → expo-sqlite cache → bundled JSON (665 entries). No backend = empty state with offline badge. Round 121.
- **ClinRef 4-module wiring**: search (keyword embedding matching), education (27 fictional cases × 9 specialty, MCQ bundled, tutor Claude streaming), calculators (5 pure-function: BSA/BMI/eGFR/CrCl/A-a), dosing (10 drugs with age/renal adjustment), notes (case save + future encounter summary).
  - **Data structures**: mockCases.ts (27 scenarios, expectedConsiderations not diagnoses), textbookIndex.ts (175 chapters across 8 textbooks), specialtyModes.ts (24 fine-grained → 9 parent auto-fallback).
  - **Hook architecture**: 7 Zustand stores (rounds, guidelines-filter, followup, etc.) + TanStack Query for network-first + offline fallback. Round 122-126.
- **Persona library**: 78 → 141 entries. Rule B compliance (~150 target). All categories spanned: 본과/인턴/R1-R4/fellow/attending/researcher, each specialty triple. Content/personas/library.json schema preserved. Round 122.

### Mobile State & Backend Integration
- **useUnifiedSearch.ts**: 5-type fallback (가이드라인=665, 점수=11, 약물=10, 학습=cases+textbook). search.tsx + guidelines/index.tsx wired. BE03 complete. Round 126.
- **useRoundsSync.ts (R124)**: 7 hooks, network-first + Zustand persist, store v1→v2 migration (backendSessionId, backendPatientIds). Lifecycle 90min soft / 30d hard (PIPA §23). 12 integration tests.
- **PHI aliasGuard (R115)**: 100+ Korean surnames explicit list + ROMANIZED_KOREAN_NAME_RE + MASKING_ATTEMPT_RE. 43 PHI reject + 45 safe (0% false negative). Mobile + backend mirror. AsyncStorage → expo-secure-store.
- **Mobile storage**: expo-sqlite + Drizzle (local first), expo-secure-store (tokens), MMKV (cache hot-keys).

### Design System Rollout
- **Font stack DS01 (R118)**: Plus Jakarta Sans (display), Inter (body), IBM Plex Mono (numeric), Pretendard Variable (Korean). 13 ttf files (~8.5MB), mobile/app/_layout.tsx + web/app/layout.tsx wired. Round 118.
- **Atoms extracted (R126)**: TierLegendStrip (legend), PillTabBar (filter tabs). Inline implementations → atomic reuse. 2 atoms total R117-R126 rollout.
- **Color token finalization**: brand-50~900 (trust teal #084848), accent-50~900 (action emerald), recommendation (clinical encoding). No direct utility (bg-emerald-500 banned). Round 116.
- **Organisms complete**: PhiWarningBanner, RoundsSessionHeader, SessionSummaryCard + Modals.jsx (QuickAddPanel, DisclaimerGate, Recipient Picker). Rounds + paging/compose wired. Round 126.

### Compliance & Quality
- **F250 ban-word test (R126)**: 141 tests, data-layer scan (not E2E). 0 action verbs (권고/시행/처방). ESLint F350 active. Round 126.
- **TypeScript strict mode (R118)**: 0 errors, 8 consecutive rounds (R116-R126 commits all pass `tsc --noEmit`). 78 suites / 2,521 tests + backend 139 = 2,660 green.
- **Security audit (R115)**: 6 P0 fixes — PIPA §23 30d hard-purge, diagnosis PHI guard, aliasGuard 0% false negative, AsyncStorage → secure-store, SAFE_PHRASES coherence, F350 ESLint coverage.

### Cloud Infrastructure Prep
- **Cloud Run skip pattern (R116)**: Missing API endpoint = graceful fallback (empty state), user unblocked. docs/CLOUD_RUN_SETUP.md + setup-gcp.sh. WIF (Workload Identity Federation) auto. Round 116.
- **Google Play checklist (R116)**: docs/STORE_METADATA.md (KR/EN), F250 SaMD guard integrated. Data security form + IARC. mobile-deploy.sh automation. Round 116.

---

## 1. Stack 결정 (rationale 포함 + R116-126 validation)

| 영역 | 선택 | 이유 |
|---|---|---|
| **Mobile** | Expo SDK 52+ · React Native 0.76+ · TypeScript strict | 1코드 iOS/Android. expo-router 파일 기반 라우팅. EAS Build 로 macOS 없이도 빌드 가능. |
| **Mobile UI** | NativeWind (Tailwind for RN) · expo-router · React Native Reusables (shadcn for RN) | 디자인 토큰 일관성. 컴포넌트 재사용. |
| **Mobile state** | Zustand · TanStack Query · React Hook Form + Zod | 서버 cache 와 UI state 분리. 폼 validation. |
| **Mobile storage** | expo-sqlite + Drizzle · expo-secure-store · MMKV (캐시 핫키) | 로컬 우선. 토큰은 secure-store. |
| **Backend** | FastAPI (Python 3.12) · uvicorn · Pydantic v2 | 의학 도메인 + ML 활용. AI_Study_Assistant 친숙. |
| **DB** | PostgreSQL 16 (Supabase, Seoul region) + pgvector | PIPA 데이터 거주성. pgvector 로 시작 → ChromaDB 는 부하 늘면 |
| **Cache + Queue** | Upstash Redis (Seoul edge) | 무료 tier, 서버리스 |
| **Search** | pgvector hybrid (vector + tsvector keyword) | v1 에서 ChromaDB 운영 부담 회피 |
| **AI** | Claude Sonnet (요약·매칭) · Claude Haiku (rerank) · text-embedding-3-large (cross-lingual) | OpenAI embedding 한↔영 강함 |
| **Auth** | Supabase Auth (이메일+카카오+Apple SSO) + RLS | 14세 미만 차단, segment 기반 권한 |
| **Bot** | 카카오 i Open Builder + skill webhook to FastAPI | 무료 + 빠른 응답 |
| **External APIs** | HIRA OpenAPI · DUR API · 식약처 의약품안전나라 · PubMed E-utilities | 보험 layer + 약 정보 |
| **Hosting** | Backend: Fly.io (Tokyo) → 한국 region 옮김 v2. Mobile build: EAS. CDN: CloudFront | 시작 비용 최소 |
| **Observability** | Sentry (mobile + backend) · Logtail · OpenTelemetry | 무료 tier 충분 v1 |
| **Marketing site** | Astro (정적) at Vercel | 1page 만, 본격 web 대시보드는 v2 |

---

## 2. 시스템 다이어그램

```
                    ┌─────────────────────────────────────┐
                    │         User (iOS/Android)           │
                    │                                       │
                    │  ┌─────────────────────────────────┐  │
                    │  │  Expo App (React Native + TS)   │  │
                    │  │  - expo-router screens          │  │
                    │  │  - NativeWind UI                │  │
                    │  │  - Zustand + TanStack Query     │  │
                    │  │  - expo-sqlite (offline cache)  │  │
                    │  │  - expo-secure-store (tokens)   │  │
                    │  └────────────┬────────────────────┘  │
                    └───────────────┼───────────────────────┘
                                    │ HTTPS (TLS 1.3)
                                    │
                ┌───────────────────┼───────────────────┐
                │                   ▼                    │
                │   ┌──────────────────────────────┐    │
                │   │    Cloudflare CDN/WAF        │    │
                │   └──────────┬───────────────────┘    │
                │              │                         │
                │   ┌──────────▼───────────────────┐    │
                │   │  FastAPI Backend (Fly.io)    │    │
                │   │  - /api/v1/search            │    │
                │   │  - /api/v1/guidelines/{id}   │    │
                │   │  - /api/v1/insurance/{code}  │    │
                │   │  - /api/v1/scores/{id}       │    │
                │   │  - /api/v1/auth/*            │    │
                │   │  - /api/v1/bot/kakao-webhook │    │
                │   │  - /api/v1/sync              │    │
                │   └──────┬───────────────┬───────┘    │
                │          │               │             │
                │   ┌──────▼─────┐  ┌─────▼────────┐    │
                │   │ Supabase   │  │ Upstash      │    │
                │   │ Postgres + │  │ Redis        │    │
                │   │ pgvector   │  │ (cache+queue)│    │
                │   │ (Seoul)    │  └──────────────┘    │
                │   └──────┬─────┘                       │
                │          │                              │
                │   ┌──────▼──────────────┐              │
                │   │ Supabase Storage    │              │
                │   │ (PDF originals)     │              │
                │   └─────────────────────┘              │
                └────────────────────────────────────────┘
                        │           │            │
                        │           │            │
       ┌────────────────▼──┐  ┌────▼────┐  ┌────▼────────────┐
       │ Anthropic API     │  │ OpenAI  │  │ External:       │
       │ - Sonnet (요약)    │  │ embed   │  │ - HIRA OpenAPI  │
       │ - Haiku (rerank)  │  │ ada-3   │  │ - DUR API       │
       └───────────────────┘  └─────────┘  │ - PubMed E-util │
                                           │ - 식약처 의약품안전나라│
                                           └─────────────────┘

                        ┌──────────────────┐
                        │ KakaoTalk Channel │
                        │ Bot (i OpenBuilder)│
                        │  ↓ webhook         │
                        │ FastAPI /bot/kakao │
                        └──────────────────┘
```

---

## 2.5 Mobile State Management (Rounds 116-126)

### Zustand Stores (v2 architecture post-R124)

| Store | Scope | Notable fields | Lifecycle |
|---|---|---|---|
| `useRoundsStore` | Rounds mode session + patients | backendSessionId, backendPatientIds, patients[], currentPatientId, sessionStartedAt, sessionEndedAt | 90min soft expire / 30d hard purge (PIPA §23) |
| `useGuidelinesFilterStore` | Guidelines tab filter state | selectedType (가이드라인/점수/약물/학습/보험), selectedSpecialty, selectedSociety, sortBy | session persistent via expo-secure-store |
| `useFollowupStore` | Pending followups + notes | followups[], notes[] | synced to backend if auth, local-first fallback |
| `useLearningStore` | Student flashcard progress | currentDeckId, cardProgress[], streakDays | indexed by userId |
| `useBookmarkStore` | Favorite cards | bookmarkIds: Set<string>, metadata (addedAt, tags) | synced via `/api/v1/sync` |
| `useInsuranceStore` | Insurance card + DUR | selectedInsuranceCard, warningFlags[] | cached, 24h TTL |
| `useClinRefStore` | ClinRef module state | currentModule (search/education/calc/dosing/notes), mockCase selection, tutor history | source field (network\|fallback) |

### Hooks (network-first + offline fallback)

- **useUnifiedSearch.ts (R126)**: 5-type fallback. Backend `/api/v1/search/unified` → embed query → top-5 per type. Fallback: local guidelines index + bundled mock cases/calculators. Amber badge if fallback.
- **useRoundsSync.ts (R124)**: 7 sub-hooks. POST `/api/v1/rounds/sessions` create + patient CRUD + end session. Offline: Zustand persist, sync on next online.
- **useTutorAsk.ts (R122)**: keyword matching → STUB_RESPONSES (5 topics). Fallback: "튜터는 오프라인 상태입니다" + disclaimer injection.
- **useMcqGenerate.ts (R122)**: FALLBACK_QUESTIONS (5 MCQ bundled per specialty). Backend: streaming Claude Sonnet.
- **useClinicalSearch.ts (R122)**: card + insurance + mock case cross-search. Empty fallback (screen falls through to local search).
- **useSync.ts**: nightly async POST `/api/v1/sync` pending actions (bookmarks, search history, notes). retry on network resume.

---

## 3. 데이터 모델 (PostgreSQL)

### 3.1 핵심 테이블

```sql
-- 학회·출처
CREATE TABLE society (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v7(),
  code        TEXT UNIQUE NOT NULL,           -- "ksc", "kda", "ksh", "esc", "aha"
  name_ko     TEXT NOT NULL,
  name_en     TEXT NOT NULL,
  region      TEXT NOT NULL,                  -- "kr", "global"
  url         TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 가이드라인 (한 학회의 한 주제 한 버전)
CREATE TABLE guideline (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v7(),
  society_id      UUID NOT NULL REFERENCES society(id),
  title_ko        TEXT NOT NULL,
  title_en        TEXT,
  topic_code      TEXT NOT NULL,              -- "stemi", "atrial-fibrillation", "dm-t2"
  version         TEXT NOT NULL,              -- "2024", "v3"
  published_at    DATE NOT NULL,
  superseded_by   UUID REFERENCES guideline(id),
  source_url      TEXT,
  source_pdf_path TEXT,                       -- supabase storage
  reviewed_by     TEXT,                       -- reviewer name
  reviewed_at     DATE,                       -- 마지막 검수일
  status          TEXT NOT NULL DEFAULT 'draft',  -- draft|reviewed|published|superseded
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (society_id, topic_code, version)
);

-- 가이드라인 카드 (한 가이드라인 안의 권고·진단·약 등 단위)
CREATE TABLE card (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v7(),
  guideline_id    UUID NOT NULL REFERENCES guideline(id),
  card_type       TEXT NOT NULL,              -- "diagnosis"|"treatment"|"drug"|"score"|"caution"
  title_ko        TEXT NOT NULL,
  title_en        TEXT,
  body_ko         JSONB NOT NULL,             -- 구조화된 본문 (algorithm steps, criteria list 등)
  body_en         JSONB,
  recommendation  TEXT,                       -- "Class I", "Class IIa", "Level B"
  order_idx       INT NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 보험·급여 카드
CREATE TABLE insurance_card (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v7(),
  edi_code            TEXT,                   -- "M6571" 등
  kdc_code            TEXT,                   -- 의약품 보험코드
  item_type           TEXT NOT NULL,          -- "procedure"|"drug"|"test"|"device"
  name_ko             TEXT NOT NULL,
  name_en             TEXT,
  coverage_class      TEXT NOT NULL,          -- "급여"|"비급여"|"선별급여"|"100/100"
  patient_share_pct   NUMERIC,                -- 30 (외래) 등; null 이면 type 별 표 참조
  indications         JSONB NOT NULL,         -- 인정기준 (한국어)
  notice_id           TEXT,                   -- 고시번호 "2024-XXX"
  notice_date         DATE,                   -- 고시일
  source_url          TEXT,
  reviewed_at         DATE NOT NULL,          -- 마지막 검수일
  reviewed_by         TEXT,
  warnings            JSONB,                  -- DUR 등 추가 경고
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (edi_code IS NOT NULL OR kdc_code IS NOT NULL)
);

-- 가이드라인 카드와 보험 카드 연결
CREATE TABLE card_insurance_link (
  card_id             UUID NOT NULL REFERENCES card(id),
  insurance_card_id   UUID NOT NULL REFERENCES insurance_card(id),
  context             TEXT,                   -- "primary PCI", "fibrinolytic" 등
  PRIMARY KEY (card_id, insurance_card_id)
);

-- 검색 인덱스 (vector + tsvector)
CREATE TABLE search_doc (
  id            UUID PRIMARY KEY,             -- = card.id 또는 insurance_card.id
  doc_type      TEXT NOT NULL,                -- "card"|"insurance"
  content_ko    TEXT NOT NULL,                -- 검색용 평문
  content_en    TEXT,
  tsv_ko        TSVECTOR GENERATED ALWAYS AS
                  (to_tsvector('simple', coalesce(content_ko, ''))) STORED,
  tsv_en        TSVECTOR GENERATED ALWAYS AS
                  (to_tsvector('english', coalesce(content_en, ''))) STORED,
  embedding     VECTOR(3072) NOT NULL,        -- OpenAI text-embedding-3-large
  metadata      JSONB,                        -- society, year, topic 등
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX search_doc_tsv_ko_idx ON search_doc USING GIN (tsv_ko);
CREATE INDEX search_doc_tsv_en_idx ON search_doc USING GIN (tsv_en);
CREATE INDEX search_doc_embedding_idx ON search_doc USING ivfflat (embedding vector_cosine_ops);

-- 점수 계산기
CREATE TABLE clinical_score (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v7(),
  code            TEXT UNIQUE NOT NULL,       -- "wells", "chads-vasc", "qsofa"
  name_ko         TEXT NOT NULL,
  name_en         TEXT NOT NULL,
  inputs_schema   JSONB NOT NULL,             -- field 정의 (이름, 타입, 기본값, validation)
  formula         TEXT NOT NULL,              -- safe expression engine
  interpretation  JSONB NOT NULL,             -- 점수별 해석 + 권고
  related_guideline_ids UUID[]
);

-- 사용자
CREATE TABLE app_user (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v7(),
  supabase_uid    TEXT UNIQUE NOT NULL,
  email           TEXT UNIQUE,
  segment         TEXT NOT NULL,              -- "student"|"intern"|"r1"|"r2"|"r3"|"r4"|"fellow"|"attending"|"researcher"
  university      TEXT,                       -- "cnu", ...
  license_no      TEXT,                       -- 의사 면허번호
  license_verified BOOLEAN NOT NULL DEFAULT FALSE,
  birthdate       DATE NOT NULL,              -- 14세 검증
  language        TEXT NOT NULL DEFAULT 'ko', -- "ko"|"en"
  marketing_optin BOOLEAN NOT NULL DEFAULT FALSE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 즐겨찾기 + history + 메모
CREATE TABLE bookmark (
  user_id         UUID NOT NULL REFERENCES app_user(id),
  card_id         UUID NOT NULL REFERENCES card(id),
  note            TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, card_id)
);

CREATE TABLE search_history (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v7(),
  user_id         UUID NOT NULL REFERENCES app_user(id),
  query           TEXT NOT NULL,
  results_count   INT NOT NULL,
  clicked_card_id UUID REFERENCES card(id),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 알림 구독
CREATE TABLE alert_subscription (
  user_id         UUID NOT NULL REFERENCES app_user(id),
  topic_code      TEXT NOT NULL,
  channel         TEXT NOT NULL,              -- "push"|"email"|"kakao"
  PRIMARY KEY (user_id, topic_code, channel)
);

-- 가이드라인 개정 알림 (수동 큐레이션 v1)
CREATE TABLE guideline_update (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v7(),
  guideline_id    UUID NOT NULL REFERENCES guideline(id),
  diff_summary    JSONB NOT NULL,             -- "Class IIa → Class I" 등
  curated_by      TEXT NOT NULL,
  published_at    TIMESTAMPTZ NOT NULL
);
```

### 3.2 인덱스

- `card.guideline_id` (FK 자동)
- `insurance_card.edi_code`, `insurance_card.kdc_code` (UNIQUE WHERE NOT NULL)
- `search_doc.tsv_ko`, `search_doc.tsv_en` (GIN)
- `search_doc.embedding` (ivfflat with 100 lists, ~10K rows expected v1)
- `app_user.supabase_uid`, `app_user.email` (UNIQUE)
- `bookmark` 복합 PK
- `search_history.user_id, created_at DESC`

### 3.3 Row-Level Security (RLS)

```sql
-- bookmark, search_history, alert_subscription 본인만
CREATE POLICY bookmark_self ON bookmark
  USING (user_id = auth.uid()::uuid);

CREATE POLICY history_self ON search_history
  USING (user_id = auth.uid()::uuid);

-- guideline·card·insurance_card 는 모두 공개 (status = 'published')
CREATE POLICY guideline_public ON guideline
  FOR SELECT USING (status = 'published');
```

---

## 4. API 설계 (REST + OpenAPI)

### 4.1 Endpoint 일람 (v1.0)

| Method | Path | 설명 |
|---|---|---|
| GET | `/api/v1/health` | 헬스 체크 |
| POST | `/api/v1/auth/signup` | Supabase 위임 |
| POST | `/api/v1/auth/login` | Supabase 위임 |
| GET | `/api/v1/me` | 본인 프로필 |
| PATCH | `/api/v1/me` | segment·언어 등 수정 |
| GET | `/api/v1/search?q=&lang=&society=&year=` | 통합 검색 |
| GET | `/api/v1/guidelines/{id}` | 가이드라인 상세 |
| GET | `/api/v1/cards/{id}` | 카드 상세 |
| GET | `/api/v1/insurance/{code}?type=edi\|kdc` | 보험 카드 |
| GET | `/api/v1/scores` | 점수 list |
| POST | `/api/v1/scores/{code}/calculate` | 점수 계산 |
| POST | `/api/v1/bookmarks` | 즐겨찾기 add |
| DELETE | `/api/v1/bookmarks/{card_id}` | 즐겨찾기 remove |
| GET | `/api/v1/bookmarks` | 본인 즐겨찾기 list |
| POST | `/api/v1/sync` | 오프라인 → 온라인 동기화 (bookmarks·history·메모) |
| GET | `/api/v1/alerts/feed` | 본인 구독 알림 |
| POST | `/api/v1/alerts/subscribe` | 알림 구독 |
| POST | `/api/v1/bot/kakao-webhook` | 카톡 봇 webhook (Kakao i OpenBuilder skill) |
| POST | `/api/v1/learning/flashcards` | 카드 → flashcard 변환 (학생 segment 만) |
| POST | `/api/v1/learning/anki-export` | Anki .apkg 생성 |
| GET | `/api/v1/legal/privacy?lang=` | Privacy Policy |
| GET | `/api/v1/legal/terms?lang=` | Terms |
| POST | `/api/v1/me/data-export` | 데이터 export 요청 (PIPA) |
| DELETE | `/api/v1/me` | 계정 탈퇴 (PIPA) |

### 4.2 검색 API 상세

```http
GET /api/v1/search?q=흉통&lang=ko&doc_type=card,insurance&limit=20

Response:
{
  "query": "흉통",
  "lang": "ko",
  "results": [
    {
      "id": "...",
      "doc_type": "card",
      "card_type": "diagnosis",
      "title_ko": "급성관상동맥증후군 (ACS) 진단",
      "society": { "code": "ksc", "name_ko": "대한심장학회" },
      "guideline": { "topic_code": "acs", "version": "2024", "published_at": "2024-03-01" },
      "snippet": "흉통, 호흡곤란, 발한이 있는 환자에서...",
      "recommendation": "Class I",
      "score": 0.92,
      "reviewed_at": "2026-04-15"
    },
    ...
  ]
}
```

### 4.3 카톡 봇 webhook

```
User → KakaoTalk channel: "STEMI"
↓
Kakao i OpenBuilder skill → POST /api/v1/bot/kakao-webhook
{
  "userRequest": { "utterance": "STEMI", "user": { "id": "..." } }
}
↓
Backend search → top 1 카드 + deep link
↓
Response (Kakao SkillResponse format):
{
  "version": "2.0",
  "template": {
    "outputs": [{
      "carousel": {
        "type": "basicCard",
        "items": [{
          "title": "STEMI - ESC 2023",
          "description": "Primary PCI 12시간 이내, ...",
          "thumbnail": { "imageUrl": "..." },
          "buttons": [{
            "action": "webLink",
            "label": "앱에서 보기",
            "webLinkUrl": "https://guideone.app/c/{card_id}"
          }]
        }]
      }
    }]
  }
}
```

---

## 5. 검색 알고리즘 (hybrid)

```
query "흉통" (ko)
  ↓
1. embed(query) → vector(3072)  [OpenAI text-embedding-3-large]
2. parallel:
   a. ANN search: search_doc.embedding cosine distance, top 50
   b. tsvector keyword: search_doc.tsv_ko @@ to_tsquery, top 50
3. RRF (Reciprocal Rank Fusion) merge → top 30
4. Claude Haiku rerank — query + top 30 → reranked top 20
5. Apply filters (society, year, doc_type)
6. Return top {limit}
```

캐시 전략:
- 키 = `search:{lang}:{query_hash}:{filters_hash}`
- TTL = 5분 (가이드라인 갱신 빈도 낮음)
- Upstash Redis

---

## 6. 보험 데이터 ingest 파이프라인

```
[insurance-data-curator agent 가 매 분기 실행]

1. HIRA OpenAPI poll
   - 의료급여마스터 (procedures)
   - 의약품마스터 (drugs)
   - 분기별 고시 PDF 다운로드 (Supabase storage)
2. Claude Sonnet 으로 고시 PDF → 구조화된 변경사항 추출
3. 기존 insurance_card 테이블과 diff
4. 변경된 카드는 status = 'pending_review' 로 마크
5. medical-content-reviewer 사인오프 → status = 'published'
6. 만료된 카드는 deprecated_at 표시 + 가이드라인 카드에서 경고 배지
```

---

## 7. 오프라인 동기화

### 7.1 클라이언트 (expo-sqlite)

```sql
-- 로컬 mirror
CREATE TABLE local_card (...);  -- card 테이블 부분 mirror
CREATE TABLE local_insurance_card (...);
CREATE TABLE local_bookmark (...);
CREATE TABLE pending_sync (id INTEGER PRIMARY KEY AUTOINCREMENT, action TEXT, payload TEXT, created_at INTEGER);
```

### 7.2 Sync flow

```
앱 시작
  ↓
서버에 GET /api/v1/sync?since=<last_synced_at>
  ↓
서버: changed cards · changed insurance · 본인 bookmark 변경분 반환
  ↓
클라: 로컬 SQLite 업데이트
  ↓
pending_sync 큐 → POST /api/v1/sync (bookmarks·history)
  ↓
last_synced_at 업데이트
```

### 7.3 캐시 정책

- 즐겨찾기 카드: 무조건 캐시
- 최근 30일 본 카드 top 20: 자동 캐시
- 검색 결과 미리보기 (제목·snippet): 캐시
- 전체 카드: 캐시 X (디바이스 용량)

---

## 8. Cross-cutting concerns

### 8.1 Auth
- Supabase Auth → JWT
- 모든 보호 API: `Authorization: Bearer {jwt}`
- RLS 로 본인 데이터 격리
- 의사 segment 일부 기능 (노하우 작성, Phase 3) 는 면허 검증 후 활성

### 8.2 Rate limiting
- 익명: 60 req/min/IP
- 로그인: 600 req/min/user
- 봇 webhook: Kakao 측 IP allowlist + 200 req/min
- Upstash Redis 토큰 버킷

### 8.3 Error handling
- HTTPException with structured error codes
- 사용자에게 prod 에서 stack trace X
- Sentry breadcrumbs + correlation ID per request

### 8.4 Logging
- pino-style structured JSON
- PII 자동 마스킹 (이메일, 전화, 면허번호)
- Logtail aggregation

### 8.5 i18n
- 백엔드: Accept-Language 헤더 기반 + URL `?lang=` override
- 가이드라인 카드 자체는 ko/en 두 본문, 선택은 클라이언트 책임
- Error 메시지는 `errors.ko.json` / `errors.en.json`

### 8.6 면책
- 모든 카드 응답에 `disclaimer_url` 포함
- 클라가 첫 실행 시 동의 → app_user.disclaimer_accepted_at 저장

---

## 9. Deployment 토폴로지

| 환경 | 인프라 | URL |
|---|---|---|
| dev | 로컬 (Darren macOS) + Supabase free tier | localhost:8000 |
| staging | Fly.io (1 vm, ord) + Supabase free tier | staging.guideone.app |
| prod | Fly.io (Tokyo, 2 vm) + Supabase Pro (Seoul) | api.guideone.app |
| mobile beta | EAS internal channel | TestFlight + Play Internal |
| mobile prod | EAS production channel | App Store + Google Play |
| marketing | Vercel | guideone.app |

### 9.1 환경 변수 (예시)

```
# backend
DATABASE_URL=postgres://...
REDIS_URL=...
SUPABASE_URL=...
SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_KEY=...
ANTHROPIC_API_KEY=...
OPENAI_API_KEY=...
KAKAO_CHANNEL_ID=...
KAKAO_SKILL_SECRET=...
SENTRY_DSN=...
LOG_LEVEL=info

# mobile (.env)
EXPO_PUBLIC_API_URL=https://api.guideone.app/api/v1
EXPO_PUBLIC_SUPABASE_URL=...
EXPO_PUBLIC_SUPABASE_ANON_KEY=...
EXPO_PUBLIC_SENTRY_DSN=...
```

### 9.2 시크릿 관리
- Doppler 또는 1Password Secrets Automation
- 절대 git 커밋 X
- `.env*` deny in `.claude/settings.json`

---

## 9.5 Design System Components (Rounds 116-126)

### Atoms (mobile/src/ui/atoms/)
- **Eyebrow.tsx (R117, 9 tests)**: uppercase section label, fg-tertiary default, color override. Usage: screens/guidelines/index.tsx (type filter label).
- **BackendHealthPill.tsx (R117, 16 tests)**: top-of-home status pill (online/offline/demo), health badge replacement. Replaces inline ternary.
- **QuickActionTile.tsx (R117, 15 tests)**: 4-tile 2×2 grid, colored icon per tile, haptic press. Home screen quick actions (score/calc/case/textbook).
- **RoundsEntryButton.tsx (R117, 18 tests)**: brand-600 fill on active state. Rounds mode entry point. Integrated with RoundsModeBadge on home.
- **TierLegendStrip.tsx (R126)**: inline legend (color-coding for Class I/IIa/IIb). Extracted from molecules/guidelines.
- **PillTabBar.tsx (R126)**: filter chip group (전체/신환/TODO/중환자/퇴원). Rounds screen filter.

### Molecules (mobile/src/ui/molecules/)
- **PatientAlias.tsx (R114)**: patient room/alias display with PHI guard.
- **PatientCard.tsx (R114)**: room number (colored square) + vitals strip (5-column responsive) + quick actions.
- **PhraseChips.tsx (R114)**: 18 safe-phrase chips for note entry (SAFE_PHRASES enum). F250 guard.
- **QuickGuidelineLookup.tsx (R114)**: deeplink to guideline by card ID, no body inline (link-only mode). Meta + link only.
- **RoundsCheckList.tsx (R114)**: patient todo checklist (vitals/labs/imaging/consult). Radio + checkbox mix.
- **VoiceMemo.tsx (R114)**: Whisper-ko backend stub (Phase 1 defer). UI complete.
- **NotificationsScreen.tsx (R123)**: updates tab with notification chips + icons.
- **BookmarksScreen.tsx (R123)**: pill chip favorites + Eyebrow label.
- **InsuranceStatsScreen.tsx (R123)**: legend + 3-column stats cards.

### Organisms (mobile/src/ui/organisms/)
- **PhiWarningBanner.tsx (R114)**: sticky top "환자 정보 보호" banner. Inline PHI alert.
- **RoundsSessionHeader.tsx (R114)**: brand-700 header with progress bar, filter chips (전체/신환/TODO/중환자/퇴원).
- **SessionSummaryCard.tsx (R114)**: end-of-round stats (patients seen, notes taken, avg time/patient).
- **Modals.jsx (R126)**: 3 modals integrated: QuickAddPanel (patient entry), DisclaimerGate (F120 sticky), Recipient Picker (rounds + paging/compose).

### Colors & Tokens (finalized R116)
- **brand**: #084848 (trust teal, KSC official). Used for headers, CTA, emphasis.
- **accent**: #10b981 (action emerald). Used for success, affirmative, secondary buttons.
- **recommendation**: Class I (green-700), IIa (yellow-500), IIb (orange-500), III (red-500).
- **fg-primary**, **fg-secondary**, **fg-tertiary**: body text hierarchy.
- **Deprecated**: #0a7ea4 (blue) → accent-600. Utilities forbidden (use tokens).

---

## 10. Open Questions for build (updated with R116-126 validation)

### OQ-1. 보험 데이터 — HIRA OpenAPI 가용 endpoint 의 실제 정보량 확인
- 어느 endpoint 가 무료, 어느 게 라이선스인지 partnership-coordinator 가 시험 후 조사
- v1.0 콘텐츠 200개 보험 카드를 채울 수 있는가?

### OQ-2. 카카오 i OpenBuilder vs 카카오 비즈 메시지 API
- OpenBuilder 는 무료지만 응답 latency 변동
- 비즈 메시지 API 는 유료
- v1 = OpenBuilder, v2 측정 후 결정

### OQ-3. Embedding 모델 선택
- OpenAI text-embedding-3-large (cross-lingual 강함, 비용 $0.13/1M)
- multilingual-e5-large (오픈소스, 자체 호스팅)
- v0 PoC 단계에서 한국 의학 용어 100개 sample 로 비교 (vector-search-engineer 가 진행)

### OQ-4. PDF 파서
- Claude Vision (높은 정확도, 비용)
- Unstructured.io + LayoutLMv3 (자체 호스팅, 정확도 ↓)
- v1 = Claude Vision (인간 검수 매번 들어감)

### OQ-5. 한국 region 데이터 거주성
- Supabase Seoul region Pro 부터 가능
- v1 = Singapore (Pro 무료 시작), 한국 출시 직전 Seoul 마이그레이션
- legal-counsel 이 PIPA 데이터 거주성 의무 검토 (v1 PIPA 의무 수준)

---

## 11. 보안 모델 요약

- HTTPS 전용 + HSTS
- TLS 1.3
- API JWT (Supabase 발급) + 짧은 expiry (1h) + refresh token
- Argon2id 패스워드 (Supabase 위임)
- Secrets 외부 키 매니저
- 데이터 한국 region (v1 Singapore, v1.5+ Seoul)
- PII 로그 마스킹
- 14세 미만 차단 (PIPA)
- RLS 본인 데이터 격리
- Rate limit + WAF (Cloudflare)
- 외부 API 호출 비용 알림 (월 임계치 초과 시)
- Sentry PII scrub
- 출력 sanitize (XSS via card body JSON)

---

## 12. v1.0 → v1.5 → v2.0 진화 경로

- v1.0 (M3): MVP — 검색 + 카드 + 보험 + 학습 + 카톡 봇 (PRD v0)
- v1.1 (M6): 자동화 일부 + 글로벌 가이드라인 5개 + KMLE 출제 매핑
- v1.5 (M9): 노하우 레이어 (Phase 3) + 의국 베타
- v2.0 (M12): 협업 + Publish 정식 + 의사면허 검증
- v2.5 (M15+): 자연어 케이스 매칭 (SaMD 자문 후) + 연구 갭 엔진 + ChromaDB 마이그
- v3.0 (M18+): 환자 segment 확장 + 일본·대만 진출
