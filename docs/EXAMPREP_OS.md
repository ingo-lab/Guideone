# 본과 시험 학습 OS — educere 전 기능 재탄생 로드맵

> educere(Medical Decision)의 기능들을 **하나의 연결된 루프**로 재탄생시키는 설계.
> 핵심 차별점 2개: ① **사일로 → 단일 루프**(오답노트가 곧 복습 단위) ② **콘텐츠 0**(저작권 우위).
> 모든 라운드는 이 문서를 SoT 로 따른다. `/loop` + agent team 으로 라운드별 빌드.

## 0. 하드 가드 (절대)
- **저작권 0**: 기출/복원/정답지 본문은 앱·repo·클라우드에 **절대 미저장**. 택소노미(공개 과목·시험명)·진도·SRS 스케줄·**사용자 본인 노트**(device-local)만. 사용자 PDF는 본인 기기에.
- **SaMD 비접촉 · F250**(명사형, 액션동사 X) · **PHI 0** · 디자인 토큰 only · 기존 엔진 위(srCards FSRS·studyCards·quizReview·ddayEvents) 재사용.

## 1. 단일 루프 (재탄생의 본질)
```
목표시험(D-day, ddayEvents)
   └→ 오답노트(내가 틀린 개념, 본인 작성) ──auto──▶ FSRS 카드(srCards)
            └→ 시험 정조준 스케줄(examPeakSchedule: 마감-피크 JIT/FEFO)
                 └→ 오늘 한 장(정조준 큐 top) ──복습──▶ 회독 진도↑(taxonomy)
                      └→ 해설 도감(과목→가이드라인 deep-link + 내 요약노트)
                           └→ AI 개념 해설(부족분, useTutorAsk: 개념 단위·문항 아님)
```
educere는 각 단계가 별도 화면(사일로). GuideOne 은 한 단계의 산출이 다음 단계의 입력 — **연결성**.

## 2. educere 기능 → GuideOne 재탄생 매핑
| educere | GuideOne 재탄생 (저작권 안전) | 기존 자산 |
|---|---|---|
| 목표시험 설정 | **시험 정조준** 대시보드 — D-day·준비도·오늘 큐 | ddayEvents · examPeakSchedule ✅R302 |
| 회독 진행 | **회독 진도** — 과목별 pass-count·% (본인 진도) | examTaxonomy ✅R303 + progress store |
| 오늘의 문제 | **오늘의 정조준 한 장** — 가장 위험한 복습 1장(JIT/FEFO top) | examPeakQueue ✅R302 |
| 오답노트 | **오답노트 → 자동 FSRS 카드** (오답노트가 곧 복습 단위 = 핵심 신규) | studyCards → srCards |
| 요약노트 | **과목별 요약** — 도감에 연결 | studyCards |
| 해설 도감 | **개념 도감** — 과목→임상 가이드라인 deep-link + 내 노트 지도 | guidelines(0-byte) · taxonomy |
| 해설 생성 | **AI 개념 해설** — 개념/토픽 단위(문항 X) 튜터 | useTutorAsk(ClinRef) |
| 교과서 | **교과서 navigator** — 택소노미 연결(index·deep-link) | 기존 textbook index |
| 게시판 | **스터디 보드**(후순위, 사회적) | community |
| 분석 | **준비도 분석** — 과목별 readiness·약점 | examPeakSchedule 집계 |

## 3. 라운드 시퀀스 (loop)
- **R302** ✅ examPeakSchedule(마감-피크 스케줄러)
- **R303** ✅ examTaxonomy(공개 과목 구조)
- **R304** 시험 정조준 **허브 카드**(molecule) — 목표시험 D-day + 준비도% + 회독 + 오늘 큐, 학습 화면 hero 배선
- **R305** **오답노트 → FSRS 카드 브리지**(핵심 신규 연결) — 오답노트 작성 시 자동 복습 카드 seed
- **R306** **회독 progress store** + 과목별 진도 UI
- **R307** **개념 도감** — 과목→가이드라인 deep-link + 요약노트 지도
- **R308** **AI 개념 해설** 튜터 배선(useTutorAsk, 토픽 단위)
- **R309** **준비도 분석** — 과목별 약점 readiness
- **R310+** 목표시험 선택 UI·교과서 navigator·스터디 보드

## 4. 매 라운드 규율
idea-collider 로 그 라운드 컴포넌트의 차별화 각도 1개 → agent team(ui-ux-designer 설계 · mobile build · code-review · 필요시 a11y/security) → tsc strict 0 · jest green · 페르소나(신규 user-facing 시 5명) → round-NNN 커밋(PR #148 누적). 시각 검증은 worktree preview 막힘(R295) → 토큰 안전 + 테스트 + 필요시 visualize mockup / Claude in Chrome educere 재참고.
