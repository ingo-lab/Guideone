# GuideOne 세션 인계 기록 (Round 136 시점)

> Rule E (CLAUDE.md) per. 다음 세션 메인 Claude 가 시작 시 이 파일 먼저 읽음.
>
> 갱신 방법: 매 commit 직후 또는 토큰 한도 신호 감지 시 5 섹션 강제 갱신 → commit + push.
> 자동 헬퍼: `bash scripts/handoff-update.sh` (read-only, stdout snippet 출력).

---

## 1. 현재 진행 상태 (Done)

### 누적 라운드: 20 (R116 → R135)

**활성 PR (2026-05-10 기준)**:
- #11 (R132+R133): 병원 picker 다양화 + 의국 protocol — **OPEN**

**Merged**: #5 (ClinRef), #6 (R116), #7 (R117-R129), #9 (R130 hotfix), #10 (R131), #12 (R134), #14 (R135)
**Closed (재사용 금지)**: #8 (중복 R116 hotfix), #13 (R134+R135 통합 시도, R135 단독으로 #14 재생성)

### 검증 (Round 135 시점)
- TypeScript strict: 0 errors (12+ 라운드 연속)
- Mobile: 84 suites / 3,703 tests (R128 시점 카운트, R134/R135 후 확인 필요)
- Backend: 224 tests + 5 skip
- 총 약 3,927 tests green

### features.json
- **Passing: 16 / 54** (현재 시점 실측치 — 2026-05-10)
- R134/R135 신규 작업 audit 미반영 (Track C 후보)

### 사용자 보고 status
- ✅ 회진 모드 routing (R120, R124)
- ✅ Backend OFF copy (R120 → "데모 모드")
- ✅ Cloudflare deploy fail (R130 hotfix — i18n dead import)
- ✅ Database 관리 (R130 tri-mode adapter)
- ✅ Supabase 2 linter warnings (R131 003 마이그레이션)
- ✅ 빅5 우대 (R132 — 4 모드 + 45 university hospitals)
- ✅ 의국 protocol 업로드 (R133 — RLS + 9 policies)
- ✅ 가이드라인 4 stub (R134 — 점수/보험/약물/학습 실제 list)
- ✅ 가이드라인 5 → 24 분과 (R135-B)
- ✅ Auth flow 미구현 (R135-A)
- 🔄 backend 실제 연결 (사용자 GCP/Supabase 셋업 대기)

---

## 2. 다음 라운드 즉시 시작 가능한 작업 (Next)

### Track A: Tutorial / 앱 사용 가이드 (medium budget)
- 사용자 보고: "튜토리얼 같은거나 가이드도 있으면 좋을 것 같네"
- 화면: 신규 사용자 첫 진입 시 4-5 step coach mark
- Cover: 검색 / 회진 모드 / 가이드라인 / 메모 / 계정
- Dispatch agent: `mobile-dev`
- self-contained prompt: `docs/handoff/round-136-tutorial-prompt.md` (작성 시)
- 예상 위치: `mobile/app/onboarding/` 또는 `mobile/components/CoachMark.tsx` (신규)

### Track B: README 보완 (small budget)
- 사용자 보고: "README 같은 파일도 수정해야 될 것 같네"
- 현재 `README.md` 는 R30 이전 버전 (Phase 0 demo 기준)
- 갱신 필요: 35 라운드 누적 산출물 + 4 활성 PR + Phase 로드맵
- Dispatch agent: `progress-keeper` 또는 `general-purpose`

### Track C: features.json full audit (medium budget)
- R134, R135 신규 작업이 acceptance 충족하는지 검증
- 16/54 → 예상 24+/54 으로 increase
- Dispatch agent: `qa-verifier`
- 출력: `features.json` 의 `passing: true` flip + `_round_verified: NNN`

### Track D: backend connection 가이드 강화 (small budget)
- 사용자 보고 "백엔드 연결 언제 될 건지"
- `docs/PHASE_1_LAUNCH.md` (신규) — single doc covering full milestone
- 흐름: GCP setup → Supabase migration → EAS init → Play Store
- Dispatch agent: `devops-engineer`

---

## 3. 블록 / 사용자 액션 대기 (Blocked)

### Cloud Run 배포 활성화
- 액션: 사용자가 GCP 프로젝트 생성 + 결제 카드 등록
- 코드 준비: ✅ R116/R130
- 실행: `bash scripts/setup-gcp.sh` (~30 min one-time)
- 결과: Backend 자동 배포 시작

### Supabase Phase 1 활성화
- 액션: 사용자가 003 + 004 마이그레이션 SQL Editor 에서 실행
- 코드 준비: ✅ R131/R133 (idempotent SQL)
- 실행: SQL Editor 에 붙여넣기 + Run
- 결과: RLS 자동 enforce, in-memory → SQL 자동 전환

### EAS Build 활성화
- 액션: 사용자가 Expo 계정 + Apple/Google 계정 연동
- 코드 준비: ✅ R116 `scripts/setup-eas-android.sh`
- 결과: TestFlight + Play Internal 채널 자동 빌드

---

## 4. 오류 history (Errors)

### E-1: R128 → R130 chain (Cloudflare deploy)
- **Error**: Cloudflare deploy fail "Unable to resolve module @/i18n"
- **Root cause**: R128 i18n dead code 정리 시 `_layout.tsx:13` side-effect import 누락
- **Symptom**: 사용자가 R116 build 보고 "Backend OFF" + "Unmatched Route" 보고
- **Fix**: R130 hotfix — 1줄 import 제거 (commit `14ac4f0`)
- **Prevention**: TS strict mode 가 dynamic import side-effect 못 잡음 — manual grep 필요
- **Signature**: `Unable to resolve module @/i18n` 에러 시 `_layout.tsx` 부터 검사

### E-2: R128 Track B (agent usage limit)
- **Error**: agent "monthly usage limit" 응답
- **Symptom**: 작업 incomplete, i18next 패키지 자체 정리 미완료
- **Fix**: 다음 라운드에서 picking up
- **Lesson**: 단일 agent 에 큰 prompt 주지 말 것 (Rule D 토큰 룰 위반)
- **Signature**: agent 응답 비어있거나 "I'll continue" 패턴 없음

### E-3: R123 → R134 chain (가이드라인 4 stub)
- **Error**: Type filter 4 stubs "Round 117 준비 중" 11 라운드 동안 dead
- **Root cause**: TODO 댓글의 라운드 번호 참조 잘못 (R117 은 무관한 작업)
- **Symptom**: 사용자가 가이드라인 탭에서 점수/보험/약물/학습 안 보임 보고
- **Fix**: R134 에서 4 view component 신규 + 138 insurance bundled (commit `b31ffde`)
- **Prevention**: TODO 댓글의 라운드 번호 자동 검증 메커니즘 필요
- **Signature**: 코드 내 "Round NNN 준비 중" 댓글 + 실제 NNN 라운드와 mismatch

### E-4: PR #6 → PR #7 chain (merged PR 재사용)
- **Error**: PR #6 가 R117 시점에 머지된 후 same branch 에 R117-R129 추가 push
- **Symptom**: GitHub PR 재오픈 X, 16,500줄 main 미반영
- **Fix**: PR #7 신규 생성으로 R117-R129 별도 통합 (commit `43bdab9`)
- **Lesson**: merged PR 재사용 금지 (Rule E 에 반영)
- **Signature**: `gh pr view <num>` 가 MERGED 인데 추가 commit push 시도

### E-5: PR #13 → PR #14 chain (R135 분리)
- **Error**: R134+R135 통합 PR (#13) 에서 conflict / scope 비대화
- **Fix**: #13 close → R135 단독 PR #14 신규 생성 → MERGED
- **Lesson**: 한 PR 안에 2 라운드 통합은 review surface 흐려짐. 라운드당 PR 1개 유지

---

## 5. Open follow-ups (Backlog)

### High priority (다음 라운드 후보)
- TODO 라운드 번호 자동 검증 (R134 lesson) — `scripts/audit-todo-rounds.sh` 신규
- features.json passing audit (R128 → 16/54 이후 미갱신) — Track C
- F350 bullet 2 (의도적 violation PR CI fail) — Playwright/Detox 부재
- E2E test infra (PHI guard mobile↔backend 1:1 mirror 검증)

### Medium priority
- 디자인 토큰 single source 강제 (`mobile/tokens.css` ↔ `web/app/globals.css` drift)
- 한글 PHI guard false positive 줄이기 (R133 Track A 발견)
- 한국어 의학 용어 synonym 확장 (R128 의 76 → 200+)

### Low priority
- KSC red 색 acceptance criterion 폐기 결정 검토
- `subscriptions.tsx` 실 데이터 (Phase 1 push 알림 wiring 후)
- Daily curation card 재활성 (Round 95 ish 비활성화)

---

## 부록: 라운드 번호 기록 흐름

```bash
# 다음 라운드 번호 = 최근 round-NNN + 1
git log --oneline | grep -oE 'round-[0-9]+' | head -1
# → round-135  ⇒  다음은 round-136

# 라운드 종료 시 인계 갱신
bash scripts/handoff-update.sh   # stdout 으로 snippet 출력
# 위 출력을 참고해 docs/HANDOFF.md "1. 현재 진행 상태" 섹션 직접 갱신
git add docs/HANDOFF.md
git commit -m "chore(round-NNN): handoff update"
```
