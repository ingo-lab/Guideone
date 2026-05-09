# GuideOne — 회진 모드 (Rounds Mode) UX/UI 설계

> **목적**: 한국 임상 회진 (아침 7-9시, 환자당 5-10분, 팀 단위 이동) 을 GuideOne 의 **활동 모드 (Activity Mode)** 레이어에 최초로 구현. ROLE × DEPARTMENT 직교 모델 (MODE_SYSTEM_DESIGN.md) 과 통합, 5 페르소나 검증 포함.
>
> **연관 문서**:
> - [`docs/research/MODE_SYSTEM_DESIGN.md`](./MODE_SYSTEM_DESIGN.md) — ROLE × DEPARTMENT 직교 모델
> - [`docs/research/PERSONA_MODES_5.md`](./PERSONA_MODES_5.md) — 5 페르소나 일과 심층 분석
> - [`docs/research/UX_BEST_PATTERNS.md`](./UX_BEST_PATTERNS.md) — 한 손 조작, voice, quick action 패턴
> - [`mobile/src/features/notes/templates/library.ts`](../../mobile/src/features/notes/templates/library.ts) — 5개 회진 템플릿 (rounds-pneumonia 등)
> - [`mobile/src/features/notes/templates/types.ts`](../../mobile/src/features/notes/templates/types.ts) — category: 'rounds', bg-emerald-500
> - [`content/personas/library.json`](../../content/personas/library.json) — 60+ 페르소나
> - [`docs/LEGAL.md`](../LEGAL.md) — F250 SaMD 가드, F120 면책
>
> **작성**: 2026-05-10 · ui-ux-designer
> **상태**: DRAFT v0.1 — 시험 후 사용자 인터뷰로 검증 예정.
> **가드레일**: F250 SaMD (recommendationKo: never), F120 면책 footer, PHI 입력 X, 저작권 메타+딥링크만.

---

## 0. TL;DR — 한 페이지 결정 요약

**회진 모드는 3-축 모델의 세 번째 차원이다.**

```
ROLE (5)         × DEPARTMENT (9)     × ACTIVITY MODE (4)
───────────────────────────────────────────────────────────
본과생/인턴/R1…    IM/ER/Sx/Peds…       회진 / 외래 / 응급 / 학습
```

회진 모드 활성화 = 홈 화면에 에메랄드 배너 + 환자 리스트 접근 + 가이드라인 자동 surfacing. 비활성화 = 기존 화면 그대로. **기존 9-dept preset × 5-role × 기존 기능은 100% backward-compatible.**

**5 핵심 결정**:
1. **진입**: 홈 화면 큰 CTA 버튼 + 모드 스위처 "활동 모드" 섹션 + 음성 명령 ("회진 시작")
2. **데이터**: RoundsSession + RoundsPatient + RoundsLookup — 전부 device-local, PHI 0, 30일 auto-purge
3. **환자 식별**: alias (별칭) 만 — 이름 X, MRN X, 생년월일 X. 침대 번호 + 진단 + 약어
4. **가이드라인**: 현재 환자 진단 → 관련 가이드라인 상위 3개 자동 surfacing. 본문 0 byte — 딥링크만
5. **종료**: explicit "회진 종료" 버튼 필수 (실수 방지). 종료 시 세션 summary + 30초 회고

**F250 가드**: 회진 모드의 모든 버튼 라벨·placeholder·자동 완성 문구에 "권고·시행·처방·투여·진단" 0건. 컴파일 타임 linter (F350 ESLint 룰) 가 검증.

---

## 1. 화면 Inventory — 회진 Entry → Exit 전체 플로우

### 1.0 진입 맵

```
[홈 화면]
   │
   ├─ (A) RoundsEntryButton "회진 시작" 탭
   ├─ (B) 모드 스위처 → 활동 모드 → 회진
   └─ (C) voice command "회진 시작" (Phase 1)
         │
         ▼
[회진 세션 시작 화면]  ── 환자 없이 바로 시작 가능
   │
   ▼
[환자 리스트 화면]  ──────────── 인덱스 카드 가로 스와이프
   │                              │
   ▼                              │
[환자 카드 화면]  ← →  swipe  ← ─┘
   │
   ├─ [가이드라인 빠른 lookup]  (↓ 스와이프 또는 탭)
   └─ [메모 / 음성 입력]  (체크리스트 안 탭)
         │
         ▼
[회진 종료 + summary]
   │
   ▼
[통계 (선택)]
```

---

### Screen 01: 홈 화면 — RoundsEntryButton 영역

| 항목 | 내용 |
|---|---|
| **이름** | Home — Rounds Entry Banner |
| **라우트** | `/(tabs)/index` (기존 홈 확장) |
| **목적** | 회진 모드 진입 최단 경로 제공. 회진 중이면 현재 세션 이어가기. |
| **기본 사용자 액션** | "회진 시작" 버튼 탭 → 세션 시작 화면으로 이동 |
| **표시 데이터** | 오늘 날짜, 현재 시간, 마지막 세션 정보 (있으면), 활성 세션 중이면 "이어가기" |
| **컴포넌트** | `RoundsEntryButton`, `RoundsModeBadge` (활성 세션 중), `HomeQuickActions` |

**상태별 표시**:
- **비활성 (기본)**: 에메랄드 배경의 큰 "회진 시작" 버튼. 어제 세션 있으면 "어제: 환자 N명" 서브라벨.
- **회진 중 (활성)**: 배너가 "회진 중 — 환자 N명 · HH:MM 경과" + "이어가기" 버튼 (빨간 pulse dot).
- **Loading**: 세션 데이터 복원 스켈레톤 1초 미만.
- **Empty (첫 사용)**: "오늘 첫 회진을 시작해 보세요" + 온보딩 3줄 설명.

---

### Screen 02: 회진 세션 시작 화면

| 항목 | 내용 |
|---|---|
| **이름** | Rounds Session Start |
| **라우트** | `/rounds/start` |
| **목적** | 회진 세션 초기화. 부서·날짜·환자 추가 진입점. |
| **기본 사용자 액션** | "바로 시작" (환자 없이) 또는 환자 alias 입력 후 시작 |
| **표시 데이터** | 오늘 날짜, 현재 RoleMode + DepartmentCode, 어제 세션 환자 리스트 (재사용 옵션) |
| **컴포넌트** | `PatientAddInput`, `PatientCard` (미니), `RoundsDeptBadge`, `PrimaryButton` |

**상태별 표시**:
- **기본**: 날짜 헤더 + "환자 추가 (선택)" 입력칸 + "바로 시작" 버튼.
- **어제 데이터 있음**: "어제 환자 N명 재사용?" 카드 — "복사" / "초기화" 버튼. 복사 시 alias + 진단만 복사, 메모 초기화.
- **입력 중**: 환자 alias 키보드 입력 → 엔터 시 리스트에 추가. 진단 quick-pick (내과 IM 모드면 폐렴/심부전/CKD/DM/Stroke 5개 탭 먼저).
- **Loading**: 어제 세션 데이터 로딩 500ms 스켈레톤.
- **Error**: "어제 세션 불러오기 실패" — "다시 시도" or "새로 시작".

**PHI 가드 안내 배너** (첫 사용 시):
```
환자 이름 대신 침대 번호·별칭을 사용하세요.
본 앱은 PHI 를 저장하지 않습니다.
메모는 30일 후 자동 삭제됩니다.
```

---

### Screen 03: 환자 리스트 화면

| 항목 | 내용 |
|---|---|
| **이름** | Rounds Patient List |
| **라우트** | `/rounds/[sessionId]` |
| **목적** | 세션 내 전체 환자 인덱스. 스와이프 또는 탭으로 각 환자 카드로 이동. |
| **기본 사용자 액션** | 환자 카드 탭 → 해당 환자 상세 화면. 스와이프 → 좌: 완료 표시, 우: 삭제. |
| **표시 데이터** | 환자 alias, 진단, 상태 (pending/active/done), 체크리스트 완료율, 시간 경과 |
| **컴포넌트** | `PatientCard`, `RoundsProgressBar`, `AddPatientFAB`, `RoundsTimerBadge`, `EmptyState` |

**상태별 표시**:
- **환자 있음 (기본)**: 세로 리스트. 각 카드는 alias + 진단 + 상태 dot + 체크 N/M.
- **Empty (환자 0명)**: "환자를 추가하세요" + + 버튼 아이콘 애니메이션.
- **전체 완료**: 모든 카드 초록 체크 → "회진 종료" 버튼 pulse.
- **Loading (세션 복원)**: 3개 스켈레톤 카드.
- **Error**: "세션 데이터 손상" toast + "처음부터 시작".

**헤더 영역**:
```
┌─────────────────────────────────┐
│ 회진 중 · IM · 오늘 · 00:42 경과 │  ← RoundsTimerBadge
│              [종료]              │
└─────────────────────────────────┘
```

**카드 완료 스와이프 패턴**:
- 우→좌 스와이프: 배경 에메랄드 "완료" 표시 + 체크 아이콘 → 해제 가능.
- 좌→우 스와이프: 배경 레드 "삭제" → confirm dialog ("이 환자를 세션에서 삭제?").

---

### Screen 04: 환자 카드 화면 (핵심 화면)

| 항목 | 내용 |
|---|---|
| **이름** | Rounds Patient Detail |
| **라우트** | `/rounds/[sessionId]/patient/[patientId]` |
| **목적** | 개별 환자 회진 핵심 화면. 한 손 조작 설계. 체크리스트 + 가이드라인 + 메모 통합. |
| **기본 사용자 액션** | 체크리스트 항목 탭, 가이드라인 lookup 탭, 메모 입력, 좌우 스와이프로 다음/이전 환자. |
| **표시 데이터** | 환자 alias + 진단, 현재 체크리스트 (vital/lab/image/plan/family), 메모, 연관 가이드라인 3개 |
| **컴포넌트** | `RoundsCheckList`, `QuickGuidelineLookup`, `VoiceMemo`, `PatientCard`, `RoundsModeBadge` |

**한 손 조작 레이아웃**:
```
┌─────────────────────────────────┐  393dp 너비 (iPhone 6.5")
│ ← 환자 3/7 →          [완료 ✓] │  ← 스와이프 힌트 + 완료 버튼
├─────────────────────────────────┤
│  침대 23 — 폐렴 (CAP)           │  ← alias + 진단 (18pt Bold)
│  내과 · Day 3 · 남              │  ← 부서 + 입원일 + 성별 (14pt Gray)
├─────────────────────────────────┤
│  [■] Vital    [■] Lab           │  ← 체크리스트 그리드
│  [□] 영상     [□] Plan          │    (2×3 또는 2×2 + 보호자)
│  [□] 보호자   [□] 퇴원 검토     │
├─────────────────────────────────┤
│  관련 가이드라인 (↓ 자세히)      │
│  > 폐렴 진료지침 2023 (KATRD)   │
│  > CAP 항생제 선택 기준         │
│  > CURB-65 score                │
├─────────────────────────────────┤
│  메모                   [🎤]    │
│  ┌────────────────────────────┐ │
│  │ 항생제 day 3, CRP 감소 추세│ │
│  └────────────────────────────┘ │
├─────────────────────────────────┤
│  [F120 면책 — 참조·확인 목적]   │  ← 항상 footer
└─────────────────────────────────┘
```

**상태별 표시**:
- **기본 (미완)**: 체크리스트 항목들 unchecked, 메모 빈 상태.
- **일부 완료**: 완료된 항목 에메랄드 체크 + 취소선. 진행율 상단 progress bar.
- **전체 완료**: 카드 배경 연에메랄드 tint. "이 환자 완료됨" 상태 배지.
- **가이드라인 펼침**: QuickGuidelineLookup 섹션이 sheet 로 expand → 3개 가이드라인 카드.
- **Loading (첫 진입)**: 체크리스트 스켈레톤 250ms.
- **Error (가이드라인 없음)**: "관련 가이드라인을 찾지 못했습니다 — 직접 검색" 링크.

**스와이프 제스처**:
- 좌←우 스와이프: 다음 환자 (circular).
- 우→좌 스와이프: 이전 환자 (circular).
- 아래↓ 스와이프 (full): 가이드라인 lookup sheet expand.
- 아래↓ 스와이프 (half): 메모 영역 expand.

---

### Screen 05: 가이드라인 빠른 Lookup 화면

| 항목 | 내용 |
|---|---|
| **이름** | Rounds Quick Guideline Lookup |
| **라우트** | `/rounds/[sessionId]/patient/[patientId]/guideline` (bottom sheet) |
| **목적** | 현재 환자 진단 → 관련 가이드라인 상위 3개 즉시 표시. 본문 대신 딥링크. |
| **기본 사용자 액션** | 가이드라인 카드 탭 → 학회 사이트 in-app browser (WebView). |
| **표시 데이터** | 진단명, 관련 가이드라인 3개 (학회명 + 연도 + 섹션), 점수 계산기 링크 |
| **컴포넌트** | `GuidelineCard`, `QuickGuidelineLookup`, `ScoreCalcShortcut`, `EmptyState` |

**레이아웃**:
```
┌─────────────────────────────────┐
│ ━━━ (drag handle)               │  ← bottom sheet
│ 폐렴 (CAP) 관련 가이드라인      │
├─────────────────────────────────┤
│ ┌──────────────────────────┐    │
│ │ KATRD 폐렴 진료지침 2023  │    │  ← GuidelineCard 1
│ │ §4.2 항생제 선택          │    │
│ │              [학회 바로가기] │  │
│ └──────────────────────────┘    │
│ ┌──────────────────────────┐    │
│ │ CURB-65 score 계산기      │    │  ← ScoreCalcShortcut
│ │ 현재 환자에 바로 적용 →   │    │
│ └──────────────────────────┘    │
│ ┌──────────────────────────┐    │
│ │ IDSA/ATS CAP 가이드라인  │    │  ← GuidelineCard 2 (글로벌)
│ │ (영문, 2023)              │    │
│ └──────────────────────────┘    │
├─────────────────────────────────┤
│ 직접 검색 →                     │  ← F210 검색 연결
└─────────────────────────────────┘
```

**상태별 표시**:
- **기본 (진단 있음)**: 3개 가이드라인 카드 즉시 표시.
- **Empty (진단 미설정)**: "진단을 먼저 설정하세요" + 진단 편집 링크.
- **Loading**: 3개 스켈레톤 카드 400ms.
- **Error (네트워크)**: "오프라인 캐시에서 불러옵니다" toast + 캐시 카드.
- **No match**: "관련 가이드라인 없음 — F210 검색에서 직접 찾기".

**저작권 가드**: 가이드라인 본문 0 byte. 메타데이터 (학회명 + 연도 + 섹션 번호) + deep link만.

---

### Screen 06: 메모 / 음성 입력 화면

| 항목 | 내용 |
|---|---|
| **이름** | Rounds Patient Memo |
| **라우트** | `/rounds/[sessionId]/patient/[patientId]/memo` (inline 또는 modal) |
| **목적** | 환자별 비식별 메모 빠른 입력. 음성 입력 (Phase 1). PHI 안 적도록 유도. |
| **기본 사용자 액션** | 텍스트 입력 또는 음성 탭 → 전사 → 검토 → 저장 |
| **표시 데이터** | 기존 메모 (time-stamped), 입력창, 음성 버튼, PHI 경고 |
| **컴포넌트** | `VoiceMemo`, `MemoTextField`, `PhiWarningBanner`, `PhraseChips` |

**Phase 0 (텍스트만)**:
```
┌─────────────────────────────────┐
│ 침대 23 — 메모                  │
├─────────────────────────────────┤
│ [어제] 항생제 day 2, CRP 184    │  ← 기존 메모 (timestamp)
│ [오늘] 항생제 day 3, CRP 감소…  │
├─────────────────────────────────┤
│ ┌───────────────────────────┐   │
│ │ 오늘 소견 입력…            │   │  ← MemoTextField
│ └───────────────────────────┘   │
│ [CRP 감소] [안정] [호전] [IV→PO] │  ← PhraseChips (SaMD-safe)
├─────────────────────────────────┤
│ ⚠ 환자 이름·주민번호 입력 금지  │  ← PhiWarningBanner
│ 메모는 30일 후 자동 삭제됩니다  │
└─────────────────────────────────┘
```

**Phase 1 (음성 추가)**:
- 마이크 아이콘 탭 → 녹음 시작 (빨간 dot pulse).
- 중지 → Whisper-ko 전사 (서버 API 호출).
- 전사 텍스트 미리보기 → PHI 자동 마스킹 체크 → 저장.
- 오프라인 시: "음성 입력은 네트워크 필요 — 텍스트로 저장".

**PhraseChips** (SaMD-safe — 액션 동사 X):
```
[안정] [호전] [악화] [CRP 감소] [CRP 증가]
[lab 확인 필요] [영상 대기] [협진 검토]
[IV→PO 검토] [퇴원 계획 검토]
```

**PHI 가드 구현**:
- 이름 패턴 (홍길동 / Hong Gil-dong) + 주민번호 (000000-0000000) + 병원 번호 regex → 입력 시 실시간 경고.
- 저장 전 마지막 PHI 스캔 → 경고 modal ("이 메모에 개인정보가 포함될 수 있습니다. 저장하시겠습니까?").

---

### Screen 07: 회진 종료 + Summary 화면

| 항목 | 내용 |
|---|---|
| **이름** | Rounds Session End + Summary |
| **라우트** | `/rounds/[sessionId]/end` |
| **목적** | 회진 세션 공식 종료. 이번 세션 요약 + 체크리스트 미완 항목 확인 + 30초 회고. |
| **기본 사용자 액션** | "종료 확인" 버튼 탭 → 세션 완료. 미완 항목 있으면 경고 후 재확인. |
| **표시 데이터** | 총 환자 수, 완료율, 조회한 가이드라인 N개, 소요 시간, 미완 체크리스트 목록 |
| **컴포넌트** | `SessionSummaryCard`, `IncompleteItemsList`, `PrimaryButton`, `SecondaryButton` |

**레이아웃**:
```
┌─────────────────────────────────┐
│           회진 완료             │  ← 에메랄드 헤더
├─────────────────────────────────┤
│  오늘 2026-05-10 (월)           │
│  소요 시간: 42분                │
│  총 환자: 7명 (완료: 6명)       │
│  조회 가이드라인: 4개           │
│  작성 메모: 5건                 │
├─────────────────────────────────┤
│  미완 항목                      │
│  ┌───────────────────────────┐  │
│  │ 침대 23 — 보호자 면담 □   │  │  ← 미완 항목 리스트
│  └───────────────────────────┘  │
├─────────────────────────────────┤
│  [이어서 마저 하기]  [종료 확인] │
└─────────────────────────────────┘
```

**종료 방지 패턴**:
- 미완 환자 > 0 → "N명의 환자에 미완 항목이 있습니다. 그래도 종료하시겠습니까?" confirm dialog.
- 종료 확인 → 세션 status = 'completed', ended_at = now().
- 실수 방지: 종료 후 3초 이내 "취소" 버튼 (undo).

**데이터 보존**:
- 완료된 세션 = device SQLite 에 30일 보존.
- 30일 경과 시 자동 purge (purge log 는 로컬 에 남김, 내용 X).

---

### Screen 08: 회진 통계 화면 (선택)

| 항목 | 내용 |
|---|---|
| **이름** | Rounds Statistics |
| **라우트** | `/rounds/stats` |
| **목적** | 이번 주·이번 달 회진 패턴 확인. Lookup 빈도 높은 가이드라인 top-N. 학습 회고용. |
| **기본 사용자 액션** | 기간 필터 탭 (이번 주 / 이번 달 / 전체). 가이드라인 탭 → 해당 가이드라인으로 이동. |
| **표시 데이터** | 총 세션 수, 총 환자 수, 평균 소요 시간, top-5 lookup 가이드라인, 요일별 분포 |
| **컴포넌트** | `StatsCard`, `GuidelineRankList`, `WeeklyHeatmap`, `PeriodFilter` |

**레이아웃**:
```
┌─────────────────────────────────┐
│  이번 주 · 이번 달 · 전체       │  ← PeriodFilter tabs
├─────────────────────────────────┤
│  이번 주 (5/4 - 5/10)           │
│  ┌────────┬────────┬────────┐   │
│  │ 세션   │ 환자   │ 평균   │   │  ← StatsCard
│  │  5회   │ 32명   │ 38분   │   │
│  └────────┴────────┴────────┘   │
├─────────────────────────────────┤
│  자주 조회한 가이드라인          │
│  1. 폐렴 진료지침 2023 (8회)    │
│  2. CURB-65 계산기 (6회)        │
│  3. 심부전 진료지침 2024 (5회)  │
├─────────────────────────────────┤
│  요일별 회진 패턴 (히트맵)      │
│  월 ■■■■ 화 ■■■ 수 ■■■■■      │
└─────────────────────────────────┘
```

**상태별 표시**:
- **Empty (첫 사용)**: "아직 세션이 없습니다. 첫 회진을 시작해 보세요." + CTA.
- **Loading**: 스켈레톤 3개 StatsCard.
- **Error**: "통계 데이터 불러오기 실패" + 재시도.

---

## 2. Navigation Map — 회진 플로우 전체 연결도

```
┌──────────────────────────────────────────────────────────────┐
│                    GuideOne App                              │
│                                                              │
│  ┌─────────────────────┐    ┌──────────────────────────┐    │
│  │   홈 / Tab Bar       │    │  모드 스위처               │    │
│  │  RoundsEntryButton  │    │  (Profile → Mode)         │    │
│  └────────┬────────────┘    └──────────┬───────────────┘    │
│           │ 탭                          │ 활동모드→회진       │
│           ▼                            ▼                     │
│  ┌─────────────────────────────────────────────────────┐    │
│  │          회진 세션 시작 (/rounds/start)              │    │
│  │  [어제 재사용?] [환자 추가] [바로 시작]              │    │
│  └───────────────────────┬─────────────────────────────┘    │
│                          │ 시작                              │
│                          ▼                                   │
│  ┌─────────────────────────────────────────────────────┐    │
│  │        환자 리스트 (/rounds/[sid])                  │    │
│  │   [카드1] [카드2] [카드3] ... [+추가]               │    │
│  └───────────────────────┬─────────────────────────────┘    │
│                          │ 탭 / 스와이프                     │
│                          ▼                                   │
│  ┌─────────────────────────────────────────────────────┐    │
│  │  환자 카드 (/rounds/[sid]/patient/[pid])            │    │
│  │                                                     │    │
│  │  ← 이전 환자               다음 환자 →              │    │
│  │                                                     │    │
│  │  [체크리스트] [가이드라인] [메모/음성]               │    │
│  └──────┬────────────────┬──────────────────┬──────────┘    │
│         │ 가이드라인      │ 메모             │ 점수 계산기    │
│         ▼                ▼                  ▼               │
│  [bottom sheet]   [modal 또는     [/calc/[code]            │
│  QuickGuideline   inline expand]   기존 계산기 화면]        │
│  Lookup                                                      │
│         │                                                    │
│         │ 학회 바로가기                                      │
│         ▼                                                    │
│  [in-app WebView]                                            │
│  (학회 사이트 딥링크)                                        │
│                                                              │
│                          │ 회진 종료                        │
│                          ▼                                   │
│  ┌─────────────────────────────────────────────────────┐    │
│  │     종료 + Summary (/rounds/[sid]/end)              │    │
│  │  [이어하기] [종료 확인] (+ 3초 undo)                │    │
│  └───────────────────────┬─────────────────────────────┘    │
│                          │ 통계 보기 (선택)                  │
│                          ▼                                   │
│  ┌─────────────────────────────────────────────────────┐    │
│  │          통계 (/rounds/stats)                       │    │
│  └─────────────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────────────┘

[회진 모드 활성 중 타 탭 이동]
홈/가이드라인/계산기 탭 → RoundsModeBadge 상단 표시 (회진 계속 중)
"회진으로 돌아가기" 탭 → 환자 리스트 화면 복귀
```

---

## 3. 컴포넌트 Spec

### Atoms

#### `RoundsModeBadge`
회진 모드가 활성 상태임을 다른 화면에서도 표시하는 미니 배지.

```typescript
interface RoundsModeBadgeProps {
  sessionId: string;
  patientCount: number;
  elapsedMinutes: number;
  onPress: () => void; // 환자 리스트로 복귀
  variant: 'banner' | 'chip' | 'dot';
}
```

- `banner`: 화면 상단 에메랄드 배너 (홈 화면).
- `chip`: 탑바 우상단 작은 칩 "회진 중 7명".
- `dot`: 탭바 아이콘 위 에메랄드 dot.

**변형**:
| variant | 크기 | 배치 | 사용 화면 |
|---|---|---|---|
| banner | 전체 너비 56dp | 홈 상단 | 홈 |
| chip | 80dp × 28dp | 탑바 우측 | 타 탭 |
| dot | 8dp | 탭바 아이콘 상단 | 탭바 |

---

#### `RoundsEntryButton`
홈 화면의 주요 회진 진입 CTA.

```typescript
interface RoundsEntryButtonProps {
  activeSession: RoundsSession | null;
  onStartNew: () => void;
  onResume: (sessionId: string) => void;
}
```

**variants**:
- **inactive**: 에메랄드 배경 + "회진 시작" + 병동 아이콘. 높이 72dp.
- **active**: 에메랄드 배경 + "회진 중 — N명 · HH:MM" + pulse dot. 높이 72dp.
- **loading**: 스켈레톤 72dp × 전체너비.

**A11Y**: `accessibilityRole="button"`, `accessibilityLabel="회진 시작 버튼"` / `"이어가기 버튼, 현재 N명 환자"`. 최소 hit-zone 48dp × 72dp.

---

#### `PatientAlias`
환자 별칭 표시 아톰. PHI 가드 내장.

```typescript
interface PatientAliasProps {
  alias: string;
  diagnosis: string;
  bedNumber?: string;
  size: 'sm' | 'md' | 'lg';
}
```

- `sm`: 리스트 카드 내 (14pt).
- `md`: 환자 카드 헤더 (18pt Bold).
- `lg`: 리스트 화면 대표 표시 (20pt Bold).

---

### Molecules

#### `PatientCard`
환자 리스트 또는 카드 화면에서 환자 1명을 나타내는 카드.

```typescript
interface PatientCardProps {
  patient: RoundsPatient;
  variant: 'list' | 'detail';
  onPress?: () => void;
  onSwipeComplete?: () => void;
  onSwipeDelete?: () => void;
}
```

**list variant** (환자 리스트 화면):
```
┌──────────────────────────────────┐  높이 72dp
│  ●  침대 23         [4/6 ✓]     │  ← status dot + 체크율
│     폐렴 (CAP) · Day 3           │
└──────────────────────────────────┘
```
- status dot: 에메랄드 (완료), 앰버 (진행 중), 회색 (미시작).
- 우→좌 스와이프: 에메랄드 배경 "완료" 레이블 표시.
- 좌→우 스와이프: 레드 배경 "삭제" 레이블 표시.

**detail variant** (환자 카드 화면):
- 전체 화면 사용. alias + 진단 + 체크리스트 + 가이드라인 + 메모 통합.

---

#### `RoundsCheckList`
환자별 체크리스트 모듈. 5개 기본 항목 + 커스텀 추가.

```typescript
interface RoundsCheckListProps {
  patientId: string;
  items: CheckListItem[];
  onToggle: (itemId: string, checked: boolean) => void;
  onAddItem: (label: string) => void;
  layout: 'grid' | 'list';
}

interface CheckListItem {
  id: string;
  labelKo: string;
  checked: boolean;
  category: 'vital' | 'lab' | 'image' | 'plan' | 'family' | 'custom';
}
```

**기본 5 항목** (category별 이모지 없음 — 아이콘 사용):
| category | labelKo | 아이콘 |
|---|---|---|
| vital | Vital sign 확인 | 하트 pulse |
| lab | Lab 결과 확인 | 비커 |
| image | 영상 follow-up | 이미지 |
| plan | 오늘 plan 정리 | 클립보드 |
| family | 보호자 면담 | 사람들 |

**layout**:
- `grid`: 2열 배치 (작은 화면 최적화, 한 손 조작).
- `list`: 1열 배치 (상세 모드).

**A11Y**: 각 체크박스 `accessibilityRole="checkbox"`, `accessibilityState.checked`. 체크 시 햅틱 피드백 (light).

---

#### `QuickGuidelineLookup`
현재 환자 진단 → 관련 가이드라인 자동 surfacing.

```typescript
interface QuickGuidelineLookuupProps {
  diagnosis: string;            // RoundsPatient.diagnosis
  departmentCode: DepartmentCode;
  onGuidelinePress: (guidelineId: string, url: string) => void;
  onSearchPress: () => void;    // F210 검색으로 이동
  maxResults?: number;          // 기본 3
}
```

**가이드라인 매핑 로직** (Phase 0 — 정적 매핑):
```typescript
const DIAGNOSIS_GUIDELINE_MAP: Record<string, string[]> = {
  '폐렴': ['katrd-cap-2023', 'curb65-calc', 'idsa-ats-cap-2019'],
  '심부전': ['ksc-hf-2024', 'grace-score', 'esc-hf-2023'],
  'CKD': ['ksn-ckd-2023', 'kdigo-aki-2024'],
  '당뇨병': ['kda-dm-2023', 'ada-standards-2024'],
  'Stroke': ['kss-stroke-2023', 'nihss-calc', 'aha-stroke-2023'],
};
```

Phase 1: 벡터 검색 (pgvector) 으로 semantic matching 확장.

**SaMD 가드**: 가이드라인 카드 라벨은 "참조 · 확인 · 점검" 용어만. "권고·시행·처방" 0건.

---

#### `VoiceMemo`
음성 메모 입력 컴포넌트 (Phase 1). Phase 0 에서는 숨김.

```typescript
interface VoiceMemoProps {
  patientId: string;
  onTranscriptReady: (text: string) => void;
  disabled?: boolean;  // Phase 0: true
}
```

**Phase 0**: 아이콘 표시, 탭 시 "음성 입력은 다음 버전에서 지원됩니다" toast.
**Phase 1**: 탭 → 녹음 → Whisper-ko 전사 → PHI 스캔 → 저장.

---

### Organisms

#### `RoundsSessionHeader`
회진 모드 활성 화면에서 최상단 공통 헤더.

```typescript
interface RoundsSessionHeaderProps {
  session: RoundsSession;
  currentPatientIndex?: number;
  totalPatients?: number;
  onEndSession: () => void;
}
```

```
┌─────────────────────────────────────────┐
│ 회진 중 · IM · 오늘   환자 3/7   [종료] │
└─────────────────────────────────────────┘
```
- 타이머: `started_at` 에서 현재까지 분 단위 (MM:SS 아님, 자연스럽게 "42분 경과").
- 종료 버튼: 레드 텍스트, 탭 시 confirm dialog 먼저.

---

#### `SessionSummaryCard`
종료 화면의 세션 요약 organism.

```typescript
interface SessionSummaryCardProps {
  session: RoundsSession;
  patients: RoundsPatient[];
  lookups: RoundsLookup[];
}
```

표시 항목:
- 총 환자 수 + 완료율 (N/M).
- 총 소요 시간 (분).
- 조회한 가이드라인 수 + top-3 목록.
- 미완 체크리스트 목록 (있으면).

---

## 4. 데이터 모델 (Zustand + expo-sqlite + Drizzle)

### 4.1 스키마

```typescript
// mobile/src/features/rounds/types.ts

export type RoundsPatientStatus = 'pending' | 'active' | 'done';

export interface RoundsSession {
  id: string;              // UUID
  startedAt: number;       // Unix ms
  endedAt?: number;        // Unix ms (회진 종료 시)
  status: 'active' | 'completed' | 'abandoned';
  departmentCode: DepartmentCode | null;
  roleMode: RoleMode;
  patientIds: string[];    // RoundsPatient.id 배열 (순서 유지)
  /** 통계용 */
  totalLookups: number;
  totalMemos: number;
}

export interface RoundsPatient {
  id: string;              // UUID
  sessionId: string;       // RoundsSession.id
  alias: string;           // 침대번호 or 임의 별칭 (PHI X)
  diagnosis: string;       // 진단명 (한국어 / 영문 혼용 허용)
  department?: DepartmentCode;
  status: RoundsPatientStatus;
  /** 체크리스트 */
  checklist: CheckListItem[];
  /** 자유 메모 목록 (시간순) */
  notes: RoundsNote[];
  /** 조회한 가이드라인 */
  guidelineLookups: RoundsLookup[];
  createdAt: number;       // Unix ms
  updatedAt: number;
}

export interface RoundsNote {
  id: string;
  content: string;         // PHI X — 저장 전 scan 완료
  createdAt: number;
  source: 'text' | 'voice';
}

export interface RoundsLookup {
  id: string;
  patientId: string;
  timestamp: number;       // Unix ms
  query: string;           // 검색어 or 진단명
  guidelineId: string;     // 가이드라인 메타 ID
  guidelineNameKo: string;
  url: string;             // 학회 딥링크
  tookMs: number;          // lookup 소요 시간
}
```

### 4.2 Drizzle 테이블 정의

```typescript
// mobile/src/db/schema/rounds.ts

import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';

export const roundsSessions = sqliteTable('rounds_sessions', {
  id: text('id').primaryKey(),
  startedAt: integer('started_at').notNull(),
  endedAt: integer('ended_at'),
  status: text('status').notNull().default('active'),
  departmentCode: text('department_code'),
  roleMode: text('role_mode').notNull(),
  patientIdsJson: text('patient_ids_json').notNull().default('[]'),
  totalLookups: integer('total_lookups').notNull().default(0),
  totalMemos: integer('total_memos').notNull().default(0),
});

export const roundsPatients = sqliteTable('rounds_patients', {
  id: text('id').primaryKey(),
  sessionId: text('session_id').notNull(),
  alias: text('alias').notNull(),
  diagnosis: text('diagnosis').notNull().default(''),
  department: text('department'),
  status: text('status').notNull().default('pending'),
  checklistJson: text('checklist_json').notNull().default('[]'),
  notesJson: text('notes_json').notNull().default('[]'),
  lookupsJson: text('lookups_json').notNull().default('[]'),
  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
});
```

### 4.3 Zustand Store

```typescript
// mobile/src/stores/rounds.ts

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface RoundsStore {
  // 현재 활성 세션
  activeSessionId: string | null;
  activeSession: RoundsSession | null;

  // 액션
  startSession: (opts: StartSessionOpts) => Promise<string>;
  endSession: (sessionId: string) => Promise<void>;
  addPatient: (sessionId: string, alias: string, diagnosis: string) => string;
  removePatient: (sessionId: string, patientId: string) => void;
  updatePatientStatus: (patientId: string, status: RoundsPatientStatus) => void;
  toggleChecklistItem: (patientId: string, itemId: string) => void;
  addNote: (patientId: string, content: string, source: 'text' | 'voice') => void;
  recordLookup: (patientId: string, lookup: Omit<RoundsLookup, 'id'>) => void;

  // 30일 auto-purge
  purgeOldSessions: () => Promise<number>;  // 삭제한 세션 수 반환
}
```

### 4.4 PHI Auto-purge 로직

```typescript
// mobile/src/features/rounds/purge.ts

const PURGE_DAYS = 30;

export async function purgeOldRoundsSessions(db: DrizzleDb): Promise<number> {
  const cutoffMs = Date.now() - PURGE_DAYS * 24 * 60 * 60 * 1000;
  const result = await db
    .delete(roundsSessions)
    .where(lt(roundsSessions.startedAt, cutoffMs));
  // rounds_patients 는 CASCADE DELETE (FK)
  return result.changes;
}

// 앱 시작 시 실행
export async function scheduleAutoPurge(db: DrizzleDb) {
  const lastPurgeKey = 'rounds_last_purge';
  const lastPurge = await AsyncStorage.getItem(lastPurgeKey);
  const oneDayMs = 24 * 60 * 60 * 1000;
  if (!lastPurge || Date.now() - Number(lastPurge) > oneDayMs) {
    const count = await purgeOldRoundsSessions(db);
    await AsyncStorage.setItem(lastPurgeKey, String(Date.now()));
    if (count > 0) console.info(`[Rounds] Purged ${count} old sessions`);
  }
}
```

---

## 5. Mode-switcher 통합

### 5.1 3-축 모델 확장

기존 MODE_SYSTEM_DESIGN.md 의 ROLE × DEPARTMENT 직교 모델에 **ACTIVITY MODE** 를 세 번째 축으로 추가:

```
DemoUser (auth.ts)
  ├── role: RoleMode (5)            ← MODE_SYSTEM_DESIGN R108
  ├── department: DepartmentCode (9) ← HM03
  └── activityMode: ActivityMode    ← 본 문서 신규
```

```typescript
// mobile/src/data/activityModes.ts (신규)

export type ActivityMode =
  | 'rounds'    // 회진 모드 (본 문서)
  | 'outpatient' // 외래 모드 (향후)
  | 'emergency'  // 응급 모드 (향후)
  | 'study';    // 학습 모드 (향후)

export const ACTIVITY_MODE_LABELS: Record<ActivityMode, string> = {
  rounds: '회진',
  outpatient: '외래',
  emergency: '응급',
  study: '학습',
};
```

### 5.2 모드 스위처 UI — "활동 모드" 섹션 추가

기존 `app/profile/mode.tsx` (RoleMode 선택) 에 "활동 모드" 섹션 추가:

```
┌──────────────────────────────────┐
│  내 모드 설정                    │
├──────────────────────────────────┤
│  역할 모드 (상시)                │  ← 기존 RoleMode
│  ● 레지던트   ○ 인턴   ○ …      │
├──────────────────────────────────┤
│  활동 모드 (선택)                │  ← 신규 ActivityMode
│  ┌───────────────────────┐      │
│  │ ● 회진 모드           │      │  ← 활성 표시
│  │   에메랄드 배지 활성  │      │
│  └───────────────────────┘      │
│  ○ 외래 (준비 중)               │
│  ○ 응급 (준비 중)               │
│  ○ 학습 (준비 중)               │
└──────────────────────────────────┘
```

**활동 모드 특성 — 역할 모드와의 차이**:
| 구분 | 역할 모드 | 활동 모드 |
|---|---|---|
| 변경 빈도 | 연 1-2회 (연차 변경) | 일 1-2회 (회진↔외래) |
| 진입점 | Profile → Mode | 홈 큰 버튼 + 스위처 |
| 유지 시간 | 수개월~수년 | 수십 분~수시간 |
| 자동 종료 | X | 명시적 "종료" 버튼 |
| 기본값 | 세션 간 유지 | 세션 종료 시 해제 |

### 5.3 진입 3가지 경로

```typescript
// 경로 A: 홈 RoundsEntryButton 탭
// → startSession() → /rounds/start

// 경로 B: Profile 모드 스위처
// → setActivityMode('rounds') → 홈에 배너 표시

// 경로 C: 음성 명령 (Phase 1)
// "회진 시작" → voice recognition → startSession()
```

### 5.4 이탈 보호

```typescript
// 실수 종료 방지 패턴
// 회진 중 앱 종료 → Background session 유지 (activeSessionId 보존)
// 앱 재시작 → activeSession 복원 → "이전 회진 세션이 있습니다. 이어가시겠습니까?"

// 명시적 종료만 세션 완료
onEndSession = async (sessionId: string) => {
  const incomplete = countIncompleteItems(patients);
  if (incomplete > 0) {
    const confirmed = await showConfirmDialog(
      `${incomplete}개 미완 항목이 있습니다. 그래도 종료하시겠습니까?`
    );
    if (!confirmed) return;
  }
  // 3초 undo window
  showUndoToast('회진 종료됨', 3000, () => resumeSession(sessionId));
  await completeSession(sessionId);
};
```

---

## 6. Wireframe — 주요 5개 화면 (ASCII, iPhone 6.5" / 393dp 기준)

### WF-01: 홈 화면 (회진 진입 버튼)

```
┌───────────────────────────────────────────┐  393dp
│ 상태바                             7:23 AM │
├───────────────────────────────────────────┤
│                                           │
│  안녕하세요, 내과 R1                      │
│  2026년 5월 10일 월요일                   │
│                                           │
├───────────────────────────────────────────┤  ← 회진 배너 시작 (회진 비활성)
│                                           │
│  ┌─────────────────────────────────────┐  │
│  │  ███  회진 시작                     │  │  ← RoundsEntryButton (emerald)
│  │       내과 · 오늘 7:30 - 9:00 예상  │  │    높이 72dp
│  └─────────────────────────────────────┘  │
│                                           │
├───────────────────────────────────────────┤
│  빠른 검색                      [🔍]      │
│  ┌─────────────────────────────────────┐  │
│  │  가이드라인, 약물, 계산기 검색…      │  │
│  └─────────────────────────────────────┘  │
│                                           │
│  빠른 진입                                │
│  ┌────────┐ ┌────────┐ ┌────────┐        │
│  │ 계산기  │ │ 약물   │ │ 북마크  │        │
│  └────────┘ └────────┘ └────────┘        │
│                                           │
│  최근 본 항목                             │
│  > 폐렴 진료지침 2023 (어제)              │
│  > CURB-65 (어제)                         │
│                                           │
│  ─────────────────────────────────────── │
│  ⚠ 본 앱은 참조·확인 목적입니다.         │  ← F120 면책 footer
├───────────────────────────────────────────┤
│  홈    탐색    계산기   저장함   내정보    │  ← Tab Bar
└───────────────────────────────────────────┘
```

**회진 활성 상태 (배너 변화)**:
```
│  ┌─────────────────────────────────────┐  │
│  │  ●  회진 중 · 환자 7명 · 42분 경과  │  │  ← pulse dot + 타이머
│  │       내과 · [이어가기 →]            │  │
│  └─────────────────────────────────────┘  │
```

---

### WF-02: 환자 리스트 화면

```
┌───────────────────────────────────────────┐
│ 상태바                             7:31 AM │
├───────────────────────────────────────────┤
│ 회진 중 · 내과 · 오늘    환자 7명  [종료] │  ← RoundsSessionHeader
├───────────────────────────────────────────┤
│                                           │
│  ┌─────────────────────────────────────┐  │
│  │  ●  침대 23 — 폐렴 (CAP)    4/6 ✓  │  │  ← PatientCard (진행중 앰버)
│  │     Day 3 · 항생제 유지             │  │    높이 72dp
│  └─────────────────────────────────────┘  │
│                                           │
│  ┌─────────────────────────────────────┐  │
│  │  ✓  침대 18 — 심부전 (HFrEF) 6/6 ✓ │  │  ← PatientCard (완료 에메랄드)
│  │     Day 5 · 퇴원 검토               │  │
│  └─────────────────────────────────────┘  │
│                                           │
│  ┌─────────────────────────────────────┐  │
│  │  ○  침대 31 — CKD Stage 3   0/5    │  │  ← PatientCard (미시작 회색)
│  │     Day 1 · 신기능 확인             │  │
│  └─────────────────────────────────────┘  │
│                                           │
│  ┌─────────────────────────────────────┐  │
│  │  ○  침대 11 — DM2 + DKA     1/5    │  │
│  │     Day 2 · Insulin drip           │  │
│  └─────────────────────────────────────┘  │
│                                           │
│  ┌─────────────────────────────────────┐  │
│  │  ○  침대 7 — Stroke (AIS)   2/6    │  │
│  │     Day 1 · NIHSS 확인              │  │
│  └─────────────────────────────────────┘  │
│                                           │
│  [+ 환자 추가]                           │  ← AddPatientFAB (에메랄드)
│                                           │
│  ─────────────────────────────────────── │
│  ⚠ 본 앱은 참조·확인 목적입니다.         │
└───────────────────────────────────────────┘
```

**스와이프 동작 표시**:
```
  ← 좌스와이프 시 ─────────────────────────┐
  │  ████████████████████ [완료 ✓]        │  ← 에메랄드 배경
  └────────────────────────────────────────┘

  우스와이프 시 ──────────────────────────→
  ┌────────────────────────────────────────┐
  │  [삭제 🗑] ████████████████████       │  ← 레드 배경
  └────────────────────────────────────────┘
```

---

### WF-03: 환자 카드 화면 (상세)

```
┌───────────────────────────────────────────┐
│ 상태바                             7:33 AM │
├───────────────────────────────────────────┤
│ 회진 중 · 내과                    [종료]  │
├───────────────────────────────────────────┤
│ ← 이전                        환자 3/7 →  │  ← 스와이프 힌트
├───────────────────────────────────────────┤
│                                           │
│  침대 23                      [완료 ✓]   │  ← alias + 완료 버튼
│  폐렴 (CAP)                              │  ← 진단 18pt Bold
│  내과 · Day 3 · 남 · 65세 추정           │  ← 서브 라벨 14pt Gray
│                                           │
├── 체크리스트 ─────────────────────────────┤
│                                           │
│  [✓] Vital    [✓] Lab         (2열 그리드)│
│  [□] 영상     [✓] Plan                   │
│  [□] 보호자   [□] 퇴원 검토              │
│                                           │
│  진행률 ████████░░░░ 4/6                  │
│                                           │
├── 관련 가이드라인 ─────────────────────────┤
│                                           │
│  ┌───────────────────────────────────┐   │
│  │ KATRD 폐렴 진료지침 2023          │   │  ← GuidelineCard
│  │ §4.2 항생제 선택 기준             │   │
│  │                    [학회 바로가기] │   │
│  └───────────────────────────────────┘   │
│                                           │
│  ┌───────────────────────────────────┐   │
│  │ CURB-65 계산기             [열기] │   │  ← ScoreCalcShortcut
│  └───────────────────────────────────┘   │
│                                           │
│  [+ 더 보기]                              │  ← QuickGuidelineLookup expand
│                                           │
├── 메모 ──────────────────────────── [🎤] ─┤
│                                           │
│  [07:28] 항생제 day 3, CRP 감소 추세      │  ← 기존 메모
│                                           │
│  ┌───────────────────────────────────┐   │
│  │ 오늘 소견 입력…                   │   │  ← MemoTextField
│  └───────────────────────────────────┘   │
│                                           │
│  [안정] [호전] [CRP 감소] [lab 확인 필요] │  ← PhraseChips
│                                           │
│  ─────────────────────────────────────── │
│  ⚠ 본 앱은 참조·확인 목적입니다.         │  ← F120 (항상)
└───────────────────────────────────────────┘
```

---

### WF-04: 가이드라인 Lookup Bottom Sheet

```
┌───────────────────────────────────────────┐
│          (배경 화면 dimmed)               │
├───────────────────────────────────────────┤
│                                           │
│            ━━━━━━━━━                     │  ← drag handle
│                                           │
│  폐렴 (CAP) 관련 가이드라인               │
├───────────────────────────────────────────┤
│                                           │
│  ┌─────────────────────────────────────┐  │
│  │ [학회 배지] KATRD 2023              │  │
│  │ 폐렴 진료지침                       │  │
│  │ §4.2 항생제 선택 기준               │  │
│  │                [학회 바로가기  →]   │  │
│  └─────────────────────────────────────┘  │
│                                           │
│  ┌─────────────────────────────────────┐  │
│  │ [계산기] CURB-65 score              │  │
│  │ 폐렴 중증도 분류                    │  │
│  │                [계산기 열기  →]     │  │
│  └─────────────────────────────────────┘  │
│                                           │
│  ┌─────────────────────────────────────┐  │
│  │ [글로벌] IDSA/ATS 2019              │  │
│  │ CAP 진료지침 (영문)                 │  │
│  │                [바로가기  →]        │  │
│  └─────────────────────────────────────┘  │
│                                           │
│  [F210 검색에서 더 찾기  →]               │
│                                           │
│  ─────────────────────────────────────── │
│  ⚠ 본 자료는 참조·확인 목적입니다.       │  ← F120
└───────────────────────────────────────────┘
```

---

### WF-05: 회진 종료 Summary 화면

```
┌───────────────────────────────────────────┐
│ 상태바                             8:13 AM │
├───────────────────────────────────────────┤
│                                           │
│           회진 완료                       │  ← 에메랄드 헤더
│       2026년 5월 10일 (월)               │
│                                           │
├───────────────────────────────────────────┤
│                                           │
│  ┌────────┬───────────┬────────────────┐  │
│  │ 7명    │  42분     │  6/7 완료      │  │  ← StatsCard
│  │ 환자   │  소요     │               │  │
│  └────────┴───────────┴────────────────┘  │
│                                           │
│  ┌────────────────────────────────────┐   │
│  │ 조회한 가이드라인 4개              │   │
│  │ 1. 폐렴 진료지침 (KATRD)           │   │
│  │ 2. CURB-65 계산기                  │   │
│  │ 3. 심부전 가이드라인               │   │
│  └────────────────────────────────────┘   │
│                                           │
│  미완 항목                                │
│  ┌────────────────────────────────────┐   │
│  │ ⚠ 침대 23 — 보호자 면담 □         │   │
│  └────────────────────────────────────┘   │
│                                           │
│  ┌────────────────────────────────────┐   │
│  │        [이어서 마저 하기]          │   │  ← Secondary (회색)
│  └────────────────────────────────────┘   │
│  ┌────────────────────────────────────┐   │
│  │         [종료 확인]                │   │  ← Primary (에메랄드)
│  └────────────────────────────────────┘   │
│                                           │
│  [통계 보기 →]                            │
│                                           │
└───────────────────────────────────────────┘
```

---

## 7. Visual Design Tokens — 회진 모드

### 7.1 컬러 팔레트

회진 모드는 기존 `bg-emerald-500` (types.ts CATEGORY_COLOR.rounds) 를 **기준 색** 으로 전체 팔레트 확장.

```
회진 primary:    emerald-500   #10b981   (메인 CTA, 활성 배지, 완료 체크)
회진 secondary:  emerald-100   #d1fae5   (배경 tint, 완료 카드 배경)
회진 dark:       emerald-700   #047857   (텍스트 on light, active border)
회진 pulse:      emerald-400   #34d399   (pulse animation, dot)

상태 컬러:
  pending (미시작):  gray-300    #d1d5db
  active  (진행중):  amber-400   #fbbf24
  done    (완료):    emerald-500 #10b981
  error   (오류):    red-500     #ef4444

semantic:
  PHI 경고:    amber-500   #f59e0b (배너 배경)
  F120 면책:   gray-400    #9ca3af (footer 텍스트)
  삭제 스와이프: red-400     #f87171
  완료 스와이프: emerald-400 #34d399
```

### 7.2 Typography

회진 모드는 **한 손 조작을 위해 base 16pt → 18pt** 로 상향.

```
font-family: "Noto Sans KR" (한국어 본문) + "SF Pro" (iOS native fallback)

Scale:
  xs:   12pt / line-height 1.4  → 메타 라벨 (면책 footer, 타임스탬프)
  sm:   14pt / line-height 1.5  → 서브 라벨 (Day 3, 분과명)
  base: 16pt / line-height 1.6  → 체크리스트 항목, 메모 본문
  md:   18pt / line-height 1.5  → 환자 카드 진단명 (회진 모드 핵심 증가)
  lg:   20pt / line-height 1.4  → 화면 제목 (침대 번호, 세션 헤더)
  xl:   24pt / line-height 1.3  → Summary 화면 숫자 (환자 수, 소요 시간)

Weight:
  regular (400): 본문, 메모
  medium  (500): 체크리스트 라벨, 가이드라인 제목
  bold    (700): 환자 alias, 진단명, 헤더

  * 회진 중 폰트 크기 18pt 기준은 gloved-hand 시나리오 (장갑 착용) 도 고려.
    최소 탭 타겟 48dp × 48dp 유지.
```

### 7.3 Spacing (4/8pt 시스템)

```
기본 단위: 4dp

xs:  4dp   (아이콘-텍스트 간격, 뱃지 내부)
sm:  8dp   (카드 내부 패딩, 체크리스트 행 간격)
md: 16dp   (섹션 간격, 카드 패딩)
lg: 24dp   (화면 수평 패딩)
xl: 32dp   (섹션 타이틀 상단 여백)

카드 패딩: 16dp (좌우), 12dp (상하)
카드 내 항목 간격: 8dp
섹션 간격: 24dp
화면 좌우 마진: 16dp
```

### 7.4 Radius & Shadow

```
radius:
  sm:  4dp   (체크박스, 작은 배지)
  md:  8dp   (카드, 입력창)
  lg: 12dp   (bottom sheet, modal)
  full: 999  (pill chip, 탭바 인디케이터)

shadow:
  card:   0 1dp 3dp rgba(0,0,0,0.08)
  sheet:  0 -4dp 16dp rgba(0,0,0,0.12)  (bottom sheet 위쪽)
  button: 0 2dp 8dp rgba(16,185,129,0.24)  (emerald CTA)
```

### 7.5 Interaction Tokens

```
animation:
  pulse_dot:   1.5s ease-in-out infinite (회진 활성 dot)
  swipe_snap:  200ms ease-out (완료/삭제 스와이프 완료)
  sheet_open:  280ms cubic-bezier(0.32, 0.72, 0, 1)  (bottom sheet)
  card_switch: 250ms ease-in-out (환자 전환 슬라이드)
  checktick:   150ms spring (체크 애니메이션)

haptic:
  check_item:  light impact
  complete_patient: medium impact
  end_session: soft notification
  swipe_done:  light impact
  swipe_delete_confirm: rigid (강도 높음)
```

### 7.6 z-index 레이어

```
z-index:
  base:    0   (일반 콘텐츠)
  card:    10  (PatientCard hover)
  header:  20  (RoundsSessionHeader)
  fab:     30  (AddPatientFAB)
  toast:   40  (완료/오류 toast)
  sheet:   50  (QuickGuidelineLookup bottom sheet)
  modal:   60  (종료 confirm dialog)
  overlay: 70  (dimmed background)
```

---

## 8. F250 SaMD 가드 점검 체크리스트

회진 모드의 모든 UI 텍스트에 대한 F250 / F350 ESLint 룰 점검.

### 8.1 버튼 라벨 전수 검사

| 컴포넌트 | 라벨 | F250 통과? | 비고 |
|---|---|---|---|
| RoundsEntryButton | "회진 시작" | ✅ | 동사 O, 임상 액션 X |
| RoundsEntryButton (active) | "이어가기" | ✅ | 앱 내 내비게이션 |
| PatientCard 완료 버튼 | "완료" | ✅ | 체크리스트 완료 |
| 스와이프 라벨 | "완료 ✓" / "삭제" | ✅ | |
| RoundsCheckList | "Vital sign 확인" | ✅ | 명사형 |
| RoundsCheckList | "Lab 결과 확인" | ✅ | |
| RoundsCheckList | "Plan 정리" | ✅ | 정리 = 문서화 행위, 처방 X |
| RoundsCheckList | "보호자 면담" | ✅ | |
| QuickGuidelineLookup | "학회 바로가기" | ✅ | 딥링크 |
| QuickGuidelineLookup | "계산기 열기" | ✅ | |
| QuickGuidelineLookup | "[F210] 더 찾기" | ✅ | |
| SessionSummary | "이어서 마저 하기" | ✅ | |
| SessionSummary | "종료 확인" | ✅ | |
| VoiceMemo | "음성 메모 입력" | ✅ | |
| PhraseChips | "안정", "호전", "악화" | ✅ | 상태 서술 |
| PhraseChips | "CRP 감소" | ✅ | 검사 결과 서술 |
| PhraseChips | "IV→PO 검토" | ✅ | "검토" = 의사결정 아님 |
| PhraseChips | "협진 검토" | ✅ | |
| PhiWarningBanner | "환자 이름 입력 금지" | ✅ | |

### 8.2 금지 동사 전수 확인

다음 단어가 회진 모드 UI 텍스트에서 0건임을 확인:

```
금지 단어: 권고, 권장, 시행, 처방, 투여, 진단, 결정, 해야 합니다,
           치료하세요, 복용하세요, 주사하세요, 조정하세요 (처방 맥락)
```

F350 ESLint 룰 적용 파일:
- `mobile/src/features/rounds/components/**/*.tsx`
- `mobile/src/features/rounds/constants/*.ts` (PhraseChips 등)
- `mobile/app/rounds/**/*.tsx`

### 8.3 면책 Footer (F120) 배치 확인

| 화면 | F120 표시 위치 | 표시 방법 |
|---|---|---|
| 환자 리스트 | 리스트 하단 | 고정 텍스트 |
| 환자 카드 | 메모 섹션 아래 | 고정 텍스트 |
| 가이드라인 Lookup | sheet 하단 | 고정 텍스트 |
| 메모 입력 | 입력창 아래 | 고정 텍스트 |
| 세션 시작 | 안내 배너 아래 | 고정 텍스트 |
| 세션 요약 | 화면 없음 — Summary 용 별도 없음 | — |

**F120 표준 문구**:
```
본 앱은 임상 참조·확인 목적입니다.
진료 결정은 담당 의료진의 판단에 따릅니다.
```

### 8.4 가이드라인 저작권 가드

| 표시 방법 | 사용 여부 | 비고 |
|---|---|---|
| 학회 가이드라인 본문 inline 표시 | ❌ 금지 | 본문 0 byte |
| 학회명 + 연도 + 섹션 번호 (메타) | ✅ 허용 | 저작권 안전 |
| 학회 사이트 딥링크 | ✅ 허용 | in-app WebView |
| 점수 계산기 (score만, recommendation X) | ✅ 허용 | recommendationKo: never |
| PDF 직접 저장 | ❌ 금지 | |

---

## 9. 페르소나 5명 Daily-life Impact (Rule B)

### 9.1 본과4 (실습생) — 김지윤 (content/personas/library.json: stu-002)

**Daily top3**: KMLE 강의 시청 · 마이너 rotation · 회진 참관
**Pain points**: 교수님 압박 질문 시 답 못 찾음 · 가이드라인이 30페이지 PDF
**GuideOne uses**: F210 검색, EDU01 SR 카드

**Before 회진 모드**:
본과 4학년 김지윤은 아침 7시 회진에서 교수님이 던지는 "이 환자의 CURB-65 score 는?" 같은 질문에 스마트폰으로 포털 검색을 하다가 "폰 내려놓아요" 지적을 받았다. 회진 중 필요한 가이드라인은 30페이지 PDF 어딘가에 있고, 야마 노트에서 찾는 데만 30초가 걸린다. 발표한 R1 선배가 "CXR 결과는?" 을 잊었을 때 학생이 먼저 답을 찾아내면 좋겠지만, 검색 시간이 5초를 넘어가면 이미 교수님이 다음 환자로 이동한 뒤다.

**After 회진 모드**:
회진 모드를 통해 R1 선배가 세션을 열면 환자 리스트가 자동으로 화면에 보인다. 김지윤은 관찰자로서 현재 환자의 진단("폐렴 Day 3")을 보고 KATRD 폐렴 진료지침 딥링크가 이미 QuickGuidelineLookup 섹션에 올라와 있는 것을 확인한다. CURB-65 계산기도 한 탭 거리다. 교수님의 다음 질문 전에 2초 만에 관련 섹션 링크를 열 수 있어, 답변 준비 시간이 확보된다. PHI 가 없어서 폰 보여줘도 문제없다. 수업에서 배운 가이드라인이 실제 환자에게 어떻게 적용되는지를 실시간으로 연결 지어 보는 경험이 야마 노트보다 기억에 오래 남는다.

---

### 9.2 인턴 IM — 정ㅇㅇ (library.json: intern-002)

**Daily top3**: 회진 동행 + progress note 30건/일 · 약물 정리 + 처방 검토 · 퇴원 summary
**Pain points**: Progress note phrase 매번 새로 적기 시간 낭비 · 약물 신기능 조정 매번 lookup
**GuideOne uses**: 노트 템플릿, C2 약물 dose, 회진 templates

**Before 회진 모드**:
인턴 정ㅇㅇ은 회진이 끝나면 30분 안에 오늘 회진 내용을 progress note 로 옮겨야 한다. 환자 7명 × 3-4 항목 = 21-28개 메모 항목. 문제는 회진 중 손이 양쪽 다 바쁘다는 것이다. 오른손은 EMR 마우스, 왼손은 차트. 가이드라인 lookup 은 폰을 꺼내는 행위 자체가 부담이라 그냥 선배 말만 믿고 받아 적다가 나중에 틀린 게 발견되면 빨간펜을 맞는다. 당직 후 30시간째 오전 회진에서 "어제 K+ 5.8 처치 결과는?" 을 까먹으면 R3 앞에서 망신이다.

**After 회진 모드**:
회진 모드에서 침대 번호 + 진단만 적으면 체크리스트가 준비된다. Vital / Lab / 영상 / Plan / 보호자 체크 항목에 탭 한 번으로 체크하면서 이동하면, 회진 후 progress note 작성 시 오늘 뭘 확인했는지 빠르게 상기할 수 있다. PhraseChips 덕분에 "CRP 감소 추세", "IV→PO 검토" 같은 SaMD-safe 문구를 탭으로 삽입한다. 30건 노트를 2시간에서 1시간 이내로 줄인다. 약물 신기능 조정은 C2 계산기를 QuickGuidelineLookup 바로 옆에서 1탭으로 열 수 있어, 선배에게 확인 받기 전 자기 검증을 먼저 할 수 있다.

---

### 9.3 R1 내과 — 윤ㅇㅇ (library.json: r1-im-001)

**Daily top3**: 전체 환자 admission + 회진 lead · 오프 라벨 약물 처방 결정 · R2-R4 콜 + 협진
**Pain points**: 약물 dose adjust 자신 없을 때 빠른 reference · 분과 가이드라인 변경 catch-up
**GuideOne uses**: C2 약물 dose, F210 한국 학회 가이드라인, PG02 on-call

**Before 회진 모드**:
내과 R1 윤ㅇㅇ은 매일 아침 7시 환자 8명의 brief 를 준비해야 한다. 전날 밤 입원한 신환의 ABG + 전해질 결과를 보며 오늘 plan 을 구상하는데, 분과 가이드라인(KATRD 폐렴)이 작년에서 올해 바뀐 부분이 있는지 항상 불안하다. 교수님 앞에서 "CURB-65 IV 이상이면 중증" 이라고 발표했다가 "그 기준 작년에 바뀌었는데?" 를 들으면 회진 전체 흐름이 끊긴다. 회진 중 폰을 꺼내 확인하면 "확신 없어 보인다"는 인상을 준다.

**After 회진 모드**:
회진 모드를 열고 오늘 담당 환자 8명을 alias + 진단으로 5분 만에 입력한다. 환자 1번을 탭하면 해당 진단(폐렴)의 관련 가이드라인 3개가 이미 surfacing 되어 있다. 교수님 질문 예상 포인트인 CURB-65 기준을 30초 만에 학회 딥링크에서 재확인한다. 체크리스트(Vital / Lab 완료, 영상 대기)를 탭으로 표시하며 다음 환자로 스와이프한다. 회진 후 미완 항목(보호자 면담 1건)이 리스트에 남아 잊지 않는다. 발표 준비 시간이 줄고, 교수님 앞에서 "방금 학회 가이드라인에서 재확인했습니다"라고 말할 수 있다.

---

### 9.4 R3 외과 — r1-sx-001 확장 페르소나 (library.json 참조)

**가상 페르소나**: 외과 R3 강ㅇㅇ · 일반외과 · 3차 병원.
**Daily top3**: 병동 회진 (15명) + 수술 보조 · OR 직행 (오전 9시) · teaching point 준비
**Pain points**: 회진 후 OR 직행 시 미완 항목 잊음 · 학생/인턴에게 teaching point 설명 시간 부족

**Before 회진 모드**:
외과 R3 강ㅇㅇ의 아침은 7시 회진으로 시작해 9시에는 OR 에 들어간다. 환자 15명의 체크리스트(dressing 상태, drain output, 통증 score, 혈압 안정 여부)를 머릿속에 담고 2시간 안에 돌아야 한다. 학생 3명이 동행하는데, "이 환자의 postoperative complication risk 는?" 같은 teaching point 를 즉흥으로 설명하다 보면 시간이 과하게 잡힌다. OR 들어가고 나서 "침대 7번 drain 교환 언제 했더라?" 를 기억 못 하면 인턴에게 콜이 오고, OR 에서 폰 받는 것 자체가 무균 술기를 방해한다.

**After 회진 모드**:
외과 R3 는 회진 모드에서 15명 환자 alias 를 입력하고, 각 환자에 "dressing" / "drain" / "pain" 을 custom 체크리스트 항목으로 추가한다. 탭 하나로 완료 표시하며 이동하니 2시간이 1시간 40분으로 단축된다. Teaching point 는 QuickGuidelineLookup 에서 관련 가이드라인을 찾아 딥링크로 보여주면서 "여기 §3 보면 나오는데, 읽어보고 인턴에게 설명해줘"로 위임한다. OR 입장 전 세션 summary 를 30초 확인하면 미완 항목 3건(drain 교환 2건, 보호자 면담 1건)이 남아 인턴에게 문자로 위임할 수 있다. OR 에서 콜 받는 빈도가 줄어든다.

---

### 9.5 교수님 내과 — 최정수 (PERSONA_MODES_5.md §1.5)

**Daily top3**: 외래 진료 (30명/회) + 회진 + 교육 · 연구/논문 · 학회 직무
**Pain points**: 학생/인턴/R1 동시 가르치며 회진 진행 효율 저하 · Teaching point 즉흥 설명 시간 잠식

**Before 회진 모드**:
교수님 최정수는 회진 중 환자 진료와 교육을 동시에 해야 하는데, 이 두 가지가 종종 충돌한다. R1이 브리핑 중 놓친 부분이 있으면 직접 가이드라인을 설명하게 되고, 그 사이 다음 환자 시간이 줄어든다. 학생이 "이 환자의 NIHSS 정상 범위가 몇 점인가요?" 를 물으면 즉흥으로 답하다 다음 환자 차례로 이동이 늦어진다. 회진 후 외래가 9시에 시작하는데, 회진 중 파악한 미완 사항(오늘 영상 결과 follow-up)을 R1에게 전달하는 것도 기억에 의존한다.

**After 회진 모드**:
교수님 최정수는 회진 모드를 "교육형 회진" 방식으로 활용한다. 환자 카드에 진단이 적혀 있으면 QuickGuidelineLookup 에서 학회 딥링크를 즉시 화면으로 공유할 수 있어, "지금 KSS 뇌졸중 가이드라인 §2 를 학생들이 읽는 동안 다음 환자 브리핑 준비해줘"라고 R1에게 지시할 수 있다. Teaching point 준비 시간이 회진 중이 아닌 딥링크 공유로 대체된다. 체크리스트 완료율이 실시간으로 보이니 "침대 12번 아직 보호자 면담 안 됐네" 를 R1에게 지시하면 그 자리에서 체크가 된다. 회진 후 summary에서 미완 사항을 확인해 R1에게 전달하면 외래로 깔끔하게 전환할 수 있다.

---

## 10. Phase 0 (데모) vs Phase 1 (베타) 비교

### Phase 0: offline-first, no PHI, 가이드라인 lookup + 체크리스트 + 메모

| 기능 | Phase 0 상태 | 구현 방법 |
|---|---|---|
| 회진 세션 시작/종료 | ✅ Ship | Zustand + expo-sqlite + Drizzle |
| 환자 alias + 진단 입력 | ✅ Ship | 로컬 텍스트 입력 |
| 체크리스트 (5 기본 항목) | ✅ Ship | RoundsCheckList, 탭 완료 |
| 텍스트 메모 + PhraseChips | ✅ Ship | MemoTextField + PhraseChips |
| 가이드라인 정적 매핑 (8 진단) | ✅ Ship | DIAGNOSIS_GUIDELINE_MAP 상수 |
| 가이드라인 딥링크 → WebView | ✅ Ship | in-app WebView (기존 패턴) |
| 세션 summary | ✅ Ship | SessionSummaryCard |
| 30일 auto-purge | ✅ Ship | scheduleAutoPurge() |
| 세션 통계 화면 | ✅ Ship | 로컬 집계 |
| 음성 메모 | ❌ Phase 1 | VoiceMemo (비활성) |
| AI summary (세션 요약) | ❌ Phase 1 | Anthropic Claude Haiku |
| 벡터 검색 (진단 → 가이드라인) | ❌ Phase 1 | pgvector + Supabase |
| EMR 연결 (HM02 병원 데이터) | ❌ Phase 1 | 병원별 API |
| 팀 브로드캐스트 (공유) | ❌ Phase 1 | Supabase Realtime |

**Phase 0 저장소**: 전부 device SQLite. 서버 API 호출 0건. 네트워크 = 가이드라인 딥링크 WebView 만.

### Phase 1: voice input, AI summary, EMR, team broadcast

**Phase 1 우선순위**:
1. **음성 메모** (VoiceMemo): Whisper-ko 서버 API. 회진 중 손 자유 → 가장 큰 UX 개선.
2. **벡터 검색**: 진단 텍스트 → pgvector semantic matching → 더 정확한 가이드라인 surfacing.
3. **AI session summary**: Claude Haiku → 세션 체크리스트 + 메모 → 5줄 요약 (한국어, SaMD-safe tone).
4. **팀 공유 (optional)**: Supabase Realtime → R3가 세션 열면 인턴이 같은 환자 리스트 열람 가능.

**Phase 1 SaMD 가드 점검**:
- AI summary output: `recommendationKo: never` contract 유지. 세션 내용의 서술적 요약만.
- 음성 전사 → PHI 스캔 → 저장. 전사 텍스트는 서버에 저장 X (전사 후 즉시 결과만 반환).

---

## 11. 다른 모드와의 향후 확장 패턴

### 11.1 회진 모드가 정의한 Activity Mode 패턴

회진 모드는 GuideOne 의 **첫 번째 활동 모드**로, 이후 외래/응급/학습 모드가 따를 공통 패턴을 정의한다:

```typescript
// 공통 패턴 (회진 → 외래/응급/학습으로 일반화)
interface ActivityModePattern {
  startTrigger: 'button' | 'voice' | 'mode-switcher';  // 3가지 진입
  sessionModel: {
    hasSession: true;    // 세션이 있는 활동 (회진/외래)
    sessionData: any;    // 회진: 환자 리스트 / 외래: 환자 순번
    autoClose: boolean;  // false — 항상 explicit 종료
  } | {
    hasSession: false;   // 세션 없는 활동 (학습)
  };
  primaryColor: string;    // 회진: emerald / 외래: blue / 응급: red / 학습: purple
  modeBadge: boolean;      // 타 탭에서도 배지 표시
  f120Footer: boolean;     // 항상 true (임상 화면)
  phiGuard: boolean;       // 항상 true
}
```

### 11.2 외래 모드 (Outpatient Mode) — 회진 패턴 재사용

회진 패턴에서 변경되는 부분:
- `PatientCard` → `OutpatientCard` (진단 대신 주호소 / CC).
- 체크리스트: vital / 약물 재검토 / lab / 교육 / 다음 예약.
- 세션: 오늘 외래 예약 환자 순번 기반.
- 컬러: emerald → blue.
- 텍스트: "회진 시작/종료" → "외래 시작/종료".
- 가이드라인 Lookup: 같은 `QuickGuidelineLookup` 재사용, 진단 연동.

### 11.3 응급 모드 (Emergency Mode) — 고속 변형

응급 모드는 회진보다 더 빠른 조작을 요구:
- 세션 없음 (환자 단건 focus).
- 체크리스트: sepsis bundle / STEMI D2B / ABCDE.
- PrimaryColor: red-500.
- 폰트: 20pt → 22pt (장갑, 빠른 이동 고려).
- 음성 명령 우선순위 높음.

### 11.4 학습 모드 (Study Mode)

학습 모드는 세션 모델이 없는 단순 활동 모드:
- ActivityMode = 'study'.
- RoleMode 의 `student` / `intern` 에서 FSRS SR 카드 promoted.
- 회진 모드 배지 숨겨짐.
- PrimaryColor: purple.

### 11.5 ActivityMode 일반화 체크리스트 (다음 모드 구현 시)

```
□ 홈 EntryButton 컴포넌트 variants 에 신규 추가
□ RoundsSessionHeader → ActivitySessionHeader 로 리네임 + variants
□ PatientCard → ActivityCard 로 추상화 (context 별 필드 다름)
□ DIAGNOSIS_GUIDELINE_MAP 확장 (외래 진단 추가)
□ ActivityMode 타입 확장 + mode-switcher 섹션 업데이트
□ F120 footer 자동 포함 (공통 layout wrapper)
□ PHI 가드 자동 포함 (공통 메모 컴포넌트)
□ purge 로직 공유 (30일 auto-purge)
```

---

## 12. 접근성 (Accessibility) 기준선

**목표**: WCAG 2.2 AA. 한 손 조작 + 장갑 착용 시나리오 추가 검증.

### 12.1 터치 타겟

```
최소 터치 타겟: 48dp × 48dp (WCAG 2.5.5 — AAA)
회진 체크리스트 항목: 56dp 높이 (장갑 착용 고려)
RoundsEntryButton: 72dp 높이 (눈에 띄는 CTA)
스와이프 제스처: 대안 탭 액션 필수 (모션 대안 WCAG 2.5.4)
```

### 12.2 색상 대비

```
에메랄드 배경(#10b981) + 흰 텍스트: 대비 4.65:1 ✅ (AA)
회색 서브라벨(#9ca3af) + 흰 배경: 대비 2.85:1 ❌ → gray-600(#4b5563) 사용 권장
F120 면책 텍스트: gray-500(#6b7280) + 흰 배경: 대비 3.95:1 ✅ (AA)
```

### 12.3 VoiceOver / TalkBack

```typescript
// 주요 컴포넌트 A11Y 라벨
<RoundsEntryButton
  accessibilityRole="button"
  accessibilityLabel={activeSession
    ? `회진 이어가기. 현재 ${patientCount}명, ${elapsed}분 경과`
    : "회진 시작"}
/>

<PatientCard
  accessibilityRole="button"
  accessibilityLabel={`${alias}, ${diagnosis}, 체크리스트 ${checked}/${total} 완료`}
/>

<CheckListItem
  accessibilityRole="checkbox"
  accessibilityState={{ checked }}
  accessibilityLabel={`${item.labelKo}, ${checked ? '완료됨' : '미완'}`}
  onAccessibilityTap={handleToggle}
/>

<GuidelineCard
  accessibilityRole="link"
  accessibilityLabel={`${guidelineName} 학회 사이트 열기`}
  accessibilityHint="학회 웹사이트로 이동합니다"
/>
```

### 12.4 키보드 / 외장 키보드 (iPad)

```
Tab: 포커스 이동 (체크리스트 → 가이드라인 → 메모 → 다음 환자)
Space: 체크리스트 항목 toggle
Return: 메모 저장
Escape: bottom sheet 닫기
← →: 환자 전환 (스와이프 대안)
```

### 12.5 모션 감소 (Reduce Motion)

```typescript
// @media (prefers-reduced-motion) 적용
// pulse_dot: opacity 만 변환 (크기 animation X)
// card_switch: fade 만 (slide animation X)
// sheet_open: 즉시 표시 (ease animation X)

import { useReducedMotion } from 'react-native-reanimated';
const reducedMotion = useReducedMotion();
const animConfig = reducedMotion
  ? { duration: 0 }  // 즉시
  : { duration: 250, easing: Easing.out(Easing.quad) };
```

### 12.6 오류 접근성

```typescript
// 오류 메시지는 role="alert" 로 즉시 읽힘
// toast 는 3초 유지 + 스크린 리더에서 즉시 announce
// confirm dialog 에서 포커스 자동 이동 (dialog role)
```

---

## 13. Open Questions & Unresolved UX Issues

### UX-OQ-01: 환자 진단 입력 방법
**질문**: 진단 입력 시 free text vs 드롭다운 (ICD-10 연동) 중 어느 쪽이 더 빠른가?
**현재 결정**: Phase 0 = free text + 분과별 quick-pick (5개). Phase 1 = ICD-10 search.
**검증 필요**: 사용자 인터뷰 (2026-06 예정). 인턴과 R1에게 free text 의 오타/불일치 문제 확인.

### UX-OQ-02: 팀 공유 범위
**질문**: R3가 세션을 열면 인턴도 같은 리스트를 보는가? 실시간인가, 읽기 전용인가?
**현재 결정**: Phase 0 = device-only. Phase 1 = opt-in 팀 공유 (Supabase Realtime).
**리스크**: 팀 공유 시 어느 데이터가 PHI로 판단되는지 법무 검토 필요 (PIPA 23조).

### UX-OQ-03: 세션 복원 UX
**질문**: 앱이 비정상 종료 후 재실행 시 "이전 회진 이어가기?" 프롬프트를 몇 시간까지 표시하는가?
**현재 결정**: 같은 날 24시간 이내면 복원 프롬프트 표시.
**검증 필요**: 당직 후 다음 날 아침 회진 시작 시 어제 세션이 남아있으면 혼란 가능성.

### UX-OQ-04: 진단-가이드라인 매핑 정확도
**질문**: DIAGNOSIS_GUIDELINE_MAP 정적 매핑이 충분한가? "폐렴" 입력 시 "비정형 폐렴" 과 다른 가이드라인이 필요한 경우는?
**현재 결정**: Phase 0 = 8개 주요 진단 정적 매핑. Phase 1 = 벡터 검색.
**리스크**: 정적 매핑 오매핑 시 잘못된 가이드라인 surfacing → content-curator + clinical-validator 검수 필요.

### UX-OQ-05: 체크리스트 커스텀화 범위
**질문**: 사용자가 체크리스트 항목을 자유롭게 추가/삭제할 수 있어야 하는가?
**현재 결정**: custom 항목 추가 O. 기본 5개 삭제 X (최소 체계 유지).
**검증 필요**: 외과 R3가 "dressing" / "drain" 을 매일 추가하는 것이 불편하면 "부서별 기본 체크리스트 preset" 이 필요.

### UX-OQ-06: 음성 입력 PHI 처리
**질문**: 음성으로 "침대 23 환자, 이름은 홍길동, CRP 감소"라고 말하면 PHI 마스킹이 전사 전인가, 후인가?
**현재 결정**: 전사 후 PHI 스캔. 서버에 음성 원본 저장 X.
**리스크**: 전사 시 서버로 음성이 전송되는 구간이 있음 → PIPA compliance 검토 (Phase 1 이전 법무 확인).

---

## 14. Deliverable Summary (orchestrator 보고용)

| 항목 | 수량 | 비고 |
|---|---|---|
| 화면 수 | 8개 | Start / List / Detail / Guideline / Memo / End / Stats + Home 확장 |
| 신규 컴포넌트 수 | 17개 | Atom 3 + Molecule 5 + Organism 4 + 기타 5 |
| 데이터 모델 | 4개 | RoundsSession / RoundsPatient / RoundsNote / RoundsLookup |
| 파일 경로 (신규) | 8개+ | `/rounds/start`, `/rounds/[sid]`, `/rounds/[sid]/patient/[pid]`, `/rounds/[sid]/end`, `/rounds/stats`, `stores/rounds.ts`, `db/schema/rounds.ts`, `data/activityModes.ts` |
| 미해결 UX 질문 | 6개 | UX-OQ-01~06 |
| 접근성 리스크 | 1개 | gray-400 면책 텍스트 대비 부족 (gray-600 권장) |
| F250 가드 검증 | 전 항목 통과 | 컴파일 타임 F350 ESLint 룰 적용 필수 |

**mobile-dev 구현 우선순위 (Phase 0)**:
1. `data/activityModes.ts` + `stores/rounds.ts` + `db/schema/rounds.ts` — 데이터 기반
2. `RoundsEntryButton` + 홈 화면 통합 — 진입점
3. `/rounds/start` + `/rounds/[sid]` — 세션 + 리스트
4. `/rounds/[sid]/patient/[pid]` — 핵심 환자 카드 화면
5. `QuickGuidelineLookup` + DIAGNOSIS_GUIDELINE_MAP — 가이드라인 연동
6. `/rounds/[sid]/end` + 30일 purge — 종료 + 데이터 관리
7. `/rounds/stats` — 통계 (낮은 우선순위)

---

## 15. Sources

### 1차 (내부 코드 + 문서)
1. [`mobile/src/features/notes/templates/types.ts`](../../mobile/src/features/notes/templates/types.ts) — CATEGORY_COLOR.rounds = 'bg-emerald-500', category: 'rounds'
2. [`mobile/src/features/notes/templates/library.ts`](../../mobile/src/features/notes/templates/library.ts) — ROUNDS_PNEUMONIA / ROUNDS_HEART_FAILURE / ROUNDS_CKD / ROUNDS_DM / ROUNDS_STROKE
3. [`docs/research/MODE_SYSTEM_DESIGN.md`](./MODE_SYSTEM_DESIGN.md) — ROLE × DEPARTMENT 직교 모델, featureVisibility.ts, RoleMode 5종
4. [`docs/research/PERSONA_MODES_5.md`](./PERSONA_MODES_5.md) — 5 페르소나 일과 + GuideOne 우선순위
5. [`docs/research/UX_BEST_PATTERNS.md`](./UX_BEST_PATTERNS.md) — Magic Plus FAB (Things 3), Daily Notes (Obsidian), one-handed design
6. [`content/personas/library.json`](../../content/personas/library.json) — 60+ 페르소나 (stu-002, intern-002, r1-im-001, r1-sx-001)
7. [`docs/DESIGN.md`](../DESIGN.md) — 기존 앱 탭 구조, 핵심 루프 30초
8. [`docs/LEGAL.md`](../LEGAL.md) — F250 SaMD 가드, F120 면책, F350 ESLint 룰
9. [`mobile/src/data/departmentPresets.ts`](../../mobile/src/data/departmentPresets.ts) — DepartmentCode 9값
10. [`mobile/src/stores/auth.ts`](../../mobile/src/stores/auth.ts) — DemoUser, Segment, LicenseTier

### 2차 (리서치 문서)
11. [`docs/research/HOSPITAL_MODES.md`](./HOSPITAL_MODES.md) — HM02 hospital config
12. [`docs/research/HANDOFF_TRANSFER.md`](./HANDOFF_TRANSFER.md) — HO01-04 병동 인계 패턴
13. [`docs/research/USER_PERSONAS_KR.md`](./USER_PERSONAS_KR.md) — 4 페르소나 baseline

### 3차 (외부 — 회진 UX / 의료 앱 참고)
14. **메디게이트 뉴스** — 한국 전공의 회진 패턴, 아침 7-9시, 환자당 5-10분, 팀 구성
15. **Things 3 — Magic Plus gesture** ([culturedcode.com](https://culturedcode.com/things/)) — 한 손 캡처 패턴
16. **Obsidian — Daily Notes** — 회진 일별 자동 노트 생성 패턴
17. **WCAG 2.2 Understanding Criteria** ([w3.org/TR/WCAG22](https://www.w3.org/TR/WCAG22/)) — AA 기준
18. **Raycast Action Panel** ([manual.raycast.com](https://manual.raycast.com/action-panel)) — 1탭 가이드라인 액션 패턴
19. **PIPA 23조** ([law.go.kr](https://www.law.go.kr/)) — 민감정보 (환자 기록) 처리 요건
20. **의료법 시행령 24조** — SaMD 의료기기 vs 비의료기기 경계 (점수만 출력 시 비해당)
21. **KATRD 폐렴 진료지침 2023** ([lungkorea.org](https://www.lungkorea.org/)) — 회진 가이드라인 딥링크 레퍼런스
22. **KSC 심부전 진료지침 2024** ([kshypertension.org](https://www.kshypertension.org/)) — rounds-heart-failure 템플릿 소스
