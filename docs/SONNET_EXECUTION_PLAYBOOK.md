# GuideOne — Sonnet 실행 플레이북 (R301–R312)

> 작성: 2026-07-14 (R301) · 대상: **Sonnet 5 Operations Lead** (Fable 기획 → Sonnet 실행 핸드오프)
> 성격: `MASTER_HARDENING_PLAN.md`(무엇을/왜) · `MASTER_APP_VISION.md`(방향) 의 **실행 레이어(어떻게)** — 라운드별 복붙 가능한 에이전트 프롬프트 + 검증 커맨드 + 커밋 템플릿.
> 데이터 신선도: 2026-07-14 실측 (store 실명단·오펀 라우트는 grep/스크립트 실행 결과).

---

## 0. 사용법 (Darren 용 — 토큰 최소 명령)

한 줄이면 라운드가 돈다:

```
PLAYBOOK R301 해줘            ← 이 문서의 해당 섹션 그대로 실행
PLAYBOOK R304-R306 순서대로    ← 여러 라운드 연속 (라운드당 1 commit)
PLAYBOOK R309 는 보고만        ← dry-run (계획 확인 후 실행 승인)
```

Sonnet 은 시작 시 ① 이 문서의 해당 라운드 섹션 ② `git log --oneline -3` (round 번호 SoT) ③ `docs/HANDOFF.md` 헤더만 읽는다. 전체 컨텍스트 재탐색 금지.

## 1. 명령 체계 (Operations Lead 루프 — 매 라운드 동일)

```
[시작]  git log 로 round 번호 확정 → 이 문서의 라운드 섹션 로드
[분해]  트랙 표 그대로 에이전트 dispatch (프롬프트 복붙, 절대경로 유지)
        └ 같은 파일을 두 트랙이 만지면 즉시 순차로 전환
[통합]  에이전트 결과 diff 리뷰 → Operations Lead 가 공유 파일만 직접 수정
[게이트] ① npx tsc --noEmit = 0
        ② touched-suite jest (전체 스위트 금지 — CI 몫)
        ③ PHI/F250 grep: 액션동사(권고|시행|처방|투여) + looksLikePhi 우회 여부
        ④ (백엔드 라운드) python3 -m pytest 해당 테스트
[커밋]  라운드 섹션의 커밋 템플릿 사용, 1 라운드 = 1 commit, push
[인계]  3라운드마다 docs/HANDOFF.md 갱신
```

**에이전트 팀 매핑** (환경에 해당 subagent_type 없으면 `general-purpose` 로 대체하고 프롬프트는 동일):

| 트랙 성격 | 1순위 | fallback |
|---|---|---|
| RN 화면·store | `mobile-dev` | general-purpose |
| FastAPI·배치 | `backend-dev` | general-purpose |
| 스키마·마이그레이션 검토 | `database-engineer` | general-purpose |
| 테스트 작성 | `test-engineer` | general-purpose |
| 리뷰 게이트 | `code-reviewer` | — |
| 페르소나 검증(T7) | general-purpose (CLAUDE.md Rule B 템플릿) | — |
| 정리·삭제 | `refactor-cleaner` | general-purpose |

**하드 룰**: 공유 파일(`persistMigrate.ts`·`settings.ts`·`strings.ts`·`package.json`·`CLAUDE.md`)은 에이전트 위임 금지 — Operations Lead 직접 수정. 에이전트 프롬프트는 아래 것을 **수정 없이** 쓰되 `{ROOT}` = 레포 절대경로로 치환.

---

## 2. 라운드 큐

### 스프린트 α — 데이터 안전 마무리 (E2b, R301–R303)

> 배경: persist 59개 중 migrate 완비 5개뿐. zustand persist 는 version 불일치 시 **상태를 폐기**한다 — 앱 업데이트 한 번에 사용자 임상 데이터 소실. 헬퍼 `mobile/src/lib/persistMigrate.ts` (`createMigrator`, `createSafeRehydrate`) 는 R292 에 완성·검증됨. logbook.ts 가 적용 레퍼런스.

#### R301 · E2b-1: 사용자 콘텐츠 store 5개 (최우선 — 유실 시 복구 불가 데이터)

- **대상 실명단**: `caseNotes.ts` · `customChecklists.ts` · `myTubes.ts` · `ddayEvents.ts` · `rotationProgress.ts` (모두 version 필드 자체가 없음)
- **트랙**: A 단일 (mobile-dev). 파일 5개 + 테스트 1개.
- **에이전트 프롬프트 (복붙)**:

```
Read {ROOT}/mobile/src/lib/persistMigrate.ts and {ROOT}/mobile/src/stores/logbook.ts first —
logbook.ts is the reference application of createMigrator/createSafeRehydrate.

Apply the exact same pattern to these 5 stores (all currently have NO version field):
  {ROOT}/mobile/src/stores/caseNotes.ts
  {ROOT}/mobile/src/stores/customChecklists.ts
  {ROOT}/mobile/src/stores/myTubes.ts
  {ROOT}/mobile/src/stores/ddayEvents.ts
  {ROOT}/mobile/src/stores/rotationProgress.ts

For each store: add `version: 1`, `migrate: createMigrator('<persistKey>', 1, {})`,
and `onRehydrateStorage: createSafeRehydrate('<persistKey>')` inside the persist options.
Use the store's existing persist `name:` value as <persistKey>. Do NOT change state shape,
actions, or any other behavior. Do NOT log to other persisted stores (web SSR crash — see
persistMigrate.ts header comment).

Then extend {ROOT}/mobile/src/lib/__tests__/persistMigrate.test.ts with one test per store:
rehydrating a legacy payload (no version) must preserve all entries (zero data loss).

Return: files changed list + jest command to run.
```

- **검증**: `npx tsc --noEmit` 0 · `npx jest persistMigrate caseNotes customChecklists myTubes ddayEvents rotationProgress` green · 각 store 기존 테스트 회귀 0
- **커밋**: `fix(round-301): E2b-1 사용자 콘텐츠 store 5개 persist 마이그레이션 — 유실 0 보장`

#### R302 · E2b-2: 잔여 무버전 store 19개

- **대상 실명단** (R301 의 5개 제외한 전부): `abbrevPrefs` · `callLog` · `guidelinesFilter` · `mnemonicPrefs` · `noteComments` · `notifications` · `osceProgress` · `paging` · `physicalExam` · `pin` · `pinnedTools` · `prepProgress` · `quizReview` · `recentCalcs` · `roundPrep` · `roundsTimer` · `securityLog` · `shareHistory` · `shiftState`
- **트랙**: A(9개)‖B(10개) 병렬 (mobile-dev ×2) — 목록을 반씩 나눠 같은 프롬프트(R301 것에서 파일 목록만 교체). 두 트랙 모두 `persistMigrate.ts` 는 읽기 전용.
- **주의**: `pin.ts`·`securityLog.ts` 는 보안 store — state 필드명 절대 변경 금지. `shiftState.ts` 는 SS01 스파인 — 기존 테스트 7개 회귀 0 필수.
- **검증**: tsc 0 · `npx jest persistMigrate shiftState pin securityLog` + touched · 회귀 0
- **커밋**: `fix(round-302): E2b-2 잔여 19 store version+safe rehydrate`

#### R303 · E2b-3: version-only 29개에 migrate 스텁

- **대상**: `aiSummary` · `algorithm` · `auth` · `clinicalTips` · `communityReactions` · `comparisons` · `dailyCuration` · `drugInteractions` · `feeCodes` · `followup` · `guidelineAlerts` · `guidelineChangesRead` · `guidelineVersionDiffs` · `handoffReceived` · `hospitalProtocols` · `labValues` · `medicalRecords` · `notesTemplates` · `oncall` · `paperRecommendations` · `patientExplanations` · `readLater` · `recentSearches` · `roundsDashboardPrefs` · `scoreHistory` · `searchFilters` · `studyCards` · `tutorial` · `userPosts`
- **트랙**: A‖B‖C 3분할 (10/10/9). 프롬프트 동일 패턴 — 단 이들은 version 이 이미 있으므로 **기존 version 값 유지**, migrate/safe-rehydrate 만 추가. `settings.ts` 는 이미 완비라 목록 제외.
- **주의**: `auth.ts`·`medicalRecords.ts` 우선 배치(사용자 데이터). `oncall.ts` 는 rosterBridge 의존 — 테스트 6개 회귀 0.
- **커밋**: `fix(round-303): E2b-3 version-only 29 store migrate 스텁 — E2b 완결(59/59)`

### 스프린트 β — RG01 완결 + 오프라인 (R304–R306)

#### R304 · RG01 완결 (i18n + 페르소나 → passing:true)

- **트랙 A (Operations Lead 직접 — 공유 파일)**: `mobile/src/i18n/strings.ts` 에 키 4개 추가(`reasoning.eyebrow`=먼저 추론/Reason first, `reasoning.defaultPrompt`, `reasoning.commitCta`, `reasoning.myPrediction`) → `ReasoningGate.tsx` 의 하드코딩 한국어 4곳(`먼저 추론`/`결과를 보기 전...`/`예측했어요 · 결과 보기`/`내 예측:`)과 `CalcCompactRunner.tsx` 의 prompt 문자열을 `t(lang, …)` 로 교체. ReasoningGate 에 `lang` prop 추가(호출부는 settings 에서 주입).
- **트랙 B (general-purpose, T7 템플릿)**:

```
Read {ROOT}/content/personas/library.json.
Pick 5 personas spanning ≥3 categories, prime = 인턴·전공의 저연차 (RG01 은 학습 문맥
기능; 학생 1명 포함, 교수는 제외 가능).
Feature: RG01 ReasoningGate — 학습 모드 opt-in 시, 오프/학습 문맥에서 계산기 결과를
열기 전 예측을 1탭 커밋해야 공개. 당직·근무 중엔 자동 우회. spec:
{ROOT}/docs/superpowers/specs/2026-07-09-reasoning-gate-rg01.md
For each persona write 60-100 words daily-life impact: (a) when they'd enable it,
(b) what it replaces, (c) friction, (d) one risk. Return markdown checklist.
```

- **트랙 C (말미, Operations Lead)**: 트랙 B 결과를 `docs/persona-verification.md` 에 R304 batch 로 추가 + `features.json` RG01 → `passing:true, _persona_verified:true, _persona_count:5, _round_verified:304`. i18n-coverage 테스트 통과 확인.
- **검증**: tsc 0 · `npx jest ReasoningGate reasoningGate i18n-coverage CalcCompactRunner` green
- **커밋**: `feat(round-304): RG01 완결 — i18n 4키 + Rule B 페르소나 5명 → passing`

#### R305 · E3a: 가이드라인 본문 오프라인 폴백

- **문제 지점**: `mobile/src/lib/guidelineBody.ts:174` `fetchGuidelineBody` 가 try/catch 없이 raw fetch → 오프라인 병동에서 throw.
- **트랙 A (mobile-dev)**:

```
Read {ROOT}/mobile/src/lib/guidelineBody.ts and {ROOT}/mobile/src/lib/guidelineCache.ts
(the catalog-level 3-tier fallback — network → SQLite → bundled — is the pattern to mirror).

Task: make fetchGuidelineBody offline-safe.
1. Wrap the network call in try/catch.
2. On success: upsert the body into a new SQLite table `guideline_body_cache`
   (id, body, fetchedAt) via the same safeDb helper guidelineCache.ts uses.
3. On failure: return the cached body if present, tagged { stale: true, fetchedAt }.
   No cache → throw a typed GuidelineBodyOfflineError (NOT a blank screen — caller shows
   "오프라인 — 캐시 없음" copy reusing the R128 cache-copy pattern).
4. HARD CONSTRAINT (저작권): cache lives ONLY in runtime SQLite. Never write body text
   to bundled JSON, seeds, or source. Do not increase what is stored beyond last-viewed.
5. Caller (guideline detail screen) shows a staleness banner "N일 전 캐시" when stale.
Add tests: offline-with-cache returns stale body; offline-without-cache raises typed error.
Return: files changed + test command.
```

- **트랙 B (test-engineer, A 완료 후)**: 네트워크 mock 유닛 + 상세 화면 배너 렌더 테스트.
- **검증**: tsc 0 · 신규 테스트 green · 기존 guidelineCache 테스트 회귀 0 · **본문 0 byte 원칙 스윕**(번들/시드에 body 문자열 유입 무변화)
- **커밋**: `feat(round-305): E3a 본문 오프라인 폴백 — SQLite 캐시 + staleness 배너`

#### R306 · E3b: 홈 지연 마운트

- **문제**: `mobile/app/(tabs)/index.tsx`(718줄) 첫 페인트에 store 13개 + 위젯 15개 동기 마운트.
- **트랙 A (mobile-dev)**: above-fold(SS01 글랜스·NextStepRail·ShiftToolsRail) 외 위젯을 `InteractionManager.runAfterInteractions` 게이트 컴포넌트(`DeferredMount` molecule 신규)로 래핑. store 구독은 필요 필드 selector 로 좁힘. **렌더 결과물(최종 화면)은 동일해야 함 — 순서만 지연.**
- **검증**: tsc 0 · 홈 관련 스위트 회귀 0 · expo web 실행해 첫 페인트에 글랜스 노출 확인(스크린샷)
- **커밋**: `perf(round-306): E3b 홈 지연 마운트 — above-fold 우선 + selector 세분화`

### 스프린트 γ — 부채·전정 (R307–R309)

#### R307 · backend 기존 실패 수정

- **대상**: `backend/tests/test_migration_003.py::TestStatementParsing::test_create_policy_present` — main 에서도 실패(2026-07-14 stash 교차검증). 원인 추정: migration SQL 의 CREATE POLICY 문 파싱.
- **트랙 A (backend-dev)**: 테스트가 기대하는 정책문과 `backend/migrations/003*.sql` 실제 내용 diff → **구현이 맞으면 테스트를, 테스트가 맞으면 SQL 을** 수정(어느 쪽이 옳은지 근거를 커밋 메시지에 명시). `python3 -m pytest tests/test_migration_003.py -q` green.
- **커밋**: `fix(round-307): backend test_migration_003 기존 실패 수정 — 452/452`

#### R308 · T8 전정-1: 오펀 라우트 처리

- **후보 13** (2026-07-14 스크립트 실측): `calc/drug/index` · `checklist/index` · `compare` · `handoff/index` · `handoff/receive/index` · `index` · `modal` · `notes/templates/index` · `oncall/index` · `profile/protocols/index` · `reset-password` · `rounds/end` · `rounds/index`
- **⚠️ 오탐 주의**: `*/index` 라우트는 URL 이 디렉토리 경로(`/handoff`)라 grep 이 못 잡는 구조적 오탐. `index`(루트 게이트)·`modal` 도 시스템 라우트.
- **트랙 A (refactor-cleaner)**: ① `scripts/audit-orphan-routes.sh` 개선 — `*/index.tsx` 는 부모 디렉토리 경로(`/handoff`)로도 참조 탐색 ② 재실행 후 **진짜 오펀만** 리포트 (예상: `compare`·`reset-password`·`rounds/end` 근방) ③ 진짜 오펀은 삭제하지 말고 리포트만 — 처분(흡수/삭제)은 Operations Lead 가 code-reviewer 교차검증 후.
- **트랙 B (code-reviewer, A 후)**: 각 진짜 오펀에 대해 "삭제 안전 / profile 흡수 / 유지(딥링크 예약)" 판정.
- **커밋**: `chore(round-308): T8 오펀 감사 v2 — index-route 오탐 제거 + 처분 리포트`

#### R309 · T8 전정-2: store 통합 클러스터 #1 (신중 — 보고 후 실행 권장)

- **대상**: prefs 클러스터(위험 최소부터): `abbrevPrefs` + `mnemonicPrefs` + `roundsDashboardPrefs` → `prefsStore` (HARDENING E5b-5)
- **절차**: ① database-engineer 가 통합 스키마 + **구 키 3개 → 신 키 migrate 병합**(데이터 폐기 금지, E2b 헬퍼 사용) 설계 ② mobile-dev 가 소비처 치환(grep 으로 전 사용처 확인) ③ 구 store 파일 삭제는 소비처 0 확인 후
- **검증**: 구키→신키 병합 테스트(3 store 각각 데이터 보존) · 소비처 grep 0 · tsc 0
- **커밋**: `refactor(round-309): T8 store 통합 #1 — prefs 3→1 (migrate 병합, 유실 0)`
- **이후 클러스터**(라운드당 1개, 순차): #2 activityStore(recentCalcs+recentSearches+scoreHistory+pinnedTools) → #3 guidelineMetaStore → #4 collections → #5 notes → #6 duty(최후·최대 위험, SS01 회귀 전체 필수)

### 스프린트 δ — Phase B 근거 레이어 (R310–R312, VISION §3)

#### R310 · 계산기 citations + 골든 회귀 시드

- **트랙 A (mobile-dev)**: `mobile/src/features/calc/types.ts` 의 계산기 정의 타입에 `citations?: { pmid?: string; label: string }[]` 추가 → 대표 계산기 5종(CrCl Cockcroft-Gault·CHA₂DS₂-VASc·MELD·CURB-65·Wells DVT)에 원전 인용 기입 → `CalcCompactRunner` 결과 스트립 아래 "근거" 줄(pmid 는 pubmed 딥링크). **표시는 정보 제공만 — 액션 동사 금지(F250).**
- **트랙 B (test-engineer)**: `mobile/src/features/calc/__tests__/calc-golden.test.ts` 신규 — 위 5종에 대해 **MedCalc-Bench 방식 입력→기대값 골든 케이스 각 5개 이상 하드코딩**(벤치 데이터 재배포 아님 — 우리가 수기 검증한 케이스만. NIH 라이선스 이슈 회피). 이 파일이 Rule D 게이트 ⑤의 시드가 된다.
- **커밋**: `feat(round-310): Phase B-1 계산기 citations + 골든 회귀 시드 5종`

#### R311 · tutor 출처 카드 (인용 없는 답 없음)

- **트랙 A (backend-dev)**: `backend/routers/education.py` tutor/ask 응답 모델에 `citations: list[Citation]`(guideline_id·title·official_url·revised_at) 추가 — LLM 프롬프트에 "번들 인덱스 내 가이드라인만 인용, 없으면 빈 배열" 지시. **본문 인용 금지, 메타+링크만.**
- **트랙 B (mobile-dev, A 의 스키마 확정 후)**: `useTutorAsk` 훅 + 튜터 화면에 출처 카드(학회 딥링크 + 개정일 배지). citations 빈 배열이면 "출처 미확인 — 참고용" 라벨 강제.
- **검증**: 백엔드 pytest(응답 스키마) · 프론트 렌더 테스트 · F250 스윕
- **커밋**: `feat(round-311): Phase B-2 tutor 출처 카드 — 인용 없는 답 없음 원칙`

#### R312 · DUR API 배치 스캐폴드

- **트랙 A (backend-dev)**: `backend/lib/dur_client.py`(식약처 DUR API — data.go.kr/data/15056780, 병용·연령·임부 금기 등 8종) + `backend/routers/dur.py` `GET /api/v1/dur/{ingredient_code}` — 야간 배치는 후속, 이번엔 실시간 조회+로컬 캐시(sqlite). API 키는 env `DATA_GO_KR_API_KEY`(없으면 라우터 503 graceful). **표시 문구 계약: "금기 정보" 명사형만(F250).**
- **트랙 B (test-engineer)**: httpx mock 유닛 + 키 부재 503 테스트.
- **주의**: rate_limit 은 LLM 라우터 전용이므로 DUR 라우터에는 별도 일반 한도(분당 60) dependency 재사용.
- **커밋**: `feat(round-312): Phase B-3 식약처 DUR 조회 스캐폴드 (키 없으면 graceful 503)`

---

## 3. 실패 복구 (라운드 공통)

| 신호 | 행동 |
|---|---|
| 에이전트가 없는 파일 인용 | 재프롬프트에 "Read <절대경로> first. Do not invent paths." 추가 |
| tsc 에러 >20 | 트랙 rollback → 대상 파일 반으로 쪼개 재dispatch |
| jest 회귀 | 실패 로그+diff 를 debugger 에게 — 테스트 약화 절대 금지 |
| store 마이그레이션 후 데이터 사라짐 | 즉시 revert — migrate 는 유실 0 이 통과 기준 |
| 같은 커밋 3회 재시도 | 중단 → HANDOFF 5섹션 갱신 → 사용자 보고 |

## 4. 라운드 밖 상비 작업 (여유 시)

- CLAUDE.md 다이어트: Rule D 세부 → `.claude/skills/ops-lead/SKILL.md` 분리 (세션당 수천 토큰 절감)
- `docs/HANDOFF.md` 오래된 세션 블록 아카이브(`docs/handoff-archive/`)
- i18n 잔여 ~38 컴포넌트 (R262 식별) — 라운드당 3-4개씩
