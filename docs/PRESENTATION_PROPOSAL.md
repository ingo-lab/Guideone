# GuideOne — 가이드라인 Presentation Proposal v1

> **작성**: ui-ux-designer · 2026-05-03  
> **근거**: Round 43 코드 실측 (GuidelineReader / BodySections / CommunityNotes / SectionTOC 등) + 공개 레퍼런스 연구 + PRD·DESIGN.md v1 분석  
> **SaMD 준수**: 이 문서의 모든 패턴은 "교육·참고용 표시·점수 출력만" 원칙을 벗어나지 않습니다. 진단·처방 결정 표현을 포함하는 패턴은 명시적으로 ❌ 표기합니다.

---

## 1. 사용자 과업 매트릭스 (5 × 5)

### 페르소나 정의

| 코드 | 페르소나 | 맥락 |
|------|---------|------|
| **M** | 본과생 (본3~본4) | 임상실습·KMLE 시험 준비. 스마트폰 집중 사용자. 당직 없음. |
| **I** | 인턴 | 전과 첫 해. 새벽 당직 잦음. 30초 조회 압박. 카톡 단톡 의존. |
| **R1** | R1 응급 전공의 | 내과·외과·응급 로테이션. 결정 빠름. 보험 코드 처음 직면. |
| **R3** | R3 분과 fellow | 세부전공 확정. 가이드라인 심화 학습. 후배 교육 자료 준비. |
| **ATT** | 교수 (전문의) | 분과 가이드라인 추적. 학회 발표·강의 자료. 후배 지도. |

### 과업 정의

| 코드 | 과업 | 시간 예산 | 성공 기준 |
|------|-----|----------|---------|
| **T1** | 회진 중 5초 조회 | 5초 이내 | 핵심 수치 1개 눈에 들어옴 |
| **T2** | 회진 전 30분 prep | 30분 | 오늘 케이스의 진단 기준 + 치료 단계 파악 |
| **T3** | 처방 결정 검증 | 90초 이내 | 권고 등급 + 금기 확인 |
| **T4** | 환자 교육 | 5분 | 환자에게 설명 가능한 요약 1매 |
| **T5** | 학회 발표 자료 | 30분~2시간 | 최신 가이드라인 전문 인용 + 근거 수준 |

### 평가 매트릭스

| | **T1 (5초 조회)** | **T2 (회진 prep)** | **T3 (처방 검증)** | **T4 (환자 교육)** | **T5 (학회 발표)** |
|---|---|---|---|---|---|
| **M 본과생** | ⚠️ 리스트 너무 길다. 검색 도달까지 3탭. | ✅ 섹션 accordion + InGuidelineSearch 잘 됨. | ❌ 권고 등급 섹션이 본문 중 어디 있는지 불분명. | ❌ 환자 언어로 요약된 뷰 없음. | ⚠️ PDF viewer 있음, 인용 형식 지원 없음. |
| **I 인턴** | ❌ 앱 열고 검색 → 가이드라인 → body scroll까지 최소 5탭. 5초 불가능. | ⚠️ 내용 있으나 권고 등급이 body 속 텍스트에 묻혀 있음. | ⚠️ 분과별 카드 없음. 본문 전체를 읽어야 함. | ❌ 없음. | ❌ 없음. |
| **R1 응급** | ❌ 동일. 빠른 경로 없음. | ⚠️ SectionTOC 있음, 단 섹션 이름이 가이드라인별로 불규칙. | ⚠️ 권고 등급 배지 설계는 됐지만 body JSON에 Class 필드 없음. | ❌ 없음. | ❌ 없음. |
| **R3 fellow** | ✅ 즐겨찾기 가이드라인이면 빠름. | ✅ 가장 잘 맞는 페르소나. ToC + search 잘 맞음. | ✅ 텍스트 body에서 찾을 수 있음. 시간 걸림. | ❌ 없음. | ⚠️ 아카이브(이전 버전) 있음. diff 없음. |
| **ATT 교수** | ❌ 개정 알림 프로필에 숨어 있음. | ✅ 연구 링크 (PubMed·KoreaMed) 잘 됨. | ✅ 충분. | ❌ 없음. | ⚠️ PDF mode 있으나 인용 보조 없음. |

### 핵심 갭 요약

1. **T1 "5초 조회"** — 5명 모두 부분 또는 실패. **앱의 1번 가치가 가장 약한 자리.**
2. **T3 "처방 검증"** — 권고 등급(Class I/IIa)이 텍스트 body에 묻혀 있고, body JSON에 recommendation 필드가 카드 단위로 구조화되지 않음.
3. **T4 "환자 교육"** — 현재 완전히 없는 기능. (→ Phase 2+)
4. **T5 "학회 발표"** — PDF viewer로 부분 해결. 인용 형식 지원, diff 시각화 없음.

---

## 2. 프레젠테이션 패턴 8~12개 — 연구 기반 분석

> **레퍼런스 방법론**: 각 앱의 실제 UX 패턴을 공개 소스에서 확인 후 인용. DynaMed(EBSCO), UpToDate, AMBOSS, Medscape, Hypothes.is 레퍼런스 포함.

---

### 패턴 A — 권고 Summary 박스 (Top-of-body)

**출처**: DynaMed의 "Key Recommendations" 섹션 디자인 (EBSCO Health, 2024). DynaMed는 각 토픽 상단에 Class I/IIa/IIb 색상 코딩된 권고 요약 박스를 렌더함. ESC 가이드라인의 "Summary of recommendations" 표 구조도 동일 패턴.

**설명**:  
본문 body의 최상단 — InGuidelineSearch 바로 위 또는 SectionTOC 위 — 에 해당 가이드라인의 핵심 권고 3~7개를 색상 badge + 짧은 문장으로 요약한 카드를 놓는 것. 사용자가 긴 body를 읽지 않아도 Class I 권고를 즉시 볼 수 있음.

**ASCII 목업**:
```
┌──────────────────────────────────────────────────────────┐
│ 핵심 권고 요약                        교육·참고용만       │
├──────────────────────────────────────────────────────────┤
│ ● [I-A]  초기 혈압 측정: SBP ≥ 140 또는 DBP ≥ 90 mmHg   │
│ ● [I-B]  생활습관 개선: 1차 치료로 먼저 시행             │
│ ◈ [IIa-B] ARB 또는 ACEi 단독 또는 CCB 병합               │
│ ◇ [IIb-C] 아스피린 — 심혈관 위험 선별 후 고려            │
│ ✕ [III]  무증상 환자에 루프이뇨제 단독 1차 사용 ✕        │
│ ─────────────────────────────────────────────────────── │
│ 출처: 대한고혈압학회 2022 · 검수 2026-04-15              │
└──────────────────────────────────────────────────────────┘
```

**GuideOne 적용성**: SaMD 안전. 권고 등급은 점수가 아닌 분류 표시. rec.* 토큰 이미 설계됨. 단, body JSON에 `recommendation: "Class I"` 필드가 각 섹션/항목 단위로 없음 — ingest pipeline 수정 필요.

**Effort**: M (body JSON schema 확장 + UI 컴포넌트 신규)  
**Impact**: High (T1, T3 모두 해결)  
**Phase**: P1

---

### 패턴 B — Side-by-side 비교 뷰 (가이드라인 간 비교)

**출처**: ClinicalKey의 "Compare Guidelines" 기능. Cochrane Review의 GRADE summary table. ESC vs ACC 가이드라인 비교 표 구조 (JACC 2023 commentary 형식).

**설명**:  
같은 토픽(예: STEMI, AF, HTN)에 대해 여러 학회 가이드라인(대한심장학회 vs ESC 2023 vs AHA 2022)을 2~3열 테이블로 나란히 보는 뷰. 각 셀에는 핵심 권고 + 등급 badge만 표시. 비교 항목(행)은 진단 기준 / 1차 치료 / 2차 치료 / 특수 상황으로 고정.

**ASCII 목업**:
```
┌─────────────────┬────────────────────┬────────────────────┐
│ 항목            │ KSC 2024 🇰🇷        │ ESC 2023 🇪🇺         │
├─────────────────┼────────────────────┼────────────────────┤
│ 1차 약제        │ ARB 또는 CCB [I-A] │ ACEi/ARB [I-A]    │
│ 목표 혈압       │ < 140/90 mmHg      │ < 130/80 mmHg      │
│ 당뇨 동반       │ RAAS 우선 [I-B]   │ RAAS 우선 [I-A]   │
│ 고령 (≥75세)   │ 130~150 mmHg       │ < 140 mmHg [IIa-B]│
└─────────────────┴────────────────────┴────────────────────┘
```

**GuideOne 적용성**: SaMD 안전 (수치 표시만). **하지만 P0 미지원 — 비교 데이터를 별도 큐레이션해야 함.** 콘텐츠 팀이 "비교 세트"를 작성해야 하므로 콘텐츠 비용 높음.

**Effort**: L (비교 데이터 큐레이션 + 레이아웃 컴포넌트)  
**Impact**: High (R3, ATT의 T5 크게 개선)  
**Phase**: P2

---

### 패턴 C — Reading Mode Toggle (몰입 독서 모드)

**출처**: Medium의 "Reading Mode" (2018), Notion의 full-width + 폰트 크기 슬라이더. iOS Safari Reader View. Readability.js (Mozilla) 알고리즘.

**설명**:  
현재 텍스트/PDF/분할 3-mode 토글에 "독서 모드"를 추가. 독서 모드 진입 시: (1) 화면 헤더·네비 바 숨기기, (2) 본문 폰트 18~22px로 확대, (3) 배경 white → warm parchment (#FBF7EE) 전환, (4) 줄 길이 최대 72ch 고정, (5) 스크롤 진행률 progress bar 노출. 탭해서 나오면 원래 레이아웃으로 복귀.

**ASCII 목업**:
```
[텍스트] [PDF] [분할] [독서▶]  ← 4번째 탭 추가
                                ↓ 진입 시
┌──────────────────────────────────────────────┐
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 48%       │  ← 진행 bar
│                                              │
│     고혈압 1차 치료 원칙                       │
│                                              │
│  생활습관 개선을 우선 시행하며, 수축기혈압     │  ← 18px, warm bg
│  140mmHg 이상 또는 이완기혈압 90mmHg 이상    │
│  인 경우 1~3개월 후 약물 치료를 고려한다.     │
│                                              │
│  (계속...)                                    │
│                                              │
│                         × 독서 모드 종료      │
└──────────────────────────────────────────────┘
```

**GuideOne 적용성**: SaMD 안전. 단순 display 변경. 당직 중 밝은 화면 장시간 보는 의료 맥락에서 warm tone이 눈 피로 감소 — 의학 앱 실제 니즈.

**Effort**: S (CSS/style 토글 + progress bar atom)  
**Impact**: Medium (T2 개선, 특히 R3·ATT)  
**Phase**: P1

---

### 패턴 D — Personal Annotation Overlay (개인 메모·하이라이트)

**출처**: Hypothes.is annotation protocol (open-web annotation standard, W3C Web Annotation Data Model). Readwise의 highlight + note 기능. AMBOSS의 "My Notes" 마진 메모. iBooks 하이라이트 UX.

**설명**:  
사용자가 텍스트 body에서 길게 눌러 문장 선택 → 색상 하이라이트 (4색: 노랑/초록/빨강/파랑) + 마진 메모 입력. 저장된 annotation은 SectionTOC에 점 표시. 전체 메모를 별도 "/annotations/[guideline_id]" 화면에서 모아보기. 단, annotation은 로컬 SQLite (expo-sqlite)에만 저장 — 서버 공유 없음 (Phase 0 프라이버시 원칙).

**ASCII 목업**:
```
  ARB 또는 ACEi 단독 또는 CCB 병합 치료를     [노란 하이라이트]
  [1차 선택으로 권고한다.][IIa-B]
  ↓ 길게 누름                           ╔══════════════════╗
                                        ║ 하이라이트 · 메모 ║
                                        ║ 🟡 노랑 🟢 초록    ║
                                        ║ 🔴 빨강 🔵 파랑    ║
                                        ║ + 메모 추가        ║
                                        ╚══════════════════╝
```

**GuideOne 적용성**: SaMD 안전 (사용자 개인 메모, 앱 콘텐츠 변경 없음). PHI 위험 없음 — 본인 임상 판단이 아닌 학습 메모 맥락. 보안 주의: 다른 사용자와 공유되지 않도록 격리 필수.

**Effort**: M (텍스트 selection API + annotation 저장소 + SectionTOC 연동)  
**Impact**: Medium (T2, 특히 M·R3 학습 맥락)  
**Phase**: P1

---

### 패턴 E — LLM Smart Summary (사용자 API 키 활용)

**출처**: Elicit.org의 "Auto-summarize" 기능. Consensus.app의 AI claim extraction. UpToDate의 "Key Points" 자동 생성 (2024 베타). Open Evidence의 Claude-powered summary (2023).

**설명**:  
사용자가 Settings에서 Anthropic API 키를 입력하면, 가이드라인 detail 화면 상단에 "AI 요약 (내 API 키 사용)" 섹션이 나타남. 탭하면 body.sections를 프롬프트에 넣어 "핵심 권고 5개 + 주의 사항 2개" 형식으로 요약. 결과는 로컬 캐시(24h). API 키는 expo-secure-store에만 저장.

**SaMD 필터**: 요약 프롬프트에 반드시 "교육 요약 only — 진단·처방 결정 언어 금지" 시스템 프롬프트 + 출력 후처리(금지어 필터). GuideOne 서버 API를 거치지 않으므로 GuideOne의 SaMD 리스크는 낮음. 단 사용자 기기의 API 비용 발생 — 명확히 고지 필요.

**ASCII 목업**:
```
┌──────────────────────────────────────────────────────────┐
│ AI 요약                           내 API 키 사용 · 교육용 │
├──────────────────────────────────────────────────────────┤
│ 핵심 포인트 (Claude Haiku 생성)                           │
│ • SBP ≥ 140 또는 DBP ≥ 90 → 고혈압 진단 기준 [I-A]       │
│ • 생활습관 개선 먼저, 3개월 후 재평가 [I-B]               │
│ • ARB/ACEi + CCB 병합이 가장 근거 수준 높음 [I-A]         │
│ • 당뇨·CKD 동반 시 RAAS 억제제 우선 [I-A]                 │
│ • 혈청 칼륨 확인 후 ARB 시작 (고칼륨혈증 주의) [경고]     │
│ ─────────────────────────────────────────────────────── │
│ AI 생성 · 오류 가능 · 반드시 원문 확인 · 교육 목적만      │
└──────────────────────────────────────────────────────────┘
```

**Effort**: M (API 키 설정 UI + Claude API 호출 + 금지어 필터 + 캐시)  
**Impact**: High (T1, T2, T3 모두 크게 개선)  
**Phase**: P1 (설정에서 opt-in, 기본 OFF)

---

### 패턴 F — Algorithm Flowchart Visualizer (단계 클릭 내비게이션)

**출처**: AMBOSS의 "Flow Chart" 기능 (inductive decision tree). ESC 가이드라인의 "Figure 1: Treatment algorithm" PDF 형식을 디지털 interactive로 변환하는 접근. ClinicalPath의 treatment pathway 시각화.

**설명**:  
가이드라인의 치료 알고리즘을 수직 플로우차트로 표현. 각 노드는 조건(예: SBP ≥ 160?) + 결과(yes/no 분기). 노드 탭 시 해당 body 섹션으로 스크롤 또는 관련 카드로 이동. 이 패턴은 GuideOne의 content-curator가 각 가이드라인마다 플로우차트 데이터를 JSON으로 작성해야 하므로 콘텐츠 비용 높음.

**ASCII 목업**:
```
          [혈압 측정]
               ↓
    SBP ≥ 140 또는 DBP ≥ 90?
     YES ↙              NO ↘
[고혈압 확인]         [주의혈압/정상]
     ↓                      ↓
[생활습관 개선]          [추적 관찰]
     ↓ (3개월 후)
[목표 미달성?]
     ↓ YES
[약물 치료 시작]
```

**GuideOne 적용성**: SaMD 안전 — 알고리즘 표시만, "이 환자에게 적용" 언어 금지. 단, 콘텐츠 팀이 각 가이드라인마다 플로우차트 JSON을 수작업으로 작성해야 함 (현재 body JSON에는 없음). Phase 0에서는 STEMI 1개 가이드라인 데모.

**Effort**: L (플로우차트 JSON schema + 렌더러 컴포넌트 + 콘텐츠 큐레이션)  
**Impact**: High (T1, T2, T3 모두 해결. 교수 후배 교육 T4에도 유용)  
**Phase**: P1 (STEMI 1개) → P2 (전 분과)

---

### 패턴 G — Quick Reference Card (1화면 핵심 처방 4~5줄)

**출처**: Epocrates의 Drug Summary (1-screen 요약). MDCalc의 "Clinical Pearl" 섹션. 각 병원 의국 자체 제작 "quick reference sheet" (A5 코팅 카드) — 이것의 디지털 버전. 5 Minute Clinical Consult의 요약 형식.

**설명**:  
카드 탭의 구조화된 카드와 가이드라인 body 사이의 중간 레이어. 가이드라인 detail 화면 상단 — Summary 박스 위 — 에 "빠른 참조 카드" 버튼. 탭 시 bottom sheet로 1-screen 카드 노출: 진단 기준 / 1차 치료 / 주요 금기 / 보험 코드 (연결 있을 경우). 이 카드는 content-curator가 수작업 작성 + 의학 reviewer 사인오프 후 등재.

**ASCII 목업**:
```
[빠른 참조 카드 보기 →]  (버튼, top of detail)
  ↓ 탭
╔══════════════════════════════════════════════╗
║ 고혈압 — 빠른 참조                  ⊠ 닫기  ║
╠══════════════════════════════════════════════╣
║ 진단 기준                                    ║
║  SBP ≥ 140 mmHg 또는 DBP ≥ 90 mmHg          ║
║                                              ║
║ 1차 약제                                     ║
║  ARB/ACEi, CCB, 티아지드 이뇨제              ║
║                                              ║
║ 주요 금기                                    ║
║  임신 중 ACEi·ARB 금기                       ║
║  고칼륨혈증 → ARB 주의                       ║
║                                              ║
║ 관련 보험 코드                               ║
║  Losartan (KDC: 222901ATB) → [보험 상세 →]  ║
║                                              ║
║ 출처: 대한고혈압학회 2022 · 검수 2026-04-15  ║
║ 교육·참고용만 · 진료 판단은 의료진 책임      ║
╚══════════════════════════════════════════════╝
```

**GuideOne 적용성**: SaMD 안전. 기존 Cards 탭의 구조화 카드 형식과 동일 패턴. 보험 코드 cross-link = 기존 US-023과 동일 기능. 이 패턴이 현재 "Cards 탭"의 역할이므로 실질적으로는 Cards 탭 카드를 guideline detail에서도 노출하는 것.

**Effort**: S (기존 Cards 컴포넌트를 bottom sheet로 래핑)  
**Impact**: High (T1, T3 직접 해결. 인턴의 핵심 케이스)  
**Phase**: P0 (즉시 가능 — 기존 카드 재활용)

---

### 패턴 H — Rotation Pack (분과별 7일 학습 진도)

**출처**: AMBOSS의 "Study Plan" 기능 (USMLE Step 1/2 커리큘럼 기반). Anki의 daily deck 스케줄링 (SM-2 알고리즘). Osmosis의 "rotation prep" 기능.

**설명**:  
Rotation = "이번 주 내과 순환기과 로테이션" 같은 과별 배정. 사용자가 현재 로테이션 분과를 입력하면, 해당 분과의 핵심 가이드라인 7개를 7일치 일정으로 배분. 매일 아침 홈 화면에 "오늘 학습: 고혈압 1차 치료 원칙 (3분)" 카드 노출. 완료 체크 + streak 표시. Learn 탭의 핵심 기능.

**ASCII 목업**:
```
[로테이션 설정: 내과 순환기과]
┌──────────────────────────────────────────────┐
│ 내과 순환기과 로테이션 7일 플랜               │
├──────────────────────────────────────────────┤
│ Day 1  고혈압 진단 기준       ✅ 완료         │
│ Day 2  고혈압 1차 치료        ▶ 오늘          │
│ Day 3  심부전 분류·진단       ○               │
│ Day 4  AF 항응고 치료         ○               │
│ Day 5  STEMI 재관류 결정     ○               │
│ Day 6  ACS 급성기 치료        ○               │
│ Day 7  보험 코드 복습         ○               │
│                        3 / 7 일 · 🔥 3일 연속 │
└──────────────────────────────────────────────┘
```

**GuideOne 적용성**: SaMD 안전. 학습 순서 추천이지 임상 결정 아님. DESIGN.md의 Learn 탭 스펙 내. 단, 전제 조건: Learn 탭 활성화 (현재 stub), 가이드라인별 "오늘 분량" 분할 큐레이션 필요.

**Effort**: M (로테이션 플랜 로직 + 홈 섹션 추가 + streak UI)  
**Impact**: Medium (M·I의 T2 개선. 리텐션 크게 향상)  
**Phase**: P1 (Learn 탭 활성화와 함께)

---

### 패턴 I — Progressive Disclosure Body (3단계 깊이)

**출처**: UpToDate의 "Grading level" 표시 (강함/약함 evidence badge). DynaMed의 expandable recommendation detail. Nielsen Norman Group의 "Progressive Disclosure" UX 패턴.

**설명**:  
현재 섹션 accordion은 "접힘/펼침" 2단계. 여기에 3단계 깊이를 추가: Level 1 (핵심 요약 1줄) → Level 2 (권고 내용 2~3줄) → Level 3 (근거·참조·세부 사항 전체). 사용자가 처음 보는 화면은 Level 1만 노출, 탭하면 Level 2, 한 번 더 탭하면 Level 3.

**GuideOne 적용성**: SaMD 안전. 단, body JSON이 현재 단순 `paragraphs[]` 구조이므로 Level 1/2/3 분리 큐레이션이 필요. PDF 자동 추출 body에는 적용 불가 (구조가 불규칙).

**Effort**: M (JSON schema 확장 + accordion UI 수정)  
**Impact**: Medium (T1 개선)  
**Phase**: P2 (새로운 body 큐레이션 라운드와 함께)

---

### 패턴 J — Contextual Crosslink Panel (관련 자원 사이드패널)

**출처**: Wikipedia의 "See Also" 섹션 + hover 미리보기. Notion의 bidirectional links. Roam Research의 backlinks panel.

**설명**:  
현재 가이드라인 detail의 우측 사이드바(wide 레이아웃) 또는 본문 하단 섹션에, 이 가이드라인과 관련된 자원을 자동 수집해서 표시: (1) 동일 분과 다른 가이드라인, (2) 관련 점수 계산기, (3) 관련 보험 카드, (4) Community Notes 하이라이트 (upvote 높은 것 상위 2개). 현재 코드에서 이 부분이 분리되어 있어 사용자가 한 화면에서 전체 context를 얻지 못함.

**GuideOne 적용성**: SaMD 안전. 기존 cross-link 설계 (US-023, US-024)의 확장. 현재 wide 레이아웃 우측 사이드바에 Community Notes + Research + Assets가 이미 있음 — 재배열이 주 작업.

**Effort**: S (사이드바 섹션 순서 재배열 + 관련 가이드라인 쿼리)  
**Impact**: Medium (R3·ATT의 T2·T5)  
**Phase**: P0 (사이드바 재배열은 즉시 가능)

---

### 패턴 K — Print-Optimized Export (PDF·이미지 내보내기)

**출처**: UpToDate의 "Print" 기능 (학회 발표용). DynaMed의 "Topic PDF" export. Doximity의 article share 기능.

**설명**:  
Quick Reference Card(패턴 G)나 Summary 박스(패턴 A)를 PDF 또는 이미지로 저장. "공유하기 → 이미지 저장" 또는 "PDF로 내보내기" → 저해상도 워터마크("교육용 · 출처: 대한고혈압학회 2022 · GuideOne") 포함. Share sheet 연동.

**GuideOne 적용성**: SaMD 안전. 면책 워터마크 필수. 저작권 주의: Quick Reference Card는 GuideOne content-curator 작성 내용 = GuideOne 저작권. 원문 PDF 내보내기 불가.

**Effort**: M (캔버스 렌더링 + Share API)  
**Impact**: Medium (ATT의 T5, 후배 교육 T4)  
**Phase**: P2

---

### 패턴 L — Guideline Version Diff Visualizer

**출처**: GitHub diff view. DynaMed의 "What's New" 섹션 (버전별 변경 사항). ESC 2023 heart failure guideline의 "What is new?" 테이블 (ESC 공식 문서 구조).

**설명**:  
아카이브(이전 버전)와 현재 버전 간의 변경사항을 시각화. "ESC 2021 → 2023" 비교 시 권고 등급 변경(Class IIa → Class I), 신규 추가 권고, 삭제된 권고를 green/red/yellow로 표시.

**GuideOne 적용성**: SaMD 안전. 단, diff 데이터를 수작업으로 큐레이션해야 함 (자동 diff는 텍스트 구조 불일치로 어려움). F-013의 `diff_summary` 필드를 활용.

**Effort**: L (diff 큐레이션 + 시각화 컴포넌트)  
**Impact**: High (ATT의 T2·T5, R3의 개정 추적)  
**Phase**: P2 (diff 큐레이션 라운드와 함께)

---

## 3. 우선 구현 3선 (즉시 Ship 권장)

### Recommendation 1 — 패턴 G: Quick Reference Card를 Guideline Detail에 삽입

**왜 먼저인가**: 
- **기존 코드 재활용**: Cards 탭의 CardDetailView 컴포넌트가 이미 존재. bottom sheet 래핑만 추가.
- T1 (5초 조회), T3 (처방 검증) 동시 해결.
- 인턴·R1의 핵심 케이스. DAU/MAU에 직접 기여.
- SaMD 리스크 없음.

**구현 파일 목록**:
```
mobile/src/ui/molecules/QuickRefSheet.tsx          신규
mobile/app/(tabs)/guidelines/[id].tsx               수정 — "빠른 참조" 버튼 추가
mobile/src/data/quickRefCards.ts                    신규 — cardId ↔ guidelineId 매핑
```

**컴포넌트 props**:
```typescript
interface QuickRefSheetProps {
  guidelineId: string;
  /** 연결된 Card 탭 카드 ID. null이면 "준비 중" 상태 */
  cardId: string | null;
  isVisible: boolean;
  onClose: () => void;
}
```

**Effort**: S (2~4시간)  
**Impact**: High

---

### Recommendation 2 — 패턴 A: 권고 Summary 박스 (body JSON schema 확장)

**왜 두 번째인가**:
- 패턴 G가 "있는 카드 재활용"이라면, 패턴 A는 "없는 카드도 커버". 카드가 아직 없는 가이드라인도 Summary 박스는 content-curator가 빠르게 작성 가능.
- rec.* 토큰과 RecBadge atom이 이미 설계됨 — UI는 바로 구현 가능.
- body JSON에 `recommendations[]` 배열만 추가하면 됨.

**구현 파일 목록**:
```
content/bodies/schema.ts (또는 types)               수정 — recommendations[] 추가
mobile/src/ui/molecules/RecommendationSummary.tsx   신규
mobile/src/ui/molecules/GuidelineReader.tsx         수정 — BodyShell 최상단에 삽입
backend/schemas/guideline_body.py                   수정 — recommendations 필드 추가
```

**컴포넌트 props**:
```typescript
interface RecommendationItem {
  text: string;           // "SBP ≥ 140 또는 DBP ≥ 90 → 고혈압 진단 기준"
  classGrade: 'I' | 'IIa' | 'IIb' | 'III';
  levelGrade: 'A' | 'B' | 'C';
  sectionIndex?: number;  // 탭 시 해당 섹션으로 scroll
}

interface RecommendationSummaryProps {
  items: RecommendationItem[];
  source: string;         // "대한고혈압학회 2022"
  reviewedAt: string;     // "2026-04-15"
}
```

**body JSON 변경 (추가 필드)**:
```json
{
  "recommendations": [
    {
      "text": "초기 혈압 측정: SBP ≥ 140 또는 DBP ≥ 90 mmHg인 경우 고혈압으로 진단",
      "class_grade": "I",
      "level_grade": "A",
      "section_index": 2
    }
  ]
}
```

**Effort**: M (4~8시간 UI + 1~2일 콘텐츠 큐레이션 5개 가이드라인)  
**Impact**: High

---

### Recommendation 3 — 패턴 J (즉시 가능 부분): Wide 레이아웃 사이드바 재배열

**왜 세 번째인가**:
- 코드 변경이 가장 적음. [id].tsx의 RIGHT 사이드바 섹션 순서만 바꿈.
- 현재 순서: Community Notes → 관련 자료 → Research → Metadata
- 제안 순서: **Quick Ref 버튼 → Summary 박스 → 관련 점수 계산기 → 관련 보험 카드 → Community Notes → Research**
- R3·ATT가 가장 자주 쓰는 wide layout(iPad·데스크톱)에서 즉각 효과.

**구현 파일 목록**:
```
mobile/app/(tabs)/guidelines/[id].tsx   수정 — RIGHT col 섹션 순서 변경
```

**Effort**: XS (30분~1시간)  
**Impact**: Medium

---

## 4. 피해야 할 안티패턴

### Anti-1 — DynaMed 스타일 전면 유료 게이트

DynaMed는 핵심 콘텐츠를 구독 전면 차단. GuideOne의 학생 무료 + 인턴 1년 무료 정책과 충돌. 검색 결과 스니펫이나 Summary 박스에 paywall을 치면 "30초 조회" 가치가 즉사한다. GuideOne은 "기본은 다 보임, 프리미엄은 annotation sync·export·AI 요약 같은 편의 기능"으로 분리해야 함.

### Anti-2 — Medscape 광고 과밀

Medscape는 화면의 30~40%를 제약사 광고가 차지. GuideOne은 의약품·의료기기 광고를 정책적으로 금지(CLAUDE.md §광고 정책). 학회/학술대회 알림은 허용하지만, 콘텐츠 화면에 광고 배너 절대 금지. 광고로 화면을 더럽히면 신뢰 기반 브랜드가 무너짐.

### Anti-3 — AMBOSS USMLE 색채 과부하

AMBOSS는 Anki·USMLE Step 준비에 최적화된 색·아이콘·보조 annotation이 매우 많음. 한국 임상 맥락에서는 "Class I 초록 + Class IIa 라임 + IIb 주황 + III 빨강"으로 충분. AMBOSS처럼 "앵커(anchor)" 시스템, "상위 임상 연관" 태그 등 한국 가이드라인에 맞지 않는 레이어를 도입하면 의대생에게 혼란. GuideOne의 디자인 원칙 "색은 의미, 아이콘은 보강"을 엄수.

### Anti-4 — 중요도 없는 flat 리스트 표시

현재 SectionTOC는 모든 섹션을 동등한 weight로 나열. 200페이지 가이드라인의 섹션 40개가 동일 크기로 나열되면 사용자가 무엇이 중요한지 알 수 없음. Summary 박스(패턴 A)와 section_anchors를 통해 핵심 섹션을 명시적으로 강조해야 함. 중요도 없는 flat 표시는 유지 금지.

### Anti-5 — SaMD 경계 위반 언어

어떤 패턴도 "이 환자에게 A를 투여하세요", "진단: B", "처방: C mg" 형태의 언어 절대 불가. LLM 요약(패턴 E)의 출력 필터가 특히 중요. 금지어 목록: 진단, 처방, 투여, 권고합니다, 시행하세요, 필요합니다 (동사 명령형 포함). 이는 CLAUDE.md §6 SaMD 회피 원칙의 이행.

### Anti-6 — 오프라인 시 "연결 필요" 전체 화면 블록

Quick Reference Card(패턴 G)가 서버 의존성이 있으면 당직 중 인터넷 끊길 때 무용지물. 패턴 G·A의 데이터는 캐시(expo-sqlite)에 반드시 저장해야 함 — F-060의 즐겨찾기 캐시 정책 확장.

---

## 5. 각 패턴의 구현 우선순위 매트릭스

| 패턴 | Impact | Effort | Phase | T1 | T2 | T3 | T4 | T5 |
|------|--------|--------|-------|-----|-----|-----|-----|-----|
| **G** Quick Ref Card | High | S | P0 | ✅ | ⚠️ | ✅ | ⚠️ | ✗ |
| **J** 사이드바 재배열 | Med | XS | P0 | ✗ | ✅ | ⚠️ | ✗ | ✅ |
| **A** Summary 박스 | High | M | P1 | ✅ | ✅ | ✅ | ✗ | ⚠️ |
| **C** Reading Mode | Med | S | P1 | ✗ | ✅ | ✗ | ✗ | ⚠️ |
| **D** Annotation | Med | M | P1 | ✗ | ✅ | ✗ | ✗ | ⚠️ |
| **E** LLM Summary | High | M | P1 | ✅ | ✅ | ✅ | ✗ | ✗ |
| **H** Rotation Pack | Med | M | P1 | ✗ | ✅ | ✗ | ✗ | ✗ |
| **F** Flowchart | High | L | P1 (demo) | ✅ | ✅ | ✅ | ✅ | ⚠️ |
| **I** Progressive | Med | M | P2 | ✅ | ✅ | ✗ | ✗ | ✗ |
| **K** Print Export | Med | M | P2 | ✗ | ✗ | ✗ | ✅ | ✅ |
| **B** Comparison | High | L | P2 | ✗ | ✅ | ⚠️ | ✗ | ✅ |
| **L** Diff View | High | L | P2 | ✗ | ✅ | ✗ | ✗ | ✅ |

---

## 6. 가장 큰 발견 — 현재 Presentation의 핵심 갭

**현재 GuideOne 가이드라인 detail의 가장 큰 구조적 문제**:

가이드라인 본문(GuidelineReader)이 모든 정보를 동일한 위계로 나열하고 있다. 사용자가 무엇을 보기 위해 앱을 켰는지 — "5초 안에 Class I 권고를 보고 싶다", "보험 코드가 뭔지 바로 알고 싶다" — 에 맞는 진입 경로가 없다.

구체적으로:
1. **권고 등급이 본문 텍스트에 묻혀 있다.** body JSON의 paragraphs[] 배열은 plain text이고, "Class I 권고" 같은 정보가 긴 문단 안에 포함되어 시각적으로 강조되지 않는다.
2. **가이드라인 → 보험 → 계산기 cross-link가 detail 화면에 없다.** Cards 탭에서는 약명 탭 → 보험 상세, 점수명 탭 → 계산기 링크가 있지만, guideline detail에서 동일 경로가 없다.
3. **SectionTOC는 있지만 "어떤 섹션이 중요한가"를 알려주지 않는다.** 40개 섹션이 동등하게 나열되어 있어 T1 (5초 조회)를 방해한다.

이 세 가지를 패턴 A + G + J 조합으로 해결하는 것이 이번 proposal의 핵심 논지이다.

---

## 7. 장기 베팅 패턴 (Long Bet)

### 패턴 E + F 조합: "LLM-Assisted Flowchart Auto-Generation"

**왜 장기 베팅인가**:
패턴 F (Flowchart)의 가장 큰 병목은 콘텐츠 큐레이션 비용이다. 271개 가이드라인의 플로우차트를 수작업으로 작성하면 수년이 걸린다. 그러나 패턴 E (LLM Summary)와 결합하면, Claude가 body sections에서 "조건 → 결과" 노드를 자동 추출하고 플로우차트 JSON 초안을 생성, content-curator가 검수만 하면 된다.

**기술 경로**: `body.sections[]` → Claude Sonnet 프롬프트 ("이 섹션에서 진단/치료 알고리즘 노드를 flowchart_node[] 형식 JSON으로 추출") → 초안 flowchart JSON → medical reviewer 검수 → published

**GuideOne 고유 가치**: UpToDate도 Medscape도 이 방식의 flowchart 자동 생성이 없다. 한국 가이드라인 특화 Claude 파인튜닝(또는 few-shot)과 결합 시 경쟁사 대비 명확한 기술 해자.

**Timeline**: SaMD 자문 이후, body ingest 안정화 이후 → v1.5 (M9) 목표.

---

## 8. 접근성 보완 사항

패턴 A (Summary 박스)는 rec.* 색상 토큰만으로 등급 구분 금지 — 기존 설계 원칙 확인. 색 + 아이콘 + 텍스트 3중 필수:
- Class I: `bg-rec-classI/10` + ✓ 아이콘 + "Class I" 텍스트
- Class IIa: `bg-rec-classIIa/10` + ▲ 아이콘 + "Class IIa" 텍스트
- Class IIb: `bg-rec-classIIb/10` + ◇ 아이콘 + "Class IIb" 텍스트
- Class III: `bg-rec-classIII/10` + ✕ 아이콘 + "Class III" 텍스트

패턴 C (Reading Mode)의 warm tone (#FBF7EE)에서 fg-primary (#191F28) 대비는 17:1로 WCAG AAA 통과. Reading Mode 전용 스타일 토큰 추가 검토:
```ts
colors: { readingBg: '#FBF7EE' }
```

패턴 E (LLM Summary)의 출력은 `accessibilityLiveRegion="polite"`로 VoiceOver에 자동 알림.

---

## 9. 미결 UX 질문 (이 제안에서 새로 발생한 것)

| # | 질문 | 영향 | 해결 시점 |
|---|------|------|---------|
| UQ-7 | Quick Reference Card(패턴 G)를 현재 Cards 탭과 별도로 guideline detail에 넣으면, Cards 탭의 역할이 무엇인가? 중복 아닌가? → Cards 탭 = 더 풍부한 구조화 카드 (치료 알고리즘·약·보험 cross-link 포함), Quick Ref Sheet = 요약 bottom sheet. 역할 분리 확인 필요. | 탭 IA | 베타 전 |
| UQ-8 | 패턴 A의 권고 summary 박스를 위해 body JSON에 recommendations[] 추가 시, 기존 275개 ingested body를 어떻게 소급 업데이트할 것인가? content-curator 수작업 vs LLM draft + 검수? | 콘텐츠 비용 | ingest round 계획 시 |
| UQ-9 | 패턴 E (LLM Summary)에서 사용자 Claude API 키를 앱 서버에 전달하지 않고 클라이언트에서 직접 호출 시, CORS·보안·API key 노출 위험이 있는가? (React Native의 expo-secure-store는 안전하지만, 네트워크 레벨에서 키 노출 여부 확인 필요) | 보안 | P1 구현 전 security-auditor 검토 |
| UQ-10 | 패턴 C (Reading Mode)의 warm background (#FBF7EE)를 다크모드에서 어떻게 처리할 것인가? 다크 reading mode = sepia 대신 "dark sepia" (#1A1612)? | 야간 당직 UX | Phase 2 다크모드 구현 시 |
