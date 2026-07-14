# GuideOne — 견고성·방향성 마스터 플랜 (Sonnet 5 실행용)

> 작성: 2026-07-09 (Fable 5 검토 세션) · 실행 주체: Sonnet 5 (Operations Lead + 병렬 에이전트)
> 이 문서는 **한 장짜리 실행 지시서**다. 각 Epic은 Rule D 트랙 형식(자기충족 prompt, 라운드 단위)으로 쪼개져 있어, 세션이 바뀌어도 이 문서만 읽고 바로 dispatch 가능하다.
> 근거: 2026-07-09 병렬 감사 3종(구조·컴플라이언스·리서치) + idea-collider 방향성 라운드.
> 성격: `MASTER_PLAN.md`(기능 트래킹)·`ROADMAP.md`(전략)와 별개 — **감사 기반 견고성+출시차단 실행 스펙**.

---

## 0. TL;DR — 지금 이 앱의 진짜 상태

**좋은 것**: TS strict 0, ~13k 테스트, SaMD/PHI/저작권 가드 견고, SS01 스파인(방향성 씨앗) 완성.
**나쁜 것 (한 줄)**: 기능 수(91)·라우트(155)·스토어(65)의 양보다, **ErrorBoundary 0개 + persist migrate 5/59 + 백엔드 API 완전 개방**의 3개 조합이 앱을 "업데이트 한 번에 임상 데이터 소실 + 크래시 + LLM 비용 폭탄"에 노출시킨다. 출시 전 이 3개를 반드시 닫아야 한다.

**방향성 (idea-collider)**: 앱을 "메뉴(14탭)"에서 "**원장(ledger)**"으로 접는다. 홈은 결정 비용 0, 65 store는 하나의 임상 타임라인 뷰로, 로드맵에 "**전정(pruning) 라운드**"를 코드화해 비대화를 자정한다.

**실행 순서**: P0(출시 차단 5건) → 견고성 CRITICAL 2건 → 방향성 스파인 강화 → 전정 → i18n/백로그.

---

## 1. Epic 우선순위 맵

| Epic | 이름 | 심각도 | 예상 라운드 | 차단 관계 |
|---|---|---|---|---|
| **E1** | 출시 차단 P0 (API·Sentry·방침·면책) | 🔴 출시 차단 | 3–4 | 베타 제출 전 필수 |
| **E2** | 데이터 안전 (ErrorBoundary + persist migrate) | 🔴 CRITICAL | 3 | 업데이트 데이터 손실 방지 |
| **E3** | 오프라인 본문 폴백 + 홈 지연 마운트 | 🟠 HIGH | 2 | E2 후 |
| **E4** | 방향성: 임상 타임라인(원장) + 스파인 강화 | 🟡 방향성 | 4–5 | E2/E3 후 |
| **E5** | 전정(Pruning): store 65→~40, 오펀 라우트 정리 | 🟡 구조 | 3–4 | E4와 병행 가능 |
| **E6** | 에이전트팀·워크플로 업그레이드 (Rule D/E, 훅, 스킬, eval) | 🟢 메타 | 2–3 | 언제든 |
| **E7** | i18n 잔여 + 백로그 | 🟢 저우선 | N | 출시 후 |

---

## 2. Epic E1 — 출시 차단 P0 (제출 전 반드시)

> 근거: 컴플라이언스 감사 2026-07-09. 각 항목 실제 file:line 증거 있음.

### T-E1a · 백엔드 API 하드닝 (비용·악용 차단) — `backend-dev` + `security-auditor`
**문제**: `backend/main.py:151` `CORSMiddleware allow_origins=["*"]`(주석 "tighten in prod" 그대로) + rate limit 0건. `routers/search.py:94`, `routers/education.py:93`(tutor/mcq/AI 요약)가 Claude API를 **무인증·무제한** 호출 → 공개 시 LLM 프록시 비용 폭탄. (`Depends(get_current_user)`는 auth·workspace 라우터에만.)
**작업**:
1. `slowapi`(또는 Cloud Run 앞단) IP 기반 rate limit — LLM 경유 라우터에 분당 N회 캡.
2. CORS 화이트리스트: `guideone.pages.dev` + EAS 앱 origin만.
3. LLM 라우터에 최소 API key 또는 익명 rate-limit → 이후 auth 단계적.
4. Cloud Run 로깅에서 request body(prompt) 제외 확인 → "서버 보존 없음" 명문화 근거.
**검증**: 무인증 curl로 tutor 엔드포인트 429/401 확인. 회귀 0. 소유 경로: `backend/**`만.

### T-E1b · Sentry dead dep 결정 — `mobile-dev`
**문제**: `mobile/package.json:24` `@sentry/react-native` 존재하나 `Sentry.init` 0건. 데이터 안전 양식 "crash logs: Not collected"와 충돌(리뷰어가 SDK 존재만으로 수집 추정).
**결정 규칙**: 베타에서 crash 수집 **안 함** → **dep 제거**(가장 안전). 나중에 필요하면 그때 init + PII 마스킹.
**작업**: package.json에서 제거 + **lock 파일 함께 commit**(anti-pattern 표 준수). grep 잔여 import 0 확인.

### T-E1c · 개인정보처리방침 실사용 기준 개정 — Operations Lead 직접(문서 패치)
**문제**: `policies/privacy-policy-ko.md:141-151`이 Supabase/Fly.io/Kakao를 "향후 도입 예정"으로 나열하나 실제는 Cloud Run(GCP)+Anthropic. **GCP가 방침에 없음**, Fly.io는 있는데 안 씀.
**작업**: 제출 시점 실사용 수탁자(GCP, Anthropic)만 본문에, 미사용은 "향후 예정" 별도 섹션. 국외이전 표 동일 정리. Play 데이터 안전 양식은 **live 기준으로만**.

### T-E1d · 면책 훅 범위 수정 + 4개 화면 면책 추가 — `mobile-dev`
**문제**: `mobile/app/logbook.tsx`·`call-log.tsx`·`checklist-reader.tsx`·`review-queue.tsx`에 DisclaimerFooter 누락(Apple 1.4.1 리스크). 원인 = `.claude/hooks/validate-disclaimer.sh`의 `case`가 `app/cards|insurance|scores|legal/`만 감시 → 루트 화면 미탐지.
**작업**:
1. 4개 화면에 `DisclaimerFooter` 추가(기존 패턴 복제).
2. **훅 범위 확장**: case에 `app/*.tsx`(루트 임상 인접) 포함, 명백한 비임상(faq/settings/profile)은 allowlist 예외. 새 임상 화면이 또 생겨도 잡히게.
**검증**: 훅 수동 실행 → 통과. 더미 임상 화면으로 경고 발생 확인.

### T-E1e · SSO 스코프 결정 — Operations Lead가 사용자에게 1줄 확인 후 진행
**문제**: `features.json` F001/F002/F003(이메일·카카오·Apple SSO) 전부 `passing:false`인데 방침 84행은 "소셜 로그인" 약속. **Apple 심사: 계정 생성 제공 시 Sign in with Apple 의무** → 카카오(F002)만 넣고 F003 없으면 리젝.
**결정 옵션**:
- (A) 베타는 **로그인 없이** 출시(로컬 온리) → 방침/스토어에서 SSO·계정 문구 제거. **← 권장(가장 빠름, PHI-0 로컬 온리 철학과 정합)**
- (B) F001+F002+F003 셋 다 완성 후 제출(느림, Apple 의무 충족).
**작업(A)**: 스토어·방침 로그인 약속 제거. F070(봇)·F061/071/080(동기화·알림)도 베타 스코프 밖 문구 정리.

### T-E1f · 웹 계정 삭제 경로 — `web-frontend-dev` (A 채택 시 skip)
**문제**: `mobile/app/profile/delete-account.tsx` 존재하나 auth 미완이면 무동작. Play는 웹 삭제 URL도 요구.
**작업(B만)**: guideone.pages.dev에 삭제 요청 페이지 + E2E.

---

## 3. Epic E2 — 데이터 안전 (CRITICAL, 업데이트 손실 방지)

> 근거: 구조 감사 C1·C2. **가장 실존적 위험** — 앱 업데이트 한 번이 임상 로그를 지울 수 있다.

### T-E2a · 최상위 ErrorBoundary — `mobile-dev`
**문제**: `grep ErrorBoundary mobile/` = **0건**. 155 라우트 전체가 단일 렌더 throw / 스토어 hydration 실패에 white screen.
**작업**:
1. `mobile/src/ui/organisms/AppErrorBoundary.tsx`(class, getDerivedStateFromError) + 한국어 fallback("일시적 오류 — 다시 시도" + 재마운트).
2. `app/_layout.tsx` 최상위 래핑 + `(tabs)/_layout.tsx` 2차 경계(한 탭 크래시가 전체를 안 죽이게).
3. fallback에서 `securityLog`(기존 store)에 에러 시그니처 기록(PHI 0, 스택만).
**검증**: 강제 throw 컴포넌트로 fallback 렌더 확인. F250/PHI 비접촉.

### T-E2b · persist 마이그레이션 표준화 — `database-engineer` + `mobile-dev`
**문제**: persist 59개 중 version 없음 25개, version만 있고 migrate 없음 29개 → **54/59가 스키마 변경 시 상태 폐기**. 사용자 콘텐츠(`logbook` 최대 2000건·`caseNotes`·`customChecklists`·`myTubes`·`medicalRecords`)가 소실 가능.
**작업**:
1. `mobile/src/lib/persistMigrate.ts` 헬퍼 — `createMigrator(currentVersion, migrations)` + `onRehydrateStorage` 손상 감지·안전 리셋 로깅 표준.
2. **version 없는 25개에 version:1 + migrate 스텁 부여** — 사용자 콘텐츠 5종 먼저.
3. version-only 29개는 헬퍼로 migrate 스텁 일괄 적용.
**검증**: 구 키→신 스키마 마이그레이션 단위 테스트(각 콘텐츠 store). **절대 데이터 폐기 없이 병합**.
**주의**: 대량 수정 → 트랙을 콘텐츠(5)/일반(20)/version-only(29) 3 sub-track. 공유 헬퍼는 Operations Lead가 atomic 선확정 후 위임.

### T-E2c · persist 손상 복구 — `mobile-dev`
**작업**: 모든 통합 store `onRehydrateStorage`에서 파싱 실패 시 (a) 해당 store만 안전 리셋 (b) 나머지 보존 (c) securityLog 기록. 앱 전체 크래시로 번지지 않게(C1 상보).

---

## 4. Epic E3 — 오프라인 본문 폴백 + 홈 지연 마운트 (HIGH)

### T-E3a · 가이드라인 본문 오프라인 폴백 — `mobile-dev`
**문제**: `mobile/src/lib/guidelineBody.ts:174` `fetchGuidelineBody`가 try/catch 없이 raw fetch → 네트워크 실패 시 throw. CLAUDE.md가 광고하는 3-level fallback은 **카탈로그에만**, **본문 엔드포인트엔 오프라인 경로 0**. 오프라인 임상 현장(핵심 시나리오)에서 크래시.
**작업**: try/catch + SQLite 본문 캐시(최근 조회분) 폴백 + staleness 배너("N일 전 캐시"). 실패 시 빈 화면 아닌 "오프라인 — 캐시 없음" 안내(R128 캐시 카피 재사용).
**검증**: 네트워크 off 시 캐시 반환/안내. 저작권 가드 — **캐시는 세션 SQLite만, 번들·시드 저장 금지**.
**심화(리서치 부록 B)**: EAS Update `assetPatternsToBeBundled` + `GET /guidelines/changes?since=` 델타 싱크로 665 메타를 OTA 증분 갱신(중기).

### T-E3b · 홈 지연 마운트 — `mobile-dev`
**문제**: `app/(tabs)/index.tsx`(718줄)이 첫 페인트에 스토어 13개 + 위젯 molecule 15개를 전부 동기 마운트 → TTI 직렬 증가 + C2 폭발 반경 홈 집중.
**작업**: below-fold 위젯을 `InteractionManager.runAfterInteractions`/조건부 렌더로 분리. 스토어 구독을 selector 단위로 좁혀 rehydrate 폭발 반경 축소.
**검증**: 첫 페인트에 above-fold(SS01 글랜스 + 다음스텝)만. 회귀 0.

---

## 5. Epic E4 — 방향성: 임상 타임라인(원장) [idea-collider 카드 #1]

> "메뉴가 아니라 원장". 신규 콘텐츠 0 — 이미 있는 사용 행동을 가치로 전환(연료가 내부에 있음). 진짜 병목=import 도달률(코드 밖).

### T-E4a · 이벤트 버스 코어 — `mobile-dev` + `test-engineer`
**작업**: `mobile/src/stores/clinicalTimeline.ts` — append-only ring buffer(cap ~500, persist + migrate). `push({type, ref, ts})`. **ref = 도구 ID만, 환자/진단 텍스트 금지(looksLikePhi 게이트 재사용)** — 이 경계가 카드의 생사. 순수 selector(오늘/이번 로테이션).
**검증**: PHI 게이트 단위 테스트(환자 텍스트 push 시 strip). SaMD 비접촉.

### T-E4b · 기존 store 계측 — `mobile-dev`
**작업**: "이벤트 낼 가치 있는" 액션 ~12개에만 `timeline.push` 1줄(도구 열람·계산 완료·콜 기록·복습·체크 완료·가이드라인 조회). 나머지 53 store는 뷰로.
**주의**: 도메인별 sub-track. 남용 금지(모든 액션 push=노이즈).

### T-E4c · 홈 "오늘의 궤적" 블록 — `mobile-dev` + `ui-ux-designer`
**작업**: SS01 글랜스 아래 1블록 — 오늘 자동 기록 궤적 요약(수동 입력 0). "이번 로테이션에서 뭘 했나" passive 임상 저널. 로그북/콜로그/D-day는 이 원장의 **필터드 뷰**로 재배치(새 화면 X).
**Rule B**: 페르소나 5명 daily-life impact(전공의·인턴 prime).

---

## 6. Epic E5 — 전정(Pruning) [idea-collider 카드 #2]

> Rule D가 단조 증가만 하는 구조적 편향 → "음(-)의 라운드"를 코드화.

### T-E5a · 오펀 라우트 감사 스크립트 — `devops-engineer`
**작업**: `scripts/audit-orphan-routes.sh` — 라우트 155개 vs (탭 정의 + STATIC_SHORTCUTS + 인앱 `href`/`router.push` 참조) grep. 미참조 리포트(오펀 40~60 추정: `dday`·`compare`·`data-export`·`faq` 등). 오펀 단발 화면을 `profile`/`settings` 하위 흡수 또는 삭제.

### T-E5b · store 통합 6개 클러스터 — `database-engineer` + `mobile-dev` (순차)
**통합 맵 (65→~40)**:
1. **dutyStore** ← logbook + callLog + oncall + shiftState + roundsTimer + handoffProgress/handoffReceived
2. **activityStore** ← recentCalcs + recentSearches + scoreHistory + pinnedTools
3. **collectionsStore** ← bookmarks + readLater + myTubes + comparisons
4. **notesStore** ← caseNotes + notesTemplates + noteComments + patientExplanations + medicalRecords
5. **prefsStore** ← abbrevPrefs + mnemonicPrefs + roundsDashboardPrefs (또는 settings 확장)
6. **guidelineMetaStore** ← guidelineAlerts + guidelineChangesRead + guidelineVersionDiffs + guidelinesFilter + searchFilters
**주의**: **통합 시 반드시 migrate로 구 키 병합**(E2b 헬퍼, 데이터 폐기 금지). 1 클러스터 = 1라운드, 순차. 병렬 X(공유 타입 충돌).

### T-E5c · Rule D에 전정 트랙(T8) 추가 — Operations Lead (E6b와 함께)
**작업**: CLAUDE.md Track Templates에 **T8 "전정(Pruning)"** — 트리거: 신기능 4개마다 자동 1회. 산출: dead-route 리포트 + store 통합 후보 + 삭제 PR.

---

## 7. Epic E6 — 에이전트팀·워크플로 업그레이드

### T-E6a · 에이전트/커맨드 디렉토리 중복 제거 — Operations Lead
**문제**: `atelier-agents/`(16)와 `.claude/agents/`(16) 이름 동일 → stale drift. `atelier-commands/`(5)와 `.claude/commands/`(5)도 동일.
**작업**: `.claude/agents`·`.claude/commands`를 단일 SoT로. `atelier-*`는 삭제 또는 심링크. README 갱신.
**주의**: memory 노트대로 Rule D의 mobile-dev/backend-dev 등 실제 subagent 존재 확인 — 없으면 general-purpose fallback 유지.

### T-E6b · Rule D/E 업그레이드 — Operations Lead (CLAUDE.md 편집)
1. **T8 전정 트랙**(E5c) — 로드맵 자정.
2. **eval harness 룰**: 매 라운드 commit 전 정량 게이트(tsc / touched-suite jest / PHI-F250 grep / dead-link) 명문화 + **골든 계산기 회귀**(리서치 A) 추가.
3. **round 번호 SoT 재확립**: git log(round-274) vs HANDOFF(R289) 불일치 해소 — 브랜치별 규칙 명시.
4. **배경 에이전트 실패 복구**: 연결 오류(이번 세션 발생) 시 재spawn 프로토콜.
5. **CLAUDE.md 다이어트**(리서치 D3): Rule D 세부를 프로젝트 skill로 분리(superpowers `writing-plans` 패턴) → 세션 컨텍스트 예산 절약.

### T-E6c · 훅 강화 — Operations Lead
1. **validate-disclaimer 범위 확장**(E1d 연동).
2. **신규 PostToolUse 훅**: 새 store 생성 시 `version` 필드 없으면 경고(C2 재발 방지).
3. **PHI/F250 pre-commit grep 훅**(선택).

### T-E6d · PR 자동화 (중기, 리서치 D2) — `devops-engineer`
**작업**: `anthropics/claude-code-action`(MIT)으로 `.github/workflows/claude.yml` — 라운드→PR→F250 ban-word 체크를 PR 코멘트 자동 게시. 수동 라운드 커밋의 다음 단계.

---

## 8. Epic E7 — i18n 잔여 + 백로그 (출시 후)

- i18n 잔여 ~38 컴포넌트(R262) — 출시 후.
- features.json passing:false 중 베타 밖(F070 봇·F061/071/080 동기화·알림) 문구 정리(E1e 연동).
- SS01 잔여: 시프트 granularity(EM 3교대·수술일/외래일), 당직 주기 패턴.
- **콘텐츠 확장(리서치 C)**: 식약처 DUR API(병용금기 등 8종) 야간 배치→Supabase 캐시→성분코드 조회로 dosing/interaction "정보만" 제공(F250 준수). e약은요·HIRA 약가 인용 카드.

---

## 9. Sonnet 5 실행 규약 (이 계획을 돌릴 때)

1. **순서 고정**: E1 → E2 → E3 → (E4 ∥ E5) → E6(언제든) → E7(출시 후).
2. **트랙 병렬 규칙**: 같은 디렉토리 동시 수정 금지. 공유 파일(`persistMigrate.ts`·`clinicalTimeline.ts`·통합 store 타입·`CLAUDE.md`·`package.json`)은 **Operations Lead가 atomic 선확정 후 위임**.
3. **매 라운드 게이트**: tsc strict 0 → touched-suite jest → PHI/F250/SaMD grep → dead-link(가이드라인 변경 시) → **골든 계산기 회귀(도입 후)** → commit(`feat/fix/chore(round-NNN):`) → HANDOFF 갱신.
4. **Rule B**: 모든 user-facing(E4c 등)은 페르소나 5명 검증 후 features.json 플래그.
5. **가드 유지**: 저작권(본문 0 byte)·SaMD(액션 동사 F250)·PHI(looksLikePhi)는 전 Epic 비접촉 재확인.
6. **PR**: 새 브랜치·새 PR(닫힌 PR 재사용 금지). E1은 별도 PR(출시 차단, 우선 머지), E2~E3 별도 PR.
7. **에이전트 프롬프트**: 200–800단어 self-contained, 절대경로 소유 명시, 결과 형식 강제(Rule D 토큰 룰).

---

## 10. 리서치 부록 (외부 레퍼런스 — 전부 실존 확인 2026-07-09)

### A. 계산기 검증 스위트 (의료 정확성 CI)
- **MedCalc-Bench** (github.com/ncbi-nlp/MedCalc-Bench, NeurIPS 2024) — 55 계산기 × 1,000+ 입력→정답 골든셋. 겹치는 항목(CrCl·MELD·CHA₂DS₂-VASc)의 **회귀 스위트** → `calc-golden.test.ts`. **재배포 전 NIH 라이선스 확인, 테스트 전용·번들 미포함이면 리스크 최소.**
- **medical-calc-mcp** (Apache-2.0) — 121 계산기 DDD + 수식마다 PMID 인용. CalcCompactRunner에 `citations:[{pmid}]` 추가 참고.
- **medcalcmcp** (WinningHealth, Apache-2.0) — 입력 파라미터 zod 스키마화 → 계산기 입력 검증 강화.

### B. Expo 오프라인 콘텐츠 업데이트
- **EAS Update asset selection** (docs.expo.dev/eas-update/asset-selection) — `assetPatternsToBeBundled`로 665 메타를 **OTA 교체**(앱스토어 릴리스 없이). `expo-updates assets:verify` 배포 전 검증.
- **WatermelonDB 싱크 프로토콜**(MIT) — DB 교체 아님, **pull 델타 싱크**(`lastPulledAt`→`{changed,deleted}`)만 차용. FastAPI `GET /guidelines/changes?since=` → drizzle upsert, 665 전체 재다운 없이 증분.

### C. 한국 의료 공공 API (저작권 안전, F250 준수 가능)
- **식약처 DUR API** (data.go.kr/data/15056780, 이용허락 제한 없음, 무료 1만건/일) — 병용/연령/임부 금기 등 8종 상호작용. 저작권 걱정 없는 유일 공식 소스. 야간 배치→Supabase 캐시→성분코드 조회("금기 정보만"=F250 준수).
- **식약처 e약은요 API** (data.go.kr/data/15075057) — 제품명·효능·용법·주의·이미지. dosing 화면 "출처: 식약처 허가사항" 인용(본문 저장 X).
- **HIRA 개방시스템** — 약제급여목록·약가. 보험 layer 재검수 수동→API 배치.

### D. Claude Code 에이전트팀 practice (지금 놓치는 것)
1. **골든 데이터 eval harness** — 현 3,600 테스트는 대부분 UI/유닛. MedCalc-Bench 방식으로 계산기·검색 출력 회귀화 → 에이전트 변경의 **의료 정확성 리그레션을 CI에서** 잡기(E6b).
2. **PR 자동화 루프** — `anthropics/claude-code-action`(MIT) 라운드→PR→F250 리뷰 자동(E6d).
3. **CLAUDE.md 다이어트** — Rule D 세부를 프로젝트 skill로 분리(superpowers, 이미 설치) → 컨텍스트 예산 절약(E6b-5).
