# GuideOne 로컬 관리자 (LOCAL Admin Dashboard)

owner(운영자)가 **본인 Mac 에서만** 실행하는 Streamlit 관리 도구입니다.
Supabase DB 에 **service-role 권한(DATABASE_URL)** 으로 직접 접속해 RLS 를 우회하므로,
**절대 배포하거나 공유하지 마세요.**

---

## (a) 인증·계정 관리는 어디서 하나 — Supabase Dashboard

이 로컬 도구는 **데이터(테이블) 관리**용입니다. 계정/세션/비밀번호 같은 **인증(Auth)** 은
Supabase 대시보드에서 하는 것이 안전하고 정석입니다.

| 하고 싶은 일 | 어디서 | 경로 |
|---|---|---|
| 사용자 계정 조회·삭제, 비밀번호 재설정, 세션 무효화, 초대 메일 | **Supabase 대시보드 — Authentication** | https://app.supabase.com → 프로젝트 선택 → **Authentication** |
| 이메일 템플릿·OAuth provider·MFA 설정 | Supabase — Authentication → Providers / Templates | 동일 |
| 테이블 데이터 직접 편집 (행 추가/수정) | Supabase — **Table Editor** | https://app.supabase.com → 프로젝트 → **Table Editor** |
| 임의 SQL 실행 (스키마 마이그레이션 등) | Supabase — **SQL Editor** | https://app.supabase.com → 프로젝트 → **SQL Editor** |

> 정리: **Authentication = 계정/세션/비밀번호**, **Table Editor / SQL = 데이터**.
> 이 로컬 도구는 라이선스 승인·콘텐츠 게시처럼 **반복 운영 업무**를 빠르게 처리하는 용도입니다.

---

## (b) 이 로컬 관리자 실행법

```bash
cd admin
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

# .env 준비
cp .env.example .env
# .env 를 열어 DATABASE_URL 을 채웁니다.
#   Supabase 대시보드 → Project Settings → Database → Connection string (URI)
#   예) postgresql://postgres:<PW>@db.<ref>.supabase.co:5432/postgres

streamlit run app.py
```

브라우저에서 **http://localhost:8501** 이 열립니다.

- `DATABASE_URL` 이 없으면 앱이 죽지 않고 화면에 "DATABASE_URL 미설정" 안내를 띄웁니다.
- 연결 실패 시에도 사이드바에 "연결 실패 — <host>" 로 명확히 표시됩니다.

---

## (c) 무엇을 할 수 있나

| 메뉴 | 대상 테이블 | 동작 |
|---|---|---|
| **1. 라이선스 승인** | `license_queue` | 대기(pending) 행 **승인 / 반려**. 실제 컬럼을 조회해 `status`·`tier` 컬럼에 맞춰 동작. (현재 DB 스키마는 Phase 0 스텁 — `id` + `hospital_id` 만 존재하므로, status 컬럼이 생기기 전에는 조회만 가능하다는 안내를 표시) |
| **2. 콘텐츠 게시** | `education_cases`, `hospital_protocols` | `education_cases`: `is_published = FALSE` 초안을 **게시**(TRUE). `hospital_protocols`: `visibility = 'draft'` 를 **게시**(`hospital` 또는 `department` 선택) |
| **3. 사용자** | `auth.users` | `id / email / created_at / last_sign_in_at` **조회 전용**. 비밀번호 재설정·삭제는 Supabase 대시보드에서 |
| **4. 테이블 브라우저** | 모든 `public` 테이블 | `SELECT * LIMIT N` 데이터프레임 조회 + **PK 기준 단일 행 삭제**(확인 체크 필수) |

---

## (d) 보안 경고 (필독)

- 🔒 **로컬 전용**: 이 도구와 `.env` 는 운영자 본인 Mac 에서만. 서버·클라우드·CI 에 올리지 마세요.
- 🔑 **service 키 / DATABASE_URL 노출 금지**: 이 자격증명은 RLS 를 우회하는 **전체 DB 접근 권한**입니다. 채팅·이슈·스크린샷에 붙여넣지 마세요.
- 🚫 **`.env` 커밋 금지**: `admin/.gitignore` 가 `.env` 를 차단합니다. 커밋되는 건 `.env.example`(플레이스홀더)뿐입니다.
- 🧱 **SQL 인젝션 방지**: 모든 쿼리는 파라미터 바인딩(`%s`)을 쓰며, 테이블/컬럼 식별자는 라이브 카탈로그에 존재하는 것만 허용합니다.
- ⚠️ **삭제는 복구 불가**: 테이블 브라우저의 행 삭제는 확인 체크박스를 켜야만 실행되며, 되돌릴 수 없습니다.
