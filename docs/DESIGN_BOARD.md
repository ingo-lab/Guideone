# GuideOne — Community Detail 디자인 명세 (DESIGN_BOARD.md)

> **대상**: `community/index.tsx`, `community/[id].tsx`, `community/compose.tsx`
> **Round**: 30 기준 코드 점검 → 디자인 갭 정의
> **작성**: ui-ux-designer, 2026-05-01

---

## 0. 현재 상태 갭 요약

Round 30 코드를 점검한 결과 다음 네 가지 시각 구분이 누락되어 있다.

| 갭 | 현재 | 목표 |
|---|---|---|
| G-1 detail 헤더 | note·board 동일 "노하우 상세" | 종류별 헤더 레이블·배경 분리 |
| G-2 본문 layout | body 텍스트 단일 블록 | board 는 제목 H1 + 본문 단락 구조 |
| G-3 visibility 표기 | detail 화면에 없음 | 헤더 메타 행에 pill 노출 |
| G-4 list row 구분 | note·board 동일 row | board row 에 제목 텍스트 + 아이콘 차별 |

---

## 1. 디자인 토큰 결정 (기존 토큰 위에 커뮤니티 전용 추가)

기존 `DESIGN.md §6` 토큰을 그대로 사용. 커뮤니티 전용 추가만 아래에 기록.

### 1.1 postType 색 계열

```
note  → bg-amber-50  / border-amber-200  / text-amber-800   (기존 KIND_META.tip 와 같은 warm amber 계)
board → bg-indigo-50 / border-indigo-200 / text-indigo-800  (신규 — note 와 hue 분리)
```

- note 는 "의국 노하우" 맥락 — 따뜻한 amber 계로 실무·경험 연상.
- board 는 "자유 게시판" 맥락 — indigo 계로 토론·질문 연상. (에브리타임 게시판 연상색 계열이기도 하다.)
- 두 계열 모두 white 배경 위 WCAG AA 통과: amber-800 (#92400E) 4.7:1, indigo-800 (#3730A3) 8.1:1.

### 1.2 visibility pill 색 계열

```
hospital (같은 병원만) → bg-brand-50 / border-brand-200 / text-brand-700
public   (전체 공개)   → bg-bg-secondary / border-bg-tertiary / text-fg-secondary
```

- hospital 은 브랜드 teal 계 — "권위·검수·신뢰" 가 아닌 "제한된 신뢰 공간" 의미로 재사용.
  이는 기존 compose 화면에서 이미 `bg-brand-50 border-brand-200` 로 쓰고 있으므로 일관성 확보.
- public 은 중립 회색 — 특별한 제한 없음 = 색 강조 없음.

---

## 2. List Row 차별 (community/index.tsx)

### 2.1 현재 row 구조 (note·board 동일)

```
[ kindBadge ] · [ catLabel ] · [ segment · dept ]
bodyKo (4줄 truncate)
▲ upvotes   hospitalAlias              >
```

### 2.2 목표 row 구조

#### note row (변경 최소)

```
┌─────────────────────────────────────────────┐
│ [💡 노하우] · [🏫 대학병원] · R3 · 순환기     │  ← 기존 메타 행 유지
│                                              │
│  실제 D2B 90분 맞추려면 ER 도착 즉시…        │  ← body 4줄 truncate
│                                              │
│ ▲ 42   서울 대학병원              🔗 카드 >  │  ← 우하단: 연관 링크 아이콘 추가
└─────────────────────────────────────────────┘
```

변경점: 우하단에 연관 카드/가이드라인 링크 여부를 `🔗` 아이콘 (14px, fg-tertiary) 으로 표시.
링크 없으면 아이콘 없음. chevron-right 는 유지.

#### board row (신규 구조)

```
┌─────────────────────────────────────────────┐
│ [■ 게시판] · [🏫 대학병원] · R3 · 순환기     │  ← kindBadge 를 board 배지로 교체
│                                              │
│  [제목 있을 때]                               │
│  제목 텍스트 — text-fg-primary text-sm       │  ← 제목 한 줄 (bold, 16px)
│  font-extrabold 1줄 truncate                 │
│  본문 2줄 truncate — text-fg-secondary       │  ← 본문은 secondary 색, 2줄만
│                                              │
│  [제목 없을 때]                               │
│  본문 4줄 truncate — text-fg-primary         │  ← note 와 동일 (제목 부재 폴백)
│                                              │
│ ▲ 12   서울 대학병원                        > │
└─────────────────────────────────────────────┘
```

board kindBadge 스펙:
- 라벨: "게시판"
- 아이콘: `AlignLeft` (lucide, 10px)
- tone 클래스: `bg-indigo-50 text-indigo-800`
- 기존 KIND_META 에 `board` 항목 추가하거나 postType 분기로 처리

### 2.3 note vs board row 시각 차이표

| 요소 | note | board |
|---|---|---|
| kindBadge 배경 | KIND_META 별 (amber/rose/blue/violet) | bg-indigo-50 항상 고정 |
| 제목 표시 | 없음 | 있으면 H 텍스트 (extrabold) + 본문 2줄 |
| 본문 truncate | 4줄 | 제목 있으면 2줄, 없으면 4줄 |
| 연관 링크 아이콘 | cardId/guidelineId 있으면 🔗 표시 | 없음 |
| 우하단 열 | 🔗 + > | > |

---

## 3. Detail 화면 차별 (community/[id].tsx)

### 3.1 헤더 섹션

현재 헤더는 종류 무관하게 `"노하우 상세"` 고정 텍스트를 보여준다.

#### note detail 헤더

```
┌─────────────────────────────────────────────┐
│ ← [노하우 상세]                              │  ← 제목: "노하우 상세"
│                                              │
│ [💡 노하우] · [🏫 대학병원] · R3 · 순환기   │  ← 메타 행 (기존 유지)
│ [🏥 같은 병원만]  또는  [🌐 전체 공개]       │  ← visibility pill (신규)
└─────────────────────────────────────────────┘
```

#### board detail 헤더

```
┌─────────────────────────────────────────────┐
│ ← [게시판]                      indigo 라벨  │  ← 제목: "게시판" (배경 없음, 색만)
│                                              │
│ [■ 게시판] · [🏫 대학병원] · R3 · 순환기     │  ← 메타 행
│ [🏥 같은 병원만]  또는  [🌐 전체 공개]       │  ← visibility pill
│                                              │
│ ┌──────────────────────────────────────────┐│  ← 제목 있을 때 — 별도 블록
│ │ AECOPD 야간 당직 프로토콜 공유            ││  ← text-2xl font-extrabold
│ └──────────────────────────────────────────┘│  ← bg-indigo-50, rounded-xl, px-4 py-3
└─────────────────────────────────────────────┘
```

#### visibility pill 스펙

```
hospital: 🏥 같은 병원만
  → bg-brand-50 border border-brand-200 rounded-full px-2.5 py-0.5
  → text-brand-700 text-2xs font-extrabold

public: 🌐 전체 공개
  → bg-bg-secondary border border-bg-tertiary rounded-full px-2.5 py-0.5
  → text-fg-secondary text-2xs font-bold
```

seed 데이터 (COMMUNITY_NOTES) 는 visibility 필드가 없다. 폴백: `visibility === undefined` 는 `public` 으로 렌더.

### 3.2 본문 블록

#### note 본문 (기존과 동일 — 변경 X)

```
text-fg-primary text-base leading-7
단일 텍스트 블록
```

#### board 본문

board 는 "제목 + 본문" 구조이므로 세로 계층을 분리한다.

```
[제목 있을 때]

헤더에서 이미 제목 블록을 렌더했으므로 본문 영역은:
  text-fg-primary text-base leading-7
  단락 사이 mt-4 간격 (향후 줄바꿈 지원)

[제목 없을 때]

note 와 동일한 단일 텍스트 블록
헤더에 제목 블록 없이 메타 행만 표시
```

#### 본문 레이아웃 wireframe (board, 제목 있음)

```
┌─────────────────────────────────────────────┐
│ ← [게시판]                                   │
├─────────────────────────────────────────────┤
│ [■ 게시판] · [🏫 대학병원] · R3 · 순환기     │
│ [🏥 같은 병원만]                             │
│                                              │
│ ┌──────────────────────────────────────────┐│
│ │ AECOPD 야간 당직 프로토콜 공유            ││  ← 제목 (indigo-50 bg)
│ └──────────────────────────────────────────┘│
│                                              │
│ BiPAP 적응증 vs 금기사항 정리해봤습니다.     │  ← 본문 시작
│ 저희 ICU 에서 쓰는 기준은 다음과 같습니다.  │
│ ...                                          │
│                                              │
│   ▲ 7                                        │
├─────────────────────────────────────────────┤
│ 댓글 3                                       │  ← 기존 thread 그대로
│ ...                                          │
└─────────────────────────────────────────────┘
```

#### 본문 레이아웃 wireframe (note, 기존 유지)

```
┌─────────────────────────────────────────────┐
│ ← [노하우 상세]                              │
├─────────────────────────────────────────────┤
│ [💡 노하우] · [🏫 대학병원] · R3 · 순환기   │
│ [🌐 전체 공개]                               │
│                                              │
│ 실제 D2B 90분 맞추려면 ER 도착 즉시          │  ← 단일 본문 블록
│ cath lab 콜이 핵심. STEMI alert 띄우고       │
│ ...                                          │
│                                              │
│   ▲ 42   서울 대학병원                       │
│                                              │
│ 🔗 연관 카드 보기                       >    │  ← 기존 유지
├─────────────────────────────────────────────┤
│ 댓글 2                                       │
└─────────────────────────────────────────────┘
```

---

## 4. 댓글 Thread

댓글 영역은 두 종류 모두 동일하게 유지. 변경 없음.

현재 구현 (top-level + 1단 child indent) 은 한국 의사 커뮤니티 스케일에서 충분하다.
에브리타임·디스코드 패턴과 비교하면 depth 1 제한이 오히려 단순성 강점.

---

## 5. Compose 화면 — 제목 필드 가시성 개선

현재 `compose.tsx` 는 `postType === 'board'` 일 때 제목 입력 필드를 보여주지만,
사용자가 postType 을 전환할 때 제목 필드가 어디 있는지 파악하기 어렵다.

### 개선안 (코드 변경 X, 레이아웃 의도 기술)

board 선택 직후 제목 입력란이 화면 위쪽에 즉시 보여야 한다.
현재 순서: postType toggle → title input → visibility → kind → ...

권장 순서:
```
1. postType toggle  (note / board)
2. [board 선택시] title input  ← 바로 아래로 올려서 "board = 제목+본문" 연관성 명시
3. visibility
4. kind (note 전용 — board 에서는 숨김 or 단순화)
5. hospitalCategory
6. department
7. body
```

board 에서는 kind 선택이 의미가 약하다 (노하우·주의·사례·프로토콜 분류는 note 맥락). board 에서는 kind 섹션을 숨기거나 "일반" 단일값으로 고정 권장.

---

## 6. 에브리타임 / 디스코드 패턴 → 한국 임상의 컨텍스트 적용

### 6.1 에브리타임에서 가져올 패턴

| 에브리타임 패턴 | GuideOne 적용 |
|---|---|
| 게시판별 색 구분 헤더 | note=amber, board=indigo 배지 + detail 헤더 tint |
| 제목 굵게 + 본문 짧게 list | board row: extrabold 제목 + secondary 본문 2줄 |
| 익명 handle 표시 위치 | 댓글 authorHandle — brand-700 (기존 유지) |
| 인기글 뱃지 (인기) | upvote 높은 항목에 "인기" pill 추가 고려 (현재 없음) |

GuideOne 에서 에브리타임과 다른 점: 의대생 SNS 느낌이 아니라 **현직 의사의 임상 기록** 이어야 한다. 따라서 에브리타임의 가벼운 톤보다 UpToDate 의 밀도와 Toss 의 간결함 사이를 잡는다.

### 6.2 디스코드 포럼 채널에서 가져올 패턴

| 디스코드 포럼 | GuideOne 적용 |
|---|---|
| Thread 제목이 List 의 primary 텍스트 | board list row 에서 제목 extrabold 처리 |
| 태그 칩 (eg. #question #answered) | kind badge 가 이미 유사 역할 수행 — 추가 불필요 |
| 답글 카운트 list 노출 | list row 우측에 댓글 수 표시 추가 고려 |
| Solved / unsolved 상태 | 임상 컨텍스트에서는 "해결됨" 개념이 맞지 않음 — X |

### 6.3 한국 임상의 컨텍스트에서 유지해야 할 차별점

1. **연관 카드/가이드라인 deep link** — 에브리타임/디스코드 에는 없다. GuideOne 의 핵심 차별화. note detail 의 `🔗 연관 카드 보기` 블록은 반드시 유지.

2. **병원 카테고리 필터** — 에브리타임은 학교별, 디스코드는 채널별. GuideOne 은 병원 카테고리 (대학/종합/권역응급/전문) 기준 — 동일 조건 전공의끼리 공감하는 경험 공유가 핵심.

3. **segment (직역) 표시** — R1/R2/R3/Fellow/전문의 구분이 신뢰 신호. "전문의가 쓴 노하우" vs "R1 이 쓴 노하우" 는 독자 판단에 영향. 숨기지 않는다.

4. **익명 handle 유지** — 이름 실명 X. 직역+익명 조합이 신뢰와 편안한 공유 사이 균형.

5. **면책 footer 항상 표시** — 에브리타임/디스코드 에는 없지만 GuideOne 은 의료 맥락. 의국 노하우가 "교육·참고용"임을 명시.

---

## 7. 상태별 처리 (Empty / Loading / Error)

### 7.1 board feed empty

```
[AlignLeft 24px, fg-tertiary]
자유 게시판 글이 아직 없어요.
첫 글을 작성해보세요.
[+ 새 글 쓰기]  ← FAB 과 동일 액션
```

### 7.2 board detail not found

현재 not found: "노트 없음" 텍스트만. board/note 공통.

```
note not found → "노하우를 찾을 수 없어요."
board not found → "게시글을 찾을 수 없어요."
+ "목록으로 돌아가기"
```

### 7.3 visibility 표기 — seed 데이터 폴백

seed `COMMUNITY_NOTES` 에는 `visibility` 필드가 없다. `UserPost` 인터페이스에는 optional.

폴백 규칙:
- `visibility === undefined` → `'public'` 으로 취급
- `'public'` → "🌐 전체 공개" pill
- `'hospital'` → "🏥 같은 병원만" pill

---

## 8. 접근성 체크포인트 (커뮤니티 신규 요소)

| 요소 | 요구사항 |
|---|---|
| postType 배지 (board) | `accessibilityLabel="게시판 게시물"` |
| visibility pill | `accessibilityLabel="공개 범위: 같은 병원만"` or `"전체 공개"` |
| board 제목 블록 | `accessibilityRole="header"` |
| note/board feed toggle | `accessibilityRole="tab"` + `accessibilityState={{ selected: active }}` |
| 연관 링크 row | `accessibilityLabel="연관 카드 보기"` (기존 이미 있음, 확인) |

---

## 9. 구현 우선순위

| 우선순위 | 항목 | 영향 |
|---|---|---|
| P0 | visibility pill — detail 헤더 메타 행에 추가 | 현재 전혀 노출 없음, 사용자가 공개 범위 모름 |
| P0 | board row 제목 표시 | 제목 있는 게시물이 list 에서 note 와 동일하게 보임 |
| P1 | board detail 헤더 분리 + 제목 블록 | "게시판" 맥락 전달 |
| P1 | note row 연관 링크 🔗 아이콘 | 노하우의 핵심 가치 (카드 deep link) 가시성 |
| P2 | board kind 필드 숨김/고정 | compose UX 개선, 현재는 board 에도 kind 선택 필요 |
| P2 | empty state board 전용 텍스트 | 현재 "노하우가 없어요" 로 통일됨 |

---

> **면책**: 이 문서는 디자인 명세이며 코드를 포함하지 않습니다. 구현 전 code-reviewer + clinical-validator 확인 필요.
