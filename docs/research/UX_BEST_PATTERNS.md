# UX Best Patterns — 톱 생산성 앱에서 GuideOne 으로

> **목적**: GuideOne (한국 임상진료지침 앱) Sprint 2A 이후, 검증된 UX 패턴을 톱 생산성 앱에서 "훔쳐서" 임상 워크플로우로 이식한다.
> **범위**: 10개 앱 프로필 + Top 12 도입 후보 + 3개 전략 패턴.
> **작성**: 2026-05-08. 가드레일 검토: SaMD 회피 (`docs/LEGAL.md` §5), 저작권 안전 (메타+딥링크).
> **스타일**: 한국어 prose + 영문 앱·인용. 공식 명사 (예: Magic Plus, Cmd+K) 은 영문.

---

## 0. 요약 (Executive Summary)

GuideOne 은 이미 Anki-like 학습 카드, expo-router 기반 화면, 점수 계산기 v0 를 보유. 다음 단계 = **"의대생→전공의→상급의"의 lifecycle 을 한 앱이 따라가는 진료 도우미"** 가 되려면, Productivity-app 카테고리에서 검증된 4가지 UX 축 (a) **command-first navigation**, (b) **block-style composability**, (c) **natural-language input**, (d) **연결 기반 retrieval/backlinks) 를 흡수해야 한다. 단 GuideOne 의 두 가드 — SaMD 회피, 저작권 안전 — 는 어떤 차용에서도 깨지면 안 된다. 본 문서는 10개 앱을 1차 소스로 분석하고, GuideOne v1.0 ~ v1.5 에 직접 도입 가능한 12개 UX 항목을 우선순위로 정리했다.

---

## 1. 10개 앱 프로필

### 1.1 Notion — Block-based editor & slash commands

**Killer UX (한 줄)**: `/` 한 글자로 어떤 콘텐츠 블록이든 즉시 삽입 — 메뉴를 탐색하지 않고 "이름으로" 호출하는 행위 모델.

**핵심 패턴**:
- **Slash menu**: `/` 입력 → fuzzy-search 가능한 블록 카탈로그 (heading, table, embed, math, …). Notion 공식 가이드는 "consolidating navigation, formatting, and feature access into one quick-launch tool" 라고 묘사.
- **Block primitive**: 모든 콘텐츠 = 블록. 드래그·복사·임베드 가능.
- **Public sharing + SEO**: Sites tier ($8/mo annual) 에서 indexable URL + meta 편집. 템플릿 마켓이 free→paid funnel 의 핵심.

**가격/유지 전략**: Free → Plus → Business → Enterprise (seat-based). Free 의 5MB 업로드·7일 history 는 의도적 "lite" 티어. 템플릿 갤러리가 SEO 와 retention 의 양수겸용 자산.

**Onboarding**: 빈 페이지가 아닌 "사전 채워진 워크스페이스" + tooltip. Day-1 retention 의 핵심은 "당신이 만든 첫 페이지" 의 즉시성.

**Power-user lock-in**: 데이터베이스 + 6가지 view (table, board, calendar, timeline, gallery, list) + 페이지 안에 페이지를 넣는 재귀 구조. 이주 비용 = 사실상 데이터 마이그레이션 프로젝트.

**GuideOne 매핑 후보**:
1. `/score CHA2DS2-VASc` → 카드 본문 안에 계산기 인라인 삽입.
2. `/guideline KSC-2024` → 학회 가이드라인 딥링크 블록.
3. `/redflag chest pain` → 적색 깃발 체크리스트 자동 임베드.

**구현 노트**: React Native 환경에서는 textinput onChange 에서 "/" 감지 → BottomSheet 형태의 fuzzy menu. expo-router 기준 `<TextInput onChangeText>` 위에 layered modal. 검색 알고리즘은 fzf 스타일 sub-sequence 매칭.

---

### 1.2 Linear — Keyboard-first, command palette

**Killer UX**: `Cmd+K` 가 모든 액션의 단일 진입점. 마우스를 거의 안 써도 issue 작성·이동·검색이 끝남.

**핵심 패턴**:
- **Cmd+K 명령 팔레트** + `G` 보조 navigator: `G I` (Inbox), `G D` (Dashboard) — Superhuman 스타일을 차용.
- **Cycles** = 자동 carry-over 되는 스프린트. "관리 부담을 줄이고 momentum 유지".
- **Opinionated workflow**: 기본 issue states (Backlog→Todo→In Progress→Done) 가 강제 — 자유도 ↓, 일관성 ↑.

**가격**: Free (250 issues, unlimited members), Standard $10, Plus $16, Enterprise custom. Startup Program = 6개월 무료. **Free 가 사실상 "전사가 시도해볼 수 있는" 무제한 멤버.**

**Onboarding**: 기본 키 팔레트 cheatsheet 가 워크스페이스에 설치. 첫 issue 가 "Cmd+K 를 눌러보세요" 라는 self-referential task.

**Power-user lock-in**: Linear 만의 issue ID 체계 (ENG-1234) + GitHub PR 자동 연결. PR 라벨 → cycle 자동 close.

**GuideOne 매핑 후보**:
1. `Cmd+K` (모바일은 길게 누르기 또는 floating "/" FAB) → 카드/계산기/가이드라인/메모 통합 검색.
2. `G C` Cards, `G G` Guidelines, `G M` My Notes — 1글자 navigator.
3. Cycles 모방: "이번 주 회진 카드" 자동 reset/카운트.

**구현 노트**: react-native-keyboard-controller + 외부 BT 키보드 연결 시 실제 단축키. 모바일 터치 사용자에게는 long-press FAB 가 동등한 진입점. 한 화면에 두 진입경로를 항상 유지해야 의대생-전공의-attending 모두 커버.

---

### 1.3 Todoist — Natural-language task input

**Killer UX**: `회진 자료 내일 9시 #stemi !p1` 한 줄 입력 → 날짜·태그·우선순위 자동 파싱. **Productivity 카테고리의 NL 파싱 표준.**

**핵심 패턴**:
- **빨간색 인라인 하이라이트**: 파서가 인식한 토큰을 실시간 색상화 → 사용자가 "잘 알아들었다" 를 즉시 확인.
- **Smart Date Recognition**: "내일 오전 9시", "every monday", "in 3 days" 모두 처리.
- **Todoist Ramble (2025+)**: 음성 → 구조화된 task list 변환. 같은 NL 모델을 voice 로 확장.

**가격**: Free → Pro $4/mo → Business $6/seat. Free 도 NL parser 풀가능 = funnel 의 핵심.

**Onboarding**: 첫 화면 = "Try typing 'Meeting tomorrow at 3pm'" — 기능을 설명하지 않고 즉시 시연시킴.

**Power-user lock-in**: Filters (e.g., `@home & today & !p1`) 가 query language 로 진화. 다른 앱은 못 따라옴.

**GuideOne 매핑 후보**:
1. 카드 작성 시 "STEMI 동맥재관류 가이드 KSC 2024 5장" → 태그·소스·섹션 자동 추출.
2. 회진 알림 "내일 새벽 6시 ICU NSTEMI 카드 review" 자동 스케줄.
3. EMR 케이스 입력 "65세 남, CP 2시간, EKG STE V2-V4" → 키워드 매칭 (자연어 진단 ❌, SaMD 가드).

**SaMD 가드 적용**: 자연어 입력 = "스케줄 + 태그 + 출처" 까지만. 환자 증상→진단 매핑은 v1.0 X. 사용자가 "65세 남, CP" 를 넣으면 → "비식별 시나리오 카드 검색" 결과만 (정보 제공). 진단 권고는 컴파일 단계에서 거부 (`ScoreTier.recommendationKo: never`).

---

### 1.4 Things 3 — Quiet design, gestures

**Killer UX**: **Magic Plus button** — `+` 를 드래그해서 어디든 to-do 를 끼워 넣음. 정적 메뉴 X, **공간적 행동**.

**핵심 패턴**:
- **Calm interface**: 연체 task 를 빨간색으로 칠하지 않음. "guilt-free" 디자인 철학.
- **Headings in projects**: Task 위계를 가벼운 heading 으로만 나눔 — 폴더 X, 트리 X.
- **Single Inbox gesture**: 어떤 view 에서도 +을 좌하단 Inbox 영역에 떨굼 → 한 손 캡처.

**가격**: 일회성 구매 (iOS $9.99, iPad $19.99, Mac $49.99). 구독 X. Cultured Code 는 "subscription burnout" 의 의도적 안티테제.

**Onboarding**: 거의 없음. 깨끗한 빈 화면 + "Things Cloud 가입하시겠습니까?" 팝업 1개. 전체 매뉴얼은 in-app help.

**Power-user lock-in**: Things 3.6+ 의 키보드 control framework — iPad에서 외장키보드 100% 조작.

**GuideOne 매핑 후보**:
1. Magic Plus 모방: 카드 화면 우하단 + 를 길게 눌러 "오늘 / 사이드박스 / 새 프로젝트" 등 위치별 빠른 등록.
2. Calm 색채 — 의료 가드레일 색상은 빨강 1색만 (red flag), 미완 task 는 회색.
3. 한국 의료 cards 의 "헤딩 only" 위계: 2단계 이상 폴더 금지.

**의료 적용 노트**: 회진 중 한 손 사용 (다른 손은 환자 차트/EMR 키보드) 이 일상이라 Magic Plus 의 *드래그 한 손 캡처* 는 의료에서 더 강력. iOS Safe Area 고려해 우하단 Magic Plus 의 좌표는 thumb-zone 안.

---

### 1.5 Obsidian — Backlinks, graph view, daily notes

**Killer UX**: 모든 [[wiki-link]] 가 **자동 양방향 backlink** 생성. "어떤 문서가 이 노트를 가리키는가?" 가 항상 한 번의 클릭 거리.

**핵심 패턴**:
- **Graph View**: 노트 = 노드, 링크 = 엣지. 글로벌 지도 + local graph 동시 표시.
- **Daily Notes**: 매일 자동 생성되는 timestamped 노트가 사고의 시계 역할.
- **Plugin ecosystem**: Dataview 가 노트를 "쿼리 가능 DB" 로 변신시키는 community 표준.

**가격**: 개인 무료, 상업 $50/yr/seat, Sync $4/mo, Publish $8/mo. **로컬 우선 = 데이터 주권 = 의대생 retention 자석.**

**Onboarding**: "Obsidian Help" 라는 vault 가 사전 설치 — 사용자는 그 vault 자체로 사용법을 학습.

**Power-user lock-in**: 본인이 만든 그래프 + 폴더 구조 + 단축키 + plugin 조합. 일부 사용자는 5천+ 노트 vault 를 6년 이상 운영.

**GuideOne 매핑 후보**:
1. **Drug ↔ Guideline backlinks**: "Atorvastatin 이 인용된 가이드라인" 자동 역참조 view.
2. Daily Notes → "오늘의 회진 노트" 자동 생성 (PHI 마스킹 강제).
3. Graph view 라이트 버전: "이 STEMI 카드가 연결된 약·계산기·논문" mini-map.

**구현 노트**: 모바일에서 graph 가 풀로드되면 성능 부담. **"Local graph"만 (현재 카드의 1-hop 인접 노드)** 으로 v1 시작. Obsidian 의 split screen local graph 와 동일 패턴. 글로벌 graph 는 v2+ 데스크탑·태블릿 only.

---

### 1.6 Anki — Spaced repetition (이미 GuideOne 도 보유)

**Killer UX**: SM-2 / FSRS 알고리즘이 "지금 검토할 카드" 를 정확히 한 장씩 push. 사용자는 시간 관리에서 해방.

**핵심 패턴**:
- **FSRS (Free Spaced Repetition Scheduler)**: SM-2 대비 같은 retention 에 review 횟수 ↓. Anki 23.10+ 디폴트.
- **Add-on ecosystem**: Image Occlusion, Heatmap, Statistics 확장 — 의대생 USMLE Step 1 표준 도구.
- **Heatmap + streak**: 잔디 그래프. 가벼운 gamification.

**가격**: 데스크톱 무료, Android 무료, **iOS $25 (일회성, 18년 내내)**. AnkiWeb 무료. AnkiMobile 의 가격이 핵심 funnel: 한번 사면 평생.

**Onboarding**: 거의 없음. 대신 의대 커뮤니티의 "AnKing", "Zanki" deck 이 이미 표준 — onboarding 을 user community 가 대체.

**Power-user lock-in**: 본인이 만든 deck + tag 구조 + add-on stack. 마이그레이션 비용 = 수년치 학습 데이터.

**GuideOne 매핑 후보**:
1. FSRS 그대로 채용 (license MIT) — Sprint 0 에서 이미 시작.
2. Card 통계 heatmap → 의대생 "오늘의 학습량" 게이지.
3. **Pre-built decks**: "STEMI 50문항", "AKI guideline quiz" 를 AnKing 모델로 무료 배포 → SEO + funnel.

**증거 기반**: 의대생들이 Anki 를 더 많이 review 할수록 USMLE Step 1 점수가 더 높았음 (probiologists.com 메타분석). 한국 의대생에게도 동일 가설이 성립할 가능성 ↑ — 단 한국 KMLE 자체 데이터 수집 필요 (`user-researcher` agent owner).

---

### 1.7 Cursor — AI-first editor, inline tab completion

**Killer UX**: **Cursor Tab** — 다음 토큰이 아니라 다음 *행동* 을 예측. <200ms 지연. "first autocomplete that actually feels intelligent" 라는 평.

**핵심 패턴**:
- **Codebase-aware**: vector index 로 다른 파일의 코드를 참조 → 일관된 schema/타입 제안.
- **Composer / Agent**: 자연어 명령으로 멀티파일 편집. 변경 사항은 diff 형태로 review/accept/reject.
- **Inline AI**: 선택 → `Cmd+K` → 자연어 → 그 자리만 patch.

**가격**: Free → Pro $20/mo → Business $40/seat. Tab 모델은 자체 학습 — frontier 모델은 API 호출. **무료 = day-1 시도, 유료 = unlimited Tab.**

**Onboarding**: VS Code 확장이 아닌 fork 라서 전체 키맵이 그대로 — "친숙함" 이 onboarding 의 99%.

**Power-user lock-in**: `.cursorrules` 파일 + custom Tab 학습 + 익숙해진 Composer 워크플로우. 다시 vanilla VS Code 로 돌아가면 "왜 이게 자동완성 안 되지" 하게 됨.

**GuideOne 매핑 후보**:
1. **Inline AI for cards (CAUTION 가드)**: 카드 편집 중 `Cmd+K` → "이 STEMI 카드를 NSTEMI 로 변환" — 단, AI 생성은 status="draft" + reviewer 사인 필수 (`F120/F121`).
2. Card-aware suggestions: "다음 카드 후보" 추천 (관련 약물·계산기). 단 추천은 정보 제공만, 권고 단어 X.
3. Composer 모방한 "임상 복기 모드": 케이스 시나리오 입력 → 관련 카드 묶음 제안 (시나리오 매칭, 자연어 진단 ❌).

---

### 1.8 Raycast — Command palette as primary interface

**Killer UX**: `Alt+Space` 한 번 → 텍스트 입력 + Action Panel. **앱 자체가 명령 팔레트.** 메뉴·dock 모델을 거부.

**핵심 패턴**:
- **Action Panel (`Cmd+K` 안의 Cmd+K)**: 결과를 선택한 뒤 더 깊은 액션을 fuzzy 검색.
- **Extension Store**: 1500+ community extension. Slack, Jira, GitHub, etc. 통합.
- **Quicklinks**: URL 템플릿 + parameter — "github 저장소 검색" 같은 customs 만들기.

**가격**: Free (개인), Pro $8/mo (AI 포함), Business $12/seat. Free tier 가 거의 모든 기능 + extension 포함 — Pro 의 핵심은 cloud sync + AI.

**Onboarding**: 앱 첫 실행 = 명령 팔레트 자체. "Try searching for 'calculator'" 같은 self-referential 첫 step.

**Power-user lock-in**: 본인이 만든 Quicklinks + extension stack + 단축키. 한번 손에 들어오면 Spotlight·Alfred 로 못 돌아감.

**GuideOne 매핑 후보**:
1. **모든 검색 결과 카드에 Action Panel**: 카드 선택 → "PDF 열기 / 메모 / 즐겨찾기 / 학습 큐" 를 fuzzy 검색.
2. **Quicklinks 모방**: 사용자 정의 빠른 액션 (예: "내 메모 STEMI" 단축키).
3. **Extension Store v2**: 학회 별 가이드라인 커넥터 (KSC, KASL, KAIM …) 를 plugin 으로 분리 — 라이선스 차이를 에스크로.

**전략적 의미**: Action Panel 은 단순 UX 개선 이상. "검색 결과 = 정적 리스트" 모델을 "검색 결과 = 액션 진입점" 으로 전환. 의료 환경에서는 = 카드를 *읽고 끝* 이 아니라 *카드에서 행동을 시작* 하는 retrieval 모델로 진화.

---

### 1.9 Airtable — Flexible data model, views, formulas

**Killer UX**: 같은 데이터를 Grid / Kanban / Calendar / Gantt / Form 으로 **즉석 뷰 전환**. "DB의 강력함 + 스프레드시트의 친근함."

**핵심 패턴**:
- **Linked records**: 한 테이블의 행이 다른 테이블의 행을 참조. 진정한 relational.
- **Formula fields**: SQL 없이 row-level 계산.
- **Interface Designer**: 같은 base 위에 사용자별 dashboard 를 만들어 권한 분리.

**가격**: Free (5 editor, 1k rec) → Team $20 → Business $45 → Enterprise. 스프레드시트 회피용 freemium 의 표준.

**Onboarding**: "What do you track?" 마법사가 base 템플릿을 자동 추천. 첫 5분 안에 동작하는 DB.

**Power-user lock-in**: Linked record 그래프 + 수십 개 view + formulas. 마이그레이션 = 거의 불가능.

**GuideOne 매핑 후보**:
1. **병원별 config 의 다중 view**: 한 병원의 약물 처방 protocol 을 grid (편집), kanban (입원/퇴원/응급), calendar (반복 약물) 로 동시 표시.
2. Linked records: 약물 ↔ 가이드라인 ↔ 병원 protocol — 어디서든 한 클릭으로 이동.
3. Formula fields → "환자 1인당 권장 신기능 보정 dose" *계산기만* (권고 단어 ❌, SaMD 가드 통과 시).

**왜 Airtable 모델인가**: 병원마다 처방·검사 protocol 이 다르고, 의국마다 회진 양식이 다름. 한 가지 view 로는 50개 의국을 만족 못 시킴. *flexible schema + multiple views* 가 의료 환경의 기본 요건. Interface Designer 처럼 "의국장이 view 를 짜고 인턴이 본다" 분리도 가능.

---

### 1.10 Superhuman — Keyboard shortcuts, undo, coaching

**Killer UX**: 모든 메일 액션이 1글자 단축키. `E` archive, `R` reply, `J/K` 이동. **속도가 곧 제품.** `Cmd+K` 명령 팔레트가 단축키를 항상 옆에 표시 → "passive learning."

**핵심 패턴**:
- **30분 1:1 onboarding 코칭**: 진짜 사람이 muscle memory 를 훈련. 가짜 inbox 에서 10개 archive → 실제 inbox 진입.
- **Undo (Cmd+Z)**: 보낸 메일 5초 내 회수. 압축·실수에 대한 안전망.
- **Instant reply / Snippets**: 자주 쓰는 응답 패턴을 키워드로 호출.

**가격**: Starter $25/mo → Business $33 → Enterprise custom. **고가 + 코칭 = "luxury productivity tool" 포지셔닝.**

**Onboarding**: 위 30분 세션이 PSF (product-market fit) 의 핵심. "shortcut usage 20% 증가, week-1 activation 17% 증가" — Superhuman 자체 데이터.

**Power-user lock-in**: 손가락 muscle memory + Snippets + Splits (multiple inboxes 통합 view). 다시 Gmail 로 돌아가면 *느려서* 못 견딤.

**GuideOne 매핑 후보**:
1. **Cmd+K 안에 단축키 표시**: "/ 카드 검색" 옆에 항상 `C` 같은 키 힌트 → passive learning.
2. **Undo for 학습 카드**: "맞음/틀림" 채점 직후 5초 undo.
3. **Onboarding coaching v0**: 의대생/전공의 첫 사용자 100명 한정 — Discord/Zoom 1:1 30분 (`partnership-coordinator` agent 가 진행). 1인당 비용 ↑, 입소문 폭발 ↑.

**ROI 추정**: Superhuman 의 데이터 (week-1 activation +17%) 를 한국 의료에 보수적으로 적용 — 100명 × 30분 = 50시간. 그 50시간으로 100명의 retention 이 17% 점프하면 **180일 지속 사용자가 +17명** = 입소문 1차 폭발. 비용 50시간/$100/h = $5k → CAC 가 $50/사용자.

---

## 2. Top 12 UX features for GuideOne — 우선순위 ranked list

| # | Feature | 출처 | GuideOne 버전 | 임팩트 (1-5) | 노력 (1-5) | I/E 비율 | SaMD/저작권 충돌 |
|---|---|---|---|---|---|---|---|
| 1 | **Cmd+K Universal Search** | Linear, Raycast, Notion | 길게 누르기 (모바일) / `/` (데스크탑) → 카드/가이드라인/약물/메모/계산기 통합 fuzzy 검색 + Action Panel | 5 | 2 | 2.5 | 없음 (검색만) |
| 2 | **Slash Commands in Cards** | Notion | 카드 본문 안 `/` → score, redflag, drug, guideline-link, calc 블록 즉시 삽입 | 5 | 3 | 1.67 | 약함: "/recommend" 같은 권고 단어 명령은 컴파일 거부 (ScoreTier 가드와 동일) |
| 3 | **NL Quick Capture** | Todoist | "내일 6시 회진 STEMI 카드 review" → 알림 + 태그 + 카드 링크 자동 추출. **케이스 진단 ❌** | 4 | 3 | 1.33 | **있음**: 환자 증상 자연어 입력은 SaMD. → "회진 일정/노트" 만, 진단 의미를 가지는 NL 입력은 v1.0 X |
| 4 | **Backlinks: Drug ↔ Guideline ↔ Card** | Obsidian | "이 약을 인용한 가이드라인", "이 가이드라인이 인용된 카드" 자동 역참조 view | 5 | 3 | 1.67 | 없음 (메타데이터 backlink) |
| 5 | **Action Panel on every card** | Raycast | 카드 long-press → "PDF 열기 / 메모 / 학습 큐 / 즐겨찾기 / 공유" fuzzy 검색 메뉴 | 4 | 2 | 2.0 | 없음 |
| 6 | **Magic Plus FAB** | Things 3 | 우하단 + 길게 누르기 → "오늘 카드 / 인박스 / 메모 / 즉시 검색" 위치별 캡처 | 4 | 2 | 2.0 | 없음 |
| 7 | **G-key navigation** | Linear, Superhuman | `G C` Cards, `G G` Guidelines, `G M` My, `G S` Search, `G H` Home | 3 | 1 | 3.0 | 없음 |
| 8 | **FSRS for clinical cards** | Anki | 이미 v0 보유. FSRS-5 알고리즘으로 업그레이드 (MIT) | 5 | 2 | 2.5 | 없음 |
| 9 | **Daily Notes for rounds** | Obsidian | 매 근무일 자동 생성되는 "회진 노트" — PHI 마스킹 강제, 24h auto-archive | 4 | 3 | 1.33 | **있음**: PHI 자동 마스킹 필수 (`docs/CLAUDE.md` 원칙 4) |
| 10 | **Multi-view for hospital configs** | Airtable | 병원 protocol 을 grid/calendar/board 동시 view (의국 컨피그용) | 3 | 4 | 0.75 | 없음 (자체 데이터) |
| 11 | **Templates + public sharing** | Notion | "STEMI 카드 템플릿" 공개/복제 링크. SEO 우호적 URL. AI draft = status="draft" + 의학 reviewer 사인 후 published | 4 | 3 | 1.33 | **있음**: 본문 가이드라인 인용은 메타+딥링크만, 학회 본문 텍스트 X |
| 12 | **30min onboarding coaching** | Superhuman | 첫 100 의대생/전공의 = Discord 30분 1:1 (`partnership-coordinator`) | 5 | 4 | 1.25 | 없음 (사람-비용) |

**Top 5 ranked by impact × ease (I/E)**:
1. **G-key navigation** (3.0) — 1주 안에 출시 가능, 의료 환경에서 손-안 보고 이동 ↑.
2. **Cmd+K Universal Search** (2.5) — Linear 의 골든 표준. 모든 모바일 버전이 부재 → 차별화 포인트.
3. **FSRS upgrade** (2.5) — 이미 SM-2 비슷한 v0 가 있으니 알고리즘만 교체. 의대생 retention 의 연료.
4. **Magic Plus FAB** (2.0) — 한 손 캡처 = 회진 중 사용성의 핵심.
5. **Action Panel on every card** (2.0) — 데이터를 새로 만들지 않고 기존 결과를 더 행동가능하게.

---

## 3. 3개 전략 패턴 (Strategic patterns)

### 3.1 "Lifecycle-bridge model" — Anki 가 의대생→전공의로 다리를 놓듯이

Anki 의 가장 큰 자산은 *알고리즘*이 아니라 **사용자가 의대 1학년에 만든 deck 이 USMLE 까지 이어진다는 사실**이다. Switching cost 는 데이터의 두께. GuideOne 도 같은 lifecycle 다리를 노려야 한다:

- **의대생 시기 (Yr 1-4)**: "USMLE Step 1 STEMI 50문항" pre-built deck + Anki 호환 import/export. 가격 free.
- **인턴/전공의 (PGY 1-4)**: 같은 카드 데이터 + 회진용 NL 캡처 + 병원 프로토콜 view 추가. 가격 무료 (개인) / 의국 단위 paid.
- **Attending/개원의**: 진료 중 빠른 reference + 환자 교육용 출력 (PHI ❌). 가격 paid.

**핵심**: **데이터의 연속성** 이 lock-in. 같은 카드가 학습 → 임상 → 교육으로 진화. `docs/CLAUDE.md` 의 "GuideOne ≡ INGO Clinical 구현체" 와 정합.

### 3.2 "Plugin/extension marketplace as license escrow" — Raycast/Obsidian 모델

GuideOne 의 가장 어려운 문제는 학회별로 다른 라이선스. KSC 는 본문 인용 X, KASL 은 OK, ESC 는 영문 가이드라인 mirror 가능. 이걸 해결하는 우아한 패턴:

- **Core 앱**: 메타데이터 + 딥링크 + 점수 계산기 (저작권 안전). 누구든 받음.
- **Extension Store**: 학회별 커넥터를 plugin 으로 분리. 각 plugin 은 자체 라이선스/약관/UI 를 가짐. 사용자가 "KSC 커넥터 설치" 시 그 학회의 ToS 에 동의.

이렇게 하면 라이선스 위험은 plugin 단위로 격리되고, GuideOne core 는 항상 안전. Raycast 가 1500+ extension 으로 commercial integration risk 를 분산한 패턴. Obsidian 의 Dataview 같은 community plugin 이 본체보다 강력해진 사례 참고.

### 3.3 "Onboarding as conversion event" — Superhuman 의 30분 1:1

대부분 SaaS 가 self-serve 무료 가입을 좇을 때, Superhuman 은 의도적으로 30분 1:1 onboarding 을 강제했고 — 결과적으로 **week-1 activation 17% 증가, shortcut usage 20% 증가** 를 얻었다. GuideOne 의 0→1 단계 (Phase 0~Phase 1) 에는 이 모델이 적합:

- **첫 100 사용자 = 의대생 + 전공의**: Discord/Zoom 30분 1:1. `partnership-coordinator` agent 가 운영.
- **세션 스크립트**: 카드 만들기 5분 → Cmd+K 시범 5분 → FSRS 학습 5분 → 회진 NL 캡처 5분 → Q&A 10분.
- **결과 측정**: 1주 retention, 14일 retention, NPS. Superhuman 은 이 데이터를 PMF 신호로 사용.

**왜 의료에서 더 효과적인가**: 의료 사용자는 신뢰가 가입 결정의 1순위. 사람이 직접 가르치면 = 면책 (`F120/F121`) 의 신뢰성도 같이 전달됨. SaMD 가드도 직접 설명 가능 — "이 앱은 권고 안 합니다" 가 글이 아닌 사람 입에서 나옴.

---

## 3.5 Healthcare-specific overlay (보완)

위 3개 전략 패턴을 의료 환경에 맞게 보정한 4가지 cross-cutting principle. Healthcare UX 연구에서 추출:

1. **Clarity > beauty**: 의료에서는 *읽힘* 이 *예쁨* 보다 우선. Linear 의 미니멀 미감을 따르되, 데이터 밀도는 더 높임. (출처: Eleken, FuseLab Healthcare UX 2026.)
2. **Role-based views by default**: 의대생 / 인턴 / 전공의 / 펠로우 / Attending 의 정보 우선순위가 다름. Airtable 의 Interface Designer 패턴처럼 같은 데이터 → 다른 layout. 이게 onboarding 에서 첫 질문 — "당신의 직책은?" — 으로 결정.
3. **Explainable AI 강제 표시**: AI 가 "이 카드 보세요" 추천하면 *왜* 추천했는지 score/source 같이 노출. Cursor 의 "linked file in completion" 패턴을 의료 적용.
4. **Stress-tested prototypes**: 회진·응급 시뮬레이션 안에서 prototype 검증. 일반 user testing 으로는 의료 stress UX 검출 못 함. (출처: Healthcare UX best practices 2026.)

---

## 4. 가드레일 적용 체크 (압축)

| 후보 feature | SaMD 가드 | 저작권 가드 | 결론 |
|---|---|---|---|
| Cmd+K 검색 | OK (검색만) | OK (메타) | 즉시 도입 |
| Slash commands | "/recommend" 같은 권고 명령 컴파일 거부 | OK | 가드 강화 후 도입 |
| NL Quick Capture | 환자 증상 자연어 진단 X | OK | 일정/노트만, 진단 NL 은 v1.0 X |
| Backlinks | OK | 메타 backlink만 | 즉시 도입 |
| Daily Notes | PHI 자동 마스킹 강제 | OK | 마스킹 검수 후 도입 |
| Public templates | AI draft = status="draft", reviewer 사인오프 후 publish | 학회 본문 X, 메타+딥링크만 | 검수 파이프라인 추가 후 |
| Inline AI in cards (Cursor 모방) | 권고 단어 컴파일 거부 + draft 표시 | 학회 본문 인용 X | 안전 가드 통과 후 도입 |

자세한 가드 정의는 `docs/LEGAL.md` §5 와 `docs/CLAUDE.md` "작업 원칙" 항목 1-4 참조.

### 4.1 명시적 Non-goals (이번 라운드에서 *안* 함)

다음 항목은 의도적으로 v1.0 범위 밖. 차용 후보 X:

- **자연어 진단 입력**: Cursor 의 Composer 모방한 "환자 증상 → 진단" NL 모델은 v1.0 X. SaMD 우려. 진단 권고가 들어가는 순간 식약처 의료기기 등록 트리거.
- **Notion 의 AI Agents (자동 multi-step 실행)**: 의료에서는 "AI 가 알아서 처방 생성" = 즉시 SaMD. v1.0 에서는 모든 AI 출력 = draft + reviewer 사인.
- **Obsidian 의 community plugin marketplace 1:1 카피**: 보안/검수 부담이 너무 큼. Raycast 처럼 *학회 커넥터* 같은 좁은 카테고리만 plugin 화.
- **Airtable 의 자유 schema**: 의료 데이터의 schema 는 가이드라인·약물·계산기로 *고정*. 사용자가 자유롭게 column 추가 X.
- **Things 3 의 일회성 구매 모델**: 한국 의료 시장은 의국 단위 paid SaaS 가 더 적합. Anki 의 iOS 모델 (의대생 시기 유료 일회성) + 의국 SaaS 하이브리드 검토.

### 4.2 작업 항목 (담당 agent 별)

- **`product-manager`**: features.json 에 항목 1-12 entry 추가. acceptance test 작성.
- **`ui-ux-designer`**: Cmd+K, Action Panel, Magic Plus FAB, Slash menu 의 모바일 wireframe (Figma 시험 후).
- **`clinical-validator`**: Slash command 권고 단어 가드 검증 (`/recommend`, `/prescribe` 등 컴파일 거부 리스트).
- **`legal-counsel`**: Templates 공개 시 학회 라이선스 재검수. 5학회 (KSC, KASL, KAIM, KSGE, KAGE) 별 publish 가부 매트릭스.
- **`partnership-coordinator`**: Onboarding coaching v0 (Discord/Zoom 30분 1:1) 첫 100명 모집·스크립트.
- **`mobile-dev`**: G-key navigation + Cmd+K 구현 (Sprint 2B-α).
- **`vector-search-engineer`**: backlinks용 약물·가이드라인 entity graph 인덱스.

---

## 5. 다음 단계 (Sprint 2B 후보 항목)

`docs/research/SPRINT_2_PLAN.md` 와 머지 시 다음 후보를 추가:

1. **Sprint 2B-α**: G-key navigation + Cmd+K Universal Search (1주, frontend only, expo-router 위에)
2. **Sprint 2B-β**: Slash commands in cards + Action Panel (2주, 카드 에디터 리팩터)
3. **Sprint 2B-γ**: FSRS-5 알고리즘 마이그레이션 (3-4일, 알고리즘 lib only)
4. **Sprint 2C**: Backlinks + Daily Notes (2주, DB schema 추가)
5. **Sprint 3**: Templates + public sharing + AI draft 파이프라인 (4주, backend + reviewer flow)

각 항목은 `features.json` 신규 entry 로 등록하고, `clinical-validator` + `legal-counsel` 사인오프 게이트 통과 후 production flip.

---

## 6. Sources

1. [Notion — Slash commands official guide](https://www.notion.com/help/guides/using-slash-commands)
2. [Notion — Pricing 2026](https://www.notion.com/pricing) and [Notion Pricing Explained 2026](https://www.gend.co/blog/notion-pricing)
3. [Notion AI 2026 review — Smart Productivity Tools](https://smartproductivitytools.com/notion-complete-guide/)
4. [Linear — Pricing](https://linear.app/pricing) and [Billing & Plans docs](https://linear.app/docs/billing-and-plans)
5. [Linear pricing teardown — Tierly](https://tierly.app/blog/linear-pricing-teardown)
6. [Command Palette UX patterns — Mobbin glossary](https://mobbin.com/glossary/command-palette)
7. [Superhuman — How to build a remarkable command palette](https://blog.superhuman.com/how-to-build-a-remarkable-command-palette/)
8. [Superhuman — Onboarding playbook (First Round Review)](https://review.firstround.com/superhuman-onboarding-playbook/)
9. [Superhuman — Onboarding case study (growth.design)](https://growth.design/case-studies/superhuman-user-onboarding)
10. [Todoist — Natural language complete guide (Calmevo)](https://calmevo.com/todoist-natural-language-input-guide/)
11. [Todoist — The Sweet Setup primer](https://thesweetsetup.com/using-natural-language-with-todoist/)
12. [Things 3 — MacStories review](https://www.macstories.net/reviews/things-3-beauty-and-delight-in-a-task-manager/)
13. [Things 3 — Magic Plus & gestures (Cultured Code)](https://culturedcode.com/things/support/articles/2803582/)
14. [Things 3.6 — Keyboard control (MacStories)](https://www.macstories.net/reviews/things-3-6-reimagines-external-keyboard-control-on-ipad/)
15. [Obsidian — Graph view docs](https://obsidian.md/help/plugins/graph)
16. [Obsidian — Why graph + linked notes (TechTimes)](https://www.techtimes.com/articles/315717/20260407/why-use-obsidian-note-taking-graph-view-linked-notes-powerful-knowledge-management.htm)
17. [Anki — FAQ on spaced repetition algorithm](https://faqs.ankiweb.net/what-spaced-repetition-algorithm)
18. [FSRS algorithm explained — domenic.me](https://domenic.me/fsrs/)
19. [Anki for medical education evidence](https://www.probiologists.com/article/evidence-based-educational-algorithm-anki-for-optimization-of-medical-education)
20. [Cursor — AI editor 2026 guide](https://dev.to/sahilkhurana/cursor-ai-2026-the-complete-guide-to-the-ai-native-ide-3n4h)
21. [Cursor — DevTools Review](https://devtoolsreview.com/reviews/cursor-review/)
22. [Raycast — Manual: Action Panel](https://manual.raycast.com/action-panel)
23. [Raycast — Extensions](https://manual.raycast.com/extensions)
24. [Raycast — Keyboard-first command palette analysis](https://flaming.codes/posts/macos-command-palette-for-power-users-via-raycast)
25. [Airtable — Custom views guide](https://www.airtable.com/guides/build/create-custom-views-of-data)
26. [Airtable overview — eesel AI](https://www.eesel.ai/blog/airtable-overview)
27. [Healthcare UX best practices 2026 — Eleken](https://www.eleken.co/blog-posts/user-interface-design-for-healthcare-applications)
28. [Healthcare UX design guide — Fuse Labs](https://fuselabcreative.com/healthcare-ux-design-best-practices-guide/)
29. [Zed Agent Panel docs](https://zed.dev/docs/ai/agent-panel)
30. [Designing command palettes — Sam Solomon](https://solomon.io/designing-command-palettes/)

---

> **다음 owner**: `product-manager` (features.json 신규 entry 작성), `ui-ux-designer` (Cmd+K + Action Panel 모바일 wireframe), `clinical-validator` (slash command 권고 단어 가드 검증), `legal-counsel` (templates 공개 시 학회 라이선스 재검수).
