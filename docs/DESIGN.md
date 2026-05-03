# GuideOne — Design v1 (업데이트: 2026-05-01)

> **상태**: v1 갱신. Round 15 구현 코드 점검 후 IA 재평가 + Explore/Learn 재정의 + 핵심 루프 명시. 토큰·컴포넌트는 v0 에서 검증된 항목 유지 + 수정 사항 반영.

---

## 0. 이 문서를 쓰기 전에: 현재 코드 상태 요약

Round 15 완료 시점에서 실제 구현된 탭 구조는 다음과 같다.

| 탭 | 파일 | 상태 |
|---|---|---|
| 홈 | `(tabs)/index.tsx` | 완성. Toss 패턴 그대로 구현. |
| 가이드라인 | `(tabs)/guidelines/index.tsx` | 271개 메타 + 지역/분과 필터 + 디테일 + in-app reader |
| 카드 | `(tabs)/cards/index.tsx` | STEMI 5장 + 타입별 sub-tab |
| 보험 | `(tabs)/insurance/index.tsx` | 5장 + 커버리지 그룹 |
| 학습 | `(tabs)/learn.tsx` | stub 만 있음 (student segment 전용, Phase 0 비활성) |
| 프로필 | 별도 파일 | 기본 설정 화면 |
| 계산기 | `calc/index.tsx` + `calc/[code].tsx` | 13개 계산기, 별도 stack |
| Explore | `(tabs)/explore.tsx` | `href: null` 로 숨겨진 상태 |

---

## 1. 현재 IA 평가 — 5탭이 segment 별로 잘 맞는가

### 현재 탭: 가이드라인 / 카드 / 보험 / 학습(학생만) / 프로필

**의대생 (P1)**
- "가이드라인" 탭은 271개 리스트 — 학생에게 진입 장벽이 높다. 무엇을 먼저 봐야 하는지 안 보인다.
- "카드" = STEMI 5장뿐. 학습 도구로 쓰기엔 콘텐츠가 부족하다.
- "학습" 탭 stub 상태. 학생 segment 의 핵심 가치 제안이 여기 있어야 하는데 비어 있다.
- **진단**: 학생에게 "가이드라인 → 카드 → 학습" 동선이 단절되어 있다.

**인턴·저년차 전공의 (P2) — 핵심 고객**
- 당직 중 "흉통 → 약 → 보험" 루프가 탭을 3개 넘나들어야 완성된다.
- 홈 빠른 진입 4칸이 의도는 좋지만, "약+보험" 쪽에서 EDI 코드까지 닿으려면 보험 탭으로 이동 후 다시 검색해야 한다.
- 계산기가 홈 타일에는 있지만 탭에는 없어서 깊숙이 숨어 있다.
- **진단**: 홈 → 계산기 → 보험 단방향 흐름이 끊긴다.

**전공의 후반·전문의 (P3)**
- 가이드라인 탭이 271개 메타 리스트로 가장 잘 맞는다. 분과 필터 + 지역 필터 조합이 이미 잘 되어 있다.
- 개정 알림 (Alerts) 화면이 프로필 탭 안에 숨어 있다. P3 에게 알림이 핵심 가치인데 Tab bar 에 진입점이 없다.
- **진단**: P3 의 "개정 추적" 가치가 탭 구조에서 invisible 하다.

### 종합 평가

현재 탭 구조는 콘텐츠 종류별 분류(가이드라인 / 카드 / 보험)로 설계되어 있다. 사용자는 "흉통 케이스" 를 처리하러 앱을 켜지, "가이드라인을 보러" 켜지 않는다. 탭이 콘텐츠 모델 관점이지 과업(Job) 관점이 아니다. 콘텐츠가 늘어날수록 이 문제가 커진다.

---

## 2. 앱 구성 리프레시 제안

### 2.1 핵심 루프: "오늘 당직 케이스 → 약+보험 → 관련 점수" 30초

```
[홈] 빠른 검색 or 이어보기
  ↓ 검색어 "STEMI" 또는 빠른진입 "약+보험"
[검색결과 / 가이드라인 카드 Detail]
  ↓ 카드 안 약명 탭
[보험 카드 Detail] (inline sheet or push)
  ↓ 카드 안 점수 링크 탭
[계산기 Detail]
  ↓ (선택) 즐겨찾기 → 오프라인 캐시
```

이 루프가 30초 안에 완성되어야 한다. 현재 문제는 계산기와 보험이 탭 레벨이 아니라 별도 stack 이거나 숨겨진 탭이라 이 흐름이 끊긴다.

### 2.2 리프레시된 탭 제안 (v1.1 목표)

현재 5탭 → 아래 5탭으로 재편. 탭 이름은 과업 기반으로.

| 탭 | 아이콘 | 역할 | 변경 이유 |
|---|---|---|---|
| **홈** | Home | 이어보기 + 검색 + 빠른진입 | 유지 (이미 잘 작동) |
| **탐색** | Search | 통합 검색 + 결과 + 필터 | "가이드라인"/"카드"/"보험" 탭을 단일 검색 진입점으로 통합 |
| **계산기** | Calculator | 13개 계산기 + 점수 | `/calc` 이미 있지만 탭 레벨로 승격 |
| **저장함** | Bookmark | 즐겨찾기 + 최근 본 + 오프라인 캐시 | 현재 "카드" 탭을 즐겨찾기/히스토리로 대체 |
| **내 정보** | UserRound | 프로필 + 알림 + 설정 | 유지 |

> **학생 segment 추가**: 위 5탭에서 "탐색" 탭 내에 "학습 모드" sub-tab 또는 홈에 학습 섹션 추가. Learn 탭을 별도 6번째 탭으로 두는 현재 방식은 탭 바를 좁히고 아이콘이 너무 많아진다.

### 2.3 탭 전환 전 단계: v0.9 개선 (코드 변경 최소, 즉시 적용 가능)

아직 탭 재편이 어렵다면 다음 두 가지 개선만으로도 루프가 빨라진다.

1. **홈 빠른진입 4칸 중 "점수 계산" → `/calc` 직진**. 현재는 `/scores` 로 가는데 실제 계산기는 `/calc` 에 있다. 탭에도 점수 계산기 진입점이 없어서 홈 타일이 유일한 빠른 진입이다. 이 연결이 이미 되어 있다면 확인 후 OK.
2. **보험 탭 → 탭 내 검색 추가**. 현재는 sub-tab 필터만 있고 검색 없다. "aspirin" 검색해서 KDC 코드 바로 볼 수 있어야 한다.

---

## 3. Explore 탭 재정의

현재 `explore` 탭은 `href: null` 로 숨겨진 상태 — 실질적으로 없다. 이걸 진짜 "발견 화면" 으로 살릴지, 아니면 홈에 흡수시킬지 결정이 필요하다.

### 3.1 Explore를 살릴 경우: 섹션 설계

Explore = "오늘 뭘 볼지 모르는 상태" 에서 진입하는 화면. 검색과 다르게 browseable 해야 한다.

```
┌─────────────────────────────────────────┐
│ 둘러보기                            🔔   │
├─────────────────────────────────────────┤
│                                          │
│ 오늘의 시나리오                            │  ← F-020 시나리오 큐레이션 (50개 중 1개 데일리)
│ ┌──────────────────────────────────────┐│
│ │ 새벽 당직, 흉통 환자가 왔다           ││  ← 시나리오 카드 (SaMD 회피: "이 케이스에서" 표현)
│ │ → STEMI 진단 기준                    ││
│ │ → Wells Score                        ││
│ │ → Primary PCI 보험                   ││
│ └──────────────────────────────────────┘│
│                                          │
│ 분과별 큐레이션                            │  ← 5개 분과 카드 그리드
│ ┌──────┬──────┬──────┐                  │
│ │ 순환기│ 내분비│ 감염 │                  │
│ │  87개 │  34개 │  51개│                  │
│ └──────┴──────┴──────┘                  │
│ ┌──────┬──────┐                         │
│ │ 호흡기│ 중환자│                         │
│ │  29개 │  18개│                         │
│ └──────┴──────┘                         │
│                                          │
│ 이번 주 트렌딩                             │  ← 홈 peer-trending 과 동일 데이터, 다른 포맷
│ ┌──────────────────────────────────────┐│
│ │ 1위   STEMI 재관류 결정   👁142      ││
│ │ 2위   흉통 초기 평가      👁98       ││
│ │ 3위   qSOFA 패혈증        👁76       ││
│ └──────────────────────────────────────┘│
│                                          │
│ 최근 추가된 가이드라인                      │  ← publication_year 최신순 3개
│ ┌──────────────────────────────────────┐│
│ │ NEW  ESC Heart Failure 2025          ││
│ │      유럽심장학회 · 순환기             ││
│ └──────────────────────────────────────┘│
│                                          │
│ ─────────────────────────────────────── │
│ 교육·참고용 · 진료 판단은 의료진의 책임   │
└─────────────────────────────────────────┘
```

**섹션 우선순위:**
1. 오늘의 시나리오 — F-020 에서 정의된 50개 시나리오 → 하루 1개 로테이션 (seed 로 고정 or 서버)
2. 분과별 큐레이션 — 가이드라인 탭의 분과 필터와 동일 데이터, 더 visual 한 카드 형태
3. 이번 주 트렌딩 — 홈 peer-trending 과 동일 (중복이지만 Explore 전용 더 넓은 리스트)
4. 최근 추가 — 개정 알림의 lite 버전

### 3.2 Explore를 홈에 흡수하는 경우 (권장 v1.0)

탭 수를 줄이고 홈의 "어제 보던 카드" 아래에 "오늘의 시나리오" 섹션을 추가하는 방식이 Phase 0 → v1.0 전환 시점에 더 현실적이다. Explore 탭 별도 유지는 콘텐츠가 30개 이상 시나리오로 풍부해진 v1.5 이후가 적합하다.

**홈에 추가할 섹션 (우선순위 순):**
```
1. 이어보기 (기존)
2. 오늘의 시나리오 (신규) ← F-020 연계
3. 임상 계산기 3개 타일 (기존)
4. 이번 주 인턴이 많이 본 (기존)
5. 통계 Hero 카드 (기존)
```

---

## 4. Learn 탭 활성화 디자인 (학생 segment 전용)

현재 stub 상태. v1.0 에서 실제 구현할 때의 wireframe.

### 4.1 Learn 탭 홈

```
┌─────────────────────────────────────────┐
│ 학습 모드                           📊   │  ← 우상단: 학습 통계 아이콘
├─────────────────────────────────────────┤
│ 안녕하세요, OOO님                         │
│ 오늘 학습 목표: 5장                       │  ← streak/목표는 나중에 추가
│                                          │
│ ┌──────────────────────────────────────┐│  ← 오늘 복습 카드 CTA
│ │ 오늘 복습할 카드 3장                  ││  ← accent 카드
│ │ STEMI 진단 기준 외 2장               ││
│ │                    [ 바로 시작 → ]   ││
│ └──────────────────────────────────────┘│
│                                          │
│ 학습 덱                                   │
│ ┌──────────────────────────────────────┐│
│ │ 순환기 — STEMI                       ││
│ │ 5장 · 마지막 학습 어제               ││
│ │                         [학습하기 →] ││
│ ├──────────────────────────────────────┤│
│ │ + 새 덱 만들기                        ││  ← 가이드라인 카드 → flashcard 변환
│ └──────────────────────────────────────┘│
│                                          │
│ KMLE 출제 빈도                            │  ← v1.5 콘텐츠. 지금은 "준비 중" 배지
│ ┌──────────────────────────────────────┐│
│ │ 순환기 · STEMI                       ││
│ │ 최근 5년 3회 출제 (2021·2022·2024)   ││
│ │                              [보기→]  ││
│ └──────────────────────────────────────┘│
│                                          │
│ ─────────────────────────────────────── │
│ 교육·참고용 · 진료 판단은 의료진의 책임   │
└─────────────────────────────────────────┘
[탭] 홈 · 탐색 · 계산기 · 학습 · 내정보
```

### 4.2 Flashcard 뷰어

```
┌─────────────────────────────────────────┐
│ ← STEMI 덱                  3 / 5       │
├─────────────────────────────────────────┤
│                                          │
│        ┌──────────────────────────┐     │
│        │                          │     │  ← 카드 앞면 (질문)
│        │  STEMI 진단 기준         │     │
│        │  ST elevation 기준은?    │     │
│        │                          │     │
│        │  [탭해서 뒤집기]          │     │
│        └──────────────────────────┘     │
│                                          │
│   ← 이전                       다음 →    │
│                                          │
│   [ 잘 몰라 ]  [ 보통 ]  [ 잘 알아 ]    │  ← SM-2 형식 자가평가 3단계
│                                          │
│   ⋯ 메뉴: Anki export · 덱 편집          │
├─────────────────────────────────────────┤
│ 교육·참고용 · 진료 판단은 의료진의 책임   │
└─────────────────────────────────────────┘
```

**카드 뒷면 (flip 후):**
```
        ┌──────────────────────────┐
        │  ST elevation ≥ 1 mm    │
        │  (V2-V3: 남 ≥ 2mm,      │
        │          여 ≥ 1.5mm)    │
        │  또는 새로운 LBBB        │
        │                          │
        │  출처: 대한심장학회 2024  │
        │  Class I 권고             │
        └──────────────────────────┘
```

### 4.3 Anki Export 플로우

```
카드 선택 (체크박스 멀티셀렉) → "Anki export" 버튼 → Progress sheet
→ "이메일로 .apkg 발송" (서버 생성) → 완료 Toast
```

Phase 0 에서는 "준비 중" 배지로 표시. v1.0 에서 활성.

### 4.4 KMLE 출제 빈도 섹션

- v1.5 콘텐츠. 지금은 카드 하단에 "KMLE 데이터 준비 중" pill 만 노출.
- 구현 시 가이드라인 카드 + 연도별 출제 기록 매핑 테이블 필요. content-curator 별도 작업.
- 화면: 출제 연도 timeline + 출제 빈도 bar (가로) + 관련 카드 링크.

---

## 5. 디자인 원칙

1. **밝은 톤 default** — 의료 환경 = 청결·신뢰·종이 차트. 라이트가 자연스러움. 야간 당직용 dark mode 는 옵션 (Phase 2).
2. **임상 동료처럼 친근한 한국형 앱** — UpToDate 의 백과사전 톤 의도적 회피. Toss 의 simple action UI + 배민 의 conversational copy.
3. **Continuation-first** — 첫 화면도 "어제 보던 카드 → 이어보기". 어제 본 케이스 재방문 빈도가 새 검색보다 높다.
4. **빠른 손가락** — 검색은 화면 위 1/3 안. 첫 화면에서 키보드 올라오는 마찰 회피. 검색 버튼으로 진입.
5. **큰 글자, 고대비** — 본문 16px+, 권고 등급 색·아이콘·텍스트 3중.
6. **색은 의미, 아이콘은 보강** — 권고 등급 색만으로 구분 X. 색각이상 친화 강제.
7. **3초 안에 답** — 검색 → 결과 → 카드 = 3탭 이내.
8. **모바일 우선, 한 손 작동** — 액션 버튼은 엄지 닿는 영역 (하단 1/3). Bottom sheet 우선 (Toss 시그니처).
9. **면책은 보이지만 방해 X** — 모든 카드 화면 sticky footer (한 줄, 12px 회색).
10. **임팩트는 emerald 한 자리** — Hero element 만 accent. 나머지는 white + 회색 위계.

---

## 6. 디자인 토큰

### 6.1 컬러 (light theme default, Toss G-scale 베이스)

```ts
// tailwind.config.ts (NativeWind v4)
colors: {
  bg: {
    primary:   '#FFFFFF',   // 메인 화면
    secondary: '#F2F4F6',   // 섹션 subtle 카드
    tertiary:  '#E5E8EB',   // border · divider
    elevated:  '#FFFFFF',   // modal · sheet (그림자로 분리)
    // Phase 2 dark mode
    d: {
      primary: '#0B0F19', secondary: '#151B28',
      tertiary: '#1F2735', elevated: '#252E3F',
    },
  },

  fg: {
    primary:   '#191F28',   // 본문 · 제목
    secondary: '#4E5968',   // 보조 · 설명
    tertiary:  '#8B95A1',   // 메타 · 검수일 · 카운트
    inverse:   '#FFFFFF',
    d: {
      primary: '#F4F6FA', secondary: '#B8C0CE',
      tertiary: '#7A8497', inverse: '#0B0F19',
    },
  },

  // Brand teal — 권위·검수·출처 (trust signal)
  brand: {
    50:'#E6F4F4', 100:'#BFE3E3', 200:'#80C7C7', 300:'#40AAAA', 400:'#1F8F8F',
    500:'#0F7575', 600:'#0B5C5C', 700:'#084848', 800:'#053535', 900:'#022222',
  },

  // Accent emerald — Hero element 전용. 화면당 1-2곳 제한.
  // 의학적 의미 없음. "지금 살아있고, 이어보기 가능" 신호.
  accent: {
    50:'#ECFDF5', 100:'#D1FAE5', 200:'#A7F3D0', 300:'#6EE7B7', 400:'#34D399',
    500:'#10B981', 600:'#059669', 700:'#047857', 800:'#065F46', 900:'#064E3B',
  },

  // 권고 등급 — 색 + 아이콘 + 텍스트 3중. accent 와 hue 분리.
  rec: {
    classI:   '#16A34A',  // 초록 ✓
    classIIa: '#84CC16',  // 라임 ▲
    classIIb: '#F59E0B',  // 주황 ◇
    classIII: '#DC2626',  // 빨강 ✕
    levelA:   '#2563EB',  // 파랑
    levelB:   '#7C3AED',
    levelC:   '#A78BFA',
  },

  // 보험 상태
  ins: {
    covered:    '#16A34A',
    selective:  '#F59E0B',
    nonCovered: '#94A3B8',
    full100:    '#2563EB',
    deprecated: '#DC2626',
  },

  // Semantic
  success: '#16A34A', warning: '#F59E0B', danger: '#DC2626', info: '#2563EB',
}
```

**토큰 검증 결과 (v1 시점)**
- brand-500 (#0F7575) + white 배경: 대비 4.8:1 — AA 통과.
- accent-600 (#059669) + white 배경: 대비 4.6:1 — AA 통과.
- rec.classI (#16A34A) + white: 대비 4.5:1 — AA 경계. 배지 bg 를 /10 opacity 로 쓸 때 텍스트 자체는 rec.classI 를 white 가 아닌 #FFFFFF 위가 아닌 bg-white 위로 사용해야 한다.
- fg-tertiary (#8B95A1) + white: 대비 3.1:1 — AA 부적합 (메타 텍스트). 12px 이상 bold 에서 사용 중 — 큰 텍스트 예외 적용 가능하나 주의.

### 6.2 타이포그래피

```ts
fontFamily: {
  sans: ['Pretendard', 'Inter', 'system-ui', 'sans-serif'],
  mono: ['JetBrains Mono', 'monospace'],
},

fontSize: {
  '2xs':  ['11px', { lineHeight: '14px' }],  // 메타·badge 라벨
  xs:     ['12px', { lineHeight: '16px' }],  // 부연·disclaimer footer
  sm:     ['14px', { lineHeight: '20px' }],  // 부제목·설명
  base:   ['16px', { lineHeight: '24px' }],  // 본문 기본
  lg:     ['18px', { lineHeight: '26px' }],  // 카드 소제목
  xl:     ['20px', { lineHeight: '28px' }],  // 카드 제목
  '2xl':  ['24px', { lineHeight: '32px' }],  // 화면 소제목
  '3xl':  ['30px', { lineHeight: '38px' }],  // 화면 제목 (그리팅)
  '4xl':  ['36px', { lineHeight: '44px' }],  // 숫자 Hero
}
```

**한글 가독성 노트 (Pretendard)**
- Pretendard 는 KS X 1001 한자+한글+라틴 통합 폰트. 의학 용어 (라틴어 약어 + 한글 혼용) 에서 자간 불일치 없다.
- `tracking-tight` (-0.025em) 는 24px+ 제목에서만. 본문(16px)에서는 기본 tracking.
- `font-extrabold` (900) 는 Pretendard 에서 가독성 유지됨. 한글 굵기 계단이 라틴보다 넓어서 extra-bold 과용 위험이 낮다.
- 의학 수치 (mg, mL, mmHg) 는 영문 + tabular-nums 클래스 적용 — 정렬 필수.
- 줄바꿈 제어: `wordBreak: 'keep-all'` (RN에선 직접 스타일로 적용). 한국어는 단어 중간 줄바꿈 방지.

### 6.3 간격 (4/8pt 시스템)

```
spacing: 4 / 8 / 12 / 16 / 20 / 24 / 32 / 40 / 48 / 64
- Card padding: 16 (px-4 = 16px)
- Screen horizontal padding: 20 (px-5 = 20px)
- Section gap: 32 (mt-8 = 32px)
- List item gap: 14 (py-3.5 = 14px)
- Badge padding: horizontal 8 / vertical 4
- Tab bar height: 64px (paddingTop 6 + icon 24 + label 11 + gap 2 + paddingBottom 8)
```

### 6.4 Radius · Shadow

```
radius: { none: 0, sm: 6, md: 10, lg: 14, xl: 18, '2xl': rounded-2xl(16), '3xl': rounded-3xl(24), full: 9999 }

shadow:
  sm  : 0 1px 2px rgba(0,0,0,0.04), 0 1px 3px rgba(0,0,0,0.06)  (카드 기본)
  md  : 0 4px 6px rgba(0,0,0,0.05), 0 10px 15px rgba(0,0,0,0.08) (bottom sheet)
  lg  : 0 10px 25px rgba(0,0,0,0.10)  (modal)
  dark: border 1px #2A3447 (그림자 대신)
```

### 6.5 Z-index

```
base: 0, sticky: 10, dropdown: 20, modal: 30, toast: 40, tooltip: 50
```

---

## 7. Screen 인벤토리 (v1 기준 — 16개 화면)

| # | 이름 | route | 목적 | 주요 액션 | 표시 데이터 | 상태 |
|---|---|---|---|---|---|---|
| 1 | Onboarding | `/onboarding` | 면책 + 첫 설정 + segment | 동의 체크 + 시작 | 면책 3조항 + 동의 checkbox 3개 | 필수 (건너뜀 X) |
| 2 | Auth | `/auth` | 로그인·회원가입 | 이메일/카카오/Apple | 폼 | loading=skeleton, error=toast |
| 3 | 홈 | `/(tabs)` | 이어보기 + 검색 진입 + 통계 | 검색 버튼 / 이어보기 / 빠른진입 | 그리팅, 이어보기 카드, 계산기 3개, 피어 트렌딩, 통계 Hero | loading=skeleton, error=inline |
| 4 | 가이드라인 목록 | `/(tabs)/guidelines` | 271개 메타 브라우징 | 행 탭 → detail push | 리스트: 제목·학회·연도·키워드·license | loading=spinner, empty=안내, error=재시도 |
| 5 | 가이드라인 상세 | `/(tabs)/guidelines/[id]` | 메타 + 학회 링크 + in-app reader | "학회 공식 페이지 열기" 버튼 | 제목·요약·키워드·링크·검수일 | loading=skeleton, error=재시도 |
| 6 | 카드 목록 | `/(tabs)/cards` | 가이드라인 카드 (STEMI 5장) | 행 탭 → detail | 타입별 sub-tab, 카드 리스트 | loading=spinner, empty=안내 |
| 7 | 카드 상세 | `/(tabs)/cards/[id]` | 진단·치료 알고리즘·약·주의사항 | 약명 탭 → 보험 / 점수명 탭 → 계산기 | 권고등급, 내용 섹션, 약 링크, 점수 링크 | loading=skeleton |
| 8 | 보험 목록 | `/(tabs)/insurance` | 보험 카드 브라우징 | 행 탭 → detail | coverage 그룹, EDI/KDC 코드, 자기부담 | loading=spinner, empty=안내 |
| 9 | 보험 상세 | `/(tabs)/insurance/[code]` | 코드·분류·자기부담 | "HIRA 원문 열기" | EDI·분류·외래/입원 비율·인정기준 요약 | loading=skeleton |
| 10 | 계산기 인덱스 | `/calc` | 13개 계산기 카탈로그 | 행 탭 → 계산기 | 카테고리 그룹, 이름, 설명 | 항상 로드됨 (로컬 데이터) |
| 11 | 계산기 상세 | `/calc/[code]` | 입력 + 결과 | 입력 완료 → 결과 자동 계산 | 입력 항목, 결과 숫자, 해석 범위 | 로컬 계산, 에러 없음 |
| 12 | 통합 검색 | `/search` | 가이드라인+카드+보험 통합 검색 | 쿼리 입력 + 필터 | 결과 수, 리스트, 필터 chip | loading=spinner, empty=키워드 추천 |
| 13 | 학습 홈 | `/(tabs)/learn` | flashcard 덱 관리 (학생만) | "학습 시작" | 오늘 복습 수, 덱 리스트, KMLE 링크 | loading=skeleton, stub until v1.0 |
| 14 | Flashcard 뷰어 | `/learn/deck/[id]` | 앞뒤 플립 + SM-2 자가평가 | flip / 자가평가 3단계 | 카드 앞뒤, 진행률, 출처 | v1.0 |
| 15 | 프로필 | `/(tabs)/profile` | segment·언어·알림·법적 | 설정 변경 | segment, 언어, 알림 구독, 링크 | n/a |
| 16 | 법적 문서 | `/legal/[type]` | privacy / terms / 면책 | 스크롤 + 닫기 | 전문 텍스트 | n/a |

---

## 8. 네비게이션 맵

```
Onboarding (최초 1회)
  └─ Auth (옵션 — guest 도 검색·카드 가능)
       └─ [Tab Bar]
            ├─ 홈 (기본)
            │   ├─ → /search (검색 버튼)
            │   ├─ → /calc (임상 계산기 타일)
            │   └─ → /(tabs)/cards/[id] (이어보기 카드)
            │
            ├─ 가이드라인
            │   └─ /(tabs)/guidelines/[id]  (detail + in-app reader or 외부)
            │
            ├─ 카드
            │   └─ /(tabs)/cards/[id]
            │        ├─ → /(tabs)/insurance/[code]  (약명 탭)
            │        └─ → /calc/[code]              (점수명 탭)
            │
            ├─ 보험
            │   └─ /(tabs)/insurance/[code]
            │
            ├─ 학습 (student segment 만 표시)
            │   └─ /learn/deck/[id]
            │        └─ Anki export sheet
            │
            └─ 프로필
                 ├─ /alerts (알림 feed)
                 └─ /legal/[type]

Modal:
  - Onboarding disclaimer (fullScreenModal, fade)
  - Auth (modal, slide_from_bottom)
  - Legal (modal, slide_from_bottom)
  - Anki export progress (bottom sheet)
  - Search filter (bottom sheet)

Stack push (tab bar 유지):
  - 가이드라인 detail
  - 카드 detail → 보험 detail
  - 보험 detail
  - 계산기 인덱스 → 계산기 detail
```

---

## 9. 컴포넌트 시스템

### 9.1 Atoms

| Component | Variants | Props 핵심 |
|---|---|---|
| Button | primary / secondary / ghost / danger | `size(sm/md/lg)`, `loading`, `disabled`, `iconLeft`, `iconRight` |
| Input | text / search / password / number | `error`, `helperText`, `iconLeft`, `clearable` |
| Badge | rec-class / ins-status / segment / license | `variant`, `text`, `compact` |
| RecBadge | classI / classIIa / classIIb / classIII | `grade`, `level`, `compact` — 색+아이콘+텍스트 3중 내장 |
| Avatar | initial / icon | `size`, `src`, `fallback` |
| Spinner | sm / md / lg | `color` |
| Icon | (Lucide 전용) | `name`, `size`, `color`, `strokeWidth` |
| Divider | horizontal / vertical | `orientation`, `className` |
| Tag | filter / topic | `selected`, `onToggle`, `count` |
| LicenseBadge | cc / restricted / unknown | `license`, `compact` |

### 9.2 Molecules

| Component | 설명 | Props 핵심 |
|---|---|---|
| FormField | label + Input + error + helper | `label`, `error`, `required` |
| SearchBar | Input(search) + clear + mic | `value`, `onSearch`, `onClear`, `placeholder` |
| GuidelineRow | 가이드라인 목록 한 행 | `entry`, `onPress`, `isLast` |
| CardRow | 카드 목록 한 행 | `card`, `onPress`, `isLast` |
| InsuranceRow | 보험 목록 한 행 | `item`, `onPress`, `isLast` |
| SubTabBar | 가로 스크롤 sub-tab | `tabs`, `active`, `onChange`, `hideZeroCounts` |
| PeerTrendingList | 순위 리스트 카드 | `items`, `onPressItem` |
| QuickActionGrid | 빠른진입 4칸 | `actions`, 고정 레이아웃 |
| ContinuationCard | 이어보기 카드 | `card`, `meta`, `onPress` |
| StatsHeroCard | Toss 잔액 패턴 통계 | `stats`, `message` |
| EmptyState | 일러스트 + 메시지 + CTA | `title`, `body`, `cta`, `onCta` |
| ErrorState | 에러 + 재시도 | `title`, `body`, `onRetry` |
| DisclaimerFooter | sticky 면책 한 줄 | `variant: default / insurance` |
| ScenarioCard | 오늘의 시나리오 | `scenario`, `onPress` |
| FlashCard | 앞뒤 flip 카드 | `front`, `back`, `flipped`, `onFlip` |

### 9.3 Organisms

| Component | 설명 |
|---|---|
| TabBar | 하단 5탭 (Home/Guidelines/Cards/Insurance/Profile + Learn 조건부) |
| GuidelineDetailView | 메타 + 학회 링크 + in-app reader iframe / webview |
| CardDetailView | 섹션별 카드 본문 (진단/치료/약/주의) + 교차 링크 |
| InsuranceDetailView | 코드·분류·자기부담·인정기준 요약 + HIRA 링크 |
| CalcForm | 항목 입력 + 실시간 결과 + 해석 범위 |
| FlashcardDeck | 카드 뷰어 + 진행률 + 자가평가 |
| AlertsFeed | 알림 리스트 (개정 알림) |
| SearchResultList | 통합 검색 결과 + 타입별 아이콘 |
| OnboardingFlow | 면책 동의 + segment 선택 (2 steps) |

---

## 10. Accent 사용 규칙 (변경 없음)

**accent (emerald) 화면당 최대 1-2곳. 의학적 의미 X. "지금 행동 가능" 신호.**

| 자리 | 색 |
|---|---|
| 이번 주 통계 Hero 카드 | `bg-accent-500` 풀채움 |
| 이어보기 CTA pill | `bg-accent-50 text-accent-700` |
| 피어 트렌딩 순위 숫자 | `text-accent-600` |
| 검색바 mic 아이콘 | `text-accent-500` |
| DEMO/Backend-OK pill | `bg-accent-50 text-accent-700` |
| 버튼 primary | `bg-accent-500` |

**brand teal = 권위·검수·출처. rec.* = 의학적 의미. ins.* = 보험 분류. 세 계열 혼용 금지.**

---

## 11. 인터랙션 패턴

### 11.1 Loading
- 리스트 화면: ActivityIndicator (accent-500) + 12px 메시지
- 카드 detail: skeleton (bg-bg-secondary 블록, animate-pulse)
- 검색 결과: skeleton 5행

### 11.2 Empty
- 검색 결과 없음: 메시지 + 추천 키워드 5개
- 즐겨찾기 없음: "검색에서 ⭐ 눌러 추가하세요" + 검색 CTA
- 학습 카드 없음: "가이드라인 카드에서 + 버튼으로 추가" + 가이드라인 탭 CTA

### 11.3 Error
- 네트워크 오프라인: "오프라인입니다. 즐겨찾기는 볼 수 있어요" + "다시 시도"
- 서버 오류: "잠시 후 다시 시도해주세요" + "지원 문의"
- 인증 만료: 자동 재시도 → 실패 시 로그인 화면 push

### 11.4 Optimistic UI
- 즐겨찾기 toggle: 즉시 반영 → 실패 시 rollback + "저장 실패" toast
- 메모 저장: 즉시 반영 → 백그라운드 sync

### 11.5 Toast
- 위치: 화면 하단, DisclaimerFooter 위 8px
- 타입: success (accent-500) / warning (warning) / error (danger)
- duration: 3000ms, swipe-to-dismiss

### 11.6 Confirmation
- 계정 탈퇴: 패스워드 재입력 modal + "데이터 영구 삭제" 명시 + 30일 grace
- 보험 카드 만료 경고 (90일+): 노란 배지 + "최신 정보 확인 필요" 배너
- 폐기 가이드라인: 빨간 배지 + "최신 버전 보기" 링크

---

## 12. 화면 전환

| From → To | animation | 이유 |
|---|---|---|
| Tab ↔ Tab | none (instant) | 같은 root |
| Home → Search | slide_from_bottom | 들어가는 행위 (Toss) |
| Home/Search → Card detail | slide_from_right | iOS default detail |
| Card → Insurance detail | slide_from_right | sub-detail |
| Card → Calc detail | slide_from_right | 동일 |
| Profile → Auth | slide_from_bottom / modal | 추가 layer |
| Profile → Legal | slide_from_bottom / modal | brief context |
| Onboarding | fade_from_bottom / fullScreenModal | 첫인상 |
| → Bottom sheet | spring snap | 북마크 메모 · 검색 필터 |

Bottom sheet spring: `damping: 22, stiffness: 280`. snap points: `[40%, 90%]`.

---

## 13. 접근성

- **WCAG 2.2 AA** 목표 + 한국 KS X 3253.
- 모든 인터랙티브 요소: `accessibilityLabel`, `accessibilityRole`.
- 권고 등급: 색 + 아이콘 + 텍스트 **3중 부호화** — 색각이상·보조기기 모두 대응.
- Dynamic Type: -25% ~ +50% 사용자 조정 허용. 권고 등급 아이콘·배지는 폰트 크기와 무관하게 최소 16px 유지.
- 포커스 순서: 화면 상단 → 검색 → 섹션 제목 → 리스트 행 → footer. 역방향 없음.
- DisclaimerFooter: `accessibilityRole="text"`, `accessibilityLabel` 전문 제공.
- 모션 감소: `reduceMotion` 감지 시 애니메이션 → 페이드 only.
- VoiceOver / TalkBack: 모든 아이콘 전용 버튼에 `accessibilityLabel` 필수.
- iPad 외부 키보드: Tab 키 포커스 이동, Enter = 탭, Esc = 뒤로.
- 한글 가독성: `wordBreak: 'keep-all'` 적용 → 단어 중간 줄바꿈 방지. 14px 미만 한글 폰트 사용 금지.

---

## 14. 의료 면책 표준 문구

### 14.1 Footer (모든 카드·계산기 화면, 12px fg-tertiary, sticky)

> 교육·참고용 · 진료 판단은 의료진의 책임입니다

### 14.2 보험 Footer

> 참고용 · 정확한 보험 처리는 원무과 또는 건강보험심사평가원 확인

### 14.3 Onboarding 동의

> 본 앱은 의료기기가 아니며 진단·치료 결정 도구가 아닙니다. 모든 진료 판단은 자격 있는 의료진의 책임입니다.

### 14.4 계산기 안내 (계산기 인덱스 + 각 계산기 하단)

> 결과는 숫자만 표시. 권고·처방·지시 문구는 표시하지 않습니다. (의료기기 회피 · spec §2.2)

---

## 15. 미결 UX 질문 (Unresolved)

| # | 질문 | 영향 | 해결 시점 |
|---|---|---|---|
| UQ-1 | 탭 재편 (콘텐츠 종류별 → 과업 기반) 을 언제 할 것인가? 현재 가이드라인/카드/보험 3탭이 콘텐츠 늘수록 분산 가중. | 홈 루프 30초 달성 여부 | 베타 전 사용자 인터뷰 후 |
| UQ-2 | Explore 탭을 v1.0 에 별도 탭으로 살릴지, 홈에 흡수할지. | 탭 바 아이콘 수, 발견 가능성 | 50명 베타 직전 |
| UQ-3 | 학습 탭이 5번째 탭으로 유지되면 탭 바가 6개(학생)가 된다. 스크롤 탭 or 탭 숨기기 or 홈 섹션화 중 무엇이 자연스러운가? | 학생 segment UX | v1.0 학습 모드 구현 전 |
| UQ-4 | 보험 탭 내 검색 기능 없음. "aspirin" 검색 시 KDC 코드 직진 불가. 별도 search input or 통합 검색으로 해결? | P2 (인턴) 핵심 루프 속도 | 베타 이전 |
| UQ-5 | 개정 알림 (Alerts) 이 프로필 탭 안에 묻혀 있음. P3 (attending) 에게 알림이 핵심 가치인데 tab-bar 진입점 없음. 알림 bell 아이콘 + badge 로 충분한가? | P3 리텐션 | 알림 기능 구현 시 |
| UQ-6 | fg-tertiary (#8B95A1) + white 배경의 대비 3.1:1 은 AA 부적합. 메타 텍스트를 모두 fg-secondary (#4E5968) 로 올릴지, 현행 유지 (bold + 11px 이상 → 큰 텍스트 예외) 로 갈지. | 접근성 컴플라이언스 | v1.0 접근성 심사 전 |

---

## 16. v2 화면 예정 (참고)

- 자연어 케이스 매칭 (v2.5+, SaMD 자문 후)
- 가이드라인 개정 diff 시각화 (v1.5)
- 임상 노하우 댓글·평판 (Phase 3)
- 의국 비공개 채널 (Phase 4)
- 영상·논문 라이브러리 (Phase 2)
- 연구 갭 시각화 (v2)
- 환자 segment (v3)
