# Supabase Auth — Recovery Playbook

> Round 198. Operator manual for fixing locked-out users, rotating secrets, and
> rolling back to guest-only mode. Companion to
> [`SUPABASE_RESILIENCE_PLAN.md`](./SUPABASE_RESILIENCE_PLAN.md).
>
> **Audience**: Operations Lead + future on-call.
>
> **PII / 권한 안내**:
> - `service_role` key 는 RLS bypass 권한. Supabase Dashboard 의 Project
>   Settings → API 에서 발급되는 값. 절대 mobile bundle / 클라이언트 / 공개
>   repo 에 commit X. 1Password 또는 GitHub Actions secret 으로만 보관.
> - 본 문서의 SQL / shell 스니펫은 **{{PLACEHOLDER}}** 자리값. 실제 사용자
>   이메일을 commit log 에 남기지 말 것. 작업 시 마스킹 (`u****@example.com`).

---

## 0. 사전 준비

- Supabase Dashboard 접근: <https://app.supabase.com/project/capzyuedkiguohcfvqhp>
- `psql` 또는 Supabase SQL Editor — SQL Editor 가 평문 service-role 노출 X 이라
  안전.
- 1Password vault `GuideOne / Supabase / service-role-key` 확인.
- 모든 destructive 작업은 **사전에 사용자 동의 메시지 캡쳐** (이메일·카카오 등
  비공식 채널 OK, 단 본인 확인 필수).

---

## 1. 비밀번호 재설정

### Dashboard 경로

1. <https://app.supabase.com/project/capzyuedkiguohcfvqhp/auth/users> 진입
2. 대상 사용자 row → "..." → "Send password recovery"
3. 사용자 메일함 (스팸함 포함) 확인 요청
4. 안 도착 시 §1.b 직접 발급으로 fallback

### 1.b 직접 임시 비밀번호 발급 (`service_role` 필요)

SQL Editor (project = guideone-prod):

```sql
-- 임시 비밀번호 hash 를 수동 설정. supabase 가 bcrypt 사용 — extension 필요.
UPDATE auth.users
   SET encrypted_password = crypt('{{TEMP_PASSWORD}}', gen_salt('bf'))
 WHERE email = '{{USER_EMAIL_LOWERCASE}}';
```

- `{{TEMP_PASSWORD}}` 는 1회용. 사용자에게 안전 채널로 전달 후 즉시 변경 안내.
- `crypt`/`gen_salt` 는 `pgcrypto` extension. 활성화 안 되어 있으면
  `CREATE EXTENSION IF NOT EXISTS pgcrypto;`.

---

## 2. 이메일 수동 verify (사용자가 confirmation 링크 못 받음)

```sql
UPDATE auth.users
   SET email_confirmed_at = NOW()
 WHERE email = '{{USER_EMAIL_LOWERCASE}}'
   AND email_confirmed_at IS NULL;
```

- 결과 row 1개 확인. 0개면 사용자 미가입 — 가입 안내.
- 2개 이상이면 중복 — Dashboard 에서 확인 후 한 row 만 keep.

---

## 3. Google OAuth redirect 화이트리스트

Supabase Dashboard → Authentication → URL Configuration

추가해야 할 redirect URL (현재 등록 상태):

- `guideone://auth/callback` (mobile 앱)
- `https://guideone.app/auth/callback` (web 빌드, Phase 1 예정)
- `https://*-guideone.vercel.app/auth/callback` (preview 빌드, optional)

OAuth provider 별 secret 은 1Password `GuideOne / OAuth / google-{client_id|secret}`
참조. 회전 시 §5 절차 따름.

---

## 4. RLS policy 잠금 진단 + 복구

### 진단

```sql
-- 특정 사용자가 조회 가능한 row 카운트 확인 (anon perspective)
SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claims = '{"sub": "{{USER_ID_UUID}}", "role": "authenticated"}';
SELECT COUNT(*) FROM public.bookmarks;  -- 정상 사용자 기준 0~수십 row 예상
RESET ROLE;
```

0 row + 다른 사용자도 0 → RLS policy 문제. Supabase Dashboard → Database →
Policies 에서 최근 변경 history 확인.

### 임시 복구

```sql
-- 한 테이블만 RLS 잠시 OFF (위험 — 끝나면 즉시 ON)
ALTER TABLE public.bookmarks DISABLE ROW LEVEL SECURITY;
-- 정상 정책 재배포 후
ALTER TABLE public.bookmarks ENABLE ROW LEVEL SECURITY;
```

⚠️ RLS OFF 동안은 모든 사용자가 모든 row 접근 가능. 30분 초과 X. PIPA log 필수.

---

## 5. Supabase URL / anon-key 회전

### When

- anon-key 가 GitHub / 외부에 노출됨
- 프로젝트 마이그레이션 (singapore → seoul region)
- Supabase 무료 → 유료 전환

### Steps

1. Supabase Dashboard → Settings → API → "Reset anon key"
2. 새 키를 1Password `GuideOne / Supabase / anon-key` 갱신
3. GitHub Secrets 갱신:
   - `EXPO_PUBLIC_SUPABASE_URL` (URL 변경 시)
   - `EXPO_PUBLIC_SUPABASE_ANON_KEY`
4. EAS Build secret 갱신:
   - `eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value <new-key>`
5. 다음 EAS Build 또는 `expo-updates` OTA 푸시로 클라이언트 전파
6. **회전 직후 ~1시간**: 구 토큰 보유 사용자 모두 401 → 클라이언트가 §3b session
   restore tolerance 로 in-memory 보존 → foreground 시 재로그인 안내

---

## 6. 계정 영구 삭제 (PIPA §39)

### 사용자 요청 채널

- 앱 내 "계정 탈퇴" → mobile `deleteAccount()` (auth.ts L276-323) — Phase 0
  store wipe 만 수행
- Phase 1: 추가로 백엔드 `DELETE /users/:id` → Supabase row cascade

### Phase 0 / Phase 1 hybrid 수동 fallback

```sql
-- 1) auth.users 삭제 — cascade 로 RLS row 도 함께 정리
DELETE FROM auth.users
 WHERE email = '{{USER_EMAIL_LOWERCASE}}';

-- 2) public schema 의 user-owned row 잔존 확인 (cascade 미설정 시)
SELECT 'bookmarks', COUNT(*) FROM public.bookmarks WHERE user_id = '{{USER_ID_UUID}}'
UNION ALL
SELECT 'profiles', COUNT(*) FROM public.profiles WHERE id = '{{USER_ID_UUID}}'
UNION ALL
SELECT 'notes',     COUNT(*) FROM public.notes     WHERE user_id = '{{USER_ID_UUID}}';

-- 3) 잔존 row 있으면 명시적 DELETE (table 별)
DELETE FROM public.bookmarks WHERE user_id = '{{USER_ID_UUID}}';
DELETE FROM public.profiles  WHERE id      = '{{USER_ID_UUID}}';
DELETE FROM public.notes     WHERE user_id = '{{USER_ID_UUID}}';
```

PIPA §21 (삭제 로그): `audit.deletion_log` 테이블에 `{user_id_hash, deleted_at,
operator}` 만 기록 (이메일·이름 X).

---

## 7. BODY_GATE 백엔드 거부 — 정상 사용자 화이트리스트

### 신호

- 사용자가 정상 로그인 후 첫 API 호출이 `403 BODY_GATE_DENIED`
- 백엔드 Cloud Run log 에 `BODY_GATE_ENABLED=1` + license claim 미일치

### 임시 화이트리스트 (Cloud Run env)

```bash
# Cloud Run 환경 변수에 화이트리스트 user-id (콤마 구분)
gcloud run services update guideone-backend \
  --update-env-vars BODY_GATE_BYPASS_USER_IDS={{USER_ID_UUID_LIST}} \
  --region asia-northeast3
```

- 효과: 해당 user-id 만 BODY_GATE 통과
- 24시간 후 자동 만료 — 백엔드에 별도 cron 또는 수동 unset
- 영구 정책 변경은 R201 작업 (license claim 시드 확장)

---

## 8. 게스트-only mode 비상 롤백

Supabase 가 완전히 다운되었거나 anon-key 가 의심스러우면 전체 사용자를 게스트
모드로 강제 전환:

1. EAS / Vercel CI 에서 `EXPO_PUBLIC_SUPABASE_URL` 을 **빈 문자열** 로 설정
2. 다음 OTA 푸시 또는 빌드 시 callback.tsx 의 `supabaseClient = null` 분기로
   진입 → "데모 모드" 안내
3. 본 app 진입 자체는 mobile/src/stores/auth.ts 의 `startGuestSession()` 으로
   가능 (게스트 user `{kind:'demo', email:'demo@local', licenseTier:'visitor'}`)
4. 사용자에게 인앱 공지 + 카카오톡 그룹 안내 ("인증 서버 점검 중 — 데모 모드로
   둘러보실 수 있어요")
5. 복구 후 anon-key 재주입 + OTA 재푸시. 사용자 데이터는 secureStorage 에 그대로
   유지 (게스트 모드는 read-only)

---

## 9. Postmortem 템플릿

복구 작업 후 24시간 이내에 `docs/round-NNN-postmortem.md` 작성:

```markdown
# Postmortem — {{Incident name}}

## Timeline
- {{HH:MM KST}} — 신호 감지
- {{HH:MM KST}} — Operations Lead 호출
- {{HH:MM KST}} — playbook §N 적용 시작
- {{HH:MM KST}} — 복구 완료

## Impact
- 영향 사용자 수 (대략): {{N}}
- 영향 기능: {{login / API / RLS / …}}
- 데이터 손실: {{None / Partial / Full}}

## Root cause
{{1-2 문단, 5 whys 분석}}

## Fix
- 적용 playbook 섹션: §{{N}}
- 코드 변경 (있으면): {{PR link}}

## Prevention
- 추가할 모니터링: {{e.g. Supabase fetch error rate alert}}
- 다음 Round 후보: {{R-NNN}}
```

---

## 10. 빠른 참조 카드 — 사용자 보고 → playbook 섹션

| 사용자 호소 | 의심 시나리오 | 첫 진입 |
|---|---|---|
| "로그인이 무한 spinner" | Supabase 다운 | §8 (게스트 모드 안내) → §5 (필요 시 회전) |
| "이메일 인증 링크가 안 와요" | 이메일 미수신 / spam | §1 (재전송) → §2 (수동 verify) |
| "비밀번호 재설정 이메일이 안 와요" | 동일 | §1 → §1.b |
| "로그인 후 데이터가 안 보여요" | RLS 잠금 | §4 |
| "갑자기 로그아웃됐어요" | session refresh 실패 / anon-key 회전 | §3b (resilience plan), 회전 시 §5 |
| "계정 탈퇴하고 싶어요" | PIPA §39 | §6 |
| "403 Forbidden 떠요" | BODY_GATE | §7 |
