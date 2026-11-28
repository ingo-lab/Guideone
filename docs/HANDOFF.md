# GuideOne 세션 인계 기록 (Round 221 시점)

> Rule E (CLAUDE.md) per. 다음 세션 메인 Claude 가 시작 시 이 파일 먼저 읽음.
>
> 갱신 방법: 매 commit 직후 또는 토큰 한도 신호 감지 시 5 섹션 강제 갱신 → commit + push.
> 자동 헬퍼: `bash scripts/handoff-update.sh` (read-only, stdout snippet 출력).

---

## ★ 세션 2026-06-23 (R327–R328) — 통합 복습 (학습 루프들을 한 흐름으로)

> examPrep(EX01)·가이드라인(GL01) 학습 루프가 모두 srCards 라, 한 복습 큐에서 출처를 보이게. 신규 feature 아님 — EX01·GL01 연결 강화. PR #148 누적.

### Done (worktree, `claude/round-291-roster-paste` → PR #148)

- **R327** **통합 복습 출처 배지**(`4aeab76`) — 점검: sr.tsx(FSRS 복습)는 `dueToday` 로 모든 srCards 를 이미 한 큐에 모음(통합 작동). 갭: 시험 오답(wrong:)·가이드라인 복습(glreview:)이 다 cardType='note' 라 라벨이 '노트'로 뭉침 → `cardSourceKey`/`cardSourceLabelKo`(순수, refId 프리픽스)로 출처 분리. DRY: isWrongNoteCard·isGuidelineReviewCard 재사용. (참고: `/review-queue` 는 별개 — logbook 기반 임상도구 추천.)
- **R328** **통합 복습 글랜스**(`9306663`) — `reviewSourceBreakdown`(순수): due 카드를 출처별 집계. `useReviewBreakdown` + `ReviewBreakdownGlance`(오늘 복습 N장 + 출처 칩 '시험 오답 5·가이드라인 복습 3·임상점수 1' + '복습 시작'→/learn/sr) → 학습 홈 배선. i18n `reviewbreakdown.*`·`srcshort.*`.

### 검증 기준선 (R328)
- sr 3 suites / 13 tests green(cardSource·reviewBreakdown·glance) · tsc strict 0 · eslint 0 · 전체 회귀 **255 suites / 17,710 tests** green.
- 신규 store 0. 저작권 0(메타 카운트만).

### Next — 포팅 잔여(선택)
- examPrep↔가이드라인 교차(과목→가이드라인 concept-atlas 존재, 역방향 후보). PR #148 머지 = 사용자.

### R330 (`471e75e`) — 가이드라인 약점 분석 (retention 축)
- `guidelineWeakAreas`(순수): 가이드라인 복습 카드의 FSRS 예측 회상률 낮은 것 = '외웠다 잊음'. examPeakSchedule.retrievability 재사용. `useGuidelineWeakAreas` + /guideline-review '잘 안 외워지는 가이드라인' 섹션. i18n glweak.*.
- 약점 두 축 완성: R325 회독(안 열어봄, stale access) vs R330 회상(외웠다 잊음, low retention). guidelineReview 4 suites/18 green · 전체 256 suites/17,724 green.

---

## ★ 세션 2026-06-23 (R323–R325) — 가이드라인 학습 루프 (examPrep 패턴 포팅, GL01)

> 사용자 방향: "examPrep 기능을 가이드라인에도(UI 참고)". examPrep 학습 루프(오답노트→복습·회독)를 가이드라인 도메인에 포팅. 신규 store 0(srCards·bookmarks 재사용). 저작권 0 유지. PR #148 누적.

### Done (worktree, `claude/round-291-roster-paste` → PR #148)

- **R323** **북마크 메모 → FSRS 복습 카드 브리지**(`2310597`) — `guidelineReviewBridge`(bookmarkToReviewPayload·bookmarksToReviewPayloads·selectGuidelineReviewCards, refId=`glreview:<bookmarkId>` 멱등). bookmarks store 의 기존 memo 필드(본인 작성)=오답노트 대응물.
- **R324** **복습 UI**(`f93d05e`) — `useGuidelineReview` 훅 + `/guideline-review` 화면(메모 단 가이드라인 → '복습 카드로'/전부 + 등록 카드 목록, /wrong-notes UI 미러) + 북마크 헤더 '복습' pill 진입. i18n `glreview.*`.
- **R325** **회독 진도**(`006b1bd`) — `aggregateGuidelineAccess`(순수): 북마크 열람 횟수(accessCount, recordAccess bump)+신선도 → '자주 봤는데 오래 안 본'=stale(복습 우선). `useGuidelineAccess` + `GuidelineAccessCard` → /guideline-review 섹션. i18n `glaccess.*`. *자동 신호(입력 0).*

### 검증 기준선 (R325)
- guidelineReview 4 suites / 16 tests green · tsc strict 0 · eslint 0 · 전체 회귀 **252 suites / 17,642 tests** green.
- 신규 store 0(srCards·bookmarks·settings 재사용). 저작권 0: 제목(서지 메타)+본인 메모/열람 횟수만, 가이드라인 본문 0 byte.

### Next — 포팅 잔여(선택) + 머지
- (선택) 가이드라인 도감/분석 역방향(내가 약한 영역) — 단, stale 이 이미 그 신호를 일부 제공.
- PR #148 머지 시점 = 사용자.

---

## ★ 세션 2026-06-22 (R320–R321) — 품질 패스 (컨벤션 정합 cleanup)

> 명시 백로그 소진 후 코드베이스 컨벤션 정합. 새 기능 0 · 동작·레이아웃 불변. PR #148 누적.

### Done (worktree, `claude/round-291-roster-paste` → PR #148)

- **R320** **placeholder 색상 토큰 정규화**(`ebf2cd3`) — app/ 전 화면 `placeholderTextColor` raw hex 95건(54파일; #8B95A1·#9CA3AF·#B0B8C1·#B0B9C5 4종) → 정전 토큰 `fg.tertiary` + 각 파일 `fg` import. R116 anti-pattern 정합. (함정: 이 환경 `grep`=ugrep, `-Z`=fuzzy라 null-delimited 실패 → `while IFS= read -r`로 특수문자 경로 안전 처리.)
- **R321** **examPrep 스크린 i18n**(`fc51856`) — wrong-notes·exam-target·exam-passes·concept-atlas chrome(헤더·라벨·버튼·placeholder·안내·a11y) 하드코딩 한국어 → ko/en 키(`wrongnote/examtarget/conceptatlas` 네임스페이스). `common.back`·`reviewpass.eyebrow` 재사용. 과목/분과 데이터 라벨은 유지.

### 검증 기준선 (R321)
- tsc strict 0 · eslint 0 errors · 전체 회귀 **248 suites / 17,536 tests** green(i18n 키 ko/en 완전성 테스트 포함).

### Next — 백로그 소진, 사용자 방향 확인 대기
- 후보: 스터디 보드(community, 사회적) · 아이콘 `color="#..."` raw hex cleanup(placeholder 외 잔여 hex) · examPrep 외 화면 i18n.
- PR #148 머지 시점 = 사용자.

---

## ★ 세션 2026-06-22 (R314–R318) — 시험 학습 OS 연결 강화 (백로그 묶음)

> EXAMPREP_OS 1차(R302–R312) 완료 후 *연결 강화* 묶음. 단일 루프의 빈 고리를 사용자 액션까지 메움. 저작권 0·SaMD/F250·PHI 0 유지. PR #148 누적.

### Done (worktree, `claude/round-291-roster-paste` → PR #148)

- **R314** **오답노트 브리지 UI 활성화**(`4a7f234`) — 진단: quizReview 는 틀린 문항 id만(작성 화면 부재) → R307 브리지 미연결. 해결: `/wrong-notes` 작성 화면(front/back) → `wrongNoteToCardPayload`+`srCards.addCard` → FSRS 복습 카드 승격. 별도 store 없이 srCards 재사용, 목록=`selectWrongNoteCards`. *루프 키스톤 end-to-end.* learn 링크.
- **R315** **목표시험 선택 전용 UI**(`cd2d22f`) — `onSetExam` 을 범용 `/dday` → 전용 `/exam-target`(시험종류 칩+연·월·일 → `examTargetEventInput` → `ddayEvents.add`, category=약칭이라 허브가 *어느 시험* 인지).
- **R316** **교과서 navigator 택소노미 연결**(`bb94f10`) — `subjectTextbooks(과목)` 매핑(내과→해리슨 등 8종) → 개념 도감 '교과서' pill → `/learn/textbook?textbook=<id>` 사전필터. textbook 화면 param 수용.
- **R317** docs(`e415668`) — 묶음 1차 마무리(HANDOFF·features EX01·persona R314–316 batch).
- **R318** **분과별 개념 도감**(`5a0c1a2`) — `subjectSubspecialties(과목)`: 내과→순환기/호흡기/소화기/신장/내분비/감염/혈액종양/류마티스(8) + 외과→위장관/대장항문/간담췌/혈관/유방내분비. 개념 도감 행 아래 세부분과 칩 → `/search?q=과목+분과`. specialtyTaxonomy(SPECIALTY_PARENT) 정합(테스트), 피부/안과 fallback 제외(정직). 페르소나 r2-sx-004·att-im-002 수렴.

### 검증 기준선 (R318)
- examPrep **11 suites / 67 tests** green · 전체 회귀 **247 suites / 17,385+ tests** green · tsc strict 0 · 신규 파일 raw hex 0.
- DRY: examPrepInputs 공유 헬퍼(R312) 유지. 신규 store 0(srCards/ddayEvents/textbookIndex/specialtyTaxonomy 재사용).

### Next — 백로그 소진, 다음 방향 후보
- 명시 백로그 완료(오답노트·목표시험·교과서·분과별 도감). 남은 후보: **스터디 보드**(community, 사회적·후순위) · **품질 패스**(구 화면 placeholderTextColor raw hex 토큰화 — dday/textbook 등) · examPrep i18n(스크린 하드코딩 한국어 → ko/en).
- PR #148 머지 시점 = 사용자. clean branch.

### 막힌 지점 / 정직
- worktree Metro preview 막힘(R295) → 시각 검증은 테스트 + visualize mockup.
- `textbook.tsx:334` placeholderTextColor `#8B95A1` = **기존** raw hex(R316 범위 외, 미수정) — 구 화면들의 placeholder 토큰화는 별도 cleanup 후보.

---

## ★ 세션 2026-06-22 (R301–R312) — 홈 디자인 위계 + 본과 시험 학습 OS (educere 재탄생, EX01)

> /loop 자율 개발. 두 갈래: ① 홈 디자인 위계 업그레이드(hero glance + tonal zone) ② **본과 시험 학습 OS** — educere(medicine.educere.ltd) 9개 사일로 기능을 단일 연결 루프로 재탄생. idea-collider 로 forge: "본과 시험 × JIT/FEFO 재고" = **마감-피크 SRS**. **하드 제약: 콘텐츠 0**(기출/복원/정답 본문 앱·repo·클라우드 미저장 — 저작권 우위) · SaMD 비접촉 · F250 · PHI 0. PR #148 누적.

### Done (worktree, `claude/round-291-roster-paste` → PR #148, R301–R312)

- **R301** 홈 디자인 위계: ShiftStateGlance hero 승격(좌측 accent bar·label 2xl·lift shadow) + tonal hero zone(`bg-bg-secondary`) + QuickActionTile 토큰화·pressed state + greeting 대비 AA 수정(`5f5eae8` 이전).
- **R302–R303** examPeakSchedule(마감-피크 스케줄러: retrievability·review-by·examReadiness·examPeakQueue, JIT/FEFO) + examTaxonomy(기종평11·임종평/국시21, 공개 구조).
- **R304–R305** EXAMPREP_OS.md 로드맵(SoT) + examPrepSummary(허브 brain: 준비도·위험·오늘 큐).
- **R306** useExamPrepSummary + **ExamPrepHubCard**(시험 정조준 hero, 학습 화면 배선).
- **R307** **오답노트 → FSRS 카드 브리지**(wrongNoteToCardPayload, idempotent) — *핵심 신규 연결*.
- **R308–R309** examProgress(전체회독=minPasses) + examPasses store + **ReviewPassesCard** + `/exam-passes`.
- **R310–R311** conceptAtlas + `/concept-atlas`(개념 도감, 과목→가이드라인) + **AI 개념 해설**(→기존 튜터, 토픽 prefill, `5f5eae8`).
- **R312** **준비도 분석**(buildExamAnalysis: 시간축 준비도 × 과목축 병목) + ExamAnalysisCard + DRY 헬퍼(examPrepInputs) → 회독 화면 배선(`4012c9f`).

### 검증 기준선 (R312)
- 전체 회귀 **245 suites / 17,370 tests green** · examPrep 10 suites / 65 tests · **tsc strict 0** · raw hex 0.
- features.json **EX01** 추가(passing: true, persona 5). EXAMPREP_OS 로드맵 R302–R312 ✅ 완료 표기. persona-verification R312 batch(5명).

### Next — PR #148 머지 + examPrep 백로그(비차단)
- **머지 결정**: PR #148(R291–R312 누적) 머지 시점 = 사용자. clean branch.
- **백로그**: 목표시험 선택 전용 UI(현재 ddayEvents '시험' 카테고리 자동탐지) · 교과서 navigator 택소노미 연결 · 오답노트 store↔wrongNoteBridge **UI 활성화**(브리지 코드는 준비됨, 호출 배선만 남음) · 스터디 보드.

### 막힌 지점 / 정직
- worktree Metro preview 막힘(R295) → 시각 검증은 테스트 + visualize mockup 으로 대체(브라우저 관찰 불가).
- 목표시험은 별도 선택 UI 없이 ddayEvents 의 시험 카테고리 일정에서 자동 탐지 — 전용 setter 화면은 백로그.
- examPrep 과목 택소노미는 본과 기준(전공의 세부분과 입도와 차이) — 페르소나 r1-im-001 지적, 분과별 도감 follow-up 후보.

---

## ★ 세션 2026-06-13 (R291–R300) — paste wedge + 폴리시 + 피드백 + QA + 멱등 + a11y + 대비 + 시트일관성 + test위생

> /loop 계속. PR #147(SS01) 머지·배포 완료(`3062d26`, guideone.pages.dev LIVE) 확인 후, 개발 팀(research) 정직한 다음 방향 권고 = "새 surface 그만, 진짜 병목=import 도달률을 코드로 공략". 새 홈 surface 0. 빌드·리뷰·페르소나 팀 병렬 가동. **PR #148에 R291+R292 누적**(Rule D #5).

### Done (worktree, `claude/round-291-roster-paste` → PR #148)
- **R291** (`d2f589c`) `parseRosterPaste`(순수, 8 tests) + `RosterPasteSheet`(모달, 6 tests) + `ShiftSetupHint` onPaste 1차 CTA + 홈 배선 + i18n 9키. 붙여넣은 당직표 자유 텍스트 → 본인 당직 날짜만 추출 → `ddayEvents.add('당직')` 충전 → rosterBridge/스파인 자동 활성. **raw 텍스트 미저장**(transient).
- **R292** 칩 de-select 마찰 완화(R291 3트랙 공통 #1 리스크) — `weekdayLabelKo`(요일 라벨 '6/15(월)', 4 tests) + 칩 시간순 정렬 + 일괄 선택/해제 토글 + i18n 2키. 파서 휴리스틱 대신 UX(실 날짜 '6.15' drop 위험 회피). code-review nit(isAllSelected stale) fix 적용.
- **R293** (코드 0) idea-collider research — 3후보 전부 reality-test 탈락(PHI/서버·인프라·중복). 연구 제안 M1 파서 fix는 **기존 test 2 회귀**(bare "6.22" 정당 날짜를 노이즈 "12.3"과 구별 불가→동반 drop) 확인 → 채택 거부. 정직한 판정: SS01 빌드 천장, 병목=코드 밖(머지+채택).
- **R294** paste-confirm 성공 피드백 — 기존 `useToast` 재사용(인프라 0). onConfirm 이 실제 추가 성공 건수 집계(add boolean) + 토스트 "당직 N개 추가됐어요 · 글랜스 업데이트됨"(연결성: 액션→가시적 결과). i18n 1키. code-review SHIP, 토스트 주장 Zustand 재렌더로 TRUE 검증.
- **R295** (코드 0) web preview 경험적 QA 시도 — 정적 pre-render가 R291-294 UI 정확 렌더 확인(2버튼 ShiftSetupHint=R291 onPaste · 글랜스 · 도구레일 · 런타임 에러 0). **프로덕션 버그 0**. 단 worktree 인터랙티브 QA는 불가(아래 ⚠️).
- **R296** 멱등 붙여넣기 버그픽스 — R294 리뷰어 플래그(재붙여넣기 시 중복 '당직' + 토스트 거짓 카운트). `selectNewDuties`(순수, 5 tests) — 기존 '당직' 날짜 + 입력 내 중복 제외. onConfirm 이 `getState().events` 대조 후 신규만 add, **정직한 토스트 3분기**(신규 N개 / 가득참 / 이미 추가됨). i18n 2키. code-review **APPROVE/SHIP**(LOW nit·boundary 둘 다 반영).
- **R297** (이번) SS01 접근성 감사·수정(WCAG 2.2 AA) — `a11y-architect` 감사(2 CRITICAL + 3 HIGH 발견) → 빌드 에이전트 구현. **C1** 라이브 미리보기 카운트 SR 무음 → `accessibilityLiveRegion="polite"` + iOS `announceForAccessibility`(4.1.3). **C2+H1** reduce-motion 위반(Modal 슬라이드·Toast) → 신규 `useReduceMotion` 훅으로 게이트(2.3.3). **H2** 모달 헤더 role. **H3** 백드롭 "취소 버튼" 오라벨 제거(SR 혼란↓). **M1** hitSlop 6→8. 4 파일(`useReduceMotion.ts` 신규 + RosterPasteSheet·Toast·ShiftStateGlance).

- **R298** (이번) 대비 실측·수정(WCAG 1.4.3 AA) — R297 감사 MEDIUM 완결. 토큰 hex로 WCAG 비율 **실측**: `fg-tertiary` small content text가 light 모드에서 **AA 실패**(white 3.04:1 / bg-secondary 2.76:1 / accent-50 2.88:1, 4.5:1 필요). 3개 content 캡션(RosterPasteSheet empty·privacy, ShiftStateGlance source) → `fg-secondary`(light 7.11:1 / dark 9.41:1, 둘 다 PASS). 다크는 원래 통과(4.57:1)라 light 전용 실패. 제외 칩(line-through 의도적 dim)·장식 ✕(1.4.11 UI 3:1 통과)은 유지. 토큰 전역 미변경(블래스트 통제).

- **R299** (이번) 바텀시트 a11y 일관성 — R297 감사가 짚은 sibling `CardLongPressPreview`(R129, 가이드라인 long-press)에 reduce-motion 미러. `useReduceMotion`(R297 신규 훅) 재사용 → `animationType={reduceMotion?'fade':'slide'}`(WCAG 2.3.3). **H3(backdrop 라벨)는 전이 안 함** — 이 컴포넌트의 backdrop 은 유일 close 어포던스(별도 가시 close 버튼 없음 — RosterPasteSheet 과 다름)라 라벨 유지가 옳음. C2만 적용.

- **R300** (이번) test 위생 — R297 도입 `useReduceMotion` 비동기 setState 가 8건 act 경고 노이즈(RosterPasteSheet 등 4 컴포넌트 suite). `jest.setup` 에 `useReduceMotion → ()=>false` 전역 목(행위 보존 — 기존에도 false 관측) + 실제 훅은 `useReduceMotion.test.ts`(requireActual, 3 tests)로 커버. **전체 233 suite / 17,187 tests green · act 경고 8→0**. 저위험(전역 목이 기존 동작과 동일).

### 검증 기준선 (R291–R300)
tsc strict **0** · 영향 suite green(parseRosterPaste 15 + RosterPasteSheet 10 + ShiftStateGlance + ShiftSetupHint 6 + Toast + i18n-coverage 1,279키 F250 KO — 9 suite 6,493 tests) · a11y-architect 감사(이미 잘된 8항목 보존: accessibilityViewIsModal·칩 selected state·장식 글리프 숨김·summary 배너) · security **CLEAN** · 페르소나 5명/5카테고리(R291).

### Next — PR #148 머지 + fast-follow
- PR #148(R291+R292+R294+R295+R296) 누적. Rule D #5 단일 PR 다라운드. **진짜 병목 = 머지 + 실사용 채택(코드 밖)**.
- ~~① ddayEvents.add 멱등성~~ ✅ **R296 완료**. ② M1 파서 정밀도(불가 — UX로 완화 완료). ③ todayStr KST·rosterBridge 행 선택·working override. ④ (R296 boundary, 비차단) oncall-bridge 파생 날짜는 paste 멱등 대조 밖 — 하위 dedup 으로 가시 중복 0이라 무해.
- **a11y fast-follow(R297 감사 MEDIUM, 비차단)**: ~~ⓐ 대비 측정~~ ✅ **R298 완료**(fg-tertiary small content → fg-secondary). ⓑ 큰 폰트(200%) truncation — ShiftSetupHint numberOfLines={2}·ShiftToolsRail 타일 라벨 clamp 검토. ~~ⓒ CardLongPressPreview C2/H3 미러~~ ✅ **R299**: C2(reduce-motion) 적용. H3는 N/A(backdrop=유일 close). ~~ⓓ useReduceMotion act 경고~~ ✅ **R300**: jest.setup 전역 목 + 훅 테스트. act 경고 8→0.
- **fast-follow(비차단)**: ① code-review **M1** = no-name(show-all) 모드에서 "1.2"·"12.3" 소수/버전 미래 날짜 오추출(칩 de-select로 게이트; '.'는 한국 날짜 정당 구분자라 구조 차단 불가 → 줄 단위 날짜 밀도 가중으로 정밀도↑) ② 페르소나: 학생/교수 비표준 당직자 모드 카피 + back-up call 유형 구분 + 칩에 요일 라벨 ③ (이전) todayStr KST·rosterBridge 행 선택·working override.
- 새 영역(별도 PR): admission scaffold(당직 사이클과 직교).

### 막힌 지점 / 정직
- M1은 칩 미리보기가 설계된 안전망(자동 커밋 0). 페르소나·리뷰·보안 3팀이 같은 결론으로 수렴(오탐 칩 = M1, PIPA = CLEAN).
- 실채택 상한은 여전히 "사용자가 붙여넣기를 실제로 누르는가"(일부 코드 밖) — 단 이번 라운드가 그 마찰을 최소화하는 코드 레버.
- ⚠️ **R295 QA 도구 한계(미래 세션 주의)**: worktree에서 `preview_start`(guideone-web, Expo web dev) → Metro `UnableToResolveError: ./mobile/node_modules/expo-router/entry from mobile/.` → 엔트리 번들 **404 → 하이드레이션 0**. 원인: `mobile/node_modules` 가 **심링크**(→ 메인 repo)라 Metro 가 entry 경로를 이중화. 증상: "확인 중"(BackendHealthPill 'unknown') 고착 · Pressable 합성 클릭 무반응 · 모달/토스트 미동작. **이건 앱 버그 아님(실배포는 real node_modules로 정상 하이드레이션)**. → worktree에선 **인터랙티브 preview QA 불가**; SS01 인터랙션은 jest(parseRosterPaste 10·RosterPasteSheet 10·ShiftSetupHint 6)로 검증. 정적 렌더/snapshot 으로 "렌더·props·런타임에러" 까지만 확인 가능.
- **빌드 곡선 정직**: R291(wedge)→R292(폴리시)→R293(코드0)→R294(토스트)→R295(QA·코드0)→R296(멱등 버그픽스)→R297(a11y 감사·수정). R297은 새 렌즈(WCAG)로 실가치 발견(2C+3H). 단 SS01 표면은 이제 a11y 까지 포함해 거의 완비 — 진짜 다음 액션 = PR #148 머지 + 실사용 채택(코드 밖).

---

## ★ 세션 2026-06-12 (R285–R289) — anticipatory 확장 + roster bridge + 머지 준비

> /loop 자율 루프 계속. idea-collider로 SS01을 reactive→anticipatory로 확장 후, 채택 감사 발견에 따라 plumbing 연결. 개발 팀(병렬 에이전트) 매 라운드 가동. **PR #147 = 14 commits, merge-ready.**

### Done (전부 worktree 커밋 + 푸시, PR #147)
- **R285** (`1d5267b`) PreCallForecast(당직 예보) — 내일 당직(D-1)이면 야간 키트 pre-stage. idea-collider: 당직×점균 예측적 준비. reactive→anticipatory.
- **R286** (`644402d`) DutyWake(당직 항적) — 어제 당직(D+1)이면 잔여 closure 노출. 당직×감압 부상. 사이클을 directional loop로 닫음. (팀 2-트랙)
- **R287** (`b0f0b5e`) rosterBridge — oncall 당직표(내 이름 매칭) → 스파인 당직 소스 union. 채택 감사 #1 갭(예보·항적이 수동 입력에만 의존) 구조 수정. 회귀 0.
- **R288** (`b6b02d2`) "내 이름" 1회 식별 — oncall 화면 distinct 이름 칩(`oncall.myRosterName`) → bridge 채움. 새 홈 surface 0.
- **R289** (이번) pre-merge 리뷰(code-reviewer + security-auditor 병렬) → **APPROVE/SHIP**. 리뷰 MEDIUM #2 수정(rosterBridge `includes`→exact `===`, over-collection 방지) + 본 HANDOFF.

### Next — 🚢 머지 권고
- **PR #147 머지** → guideone.pages.dev 프로덕션 반영. 팀 3회 수렴 = "코드로 풀 건 다 풀림, 진짜 병목=PG02 import 도달률(코드 밖)".
- fast-follow(머지 후, 비차단): ① `todayStr()` KST 정렬(비-KST 사용자/CI만 영향, code-review MEDIUM #1) ② rosterBridge 행(슬롯) 선택으로 동명이인 완전 해소(R288 한계) ③ working 세그먼트 override(외과·교수 no-op 제거) ④ i18n STRINGS F250 자동 테스트.
- 새 영역(별도 PR): admission scaffold(당직 사이클과 직교).

### 검증 기준선 (R289)
tsc strict **0** · SS01 신규 ~60 tests green(resolver·nextDuty·rosterBridge 7·oncall 6·molecules) · 회귀 0 · security/SaMD/PHI/F250 audit CLEAN.

### 막힌 지점 / 정직
- anticipatory 레이어의 연료(당직 날짜)는 R287/288로 연결됐으나 익명화 로스터·import 도달률이 실채택 상한. 코드 밖 문제.
- node_modules: worktree 부재 → main 심링크 후 jest/tsc(매 틱).

---

## ★ 세션 2026-06-11 (R275–R277) — idea-collider wedge "내 근무가 곧 홈" (SS01)

> /loop 자율 루프 미션: 스킬 생태계 × idea-collider × 의사 실사용 wedge. 진단: 앱이 기능 최대주의(14탭·60+스토어·유틸 12) = 토스 정반대. idea-collider 성좌 충돌(Mode B)로 wedge 도출: **"내 근무가 곧 홈" (Shift Spine, SS01)** — 토스 잔액 글랜스 ≅ 당직표 글랜스.

### Done (전부 worktree 브랜치 `claude/dazzling-hamilton-ece5bc` 커밋, **미푸시** — 사용자 PR 결정 대기)
- **R275** (`2036443`) SS01 brain — `mobile/src/features/shiftState/resolveShiftState.ts` 순수(우선순위 manual>roster>nightshift>time, 회귀 0: source==='time'→contextOverride null) + 13 tests. spec: `docs/superpowers/specs/2026-06-11-shift-spine-wedge.md`.
- **R276** (`863d6a5`) SS01 가시화 — `stores/shiftState.ts`(per-day persist go.shift-state.v1 + effectiveManualState) + `hooks/useShiftState.ts` + `ui/molecules/ShiftStateGlance.tsx`(토큰 only 배너 oncall=warning/working=accent/off=중립 + 교정칩, 학생·연구자 null, a11y) + i18n `shiftglance.*` 9키 + 홈 배선(`NextStepRail manual={(manualCtx ?? shiftGlance.contextOverride) ?? undefined}`). 검증 green.
- **R277** 통합 — `features.json` SS01 엔트리(category:duty, _persona_verified, _round_verified:277) + `persona-verification.md` R277 batch(5명/5cat: intern-001·r1-er-001·r2-sx-001·r4-anesth-001·fel-sx-thoracic-001, prime=인턴·전공의, 학생·연구자 null 제외) + 본 HANDOFF.
- **R278** (`6429420`) connectivity — 근무 상태별 도구 레일(ShiftToolsRail): 당직→콜·약물·인계·집중리더 / 근무→회진·인계·체크·약물 / 오프→복습·니모닉·EBM·D-day. state→도구4 정적 map(dead-link 0 교차검증), 홈 글랜스 아래. wedge "12유틸→스파인" payoff.
- **R279** (`1c8fe8f`) forward glance — "다음 당직 D-3"(본인 ddayEvents '당직' selectNextDuty 순수, 6 tests) → 오프 날에도 열 이유 = habit loop 완성.
- **R280** (`ccc5625`) roster 자동감지 — 오늘 당직 ddayEvent → rosterShiftToday(R275 슬롯 재사용) → 1탭 없이 oncall, source="당직 일정 기준". 페르소나 #1 마찰 해소. **R278–280 은 R277 batch 가 지목한 needs(도구 자동노출·다음 당직·roster) 충족 → SS01 범위 내 enhancement, 별도 페르소나 불요.**
- **R281** (`f81d65d`) 통합 — HANDOFF R278–280 인계 + features.json SS01 steps 5→8·acceptance 8→11.
- **R282** (`d6a6a47`) 콜드스타트 코칭 — 첫 실행(근무 미설정 + 당직 일정 0) 글랜스 아래 "근무를 알려주면 자동으로 맞춰져요" + 당직 일정 추가 CTA + 닫기(persist). first-impression 완성. ShiftSetupHint 4 tests.
- **R283** (`0de8f89`) 연결성 — 오프 날 가이드 변경 리뷰 넛지(기존 change feed → SS01 오프). idea-collider 재실행 verdict: 신규 feature-wedge 불요(기능 최대주의 회피) → 연결성으로 전환. OffReviewNudge 3 tests. **🎯 SS01 9라운드(R275–283) 완결 + 연결성 — ship 지점.**

### Next (R284+) — SHIP 권고
- **🚢 머지·출시 권고**: SS01 9라운드(R275–283) 완결. idea-collider 재실행 verdict = 신규 feature-wedge 불요(앱 feature-saturated, util #13 = 기능 최대주의 anti-pattern). 규율상 멈추고 ship 이 맞음. 9 클린 커밋(미푸시, 브랜치 `claude/dazzling-hamilton-ece5bc`) → PR.
- **잔여 SS01(저우선, 실사용 피드백 후)**: 시프트 granularity(EM 3교대·수술일/외래일) · 당직 주기 패턴("N일마다", dutyCycle 순수+스토어+입력 UI).
- 잔여 i18n(~38 컴포넌트, R262 식별)은 출시 후 백로그.
- 외부 액션(Apple/Play/EAS/Supabase) = `docs/STEP3-EXTERNAL-CHECKLIST.md`.

### 검증 기준선 (R283 시점)
tsc strict **0** · jest SS01 신규 green(resolver 13 · shiftState store 7 · ShiftStateGlance 8 · shiftStateTools 10 · ShiftToolsRail 4 · nextDuty 9 · ShiftSetupHint 4 · OffReviewNudge 3) + 회귀 0(i18n-coverage 1259키/0갭 · F250-KO 128 · NextStepRail/ContextChips 8). 기존 218 suites 유지(touched 영역만 재실행, full suite 미실행 — main node_modules 심링크 검증, 매 틱 재생성).

### 막힌 지점 / 정직
- roster 자동감지 R280 해소(오늘 당직 ddayEvent → 자동 oncall). 잔여: 당직 일정 0건 콜드스타트 + 시프트 granularity(EM 3교대) — R282 후보.
- senior(펠로우·교수)는 당직 빈도 낮아 daily-habit 약함 → prime user = 전공의·인턴(정직 반영).
- oncall 로스터(당직표 CSV)에 "나" 식별자 부재 → 그쪽 자동감지 대신 본인 ddayEvents '당직' 일정 재사용(R280). 당직표 "내 근무 마킹" UX 는 별도 과제.
- worktree node_modules 부재 → 검증 시 main(`~/Documents/Guideone/mobile/node_modules`) 심링크 후 jest/tsc. 매 틱 재생성.

---

## ★ 세션 2026-06-07 (R214–R221) — 의존성·보류기능·모드·idea-collider

### 1. 현재 진행 상태 (Done) — 전부 main 머지 완료
- **R214** Expo SDK54 호환 의존성 정렬(#86) — expo 54.0.35 등 7패키지 + babel-preset-expo devDep hoist 복구.
- **R215** #6 회진 차트 스캔 → alias-only 환자(#87) — `app/rounds/scan.tsx`, emr-vision 재사용, PHI 0, emrVisionEnabled 게이트.
- **R216** #8 임상팁→커뮤니티 브리지(#88) — 과/직업 필터, 댓글 PHI 가드(submitReply), `communityDepartments.ts`. (커뮤니티 코어는 이미 존재).
- **R217** 모드 기반(#89) — FELLOW 매니페스트 버그수정(cards→research), 홈 위젯 3종(ResearchSummary/TeachingCases/StudyProgress), 시니어 회진블록 3종(consult-queue/oversight/teaching-prep, useFollowupStore 재사용).
- **R218** HomeWidgetRenderer(#90) — `homeLayout` 활성화(이전엔 dead config). 모드별 홈 실제 차별화. `src/ui/organisms/HomeWidgetRenderer.tsx`.
- **R219** 백엔드 role-aware(#91) — `backend/lib/role_ranking.py`(순수, 42 tests/py3.9) + `/api/v1/search/unified` optional `segment`(None=바이트동일, 회귀0).
- **R220** 검색 role-aware e2e(#92) — `useUnifiedSearch`가 segment 전달 + R218 잠재 tsc 에러('IM'→'im') 수정.
- **R221** 자동 수련 로그북(#93) — idea-collider #1. 도구 열람에 piggyback(passive), `src/features/logbook/*` + `src/stores/logbook.ts` + `app/logbook.tsx`. PHI 0/F250/SaMD 비접촉.
- **R222** HANDOFF 인계 갱신(#94).
- **R223** 캐디 카드(#95) — idea-collider #2. `src/features/caddie/diagnosisToolMap.ts`(순수) + `CaddieCard.tsx`. 진단→자주 여는 도구 1–2개 무설정 사전개봉, 가이드라인/환자 상세 마운트. dead-link 0(레지스트리 교차검증), SaMD 비접촉(내비게이션).
- **R224** HANDOFF 인계 갱신(#96).
- **R225** 당직 콜 지진계(#97) — idea-collider #3. `src/features/callLog/*` + `src/stores/callLog.ts` + `app/call-log.tsx`. 콜 1탭 기록→24h 히트맵·사유/병동별·7일추이·내보내기. oncall.ts(roster)와 구분(개인 콜 부담). PHI 0(사유=범주, ward는 looksLikePhi 가드), SaMD 비접촉.
- **R226** HANDOFF 인계 갱신(#98).
- **R227** 집중 리더(#99) — idea-collider #4. `src/features/checklistReader/readerState.ts`(순수) + `app/checklist-reader.tsx`. 기존 체크리스트(handoff/회진)를 한 단계씩 거대표시 + tap-anywhere 진행(장갑 손). 수동 진행만(SaMD 경계), PHI 0, F250.
- **R229** 통합 라운드(#101) — Rule B 페르소나 검증(신기능 4종 × 5페르소나 = 20 assessment, 8/8 카테고리, 실제 라이브러리 코드 13명) + features.json 엔트리 LB02/CD01/DR11/CL02(_persona_verified 등). 루프 가드 발동(컴플라이언스 부채 정리). 발견: CL02 안전 갭 + 콜드스타트.
- **R230** 안전·품질 라운드 — CL02 집중 리더 '되돌리기' 토스트(전진 advance 시만, 4초 auto-hide, 타이머 정리, a11y; tap-anywhere 속도 유지) + readerState `isForwardAdvance` 헬퍼 + 로그북/콜로그 콜드스타트 코칭(caddie는 null-render 유지). 수동 진행·SaMD 비접촉·F250 유지.
- **R231** 복습 큐(idea-collider #5) — `src/features/reviewQueue/{selectCandidates,cardContent}.ts`(순수) + `app/review-queue.tsx` + profile 진입점. logbook 사용 이력에서 '오래 안 본'(COOLDOWN 3일) 도구를 복습 후보로 → 1탭으로 기존 srCards(FSRS)에 투입. 카드 content=레지스트리 name/desc 전용(가이드라인 본문 0), SaMD 비접촉, PHI 0. **Rule B 페르소나 검증 미실시(다음 통합 라운드 대상) + features.json 엔트리 필요.**
- **R232** 임상 단위 변환기(idea-collider #6) — `src/features/unitConvert/converters.ts`(순수, 15 검사항목 mg/dL↔mmol/L 등 분자량 factor + vitals) + `app/calc/unit-convert.tsx` + calc 진입점. 양방향 즉시 환산, 해석/판정 없음(순수 수학=SaMD 안전), PHI 0. 연구자·전공의 국제논문 SI↔conventional 마찰 해소. **Rule B 페르소나 검증 미실시 + features.json 엔트리 필요.**
- **검증 기준선**: tsc strict 0 · **jest 202 suites / 11,414 tests** 전부 통과. backend 순수모듈 42 tests(py3.9). 페르소나 라이브러리 실제 248명(doc 헤더 "141"은 stale).
- **R233** 통합 라운드(완료) — RQ01(복습큐)·UC01(단위변환기) Rule B 페르소나 검증(각 5명) + features.json 엔트리(_persona_verified 등). 가드 해제. 후속 갭 기록: RQ01 콜드스타트·never-used 최신항목 미노출(비-이력 추천 시드 필요) / UC01 bulk·column 변환 + 단위라벨 복사. **가드 재무장: 다음 신기능 2개 후 다시 통합 라운드.**
- **R234** 의학 약어 사전(idea-collider #7) — `src/data/medicalAbbreviations.ts`(192개 표준 약어, self-written·F250/PHI 스윕) + `src/features/abbrev/searchAbbrev.ts`(순수) + `app/abbreviations.tsx` + cards 진입점. 차트/노트 약어 즉시 오프라인 조회(인턴·실습생 under-served). 글로서리=SaMD 비접촉, PHI 0, 저작권 안전(표준 약어 factual).
- **R235** 내 체크리스트 빌더(idea-collider #8) — `src/stores/customChecklists.ts`(persist, PHI 가드, cap 50/100) + `src/features/customChecklists/model.ts`(순수) + `app/checklist/builder.tsx` + 집중 리더 `source=custom` 어댑터(`toReaderStepsFromCustom`) + checklist 허브 진입점. 사용자 정의 체크리스트 생성→R227 집중 리더로 실행(시너지). SaMD 비접촉(본인 체크리스트·AI 생성 X), PHI 가드(looksLikePhi).
- **검증 기준선**: tsc strict 0 · **jest 206 suites / 11,680 tests** 전부 통과. backend 순수모듈 42 tests(py3.9).
- **R236** 통합 라운드(완료) — AB01(약어사전)·CC01(체크리스트빌더) Rule B 페르소나 검증(각 5명, 실제 코드 10명) + features.json 엔트리(AB01 reference·CC01 checklist, _persona_verified 등). 가드 해제. 후속 갭: AB01 동음이의(과별 'CR' 등)·인라인 조회 / CC01 콜드스타트·팀 공유·미검증 안전구역 경고. **가드 재무장: 다음 신기능 2개 후 통합.**
- **idea-collider 누적 8종 전부 Rule B 검증 완료**: LB02·CD01·DR11·CL02(R229) / RQ01·UC01(R233) / AB01·CC01(R236). features.json 86 엔트리.
- **R237** 체크리스트 시작 템플릿 — R236 검증이 지목한 CC01 #1 갭(콜드스타트) 수정. `src/data/checklistTemplates.ts`(6개 로지스틱/행정 스캐폴드: 인수인계·퇴원행정·발표준비·술기준비·회진준비·입원행정, 임상 권고 X) + builder 빈상태 '템플릿으로 시작' → PHI-가드 create/addStep로 복제. SaMD 비접촉(행정 스캐폴드·"예시 직접 검토"), PHI 0. 신기능 아닌 검증된 갭 수정이라 가드 카운트 미증가.
- **R238** EBM 연구 통계 계산기(idea-collider #9) — `src/features/ebmStats/calculators.ts`(순수: diagnostic2x2→민감도/특이도/PPV/NPV/LR±/정확도, treatmentEffect→ARR/RRR/RR/NNT, postTestProbability) + `app/calc/ebm-stats.tsx`(진단검사/치료효과 모드) + calc 진입점. 저널클럽·논문 비판적 읽기(under-served 연구자 + 전 전공의). 순수 역학 수학=SaMD 비접촉("연구·교육용·환자별 판정 아님"), PHI 0. 가드 카운트 1/2(신기능 #9).
- **R239** 도구 발견성 통합 — 신규 도구 7종(로그북·콜로그·복습큐·약어사전·단위변환·EBM통계·체크리스트빌더)을 `universalSearch` STATIC_SHORTCUTS에 등록 → 검색·CommandPalette에서 즉시 발견. 페르소나가 반복 지목한 cross-cutting 발견성 갭 해소. dead-link 0(href 실재 검증 테스트). 신기능 아닌 통합이라 가드 카운트 유지 1/2.
- **R240** 약어 즐겨찾기+최근 (AB01 갭 픽스) — R236 검증이 AB01 #1 약점으로 지목한 즐겨찾기 부재 해소. `src/stores/abbrevPrefs.ts`(persist, favorites+recent cap15, recentCalcs 미러) + abbreviations.tsx 행 ⭐토글(sibling Pressable로 row-press 비충돌) + 헤더 즐겨찾기/최근 섹션. SaMD 비접촉, PHI 0(abbr 키만). 갭 픽스라 가드 유지 1/2.
- **R241** 의학 니모닉 모음(idea-collider #10) — `src/data/medicalMnemonics.ts`(48개: 감별/해부/병력/병태생리 only) + `src/features/mnemonics/searchMnemonics.ts`(순수) + `app/mnemonics.tsx` + cards/learn 진입 + universalSearch 단축어. 학생·인턴 암기 보조. **SaMD 엄격 경계: 치료/약물/용량·공식 진단기준(MONA/Jones/Duke) deny-sweep 테스트 + 메인 grep 스팟체크 통과**, self-written(저작권 안전), PHI 0. **검증 기준선: jest 212 suites / 11,879 tests.**
- **R242** 통합 라운드(완료) — ES01(EBM통계)·MN01(니모닉) Rule B 페르소나 검증(각 5명, 실제 코드 10명) + features.json 엔트리(ES01 reference·MN01 learn, _round_verified:242, 88 features). 가드 해제. 후속 갭: ES01 CI/p-value·2×2 입력라벨 가이드 / MN01 역검색(증상→니모닉)·즐겨찾기·SR 연계. **가드 재무장: 다음 신기능 2개 후 통합.**
- **🎯 idea-collider 누적 10종 전부 Rule B 검증 완료**: LB02·CD01·DR11·CL02(R229) / RQ01·UC01(R233) / AB01·CC01(R236) / ES01·MN01(R242). features.json 88 엔트리.
- **R243** 역할 맞춤 도구 위젯(idea-collider #11) — `src/data/roleToolsMap.ts`(segment→3-4 도구) + `src/ui/molecules/MyToolsWidget.tsx`("역할 추천 도구") + HomeWidgetType `'my_tools'` 추가 + HomeWidgetRenderer case + 10개 segment homeLayout 배선. 10개 도구를 역할별 홈에 자동 노출(사용자 원래 "다양한 모드"를 도구 레이어까지 완성). pinnedTools(수동 핀)와 의미 분리(자동 role-큐레이션). SaMD 비접촉(네비게이션 타일), PHI 0. 가드 1/2(신기능 #11).
- **R244** 복습 큐 콜드스타트 시드 (RQ01 갭 픽스) — R233·R242가 반복 지목한 "빈 이력 시 빈 큐 + never-used 항목 미노출" 해소. `selectCandidates.ts`에 `seedReviewCandidates`(분과 pinnedScores − logbook 안 써본 것, cap4) + review-queue "추천 시작 점수" 섹션(빈 이력 시 상단 prominent). specialtyMode + logbook + buildReviewCard 통합. SaMD 비접촉, PHI 0. 갭 픽스라 가드 유지 1/2.
- **R245** 니모닉 즐겨찾기+SR 연계 (MN01 갭 픽스) — R242가 지목한 MN01 갭(즐겨찾기·SR 연계) 해소. `src/stores/mnemonicPrefs.ts`(favorites, abbrevPrefs 미러) + `src/features/mnemonics/mnemonicCard.ts`(buildMnemonicCard, cardType 'note' 기존값) + mnemonics 화면 ⭐토글·"복습 카드 추가"(srCards)·즐겨찾기 헤더. passive→active 학습 완성(약어 R240·복습큐 R231 패턴). SaMD 비접촉, PHI 0(id만). 갭 픽스라 가드 유지 1/2.
- **R246** EBM 통계 95% 신뢰구간 (ES01 갭 픽스) — R242가 지목한 "CI/p-value 부재→R/SAS 회귀" 해소. `ebmStats/calculators.ts`: Wilson CI(민감도/특이도/PPV/NPV/정확도) + LR± log CI(2×2 counts) + 선택 group-size 입력 시 RR/ARR CI. ebm-stats.tsx CI 표시 + 대조군/실험군 n 선택 입력. **점추정·무-n 동작 바이트 동일(회귀 0)**, 데이터 없으면 CI 미생성(정직성). SaMD 비접촉, PHI 0. 갭 픽스라 가드 유지 1/2.
- **R247** dead config 정리 (품질 라운드) — R218 분석이 지목한 `specialtyModes.homeWidgets`(homeLayout과 평행한 미사용 위젯-순서 설정) 제거: WidgetConfig 인터페이스 + defaultWidgets 헬퍼 + 24개 specialty 객체의 homeWidgets 필드 = **58줄 감소**. 소비처 0(grep)·테스트참조 0·tsc 0(live 참조 없음 입증)으로 안전 확인. 동작 무변경(jest 215/11,937 불변). specialtyMode 자체(pinnedScores 등)는 유지.
- **R248** 단위 변환기 bulk 모드 (UC01 갭 픽스) — R242가 지목한 "여러 값/컬럼 일괄 변환" 해소. `src/features/unitConvert/bulk.ts`(parseValueList/convertList/formatBulkOutput, 순수·1:1 위치보존) + unit-convert 화면 단일/여러값 toggle + multiline 입력 + 결과 리스트 + 복사(Share). 논문 표 값 일괄 환산(연구자 under-served). SaMD 비접촉, PHI 0. 갭 픽스라 가드 유지 1/2.
- **R249** 수련 D-day 카운터(idea-collider #12) — `src/features/dday/ddayCalc.ts`(순수: daysUntil[결정적 KST day-index, now 주입]/formatDday/isValidYmd/sort) + `src/stores/ddayEvents.ts`(persist, PHI 가드[looksLikePhi], cap100) + `app/dday.tsx`(D-day 배지·근접색·연/월/일 숫자입력[의존성0]·카테고리칩) + profile 진입. 전공의 라이프스타일(시험·학회·로테이션·당직·휴가). SaMD 비접촉(달력), PHI 0. **검증 기준선: jest 218 suites / 12,002 tests.**
- **R250** 통합 라운드(완료) — RT01(역할도구위젯, MT01은 기존 MyTubes라 충돌 회피)·DD01(D-day) Rule B 페르소나 검증(각 5명, 실제 코드 9명) + features.json 엔트리(90 features, 중복 0). 가드 해제. 후속 갭: RT01 사용기반 개인화·핀 구분 / DD01 콜드스타트·의국 캘린더 연동·알림. **가드 재무장: 다음 신기능 2개 후 통합.**
- **🎯 idea-collider 누적 신기능 전부 Rule B 검증 완료**: LB02·CD01·DR11·CL02(R229)/RQ01·UC01(R233)/AB01·CC01(R236)/ES01·MN01(R242)/RT01·DD01(R250). features.json 90 엔트리.
- **R251** 출시 준비 — `docs/STORE_METADATA.md` 신규(부재였음, 베타 제출 차단요소). KR/EN 스토어 listing + **정확한 데이터-안전 양식**(로컬 다수 58 store vs 전송=검색쿼리/MCQ/튜터 프롬프트[PHI 0]·Supabase 인증 이메일·PubMed 공개쿼리, HTTPS, 무판매·무광고) + 12 신기능 인벤토리 + SaMD/면책/저작권/PHI-0 컴플라이언스 + STEP3 체크리스트 링크. 코드 무변경(docs). **제출 전 사용자 확인 caveat: (1) Sentry 의존성 있으나 미연결→crash log 수집여부 양식 일치 (2) 검색/AI 프롬프트 서버 보존정책 (3) privacy-policy의 '향후 도입' processor는 라이브분만 양식 반영.**
- **R252** 약어 동음이의 지원 (AB01 갭 픽스, 안전 관련) — R236이 지목한 "같은 약어 과별 다른 뜻→오독 위험" 해소. `MedicalAbbreviation.alsoMeans?[]` optional 필드(abbr 고유 유지=no-dup 무충돌) + 13개 모호 약어(Cr/MS/PT/CP/Fx/NAD/PE/CVA/RA/NS/BS/OD/ROM) 과별 대체 의미 + searchAbbrev가 alsoMeans도 매칭 + AbbrevRow "다른 뜻" 표시. F250 스윕이 'RA→산소 투여' 차단→'없는 상태' 수정, MS→Morphine·D/C→Discontinue 제외. 글로서리=SaMD 비접촉, PHI 0.
- **R253** 접근성(a11y) 감사·수정 (WCAG 2.2, 품질 라운드) — 신규 11개 화면/위젯(로그북·콜로그·D-day·니모닉·약어·단위변환·EBM·집중리더·복습큐·체크리스트빌더·MyToolsWidget) props-only 수정: 터치타깃 hitSlop(헤더/칩/아이콘버튼), 그룹 라벨(dday/ebm/review 행 = 스크린리더 1유닛), live region(콜 카운트·결과값·단계·경고), 장식 이모지/배지 숨김. 텍스트 스케일 이미 준수(allowFontScaling=false 0건). 2건 미수정(세그먼트컨트롤 AA 24px 충족·스택 reorder 버튼 — 근거 기록). 로직/비주얼/카피 무변경.
- **R254** 보안·PHI 감사 + 하드닝 (security-reviewer, 베타 전) — 신규 12기능(6 store·11 feature·11 화면) 7개 카테고리(PHI/시크릿/로깅/저장/인젝션/SaMD/입력검증) 감사: **CRITICAL 0·HIGH 0, CLEAN**(console.log 0·하드코딩 시크릿 0·인젝션 0·모든 user-text looksLikePhi 가드·입력 sanitize). LOW 2건 중 1건 즉시 수정: `logbook.ts record(dxTag?)`에 looksLikePhi 가드 추가(defense-in-depth, callLog.ward 패턴 — PHI 태그 strip·기록 유지). 나머지 1건(scan 진단 실시간 경고)은 이미 confirm-가드라 무수정(누출 없음). **검증 기준선: jest 218 suites / 12,012 tests 불변.**
- **R255** 베타 readiness 런북 갱신 (캡스톤) — `docs/STEP3-EXTERNAL-CHECKLIST.md` "Deploy-readiness at a glance"에 현 상태 배너 추가: **✅ LAUNCH-READY**(tsc 0·jest 12,012·보안 CLEAN·12기능 Rule B·STORE_METADATA 준비·컴플라이언스 유지) → "Step 3는 순수 외부 연동/제출만 남음" 명시. 코드 무변경(docs). 남은 건 사용자 외부 액션(Apple/Play/EAS/Supabase/스크린샷/제출)뿐 — STEP3 체크리스트 §1-3 참고.
- **R256** 신규 화면 i18n(EN) 1차 — logbook·call-log·dday 3화면 완전 i18n(94키, STRINGS 430). i18n-coverage 통과. jest 12,388.
- **R257** 신규 화면 i18n(EN) 2차 — abbreviations·mnemonics UI 크롬(38키, STRINGS 468). 카테고리는 META `{ko,en}` 재사용. 사전 콘텐츠 미번역. jest 12,540.
- **R258** 신규 화면 i18n(EN) 3차 — unit-convert·ebm-stats(70키, STRINGS 538). analyte는 `nameKo/nameEn`, ebm 행은 `labelKo`/`abbr` 분기. DisclaimerFooter lang 하드코딩 수정. jest 12,820.
- **R259** 신규 화면 i18n(EN) 4차 — review-queue·checklist-reader(52키, STRINGS 590). 도구명·단계 텍스트는 데이터로 유지. jest 13,028.
- **R260** 신규 화면 i18n(EN) 마지막 — checklist/builder·rounds/scan(86키, STRINGS 676) + `checklistTemplates`에 `titleEn/categoryEn/stepsEn` 추가(앱 제공 6 템플릿, lang 분기·clone seed). builder의 `const t=` 섀도잉 버그 발견·수정. 사용자 데이터(커스텀 체크리스트·alias/진단)는 미번역. i18n-coverage + checklistTemplates 테스트 통과. **검증: jest 218 suites / 13,380 tests.** **🎯 신규 화면 11/11 i18n 완료 — 내부 작업 완결(기능 12종·검증·안전·접근성·보안·출시문서·i18n). 남은 건 사용자 외부 액션(STEP3).** (잔여 메모: scan의 `PhiWarningBanner` organism은 공유 컴포넌트라 별도 광역 i18n 과제 → R261에서 해소.)
- **R261** PhiWarningBanner 공유 organism i18n — rounds 4화면(index·scan·patient·start)에서 쓰이는 PHI 경고 배너가 KR-only였음. 컴포넌트가 내부에서 `useSettingsStore((s)=>s.lang)` 구독(호출처 4곳 무변경) + 8키(`phibanner.*`, STRINGS 684) t(lang). `reason` prop(호출자 동적 텍스트)은 통과 유지. i18n-coverage 통과. **검증: jest 218 suites / 13,412 tests.** **🎯 신규 작업 i18n 전부 종료(11화면 + 공유 PHI 배너). 내부 작업 완결.**
- **R263** 앱 EN i18n 1차 (전체 앱 i18n 착수) — 고트래픽 임상 공유 molecule 3종: ScorePanel(13키)·DosePanel(42키)·OncallWidget(22키) = 88키(STRINGS 772). PhiWarningBanner 패턴(내부 `useSettingsStore` lang 구독, 호출처 무변경). 임상 데이터(점수/약물/용량/단위/병동)는 데이터로 유지, 크롬만 i18n. **DosePanel F250 EN: "dose reference"·"reference estimate" 정보형(액션동사 0, coverage 검증).** OncallWidget dead code 정리. **검증: jest 218 suites / 13,676 tests.** **진행: R261-263에서 4개 완료.**
- **R264** 앱 EN i18n 2차 — 검색/탐색 3종: CommandPalette(21키)·GuidelineReader(16키)·SearchFilterChipBar(20키) = 57키(STRINGS 829). 내부 lang 구독(GuidelineReader는 chrome 렌더 sub-component 6곳 구독). 데이터 유지: STATIC_SHORTCUTS 결과·가이드라인 본문·학회명(nameKo)·DocTypeFilter 스토어값('전체' 등 로직 키). type/doctype 표시 라벨은 helper(lang)로 localize. i18n-coverage + F250 통과. **검증: jest 218 suites / 13,904 tests.** **진행: 7개 완료(R261-264).**
- **R265** 앱 EN i18n 3차 — PubMedQueryBuilder(23키)·QuickReferenceCard(14키)·AlgorithmFlowView(14키) = 51키(STRINGS 880). 데이터 유지: MeSH 검색어·pubmedTerm·알고리즘 step/branch/citation·quick_ref 콘텐츠·Class 라벨(언어중립). i18n-coverage + F250 통과. **검증: jest 218 suites / 14,108 tests.** 발견(미수정): QuickReferenceCard BADGE의 강권고/조건부/비권고 라벨은 toBadgeBucket()이 I/IIa/IIb/III/null만 반환해 **도달 불가 dead config**(렌더 안 됨) — 별도 cleanup 후보. **진행: 10개 완료(R261-265).**
- **R266** 앱 EN i18n 4차 — StreakDetailModal(27키)·ComparisonView(22키)·SymptomSearchSheet(22키) = 71키(STRINGS 951). 내부 lang 구독 + sub-component prop 전달(per-row 구독 X). 데이터 유지: streak 수치·비교 항목(학회/버전/권고 텍스트/섹션)·검색 결과·저장 메모 `[참고]` 프리픽스(영속 콘텐츠라 flag·미번역). i18n-coverage + F250 통과. **검증: jest 218 suites / 14,376 tests.** **진행: 13개 완료(R261-266).**
- **R267** 앱 EN i18n 5차 — MyTubesSection(10키)·RecommendationsSummary(9키)·PhraseChips(3키) = 22키(STRINGS 973). 데이터 유지: SAFE_PHRASES(메모 삽입 임상 약어)·튜브명/단계·rec.text. RecommendationsSummary BUCKET_META 툴팁 명사형 개선 + tooltipEn 추가(F250 강화). Class 라벨은 기존 labelKo/labelEn 사용. i18n-coverage + F250 + eslint 통과. **검증: jest 218 suites / 14,460 tests.** **진행: 16개 완료(R261-267).**
- **R268** 앱 EN i18n 6차 — TutorialOverlay(21키)·AiSummaryCard(24키)·PdfSectionNav(21키) = 66키(STRINGS 1039). TutorialOverlay 6단계 카피를 STRINGS로 이전(STEPS는 구조 메타만). 데이터 유지: AI 요약 텍스트(summaryKo/keyRecs/decisionFlow)·PDF 섹션 heading·AiSummaryError payload·Class 라벨. i18n-coverage + F250 통과. **검증: jest 218 suites / 14,724 tests.** **진행: 19개 완료(R261-268).**
- **R269** 앱 EN i18n 7차 — HospitalTimerBadge(8키)·RoundsSessionHeader(14키)·CalcPickerSheet(9키)·SiblingSheet(10키) = 41키(STRINGS 1080). 데이터 유지: 계산기명(nameKo/nameEn)·분과·세션·학회/가이드 데이터·타이머 임계값·inferCardKind 분류 토큰. flag: CalcGroup.labelKo(레지스트리에 labelEn 부재 → 별도 과제). i18n-coverage + F250 통과. **검증: jest 218 suites / 14,888 tests.** **진행: 23개 완료(R261-269).**
- **R270** 앱 EN i18n 8차 — CriticalLabsAlert(12키)·UrgencySelector(11키)·QuickGuidelineLookup(14키)·PatientCard(6키) = 43키(STRINGS 1123). 데이터 유지: 검사명/값/임계값·가이드 nameKo·환자 alias·UrgencySelector TIERS data 필드(테스트 계약 보존). UrgencySelector tier 라벨은 chrome로 labelKo/labelEn 렌더. F250 EN 정보형 clean(critical value/urgency level). i18n-coverage 통과. **검증: jest 218 suites / 15,056 tests.** **진행: 27개 완료(R261-270).**
- **R271** 앱 EN i18n 9차 — BookmarkMemoEditor(9키)·BookmarkGridCard(11키)·NextStepRail(8키)·DailyCurationCard(11키) = 39키(STRINGS 1133). 데이터 유지: 메모 텍스트·북마크 title/category·NextStep label/hint(nextStepMatrix 데이터)·큐레이션 콘텐츠. 발견(미수정): DailyCurationCard ack 버튼 양분기 동일 텍스트('✓ 오늘 봤어요') — `dailycuration.acked` 미사용 키 추가(동작 보존, future fix). i18n-coverage 통과. **검증: jest 218 suites / 15,208 tests.** **진행: 31개 완료(R261-271).**
- **R272** 앱 EN i18n 10차 — ShareSheet(14키)·FollowupWidget(9키)·StudyProgressWidget(10키)·ShareButton(4키) = 37키(STRINGS 1170). 데이터 유지: 공유 payload(titleKo/summary/딥링크)·FOLLOWUP_TYPE_LABELS·환자 라벨·진행 수치. D+n 배지는 locale-neutral. i18n-coverage 통과. **검증: jest 218 suites / 15,352 tests.** **진행: 35개 완료(R261-272).**
- **R273** 앱 EN i18n 11차 — RoundsCheckList(6키)·RoundsTimerDisplay(9키)·ReactionBar(10키)·ContextChips(7키)·SymptomGuidelineCard(13키) = 45키(STRINGS 1215). 데이터 유지: 체크리스트 labelKo·타이머 수치·반응 카운트·증상/점수 콘텐츠. ContextChips 고정 6칩(자동/당직/회진/외래/공부/연구)은 chrome로 labelKey 리팩터. flag: REACTION_META.labelKo 표시 미사용(유지). i18n-coverage 통과. **검증: jest 218 suites / 15,516 tests.** **진행: 40개 완료(R261-273).**
- **R274** 앱 EN i18n 12차 — LicenseBadge(8키)·PatientQuickFlags+Sheet(공유 patientflags.* 8키)·InGuidelineSearch(10키)·CalcCompactRunner(7키) = 35키(STRINGS 1250). 데이터 유지: 환자 alias/diagnosis·계산기 레지스트리(nameKo/labelKo/단위)·검색어. 플래그 라벨(NPO/DNR/격리 등)은 고정 임상 UI 명사셋=chrome. F250 EN clean. i18n-coverage 통과. **검증: jest 218 suites / 15,644 tests.** **진행: 공유 컴포넌트 83개 중 45개 완료(~54%). 잔여 ~38개.**
- **🔄 미션 전환 (2026-06-11, 사용자 지시)**: i18n 그라인드 → **"스킬 생태계 × idea-collider × 의사 실사용 wedge"** 미션. (1) Claude 스킬 인벤토리 확인 (2) idea-collider로 신규 스킬 창출 (3) 그 스킬로 앱 업그레이드 (4) 의사가 실생활에서 매일 쓸 기능 리서치 (5) 타 앱 차별점 + 연결성 = 토스식 첫 훅. **잔여 i18n(~38개)은 미션 후 재개 가능 백로그로 보존.**
- **R262** i18n 완성도 스윕 + 범위 결정 (조사 라운드, 코드 무변경) — 공유 organisms/molecules 중 t() 미사용·하드코딩 한글 컴포넌트 **83개** 식별. **이는 신규 작업 갭이 아니라 기존 앱이 한국어-우선 설계임을 의미.** 검증: 신규 11화면은 자기 충족 chrome(STRINGS) + `DisclaimerFooter`(lang:'ko'|'en' bilingual prop)라 **EN 뷰 한글 누출 없음** → 신규 작업 i18n 완결·정확. **결정: 전체 앱 EN i18n(83+ 컴포넌트)은 secondary 사용자 대상 대규모 별도 이니셔티브 → 루프 자율 범위 밖, 제품 결정 필요(background task로 표면화).** 자율 루프에서 83개 맹목 번역 = 30+ 라운드 낭비라 보류가 옳음.
- 의존성 점검 결론: mobile=R214 완료. backend=핀 최신·보안패치 상태(python-jose 3.5.0 post-CVE), 로컬 py3.12 부재로 블라인드 bump 보류(Cloud Run CI가 검증자).

### 2. 다음 라운드 즉시 시작 가능 (Next) — idea-collider /loop 백로그
- **#1 로그북 ✅R221 / #2 캐디카드 ✅R223 / #3 콜 지진계 ✅R225 / #4 집중 리더 ✅R227 / #5 복습 큐 ✅R231** 완료. R229 페르소나 검증 + R230 안전·품질 완료.
- **가드**: #5 복습 큐는 Rule B 페르소나 검증 + features.json 엔트리 미실시 → 다음 통합 라운드(신기능 1개 더 나오면)에서 #5 포함 검증. 잔여 후보: 근무표 위젯/SBAR 셀프메모(PHI 주의)/새 충돌.
- **다음 회차 = 새 충돌**: idea-collider로 *고실현성·의료기기법 비접촉·실사용 높은* 신규 기능 1개 생성 후 빌드. 잔여 후보(prior-art 검증 필수): "근무표×일정 한눈 위젯", "환자 인계 1줄 SBAR 셀프메모(내 입력만, handoffChecklists와 차별)", 또는 완전 새 충돌. srCards.addCard 존재하나 룩업→자동시드 미배선(단 0byte 본문 제약상 카드 content 자동생성 모호). 투약 타이머는 SaMD 경계로 보류 권장.
- **블랙박스 음성메모**(영구 보류): 병원 상시마이크=타인PHI 장벽. 채택 시 온디바이스·수동토글·미전송 한정 재설계 필요.
- 모드 잔여(분석 U6/U7): specialtyModes.homeWidgets dead config 정리(저위험 cleanup) / backend 역할별 trending 엔드포인트(PEER_TRENDING 대체, optional).

### 3. 블록(Blocked) — 사용자 액션 대기
- Supabase Dashboard: Auth URL Configuration(Site URL + redirect `https://guideone.pages.dev/reset-password`) + email confirm on/off → 실인증 e2e.
- 외부연동(Apple $99 / Play $25 / GCP·Supabase 키) = `docs/STEP3-EXTERNAL-CHECKLIST.md`.
- 임상 사인오프: 퀴즈·증상길잡이 AI-draft → reviewer 검토 후 published.

### 4. 오류 history
- **R214**: jest-expo 55→54 다운그레이드가 babel-preset-expo를 nested로 밀어 전체 jest 실패 → devDep 명시로 hoist 복구. (jest=babel이라 tsc는 통과했었음).
- **R218**: 에이전트 "tsc 0" 보고를 권위검증 없이 신뢰 → `HomeWidgetRenderer.test.tsx`에 'IM'(DepartmentCode 소문자 위반) 잠재 에러 머지됨. R220에서 수정. **교훈: 머지 전 항상 메인이 직접 tsc 재실행** (jest 통과≠tsc 통과).
- gh pr merge "main already used by worktree" = 무해(원격 squash 성공, 로컬 체크아웃 정리만 실패).

### 5. Open follow-ups (Backlog)
- idea-collider /loop 지속: 다음 회차 #2 캐디 카드 빌드 → #3 → 새 충돌 라운드. 매 회차: 생성→prior-art검증→PHI/F250/SaMD 가드→빌드→tsc+jest→squash merge.
- tips.tsx는 inline StyleSheet(디자인토큰 미사용) — 별도 토큰 마이그레이션 cleanup 후보.
- 페르소나 검증(Rule B): 신규 feature(로그북 등) ≥5 페르소나 daily-impact 기록 → `docs/persona-verification.md`.

---

## 0. Round 208 (최신, 2026-06-02) — 새 학습/도구 기능

**PR #80 OPEN** (`feat/round-208-tools`, base=main). round-207은 #79로 main 머지 완료(#78 흡수 close).

**Done (round-208, 5 commits)**:
- **학습 퀴즈**(offline exam-prep): `src/features/quiz/quizEngine.ts` + `src/data/quizQuestions.ts`(12문항 **AI-draft**, 임상 사인오프 대기) + `app/(tabs)/cards/quiz.tsx` 탭조립 MCQ. F250/PHI0/SaMD-safe CI 가드(`src/data/__tests__/quizQuestions.test.ts`).
- **오답노트**: `src/stores/quizReview.ts`(key `go.quiz-review.v1`) + `cards/quiz-review.tsx`. 퀴즈 결과 "오답 복습" 진입.
- **도구 핀(즐겨찾기)**: `src/stores/pinnedTools.ts`(key `go.pinned-tools.v1`, MAX 12) + 카드 핀 토글 + "고정한 도구" 섹션.
- **홈 메트릭 실데이터**: 가짜 23/8/2 → 내 관(tubes)·고정(pinned)·저장(readLater) 실 카운트.
- **증상 길잡이**(SaMD-safe): `src/features/symptomNav/relatedContent.ts`(셀렉터, 진단/순위 필드 부재 가드) + `cards/symptom-navigator.tsx`. 기존 `symptomGuidelineMap`+점수 레지스트리 **네비게이션만**(진단·판단 X), draft+면책.
- **Step 3 외부연동 준비**: `docs/STEP3-EXTERNAL-CHECKLIST.md` + `.env.example` 보강. 백엔드/Supabase/EAS 코드 ready + graceful degradation 확인.

**검증**: tsc 0 · **183 suites · 10,660 tests · 0 실패**.

**Next (다음 세션)**:
- **Step 3 사용자 액션 필요**: EAS init(projectId) → GCP+WIF → Supabase(RUN_ALL.sql) → 스토어 계정(Apple $99 1-3일 인증 / Play $25). 상세·순서 = `docs/STEP3-EXTERNAL-CHECKLIST.md`.
- **임상 콘텐츠 사인오프**: 퀴즈 12문항·증상 길잡이 = AI-draft → 임상 reviewer 검토 후 status=published.
- 발견 이슈: Cloud Run workflow가 `SUPABASE_JWT_SECRET` 미주입(빠른 JWT 경로 fallback, 정상 동작) — `STEP3-EXTERNAL-CHECKLIST.md`에 문서화.
- 머지: PR #80 → main (사용자 결정).

**Blocked**: 외부 연동은 사용자 계정/키 셋업 대기(코드는 ready).

---

## 0b. Round 207 (MERGED → main, #79) — IA 5탭 재설계

**PR #79 MERGED** (round-203 My Tube 흡수). #78 closed.

**Done (round-207, ~21 commits)**:
- **Plan 1** ContextResolver(`src/lib/clinicalContext.ts`) + NextStepMatrix(`src/data/nextStepMatrix.ts`, F250 ban-word 가드) + `src/lib/nextSteps.ts` 셀렉터 — 순수 로직.
- **Plan 2** 5탭 셸: 홈·병동·레퍼런스·도구·내정보. `roleFeatureGates` manifest 5탭 축소 + i18n 재라벨(tab.reference/ward/tools/myinfo), `_layout` cards 탭 manifest-driven. **route-preserving**(빠진 탭은 href:null, 화면 보존).
- **Plan 3** WayfinderHome: `MetricStrip` + `NextStepRail`(Plan 1 엔진) + 기존 `MyTubesSection` 홈 additive 통합.
- 5탭 아이콘 임상화(LayoutDashboard·Activity·BookOpen·Calculator·User).
- **직군 모드 완성**: research(논문·북마크·학회업데이트·IRB/통계) / opd(외래 5분카드·보험코드 ref·외래 도구) / teach(학습카드 공유·컨퍼런스 템플릿·교육 레퍼런스) — PHI0/PII0/F250 재스코핑(환자목록·진도추적 의도적 제외).
- **가독성 분류**: learn·explore·research·profile → `src/ui/molecules/ExpandableSection.tsx`(신규 재사용) 접이식 카테고리 + explore 인라인 검색.
- 문서: spec v2(`docs/superpowers/specs/`) + Plan 1/2/3(`docs/superpowers/plans/`) + 목업 13종(`docs/mockups/`) + 페르소나 검증(`docs/persona-verification.md` R207).

**검증**: TypeScript strict **0 errors** · **177 suites · 10,603 tests · 0 실패**.

**Next (다음 세션 즉시 가능)**:
- Plan 4 **ReferenceHub**(세그먼트+밀도). ⚠️ REC 라벨 reconcile 필요: 기존 BUCKET_META(`강권고/권고/선택적/반대`) ↔ 목업(`권고/타당/고려/비권고`).
- Plan 1 인계 minor: 화면 렌더 시 NextStep 매트릭스 라벨 사용(미등록 `/research`는 labelForRoute 영문 fallback), `인계`↔`인수인계` 어휘 통일.
- 시각 폴리시: MetricStrip SVG 링, profile 설정 검색(이번 skip).
- 머지: #78(My Tube) → #79 base main retarget → merge.

**Blocked**: 없음(외부 GCP/Supabase/EAS 별도 트랙).

---

## 1. 현재 진행 상태 (Done)

### 누적 라운드: 70 (R116 → R185)

**활성 PR (2026-05-17 기준)**:
- #66 (R183) OPEN — 회진 4 features + backend 002 migration
- #67 (R184) OPEN — F005/F110/F111 (PIPA + segment)
- #68 (R185) OPEN — 본 라운드, 문서 + EAS prep

**Merged 누적**: #5, #6, #7, #9, #10, #12, #14, #55, #56, #57, #58-#65 (R175-R182 stack)
**Closed (재사용 금지)**: #8, #13

### 검증 (R184 시점)

- TypeScript strict: **0 errors** (10+ 라운드 연속)
- Mobile: **5,957 tests / 122 suites pass**
- Backend: 224 + 105 (R183 신규) = ~329 tests pass
- 누적 ~6,286 tests green

### features.json — Phase 0 86.7% 완성

- **Passing: 47/54** (R175-R184 10 라운드에 +31 features flipped, 16→47)
- 남은 7 features = **모두 Phase 1 backend 의존**
  - F001/F002/F003 — Auth (Supabase OAuth)
  - F061 — Nightly sync (expo-background-fetch)
  - F070/F071 — Kakao bot (i Open Builder)
  - F080 — Push alerts (Expo Push)

### R175-R184 라운드 별 산출물

| Round | PR | 핵심 산출물 | 누적 passing |
|-------|----|----|----|
| R175 | #58 | Settings F100/F101/F102 + Compliance F120/F121 + Search history F013 | 22 |
| R176 | #59 | Score F030/F031 +19 calculators (11→30) | 24 |
| R177 | #60 | Card detail F020-F023 | 28 |
| R178 | #61 | Bookmarks F050/F051/F340 (memo + grid view) | 31 |
| R179 | #62 | Onboarding F004 | 32 |
| R180 | #63 | Search F010/F011 + Insurance F040/F041/F042 + Offline F060 + EDU01 + F350 | 40 |
| R181 | #64 | Filter F012 + Anki TSV F091 + Segment auto-gen F090 | 43 |
| R182 | #65 | Drug calc C2 (29 drugs + eGFR/CrCl) | 44 |
| R183 | #66 | 회진 4 features (Quick-Flags / Diagnosis Checklist / Round Timer / Critical Labs) + Backend 002 migration + PHI guard refine | 44 (quality) |
| R184 | #67 | F005 Segment + F110 PIPA export + F111 PIPA deletion | **47** |
| R185 | #68 | 문서 (Phase 1 backend wiring + HANDOFF + EAS prep) | 47 (docs) |

### 사용자 보고 종합 history

- ✅ ClinRef 4-module (R116-R118)
- ✅ Backend smoke test 5 P1 bugs fixed (R119)
- ✅ "Backend OFF" → "데모 모드" copy (R120)
- ✅ 데이터베이스 관리 (R130 tri-mode adapter)
- ✅ Supabase linter warnings (R131)
- ✅ 빅5 우대 + 의국 protocol (R132/R133)
- ✅ 가이드라인 4 stub list → 실제 데이터 (R134)
- ✅ 가이드라인 5 → 24 분과 (R135)
- ✅ Cloudflare deploy fail (R130/R169d hotfix)
- ✅ PubMed chip-button query builder (R173b)
- ✅ 외래 (OPD) 풀 구현 (R174)
- ✅ R175-R184 31 features flipped
- ✅ 회진 mode 4 new features (R183)
- ✅ Backend phase 1 wiring guide (R185)
- 🔄 Phase 1 활성화 (사용자 GCP/Supabase/EAS 셋업 대기)

---

## 2. 다음 라운드 즉시 시작 가능한 작업 (Next)

**Phase 0 max 도달**. 다음 작업들은 모두 사용자 인프라 액션 후 *진짜* 진척 가능.

### Track A: EAS Build 첫 실행 (사용자 액션 + dev 진행)
- 사용자 액션: Apple Developer 가입 + Google Play 가입
- 준비된 코드: `mobile/eas.json`, `scripts/setup-eas-android.sh`, `scripts/check-play-store-readiness.sh`
- Dev 액션: `npx eas init` + `npx eas build --profile preview`
- 소요: 사용자 인증 1-3일 + 빌드 ~20분
- 결과: TestFlight + Play Internal 채널 첫 빌드 install

### Track B: Supabase + Cloud Run 활성화 (사용자 액션 후)
- 사용자 액션: GCP 프로젝트 + 결제 + Supabase 프로젝트 + DB
- 가이드: `docs/PHASE_1_BACKEND_WIRING.md` (R185 신규)
- 자동: `bash scripts/setup-gcp.sh` (~30분)
- 자동: SQL Editor 에 `backend/RUN_ALL.sql` (5분)
- GitHub Secrets 등록 → push main → 자동 deploy (5-7분)
- 결과: Cloud Run URL 발급 → mobile `EXPO_PUBLIC_API_URL` swap

### Track C: F001/F002/F003 Auth wire (Supabase 활성화 후)
- 가이드: `docs/PHASE_1_BACKEND_WIRING.md` Track A-4
- 코드 swap location:
  - `mobile/app/auth/sign-up.tsx` — Supabase auth.signUp()
  - `mobile/app/auth/sign-in.tsx` — auth.signInWithPassword / signInWithOAuth
- 신규 Apple SSO: `expo-apple-authentication` + Supabase wrapper
- Dispatch agent: `mobile-dev` (small-medium prompt)

### Track D: F080 Push alerts (Expo Push 활성화 후)
- Mobile 코드 준비됨 (expo-notifications 등록 path)
- 신규 백엔드 router: `backend/routers/notifications.py`
- POST `/api/v1/notifications/send` + Expo Push HTTP API
- Subscription mapping: 가이드라인별 사용자 구독 테이블 (DB 신규)

### Track E: F070/F071 Kakao bot (사업자 검수 후, 별도 microservice)
- 사용자 액션: Kakao 비즈 채널 등록 (~1주 검수)
- 신규 백엔드 router: `backend/routers/kakao.py`
- Webhook receiver + SkillResponse format
- 별도 라운드 (대형 scope)

---

## 3. 블록 / 사용자 액션 대기 (Blocked)

### 1. Cloud Run 배포 활성화
- 액션: GCP 프로젝트 생성 + 결제 카드 등록
- 코드 준비: ✅ R116/R130/R183
- 실행: `bash scripts/setup-gcp.sh` (~30분)
- 결과: Backend 자동 배포 시작

### 2. Supabase Phase 1 활성화
- 액션: Supabase 프로젝트 (Seoul region) + 결제 + migration 실행
- 코드 준비: ✅ R131/R133/R183 (idempotent SQL, 9 tables)
- 실행: SQL Editor 에 `backend/RUN_ALL.sql` 붙여넣기 + Run
- 결과: RLS 자동 enforce, in-memory → SQL 자동 전환

### 3. Apple Developer + Google Play 가입
- 액션: $99/년 + $25 일회성
- 소요: 본인 인증 1-3일
- 결과: TestFlight + Play Internal 채널 사용 가능

### 4. Expo Push 활성화
- 액션: Expo 계정 + EAS 등록
- 소요: ~10분
- 결과: F080 push 알림 인프라 사용 가능

### 5. (선택) Kakao 비즈 채널 등록
- 액션: 사업자 등록 + 검수
- 소요: ~1주
- 결과: F070/F071 카카오 봇 microservice 활성화

---

## 4. 오류 history (Errors)

### E-1: R128 → R130 chain (Cloudflare deploy)
- **Error**: "Unable to resolve module @/i18n"
- **Root cause**: R128 i18n 정리 시 `_layout.tsx:13` side-effect import 누락
- **Fix**: R130 hotfix — 1줄 import 제거
- **Signature**: `Unable to resolve module @/i18n`

### E-2: R128 agent monthly usage limit
- **Error**: agent "monthly usage limit" 응답
- **Fix**: 다음 라운드 picking up
- **Lesson**: 단일 agent 큰 prompt 금지 (Rule D 토큰 룰)

### E-3: R123 → R134 가이드라인 4 stub
- **Error**: "Round 117 준비 중" 11 라운드 dead
- **Root cause**: TODO 댓글 라운드 번호 mismatch
- **Fix**: R134 4 view component 신규 + 138 insurance bundled

### E-4: PR #6 → #7 merged-PR-reuse
- **Error**: 머지된 PR 에 추가 push 후 재오픈 시도
- **Fix**: PR #7 신규 생성 (R117-R129 별도 통합)
- **Lesson**: merged PR 재사용 금지 (Rule E)

### E-5: PR #13 → #14 R135 분리
- **Error**: R134+R135 통합 conflict / scope 비대화
- **Fix**: #13 close → #14 R135 단독
- **Lesson**: 한 PR 안에 2 라운드 통합 X — 라운드당 PR 1개

### E-6: R183 dual-agent usage limit (prior session)
- **Error**: Track A + B 두 agent 동시 진행, 둘 다 "out of extra usage" 종료
- **Symptom**: ~75% 완성 partial work 만 worktree 에 남음
- **Recovery**: 다음 세션에서 partial state 검증 → missing 부품 식별 → build
- **Lesson**: partial state 가 valid intermediate point 가 되도록 agent prompt 설계

### E-7: R175-R184 GitHub PAT 만료 패턴
- **Error**: 라운드 사이 PAT 403 (Write access not granted)
- **Symptom**: commit 로컬 OK 인데 push 차단
- **Fix**: 사용자가 새 PAT 제공 (3회 발생)
- **Lesson**: 라운드 시작 시 `gh auth status` 확인 + 토큰 만료 안내

---

## 5. Open follow-ups (Backlog)

### High priority (Phase 1 wire 직후 라운드 후보)

- **F001/F002/F003 Auth wire** — Supabase auth SDK + provider config
- **F080 Push send endpoint** — Backend 신규 router + Expo Push HTTP
- **F061 Nightly sync** — expo-background-fetch + `/sync` endpoint
- **Backend rounds sync** — mobile useRoundsStore ↔ backend rounds_sessions/patients tables (R183 schema 준비됨)

### Medium priority (UX / 회진 expansion)

- **Handoff Note Template** — R183 audit proposal #4 (3-4h)
- **Voice memo full integration** — VoiceMemo component 있음, patient detail 미 wire
- **Study card extraction trigger** — R168 notes → study card flow 완성
- **Patient reordering** — drag-to-reorder
- **Multi-attending round mode** — 2+ attending 동시 review, 권고 충돌 표시

### Medium priority (test infra)

- **F350 ESLint rules Jest unit tests** — 현재 fixture-based only
- **E2E test infra** — Playwright/Detox PHI guard mobile↔backend 검증
- **Render performance benchmark** — 100-item bookmark list < 100ms
- **Tab visibility integration test** — segment change → tab re-layout

### Low priority (data quality)

- **디자인 토큰 single source** — `mobile/tokens.css` ↔ `web/app/globals.css` drift
- **한글 PHI guard 추가 medical context** — R183 reduced; ongoing
- **한국어 의학 synonym 확장** — 현재 ~140 → 200+
- **KSC red 색 acceptance criterion 폐기 결정**
- **`subscriptions.tsx` 실 데이터** — Phase 1 push 알림 wiring 후

### Anti-pattern enforcement (CLAUDE.md 갱신 후보)

R183-R184 학습:
- agent 한 번에 2 track 동시 prompt 시 usage 위험 — sequential dispatch 권장
- builder unit test 미작성 시 audit-flip 시 false PASS 위험 — explicit test 의무화

---

## 6. R175-R185 세션 메타

- 총 commit: 11 stacked PRs (R175-R185)
- 총 신규 코드: ~10,000 줄 (테스트 포함)
- 총 새 tests: ~700+ (mobile 5,907→5,957 + backend +105)
- 총 새 documents: 3 (PHASE_1_BACKEND_WIRING.md + HANDOFF 재작성 + persona-verification batches)
- 페르소나 verification: 180+ mini-assessments (8 카테고리 8/8 커버)
- 신규 score calculators: 19 (11 → 30 across 6 categories)
- 신규 drug catalog: 29 drugs (drugDoseCatalog 활성화)
- 신규 ESLint rules 검증: 4 (no-medical-action-verbs / require-disclaimer-footer / require-citation-source / max-quote-length)

세션 효율 패턴:
1. **Audit-driven flip**: pre-existing 기능 features.json stale → small fix → flip
2. **Stacked PRs**: 라운드당 PR 1개 + 이전 라운드 base
3. **Persona verification append**: docs/persona-verification.md 매 라운드 cumulative
4. **F250 SaMD audit**: 라운드 별 lint / test verified
