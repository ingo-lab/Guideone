# Supabase 빌드 마무리 가이드

> **목적**: Phase 0 (in-memory demo) → Phase 1 (Supabase 연결) 의 Supabase **만** 포커스한 단계별 가이드. 전체 Phase 1 launch 는 [`PHASE_1_LAUNCH.md`](./PHASE_1_LAUNCH.md), 백엔드 모드 라우팅은 [`DEPLOY_DATABASE.md`](./DEPLOY_DATABASE.md) 참조.
>
> **사용자 질문**: "supabase 빌드 어떻게 마무리 할 수 있을지도 정리해서 알려줘"

---

## 한 눈에 보기

```
[현재 R150] in-memory demo  →  [목표] Supabase Postgres + RLS
     │                              │
     │  걸리는 시간: 약 30-45분       │
     │  비용: $0 (Free tier)          │
     │  사용자 직접 작업: 5단계        │
     │                              │
     ▼                              ▼
  콘텐츠 X                       콘텐츠 사용 가능
  로그인 X                       로그인 + 권한 분리
  회진/메모 디바이스 only        다중 디바이스 sync
```

---

## Step 1: Supabase 프로젝트 생성 (5분)

1. https://supabase.com/dashboard 접속 → **Sign Up** (GitHub 계정 권장)
2. **New Project** 클릭
3. 입력:
   | 필드 | 값 |
   |---|---|
   | Project name | `guideone-prod` (또는 원하는 이름) |
   | Database password | 강력한 비밀번호 → **반드시 별도 저장** (분실 시 복구 X) |
   | Region | **Northeast Asia (Seoul)** ← 한국 사용자 latency 최소화 |
   | Pricing plan | **Free** (월 $0, 500MB DB / 1GB storage / 50,000 monthly active users) |
4. **Create new project** → 생성 진행 (~2분)
5. 생성 완료되면 **Settings → API** 에서 다음 4개 값을 복사 (나중에 사용):
   - `Project URL` (예: `https://abcdefgh.supabase.co`)
   - `anon public` key
   - `service_role` key (⚠️ 비공개)
   - `Project Reference ID` (예: `abcdefgh`)

---

## Step 2: 마이그레이션 실행 (10분)

GuideOne 의 4개 SQL 마이그레이션을 Supabase 에 적용. 두 가지 방법:

### 방법 A — Supabase Dashboard SQL Editor (권장, 초보자)

1. Supabase Dashboard → **SQL Editor** (왼쪽 메뉴)
2. **New Query** 클릭
3. 로컬 저장소의 `backend/migrations/RUN_ALL.sql` **전체 내용 복사**:
   ```bash
   cat backend/migrations/RUN_ALL.sql | pbcopy   # macOS
   ```
4. SQL Editor 에 붙여넣기 → **Run** (Cmd+Enter)
5. 결과 창 하단에서 마지막 SELECT 결과 확인:
   ```
   status            | table_count
   ------------------+-------------
   Migration complete |          10
   ```
6. **만약 에러 발생** (가능 시나리오):

   | 에러 메시지 | 원인 | 해결 |
   |---|---|---|
   | `permission denied for schema public` | RLS 가 아직 활성화 안됨 | Authentication → Settings → "Enable RLS by default" 체크 후 재시도 |
   | `column "tags" does not exist` | Supabase 템플릿이 미리 만든 `guidelines` 테이블이 우리 schema 와 충돌 | **R144 해결됨** — `RUN_ALL.sql` 의 002 섹션이 idempotent 패턴으로 처리. 최신 main 의 RUN_ALL.sql 사용 |
   | `function is_hospital_member() already exists` | 이전 시도가 부분 성공 | `DROP FUNCTION IF EXISTS is_hospital_member CASCADE;` 후 재실행 |

### 방법 B — psql / Supabase CLI (고급)

```bash
# Supabase CLI 설치 (1회)
brew install supabase/tap/supabase

# 로그인
supabase login

# 프로젝트 link
supabase link --project-ref YOUR_PROJECT_REF_ID

# 마이그레이션 실행
psql "postgres://postgres:[YOUR_DB_PASSWORD]@db.YOUR_PROJECT_REF.supabase.co:5432/postgres" \
  -f backend/migrations/RUN_ALL.sql
```

---

## Step 3: 시드 데이터 삽입 (10분)

Phase 0 의 demo 데이터를 Supabase 로 옮김. 두 옵션:

### 옵션 A — 자동 (권장, Phase 1 entry 라운드 이후)

```bash
# .env 파일에 SUPABASE_URL + SUPABASE_SERVICE_KEY 추가
echo "SUPABASE_URL=https://YOUR_PROJECT.supabase.co" >> .env
echo "SUPABASE_SERVICE_KEY=YOUR_SERVICE_ROLE_KEY" >> .env

# 시드 스크립트 실행
cd backend
python3 scripts/seed_supabase.py
# 결과: ✅ 28 insurance entries / 8 guidelines / 30+ cards inserted
```

> **참고**: `scripts/seed_supabase.py` 는 Phase 1 진입 시점에 추가될 예정. 현재 R150 시점에는 없음 — Phase 1 entry 라운드 (예상 R155+) 에서 작성.

### 옵션 B — 수동 (Phase 0 에서 시연용)

Supabase Dashboard → **Table Editor** → 각 테이블에 직접 INSERT:
- `guidelines` (8개 entries from `content/samples/guidelines-index.json`)
- `insurance_cards` (28개 from `content/samples/insurance-multi.json`)
- `cards` (30+ from `content/samples/cards-multi.json`)

CSV import 사용 가능: Table Editor → "Insert" → "Import data from CSV".

---

## Step 4: RLS 정책 검증 (5분)

마이그레이션이 RLS 를 자동 적용하지만, 의도대로 작동하는지 검증:

1. Dashboard → **Authentication → Policies**
2. 다음 9개 policy 가 활성화되어 있어야 함:
   ```
   hospital_protocols (hospital_protocols 테이블):
   - SELECT (own hospital): is_hospital_member 함수 사용
   - INSERT (creators only)
   - UPDATE (creators or hospital admins)
   - DELETE (admins only)

   hospital_protocol_revisions:
   - SELECT (own hospital)
   - INSERT (revision authors)

   hospital_memberships:
   - SELECT (self)
   - INSERT (admins)
   - DELETE (admins or self)
   ```
3. **테스트 쿼리** (SQL Editor 에서):
   ```sql
   -- service_role 로 실행 (bypass RLS)
   SELECT count(*) FROM hospital_protocols;
   -- 예상: 0 (시드 안한 경우) 또는 N

   -- anon 로 실행 (RLS 적용)
   SET ROLE anon;
   SELECT count(*) FROM hospital_protocols;
   -- 예상: 0 또는 자기 hospital 만 보임 (auth 안 된 경우 0)
   ```

---

## Step 5: 모바일 앱 연결 (5분)

### 5-1. 백엔드 환경변수 설정 (Cloud Run)

```bash
# GitHub repo Secrets 에 추가
gh secret set SUPABASE_URL --body "https://YOUR_PROJECT.supabase.co"
gh secret set SUPABASE_SERVICE_KEY --body "YOUR_SERVICE_ROLE_KEY"
gh secret set DATABASE_URL --body "postgres://postgres:PASSWORD@db.YOUR_REF.supabase.co:5432/postgres"

# Cloud Run 재배포 트리거
git commit --allow-empty -m "chore: pick up Supabase secrets"
git push origin main
```

### 5-2. 모바일 앱은 백엔드를 통해 접근

GuideOne 의 모바일 앱은 **Supabase 에 직접 연결하지 않음**. 모바일 → Cloud Run backend → Supabase 흐름:

```
[Mobile App]
    │
    │ HTTPS + JWT
    ▼
[Cloud Run / FastAPI]
    │
    │ DATABASE_URL (in-VPC)
    ▼
[Supabase Postgres]
```

이유:
1. **API key 보호**: Anon key 가 모바일 앱에 노출되어도 RLS 가 protection 해주지만, 추가 layer (rate limiting / audit log) 가 backend 에 있는 게 안전
2. **PHI guard**: backend 의 `phi_guard.py` 가 모든 mutation 을 한번 더 검증
3. **License gate**: HM01 license verification 이 backend 에 있음

**모바일 앱 변경 불필요** — 이미 `mobile/src/lib/api.ts` 가 `EXPO_PUBLIC_API_URL` 환경변수로 backend URL 을 읽음. Cloud Run URL 만 정확히 설정되면 자동 연결.

---

## 검증 — 작동 확인

### 6-1. Supabase 에서 직접

Dashboard → SQL Editor:
```sql
SELECT 'guidelines' as table_name, count(*) FROM guidelines
UNION ALL SELECT 'insurance_cards', count(*) FROM insurance_cards
UNION ALL SELECT 'cards', count(*) FROM cards
UNION ALL SELECT 'hospital_protocols', count(*) FROM hospital_protocols;
```

### 6-2. 백엔드에서

```bash
curl https://your-backend.run.app/api/v1/health
# 예상: {"status":"ok","seed":{"guidelines_indexed":8,"insurance_cards":28,...}}

curl https://your-backend.run.app/api/v1/insurance
# 예상: 28개 entries 반환
```

### 6-3. 모바일 앱에서

`https://guideone.pages.dev` 접속 → 발견 탭 → 보험 급여:
- ✅ 28개 카드 표시 → 성공
- ❌ "불러오지 못함" 표시 → backend Cloud Run URL 이 잘못 설정됨 (5-1 재확인)

---

## Free tier 한계 + 모니터링

| 항목 | Free tier | GuideOne 사용량 (예상) | 한계 시점 |
|---|---|---|---|
| Database size | 500 MB | <100 MB (5,000 사용자까지) | 충분 |
| Bandwidth | 5 GB/월 | <1 GB/월 (텍스트 위주) | 충분 |
| Monthly active users | 50,000 | <1,000 (베타) | 충분 |
| Concurrent connections | 60 | <20 | 충분 |
| Edge function invocations | 500K/월 | 사용 안함 | N/A |

**무료 tier 로 충분히 베타 운영 가능**. 5,000+ MAU 또는 production storage 5+ GB 시 Pro tier ($25/월) 검토.

---

## 문제 해결 빠른 참조

| 증상 | 진단 | 해결 |
|---|---|---|
| "불러오지 못함" 모바일 화면 | Cloud Run 미배포 또는 URL 잘못 | `EXPO_PUBLIC_API_URL` 확인 |
| 인증 실패 | RLS 가 anon 으로 실행됨 | service_role key 가 backend 에 있는지 확인 |
| `permission denied` SQL 에러 | RLS 정책 누락 | `004_hospital_protocols.sql` 재실행 |
| 마이그레이션 conflict | 이전 시도 부분 성공 | `RUN_ALL.sql` 의 idempotent 패턴이 자동 처리 — 그대로 재실행 |
| 느린 query | Index 누락 | `EXPLAIN ANALYZE` 로 진단, 필요 시 `CREATE INDEX` |

---

## 다음 단계 — Phase 1.5

Supabase 가 안정화되면 다음 항목 추가 (별도 라운드):

1. **Auth provider** 활성화: Email + Google OAuth (15분)
2. **Storage bucket**: 의국 protocol PDF 업로드 (10분)
3. **Edge Functions**: AI 요약 서버리스 처리 (Anthropic key 사용)
4. **Realtime**: 회진 세션 multi-device sync
5. **Backups**: 자동 일일 백업 (Free tier: 7일 보관)

각 항목은 별도 가이드 작성 예정 (`docs/SUPABASE_AUTH.md`, `docs/SUPABASE_STORAGE.md` 등).

---

## 참고

- Supabase 공식 문서: https://supabase.com/docs
- 프로젝트 마이그레이션: `backend/migrations/RUN_ALL.sql`
- 전체 Phase 1 entry: [`PHASE_1_LAUNCH.md`](./PHASE_1_LAUNCH.md)
- 백엔드 tri-mode (memory/sqlite/postgres): [`DEPLOY_DATABASE.md`](./DEPLOY_DATABASE.md)
- Cloud Run 배포: [`DEPLOY_CLOUD_RUN.md`](./DEPLOY_CLOUD_RUN.md)
