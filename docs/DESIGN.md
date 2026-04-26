# GuideOne — Design v1 (Toss/배민 톤 light theme)

> **상태**: v1. v0 의 다크 우선 + Atomic 컴포넌트 인벤토리를 유지하되, **light 가 default + Toss/배민 패턴**으로 톤 전면 개편 (2026-04-26 Darren).

---

## 1. 디자인 원칙

1. **밝은 톤 default** — 의료 환경 = 청결·신뢰·종이 차트. 라이트가 자연스러움. 야간 당직용 dark mode 는 옵션 (Phase 2 에서 토글).
2. **임상 동료처럼 친근한 한국형 앱** — UpToDate 의 "백과사전" 톤은 의도적으로 회피. Toss 의 simple action UI + 배민 의 conversational copy. "안녕하세요, Darren님 / 당직 잘 보내고 계세요?" 처럼 시간대 인지 인사.
3. **Continuation-first** — Toss 첫 화면이 "내 잔액" 인 것처럼, GuideOne 첫 화면도 "어제 보던 카드 → 이어보기". 의료진은 어제 본 케이스 다시 보는 비중 높음, search 보다 빠른 행동.
4. **빠른 손가락 닿는 곳** — 검색은 화면 위 1/3 안. 단, 검색 *입력*이 아니라 **검색 버튼**으로 — 첫 화면에서 키보드 올라오는 마찰 회피 (Toss 패턴).
5. **큰 글자, 고대비** — Toss 의 G900/G700/G500 위계 따라감. 본문 16px+, 권고 등급 색·아이콘·텍스트 3중.
6. **색은 의미, 아이콘은 보강** — 권고 등급 색만으로 구분 X. 색각이상 친화 강제.
7. **3초 안에 답** — 검색 → 결과 → 카드 = 3탭 이내.
8. **모바일 우선, 한 손 작동** — 액션 버튼은 엄지 닿는 영역 (하단 1/3). Bottom sheet 우선 (Toss 의 시그니처).
9. **면책은 보이지만 방해 X** — 모든 카드 화면 sticky footer (한 줄, 12px 회색), onboarding 한 번만 모달, F120/F121 가드는 ESLint + snapshot 자동화.
10. **임팩트는 emerald 한 자리** — Hero element (이번 주 stats card) 만 brand 와 분리된 emerald accent. 나머지는 white + 회색 위계로 차분.

---

## 2. 디자인 토큰

### 2.1 컬러 (light theme default · Toss G-scale 베이스)

```ts
// tailwind.config.ts (NativeWind)
// Toss 의 검증된 G-scale 을 차용 + 한국 의학용 brand teal 유지 + Hero accent emerald.
colors: {
  // Background — light default
  bg: {
    primary:   '#FFFFFF',   // 메인 화면
    secondary: '#F2F4F6',   // 섹션 · subtle 카드
    tertiary:  '#E5E8EB',   // border · divider
    elevated:  '#FFFFFF',   // modal · sheet (그림자로 떠보이게)
    // Phase 2 dark mode 변환용
    d: {
      primary: '#0B0F19', secondary: '#151B28',
      tertiary: '#1F2735', elevated: '#252E3F',
    },
  },

  // Foreground — Toss G900/G700/G500
  fg: {
    primary:   '#191F28',   // 본문 · 제목
    secondary: '#4E5968',   // 보조 · 설명
    tertiary:  '#8B95A1',   // 메타 · 검수일 · 카운트
    inverse:   '#FFFFFF',   // 어두운 카드 위
    d: {
      primary: '#F4F6FA', secondary: '#B8C0CE',
      tertiary: '#7A8497', inverse: '#0B0F19',
    },
  },

  // Brand teal — 권위·검수·출처 (변함 없는 trust signal)
  brand: {
    50:'#E6F4F4', 100:'#BFE3E3', 200:'#80C7C7', 300:'#40AAAA', 400:'#1F8F8F',
    500:'#0F7575', 600:'#0B5C5C', 700:'#084848', 800:'#053535', 900:'#022222',
  },

  // Accent emerald — Hero element 전용 (Toss 의 electric blue 자리)
  // 사용 규칙은 §13 참조. 의학적 의미 X — "지금 살아있고, 이어보기 가능" 표시.
  accent: {
    50:'#ECFDF5', 100:'#D1FAE5', 200:'#A7F3D0', 300:'#6EE7B7', 400:'#34D399',
    500:'#10B981', 600:'#059669', 700:'#047857', 800:'#065F46', 900:'#064E3B',
  },

  // 권고 등급 (Class) — 색 + 아이콘 + 텍스트 3중. accent 와 hue 분리.
  rec: {
    classI:   '#16A34A',  // 깊은 초록 ✓ "권고" (accent 와 구별되는 채도)
    classIIa: '#84CC16',  // 라임 ▲ "타당"
    classIIb: '#F59E0B',  // 주황 ◇ "고려"
    classIII: '#DC2626',  // 빨강 ✕ "비권고"
    levelA:   '#2563EB',  // 파랑 (근거 강함)
    levelB:   '#7C3AED',
    levelC:   '#A78BFA',
  },

  // 보험 상태
  ins: {
    covered:    '#16A34A',  // 급여
    selective:  '#F59E0B',  // 선별급여
    nonCovered: '#94A3B8',  // 비급여
    full100:    '#2563EB',  // 100/100
    deprecated: '#DC2626',  // 폐기
  },

  // Semantic
  success: '#16A34A', warning: '#F59E0B', danger: '#DC2626', info: '#2563EB',
}
```

### 2.1.1 그림자 (light 전용)

dark 에선 border 1px 로 분리하지만, light 에선 subtle 그림자가 카드를 띄움:
```
shadow-sm   : 0 1px 2px rgba(0,0,0,0.04), 0 1px 3px rgba(0,0,0,0.06)
shadow-md   : 0 4px 6px rgba(0,0,0,0.05), 0 10px 15px rgba(0,0,0,0.08)
shadow-lg   : 0 10px 25px rgba(0,0,0,0.10)  (modal · sheet)
```

### 2.2 타이포그래피

```ts
fontFamily: {
  // 한국어: Pretendard 가 기본 (오픈 라이선스, 의학 용어 가독성 우수)
  // 영어: Inter
  sans: ['Pretendard', 'Inter', 'system-ui', 'sans-serif'],
  mono: ['JetBrains Mono', 'monospace'],
},

fontSize: {
  '2xs':  ['11px', { lineHeight: '14px' }],
  xs:     ['12px', { lineHeight: '16px' }],
  sm:     ['14px', { lineHeight: '20px' }],
  base:   ['16px', { lineHeight: '24px' }],   // body 기본
  lg:     ['18px', { lineHeight: '26px' }],   // 카드 제목
  xl:     ['20px', { lineHeight: '28px' }],
  '2xl':  ['24px', { lineHeight: '32px' }],   // 화면 제목
  '3xl':  ['30px', { lineHeight: '38px' }],
  '4xl':  ['36px', { lineHeight: '44px' }],
}

// 모바일 Dynamic Type:
// - 기본 size 따라가되 +50% / -25% 까지 사용자 조정 허용
// - 권고 등급 색·아이콘은 폰트 크기와 무관하게 16px+ 유지
```

### 2.3 간격

```
spacing: 4 / 8 / 12 / 16 / 20 / 24 / 32 / 40 / 48 / 64
- Card padding: 16
- Screen padding: 16 (mobile) / 24 (tablet)
- Section gap: 24
- List item gap: 12
```

### 2.4 Radius / Shadow

```
radius: { none: 0, sm: 6, md: 10, lg: 14, xl: 18, full: 9999 }
shadow:
  - card: 0 1px 3px rgba(0,0,0,0.3)
  - modal: 0 20px 40px rgba(0,0,0,0.5)
  - 다크모드는 그림자 대신 border 1px #2A3447 로 표현
```

### 2.5 Z-index

```
base: 0, sticky: 10, dropdown: 20, modal: 30, toast: 40, tooltip: 50
```

---

## 3. Screen 인벤토리 (v1.0 = 14개 화면)

| # | 이름 | route | purpose | empty/loading/error |
|---|---|---|---|---|
| 1 | Onboarding | `/onboarding` | 의료 면책 + 첫 사용 가이드 + segment 선택 | n/a (필수) |
| 2 | Auth | `/auth` | 로그인·회원가입·비번 reset | 로딩 시 skeleton |
| 3 | Home | `/(tabs)` | 검색바 + 빠른 카테고리 + 최근 본 카드 | empty=안내문, loading=skeleton, error=재시도 |
| 4 | Search results | `/(tabs)/search?q=` | 검색 결과 list + 필터 | empty="검색 결과 없음", loading=spinner, error=재시도 |
| 5 | Card detail | `/cards/[id]` | 가이드라인 카드 본문 | loading=skeleton, error=재시도 |
| 6 | Insurance card | `/insurance/[code]` | 보험 카드 (가이드라인 카드와 유사 layout) | loading=skeleton, error=재시도 |
| 7 | Score list | `/(tabs)/scores` | 점수 계산기 카테고리 list | n/a |
| 8 | Score detail | `/scores/[code]` | 점수 입력 폼 + 결과 + 해석 | n/a |
| 9 | Bookmarks | `/(tabs)/bookmarks` | 본인 즐겨찾기 list | empty="아직 즐겨찾기 없어요", loading=skeleton |
| 10 | Learn (학생만) | `/(tabs)/learn` | 학습 카드 + Anki export | empty="학습할 카드 추가하세요" |
| 11 | Profile | `/(tabs)/profile` | segment·언어·다크모드·로그아웃 | n/a |
| 12 | Alerts | `/alerts` | 가이드라인 개정 알림 feed | empty="알림 없음" |
| 13 | Legal | `/legal/{type}` | privacy / terms / 의료 면책 | n/a |
| 14 | Data export/delete | `/profile/data` | PIPA 권리 행사 | n/a |

---

## 4. 네비게이션 맵

```
Onboarding (첫 실행만)
   ↓
Auth (옵션 — guest 로도 검색·카드 보기 가능)
   ↓
[Tabs]
  ├─ Home (검색바 + 카테고리)
  ├─ Search results (검색 입력 시 push)
  │    └─ Card detail
  │         ├─ Insurance card (약·검사 탭)
  │         ├─ Score detail (점수 탭)
  │         └─ Bookmark / Note
  ├─ Scores
  │    └─ Score detail
  ├─ Bookmarks
  │    └─ Card detail
  ├─ Learn (학생 segment 만 표시)
  │    └─ Flashcard
  └─ Profile
       ├─ Alerts
       ├─ Legal
       └─ Data export/delete

Modal:
  - Disclaimer (onboarding)
  - License input (의사 segment)
  - Anki export progress
```

---

## 5. 컴포넌트 시스템

### 5.1 Atoms

| Component | Variants | Props |
|---|---|---|
| Button | primary / secondary / ghost / danger | `size`, `loading`, `disabled`, `iconLeft`, `iconRight` |
| Input | text / search / password / number | `error`, `helperText`, `iconLeft`, `clearable` |
| Badge | rec class / insurance status / segment | `variant`, `text` |
| Avatar | initial / icon | `size`, `src`, `fallback` |
| Spinner | size sm/md/lg | |
| Icon | (Lucide) | `name`, `size`, `color` |
| Divider | | `orientation` |
| Tag | filter / topic / society | `selected`, `onToggle` |

### 5.2 Molecules

| Component | 설명 |
|---|---|
| FormField | label + Input + error + helper |
| SearchBar | Input(search) + voice button (v2) + 최근 검색 dropdown |
| RecBadge | 권고 등급 색 + 아이콘 + 텍스트 (Class I ✓) |
| InsuranceBadge | 급여 분류 색 + 텍스트 + 자기부담률 |
| GuidelineCardPreview | 검색 결과 list 안 미리보기 (제목·출처·snippet·rec·검수일) |
| ScoreInputRow | 한 줄 입력 (label + Input/Select/Radio) |
| BookmarkButton | 즐겨찾기 toggle + 메모 popover |
| LangToggle | 한국어/영어 토글 |
| Disclaimer | footer 작은 줄 (Privacy 링크 포함) |

### 5.3 Organisms

| Component | 설명 |
|---|---|
| TabBar | 하단 탭 (Home/Scores/Bookmarks/Learn/Profile) |
| GuidelineCardDetail | 카드 전체 (제목·출처·진단·알고리즘·약·주의사항·면책) |
| AlgorithmStep | 단계별 카드 (Step 1 → Step 2 → Step 3) |
| InsuranceCardDetail | 보험 카드 전체 (코드·분류·자기부담·적응증·고시·면책) |
| ScoreCalculator | 입력 폼 + 결과 + 해석 + 관련 가이드라인 link |
| FlashcardViewer | 앞·뒤 flip + 다음/이전 |
| AlertsFeed | 알림 list |
| EmptyState | 일러스트 + 메시지 + CTA |
| ErrorState | 에러 메시지 + 재시도 + 지원 link |
| LoadingSkeleton | 카드별·list별 skeleton |

---

## 6. 핵심 화면 텍스트 wireframe

### 6.1 Home (`/(tabs)`) — Toss/배민 톤 v1

```
┌─────────────────────────────────────────┐
│ ● DEMO · 로컬 데이터              🔔    │  ← accent.50 pill
│                                          │
│ 안녕하세요, Darren님                      │  ← 30px extrabold
│ 당직 잘 보내고 계세요?                     │  ← 시간대 인지 (16px)
│ 흉통부터 빠르게 볼까요?                    │  ← 행동 유도 (14px tertiary)
│                                          │
│ ┌──────────────────────────────────────┐│
│ │ 🔍 어떤 환자를 보고 계세요?      🎤   ││ ← 검색 버튼 (white + sm shadow + accent mic)
│ └──────────────────────────────────────┘│
│                                          │
│ 빠른 진입                                 │
│ ┌──────┬──────┬──────┬──────┐           │
│ │  🩺  │  💊  │  📊  │  🩻  │           │ ← 4-icon grid (white card + sm shadow)
│ │ 증상  │약+보험│ 점수 │ 과별  │           │   emoji 32px, 라벨 12px bold
│ │호흡곤란│ EDI │Wells│ 심장  │           │   sub 11px tertiary
│ └──────┴──────┴──────┴──────┘           │
│                                          │
│ 어제 보던 카드                  3분 분량   │
│ ┌──────────────────────────────────────┐│
│ │ ● CLASS I 권고  대한심장학회 2024     ││ ← rec.classI badge w/ /10 bg
│ │                                       ││
│ │ STEMI 응급실 도착 즉시 처치           ││ ← 20px bold
│ │ Aspirin 162-325mg · P2Y12 · ...       ││ ← 14px secondary
│ │ ────────────────────                  ││ ← divider
│ │ 🕐검수 04-15 · 👁142명     [이어보기→]││ ← accent.50 pill CTA
│ └──────────────────────────────────────┘│
│                                          │
│ ✨ 이번 주 인턴이 많이 본          더보기 │  ← accent-600 더보기
│ ┌──────────────────────────────────────┐│
│ │ 1 STEMI 재관류 결정          👁142   ││ ← rank accent-600 extrabold
│ │   ESC 2023 · Class I                 ││
│ │ 2 흉통 환자 초기 평가         👁98   ││
│ │ 3 qSOFA · 패혈증 선별         👁76   ││
│ │ 4 Wells score · DVT           👁64   ││
│ └──────────────────────────────────────┘│
│                                          │
│ ┌──────────────────────────────────────┐│  ← Hero (Toss 잔액 카드 패턴)
│ │ 📈 이번 주 GuideOne                   ││    bg-accent-500 (#10B981)
│ │ 꾸준히 쓰고 계세요. 다음 주도 가요.    ││    decorative blob 2개
│ │                                       ││
│ │  23        8         2                ││ ← 30px extrabold tabular-nums
│ │ 검색    즐겨찾기   점수계산           ││ ← accent.50 텍스트
│ └──────────────────────────────────────┘│
│                                          │
│ ─────────────────────────────────────── │
│ 교육·참고용 · 진료 판단은 의료진의 책임   │ ← sticky footer (white/95 + border)
└─────────────────────────────────────────┘
[하단 탭]  🏠 홈   🔍 검색   📊 점수   ⭐ 즐겨찾기   👤 내 정보
```

### 6.2 Card detail (`/cards/[id]`)

```
┌─────────────────────────────────────────┐
│ ←  STEMI 진단                    🔖 ⋯   │
├─────────────────────────────────────────┤
│ 대한심장학회 STEMI 가이드라인 2024        │
│ 심혈관 · 심근경색                         │
│ 검수 2026-04-15 · Reviewer: Dr. ___       │
│ [한국어] [English]                        │
├─────────────────────────────────────────┤
│ Class I  ✓  진단 기준                    │
├─────────────────────────────────────────┤
│ • 30분 이상 지속되는 흉통                  │
│ • ST elevation ≥ 1 mm in 2 contiguous   │
│   leads (V2-V3 ≥ 2 mm 남, ≥ 1.5 mm 여)   │
│ • 또는 새로 발생한 LBBB                    │
├─────────────────────────────────────────┤
│ Class I  ✓  치료 알고리즘                 │
├─────────────────────────────────────────┤
│ Step 1. 응급실 도착 즉시                   │
│   • Aspirin 162-325 mg loading           │
│   • P2Y12 inhibitor (ticagrelor or       │
│     clopidogrel) loading                 │
│   • Anticoagulation (UFH or enoxaparin)  │
│ ↓                                         │
│ Step 2. 재관류 결정 (12시간 이내)          │
│   ├─ Primary PCI 가능 (90분 이내) → PCI  │
│   └─ 불가 (수송 120분+) → Fibrinolytic   │
│ ↓                                         │
│ Step 3. 재관류 후                          │
│   • DAPT 12개월                           │
│   • 베타차단제·ACEi/ARB·스타틴             │
├─────────────────────────────────────────┤
│ 약 (탭하면 보험 카드)                       │
├─────────────────────────────────────────┤
│ • Aspirin 162-325 mg     [급여 30%]      │
│ • Ticagrelor 180 mg      [급여 30%]      │
│ • Clopidogrel 600 mg     [급여 30%]      │
│ • Enoxaparin 1 mg/kg     [급여 20%]      │
├─────────────────────────────────────────┤
│ 관련 점수                                  │
├─────────────────────────────────────────┤
│ • TIMI Risk Score (STEMI) →               │
│ • GRACE Score →                           │
│ • Killip class →                          │
├─────────────────────────────────────────┤
│ 출처                                       │
│ • 대한심장학회 STEMI 진료지침 2024          │
│ • 보건복지부 고시 제2024-XXX호             │
│ • ESC STEMI Guideline 2023 (참조)         │
├─────────────────────────────────────────┤
│ ⚠ 본 정보는 학회 가이드라인 인용·요약이며, │
│ 진료 판단은 의료진의 책임입니다.            │
└─────────────────────────────────────────┘
```

### 6.3 Insurance card (`/insurance/[code]`)

```
┌─────────────────────────────────────────┐
│ ←  Primary PCI                   🔖 ⋯   │
├─────────────────────────────────────────┤
│ EDI 코드 : M6571                          │
│ 행위명 : 관상동맥성형술 - 1혈관             │
│ 검수 2026-03-30                           │
├─────────────────────────────────────────┤
│ 급여  ✓  자기부담률                        │
├─────────────────────────────────────────┤
│ 외래 30% · 입원 20% · 산정특례 5%          │
├─────────────────────────────────────────┤
│ 인정기준 (HIRA 고시)                        │
├─────────────────────────────────────────┤
│ • 발병 12시간 이내 STEMI                   │
│ • 12시간 이후라도 ongoing ischemia 시 인정 │
│ • 다혈관 PCI 는 별도 코드 (M6572~)         │
├─────────────────────────────────────────┤
│ 출처                                       │
│ • 보건복지부 고시 제2024-XXX호              │
│ • 마지막 갱신 2026-03-30                   │
├─────────────────────────────────────────┤
│ ⚠ 참고용. 정확한 처리는 원무과 / 심평원 확인 │
└─────────────────────────────────────────┘
```

### 6.4 Search results

```
┌─────────────────────────────────────────┐
│ ← [STEMI                          ✕] 🔍│
├─────────────────────────────────────────┤
│ 학회: [전체] [심장] [내과] · 연도: [전체] │ <- 필터 row (가로 스크롤)
├─────────────────────────────────────────┤
│ 23 건                                     │
│                                          │
│ ┌──────────────────────────────────────┐│
│ │ Class I ✓                             ││
│ │ STEMI 진단 기준                        ││
│ │ 대한심장학회 2024 · 진단                ││
│ │ "30분 이상 지속되는 흉통, ST elevation"││
│ │ 검수 2026-04-15                        ││
│ └──────────────────────────────────────┘│
│ ┌──────────────────────────────────────┐│
│ │ Class I ✓                             ││
│ │ STEMI 재관류 치료                      ││
│ │ ESC 2023 · 치료                        ││
│ │ "Primary PCI 12시간 이내, fibrino..." ││
│ │ 검수 2026-04-12                        ││
│ └──────────────────────────────────────┘│
│ ┌──────────────────────────────────────┐│
│ │ 급여 ✓                                ││
│ │ Primary PCI 보험 (M6571)              ││
│ │ 자기부담 30% (외래) / 20% (입원)       ││
│ │ 검수 2026-03-30                        ││
│ └──────────────────────────────────────┘│
└─────────────────────────────────────────┘
```

### 6.5 Score detail

```
┌─────────────────────────────────────────┐
│ ←  Wells Score (DVT)            🔖     │
├─────────────────────────────────────────┤
│ 활동성 암                                  │
│ ○ 없음     ● 있음 (+1)                   │
│ ─────────────────────────────────────── │
│ 마비·부동                                  │
│ ● 없음     ○ 있음 (+1)                   │
│ ─────────────────────────────────────── │
│ 최근 부동 / 수술 (4주 내)                   │
│ ○ 없음     ● 있음 (+1)                   │
│ ─────────────────────────────────────── │
│ ... (전체 9개 항목)                         │
├─────────────────────────────────────────┤
│ 총 점수 :  3 점                            │
│                                          │
│ 해석                                       │
│ • 0점 이하: 낮음 (5%)                      │
│ • 1-2점: 중간 (17%)                        │
│ • 3점 이상: 높음 (53%)  ← 현재             │
│                                          │
│ 권고                                       │
│ → D-dimer 또는 Doppler US                  │
│ → 관련 가이드라인 보기 (Wells/AHA DVT 2020)│
├─────────────────────────────────────────┤
│ ⚠ 교육·참고용. 진료 판단은 의료진 책임.     │
└─────────────────────────────────────────┘
```

### 6.6 Onboarding (의료 면책)

```
┌─────────────────────────────────────────┐
│            ◆ GuideOne                    │
│                                          │
│         시작하기 전에                      │
│                                          │
│  본 앱은 학회 가이드라인을 학습·참고용으로  │
│  요약·인용하는 도구입니다.                  │
│                                          │
│  본 앱은:                                  │
│  • 의료기기가 아닙니다                      │
│  • 진단·치료 결정 도구가 아닙니다            │
│  • 모든 진료 판단은 의료진의 책임입니다       │
│                                          │
│  사용 시 주의:                              │
│  • 환자 정보 입력 시 자동 익명화 처리되나     │
│    개인정보 입력은 권장하지 않습니다           │
│  • 가이드라인은 자주 변경됩니다.              │
│    카드 하단의 검수일 확인 필요               │
│  • 보험 정보는 참고용이며,                    │
│    정확한 처리는 원무과/심평원 확인           │
│                                          │
│  [ ] 위 내용을 이해했습니다                  │
│  [ ] Privacy Policy 에 동의합니다            │
│  [ ] Terms of Service 에 동의합니다          │
│                                          │
│         [ 동의하고 시작 ]                   │
└─────────────────────────────────────────┘
```

---

## 7. 인터랙션 패턴

### 7.1 Loading
- 검색: skeleton list (5 row)
- 카드 detail: skeleton 본문 + 섹션
- 봇 응답 대기: 채팅 typing indicator

### 7.2 Empty
- "아직 즐겨찾기가 없어요" + 일러스트 + "검색에서 ⭐ 눌러 추가하세요"
- "검색 결과 없음" + "다른 키워드로 검색해보세요" + 추천 키워드 5개

### 7.3 Error
- 네트워크: "오프라인입니다. 즐겨찾기는 볼 수 있어요" + "다시 시도"
- 서버: "잠시 후 다시 시도해주세요" + "지원 문의"
- 인증 만료: 자동 재로그인 시도 → 실패 시 로그인 화면

### 7.4 Optimistic UI
- 즐겨찾기 toggle: 즉시 반영, 실패 시 rollback + toast
- 메모 저장: 즉시 반영, 백그라운드 sync

### 7.5 Confirmations
- 계정 탈퇴: 패스워드 재입력 + "데이터 영구 삭제" 명시 + 30일 grace
- 데이터 export: 이메일로 zip 발송 안내
- 학습 카드 일괄 export: 진행률 표시

---

## 8. 접근성

- WCAG 2.2 AA + 한국 KS 표준
- 모든 인터랙티브: `accessibilityLabel`, `accessibilityRole`
- 색 대비 4.5:1 (텍스트), 3:1 (UI 요소)
- 권고 등급은 색 + 아이콘 + 텍스트 3중
- Dynamic Type / 폰트 크기 조정 -25% ~ +50%
- 다크/라이트 모드 + 고대비 모드
- VoiceOver / TalkBack 모든 화면 검수
- 키보드 외부 입력 지원 (iPad 키보드 단축)
- 모션 감소 옵션 (애니메이션 → 페이드 only)

---

## 9. 의료 면책 표준 문구

### 9.1 Footer (모든 카드 화면 하단, 12px 회색)

> 본 정보는 학회 가이드라인 인용·요약이며, 교육·참고용입니다. 진료 판단은 의료진의 책임입니다.

### 9.2 Insurance footer

> 본 정보는 HIRA 고시·학회 가이드라인 참고용이며, 정확한 보험 처리는 원무과 또는 건강보험심사평가원 확인이 필요합니다.

### 9.3 Onboarding 동의

> 본 앱은 의료기기가 아니며 진단·치료 결정 도구가 아닙니다. 모든 진료 판단은 자격 있는 의료진의 책임입니다.

---

## 10. 화면 전환 (Toss 패턴)

Expo Router 의 `Stack.Screen.options.animation` + `presentation` 조합으로 구현. 주요 매트릭스:

| From → To | animation | presentation | 이유 |
|---|---|---|---|
| Tab ↔ Tab | `none` (instant) | tab | 같은 root, 컨텍스트 즉시 전환 |
| Home → Search | `slide_from_bottom` | card | 검색은 "들어가는" 행위 (Toss 패턴). 시각적으로 "한 단계 깊이" 느낌 |
| Search/Home → Card detail | `slide_from_right` | card | iOS default. 자연스러운 detail 다이브 |
| Card → Insurance | `slide_from_right` | card | sub-detail. 부모 카드는 살짝 왼쪽으로 밀려나 "뒤에 있다" 느낌 |
| Card → Score detail | `slide_from_right` | card | 동일 |
| Profile → Auth (mock) | `slide_from_bottom` | modal | "추가 layer" — 로그인은 옵션 |
| Profile → Legal | `slide_from_bottom` | modal | brief context |
| Onboarding 첫 진입 | `fade_from_bottom` | fullScreenModal | 첫인상, 비주얼 임팩트 |
| Card → Bookmark note | bottom sheet | overlay | 비차단 — `@gorhom/bottom-sheet` (Phase 2 추가 예정) |
| Search → Filter | bottom sheet | overlay | 동일 |

### 10.1 Bottom sheet 시그니처 (Phase 2)

Toss/배민의 가장 큰 차별점. spring 으로 snap 되는 sheet:
- `damping: 22`, `stiffness: 280` (Reanimated 의 `withSpring` 기본보다 살짝 강한 snap)
- snap points: `[40%, 90%]` (정보 미리보기 + 펼침)
- 배경 backdrop: 검정 30% + 200ms fade
- pull-to-dismiss + tap-outside-to-dismiss 둘 다

### 10.2 Card detail header 의 subtle 패럴럭스 (Phase 2)

스크롤 시:
- 배지 + 학회명: 0~80px 스크롤 동안 fade out
- 카드 제목: 0~40px 동안 30px → 22px shrink, sticky
- 결과: 헤더 minimal 로 줄어들면서 본문에 집중

---

## 11. Hero element + Accent 사용 규칙

**accent (emerald) 는 화면당 최대 1~2개 자리에만**. 무분별하게 쓰면 임팩트가 깎임.

| 자리 | 화면 | 색 사용 |
|---|---|---|
| **이번 주 stats card** | Home | `bg-accent-500` 풀 채움 + 흰 텍스트 (Hero) |
| **DEMO 배지** | 모든 화면 | `bg-accent-50 + text-accent-700` (subtle) |
| **이어보기 CTA pill** | 어제 보던 카드 | `bg-accent-50 + text-accent-700` |
| **Peer trending rank 숫자** | Home | `text-accent-600` |
| **검색 mic icon** | 검색바 | `text-accent-500` |
| **"곧 추가돼요" 활성 상태 dot** | Explore | `bg-accent-500` |
| **Score 결과 "high/medium/low" 색** | Score detail | rec.* 사용 (accent 아님) |
| **Class I 배지** | Card detail | `rec-classI` (accent 아님) |
| **급여 배지** | Insurance | `ins-covered` (accent 아님) |

**규칙 요약**:
- accent = "지금 살아있고 사용자가 행동할 수 있다" 의 시각적 신호
- brand teal = "권위·검수·출처" 의 시각적 신호
- rec.* / ins.* = 의학적·보험적 의미. accent 와 절대 혼용 X

---

## 12. 컴포넌트 light 톤 매핑 (대표)

| Component | 변경 |
|---|---|
| **Card 일반** | `bg-white border border-bg-tertiary shadow-sm rounded-2xl` |
| **Card Hero (stats)** | `bg-accent-500 rounded-3xl + decorative blob` |
| **Card 인용 (왜 만들었나)** | `bg-brand-500 rounded-3xl + decorative blob` |
| **Section bg** | `bg-bg-primary` (= white) — section 자체엔 bg X, 카드만 bg |
| **List row (peer trending)** | `divide-y border-bg-tertiary inside white card` |
| **Pill / Badge** | accent: `bg-accent-50 text-accent-700`, brand: `bg-brand-50 text-brand-700` |
| **Sticky footer** | `bg-white/95 border-t border-bg-tertiary` |
| **Disabled / placeholder** | `bg-bg-secondary text-fg-tertiary` |
| **Active (pressed)** | 카드 → `active:bg-bg-secondary`, accent → `active:opacity-90` |

---

## 13. v2 화면 (참고)

- 노하우 댓글 / 평판 (Phase 3)
- 의국 비공개 채널 (Phase 4)
- 영상·논문 라이브러리 (Phase 2)
- 자연어 케이스 매칭 (v2.5+, SaMD 자문 후)
- 연구 갭 시각화 (v2)
- 환자 segment (v3)
