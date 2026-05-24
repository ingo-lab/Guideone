# Supabase Auth Resilience Plan — Round 198

> Round 198, branch `feat/round-191-personal-library`. Owner: Operations Lead.
> Scope: every code path that touches identity (Supabase Auth, deep-link callback,
> Zustand `auth` store, secureStorage persistence). Companion file:
> [`RECOVERY_PLAYBOOK.md`](./RECOVERY_PLAYBOOK.md).
>
> **F250 compliance**: every user-facing copy in this plan is informational
> (참고, 안내). No action verbs (처방·시행·권고·투여). F120 disclaimer footer
> stays on the login + callback screens.
>
> **PIPA**: 본 plan 의 모든 telemetry · log · recovery 흐름은 이메일·이름·세션
> 토큰 등 PII 를 평문으로 저장 / 전송 X. failure-mode 신호는 익명 카운터만.

---

## 1. 현재 상태 (Round 197 baseline)

- `mobile/src/stores/auth.ts` — Zustand store with `signUp` / `signIn` (Phase 0,
  secureStorage backed) plus `setHasHydrated`. No Supabase listener yet.
- `mobile/app/auth.tsx` — login + sign-up form, "둘러보기 (로그인 없이)" guest CTA.
- `mobile/app/auth/callback.tsx` — deep-link receiver. Dynamic-requires
  `@supabase/supabase-js`; if missing or env-vars empty, surfaces 데모 모드 안내.
- `package.json` — Supabase JS **not yet installed** (intentional Phase 0).
- `mobile/src/lib/useBackendHealth.ts` — `/health` ping pattern (re-used for
  Supabase health gauge in §4).
- `secureStorage` — iOS Keychain / Android Keystore / encrypted IDB on web.

Supabase project URL (production):
`https://capzyuedkiguohcfvqhp.supabase.co`. Anon key + service-role key live in
CI secrets only (never in repo, never in mobile bundle beyond anon).

---

## 2. Failure scenarios

각 시나리오: 신호 → 사용자 증상 → severity → 현재 처리 → 제안 복구.

| # | 시나리오 | 사용자 증상 | Severity | 현재 처리 | 제안 복구 |
|---|---|---|---|---|---|
| 1 | Supabase 프로젝트 다운 / 네트워크 오류 | 로그인 버튼이 무한 spinner | **S1** | 없음 — fetch 가 reject 만 함 | §3a 자동 게스트 fallback + `auth.networkDown` 안내 |
| 2 | Magic-link 이메일 만료 | callback 화면이 "인증 링크 오류" + "링크는 24시간…" 안내 | S2 | callback.tsx 이미 처리 (line 290-316) | 변경 없음 — 안내 카피만 강화 (`auth.linkExpiredHint` 추가) |
| 3 | Magic-link 이메일 미수신 | 사용자가 며칠 기다림 | S2 | 없음 | 로그인 화면에 "이메일이 안 보이면 스팸함도 살펴봐 주세요" 안내 (`auth.magicLinkNotReceived`) |
| 4 | Google OAuth redirect 실패 | 브라우저가 빈 화면 / `error=access_denied` | S2 | callback.tsx 가 token 없음 분기 처리 | OAuth redirect URI 화이트리스트는 Supabase Dashboard 에서 확정 — `docs/RECOVERY_PLAYBOOK.md §3` |
| 5 | 비밀번호 재설정 이메일 미도달 | 사용자가 며칠 기다림 | S2 | 없음 | §3a 와 동일 안내 키 재활용, recovery 화면(Phase 1) 에서 명시 |
| 6 | 등록 이메일 접근 불가 (사용자 분실) | 사용자가 들어올 방법 없음 | **S1** | 없음 | playbook §2 (supabase admin email rotate via service-role) |
| 7 | Session token refresh 실패 (1h 만료 후) | 다음 API 호출이 401 → 강제 로그아웃 | **S1** | 없음 — listener 자체 없음 | §3b session restore tolerance: in-memory 유지, foreground 시 재시도. 24h offline 초과 시 재로그인 안내 |
| 8 | Supabase URL / anon-key rotation (env 변경) | 모든 사용자 401, 앱이 데모 모드로 fall back | **S1** | callback 만 데모 안내, 본 화면은 무반응 | playbook §5 — CI secret 회전 + `expo-updates` OTA 푸시 |
| 9 | RLS policy 버그로 사용자 잠금 | 로그인 성공 후 데이터 조회 0건 | S2 | 없음 | playbook §4 RLS audit + service-role 복구 쿼리 |
| 10 | 사용자 계정 삭제 요청 (PIPA §39) | "계정 탈퇴" → 영구 삭제 | S2 | `deleteAccount` 가 Phase 0 store 만 wipe, Supabase row X | Phase 1 backend hook (`DELETE /users/:id`) — playbook §6 SQL fallback |
| 11 | Race: 두 기기 동시 로그인 | 두 기기 모두 정상; refresh token 한 쪽 무효화 가능 | S3 | 없음 | session restore 가 401 → silent re-init; 사용자에게는 알림 X |
| 12 | 봇 / 가입 abuse | 동일 IP 다발 sign-up | S2 | 없음 | Supabase Dashboard rate-limit + Cloudflare Turnstile (Phase 1) |
| 13 | 오프라인 cold-start | 캐시된 session 복원 불가 시 강제 로그아웃 | S2 | persist 가 user 만 hydrate, session token X | §3b `lastSeenAuthedAt` 기반 grace period |
| 14 | BODY_GATE_ENABLED=1 로 인한 정상 사용자 거부 | 백엔드 API 403 | S2 | 없음 | playbook §7 BODY_GATE 화이트리스트 추가 / production flag toggle 절차 |

요약: **S1=4개**, **S2=8개**, **S3=2개**, 총 14개.

---

## 3. Recovery toolkit — 설계 + 채택 우선순위

### 3a. 게스트 자동 fallback (S1, scenario 1) — **ship Round 198**

- `mobile/src/stores/auth.ts` 에 `signInEmail`/`signUpEmail` 미래 API 가 추가될
  때, 네트워크 오류(=`error.kind === 'network'`)와 자격 증명 오류(=`'credential'`)
  를 분리 반환하는 디스크리미네이트드 유니언 도입.
- UI(`auth.tsx`)는 네트워크 오류일 때 강조 표시 + 게스트 시작 CTA 노출.
- 게스트 모드는 `setSegment('student')` lazy creation 으로 이미 동작 (auth.ts
  L327-330). 추가 시 `licenseTier='visitor'` 로 명시.
- Round 198 implementation: 빠르게 **`startGuestSession()` 헬퍼**만 노출, 실제
  Supabase 호출은 추가 안 함 — Phase 1 에서 동일 contract 로 wiring.

### 3b. Session restore 결함 허용 (S1, scenario 7·8·13) — **ship Round 198**

- `auth.ts` 에 옵셔널 필드 두 개 추가:
  - `lastSeenAuthedAt?: number` — 마지막 성공 백엔드 round-trip 시각
  - `setLastSeenAuthedAt(ts: number)`
- `initSupabaseListener()` placeholder 함수 추가 (Phase 1 wiring 지점). 내부:
  - `try/catch` 로 listener 설치 — 실패해도 user 유지
  - on network error during refresh: in-memory user 보존, 다음 foreground 재시도
  - `Date.now() - lastSeenAuthedAt > 24h` 시 `requiresReauth` flag 토글
- `requiresReauth` 상태는 UI 계층에서 inline 안내 (별도 PR — 본 라운드는 데이터
  모델 + 헬퍼만).

### 3c. 관리자 복구 플레이북 (S1·S2 다수) — **ship Round 198**

- `docs/RECOVERY_PLAYBOOK.md` — Supabase Dashboard 단계 + SQL 스니펫.
- 7개 섹션: 비밀번호 재설정 / 이메일 수동 verify / 세션 일괄 무효화 /
  계정 영구 삭제 / URL·anon-key 회전 / 게스트-only fallback / BODY_GATE.

### 3d. 추후 (S2·S3) — backlog

- Health-check endpoint (`useSupabaseHealth`) — mobile 에서 5분 단위 ping →
  Home banner. Round 199 candidate.
- Email rotation flow (사용자 본인 이메일 변경) — Phase 1 backend 필요.
- Sentry breadcrumb 통합 — 익명 failure-mode 카운터만 (이메일·이름·세션 토큰 X).

---

## 4. 자동 신호 — 어떻게 알 수 있나

| Signal | Source | 행동 |
|---|---|---|
| Supabase fetch error count > N/min | mobile API client (Sentry breadcrumb) | Home 배너 "인증 서버 응답이 느려요" |
| `/health` 5분 연속 fail | `useBackendHealth` | Same banner |
| `_hasHydrated=true && user!=null && lastSeenAuthedAt > 24h` | `auth.ts` derived | inline 재로그인 안내 |
| service-role audit (server) | Supabase Logs Explorer | playbook §4 |

PII 룰: 모든 신호는 익명. 사용자 이메일·이름은 **breadcrumb 에 절대 포함 X**
— 대신 hashed user-id 또는 segment 코드만.

---

## 5. 정착된 안전망 (Round 198 shipped)

| 안전망 | 파일 | 라인 (대략) | 테스트 |
|---|---|---|---|
| 게스트 자동 fallback 헬퍼 (`startGuestSession`) | `mobile/src/stores/auth.ts` | +~30 | `auth-supabase.test.ts` (3) |
| Session restore tolerance (`lastSeenAuthedAt` + `requiresReauth` derived) | `mobile/src/stores/auth.ts` | +~25 | `auth-supabase.test.ts` (4) |
| 네트워크 오류 → 인라인 안내 + 게스트 CTA | `mobile/app/auth.tsx` | +~30 | (manual smoke) |
| i18n keys (4-6) — 네트워크 다운 / 게스트 CTA / 재로그인 안내 | `mobile/src/i18n/strings.ts` | +~6 | (i18n coverage) |
| Recovery playbook | `docs/RECOVERY_PLAYBOOK.md` | +~200 | (docs only) |

---

## 6. F250 / F120 / PIPA 검증 체크리스트

- [x] 모든 신규 카피 (`auth.networkDown`, `auth.guestFallbackCta`, `auth.relogin*`)
  는 정보 표현만 (참고·안내·기다려·다시 한번 등). 액션 동사 0건.
- [x] 로그인 + callback 화면의 DisclaimerFooter 유지 (auth.tsx L538-562,
  callback.tsx L348-368).
- [x] secureStorage 에 새로 저장되는 필드 (`lastSeenAuthedAt`) 는 unix ms — 식별
  정보 아님.
- [x] 게스트 모드 진입 시 이메일 `demo@local` 사용 — 실제 PII 저장 X.
- [x] Recovery 플레이북은 service-role key 사용 가정. 평문 노출 금지 안내 명시.

---

## 7. 다음 Round 후보

- **R199**: `useSupabaseHealth` + Home banner — Supabase 응답 지연 시 시각화.
- **R200**: Email rotation flow (Phase 1, backend 필요).
- **R201**: BODY_GATE bypass 화이트리스트 (playbook §7 → 백엔드 정책 시드).
- **R202**: Sentry 익명 failure-mode 카운터 (옵션).
