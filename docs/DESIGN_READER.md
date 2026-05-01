# GuideOne — Guideline Reader UX Design
# docs/DESIGN_READER.md  (v1, 2026-05-01)

> Scope: 가이드라인 detail 화면 안의 reader 영역 (GuidelineReader.tsx + GuidelineAssets.tsx).
> 대상 플랫폼: 모바일 우선 (375 px) + 데스크톱 Tauri 예정 (1024 px+).
> 코드 X. Wireframe + interaction spec only.

---

## 0. 현재 구조 진단

현재 reader는 세 가지 렌더 전략을 가진다.

| 상태 | 트리거 | 현재 처리 |
|---|---|---|
| `body` (Tier 1 추출본) | 61개 PDF-extracted | 섹션 accordion |
| `pending` | 270개 stub | iframe + external CTA |
| `forbidden` (Tier 2/3) | 학회 x-frame deny | external CTA only |

**진단한 문제 3개:**

1. **토글 없음** — 추출본과 원본 PDF 사이를 오갈 방법이 없다. 추출 노이즈(저자명 헤딩)를 만난 사용자가 원본을 보고 싶어도 버튼이 없다.
2. **검색 없음** — 긴 가이드라인에서 "metformin" 찾으려면 섹션을 하나씩 열어야 한다.
3. **Noisy body 에 대한 fallback 없음** — 추출 품질 낮은 경우와 높은 경우를 같은 UI 로 처리해서 신뢰도 신호가 없다.

---

## 1. View-Mode 토글 (추출본 ↔ 원본)

### 1.1 위치: Header Bar 우측 Segmented Control

```
┌────────────────────────────────────────────────┐
│  [BookOpen 14px]  본문 발췌    ← BodyHeader 영역 │
│  출판사명 · 학회 URL 요약 (1줄)                   │
│                                                  │
│                         [발췌본 | 원본] ← 토글   │
└────────────────────────────────────────────────┘
```

- Segmented control: 두 세그먼트 `발췌본` / `원본 PDF`
- 기본값: `발췌본` (현재 동작 그대로)
- `원본 PDF` 클릭 시: 아래 섹션 accordion 대신 IframeFallback 컴포넌트 렌더
- 토글 상태는 해당 guideline ID 에만 적용 (다른 가이드라인 열면 항상 `발췌본` 기본값 복귀)

**Segmented Control 스타일 (NativeWind)**

```
배경: bg-bg-secondary (gray-100)
활성 세그먼트: bg-white border border-bg-tertiary rounded-lg shadow-sm
텍스트: text-2xs font-extrabold
비활성: text-fg-tertiary
높이: h-7  패딩: px-3
아이콘 없음 (텍스트만 — 좁은 폭 대응)
```

### 1.2 원본 토글 시 렌더 동작

```
[원본 PDF] 세그먼트 활성
  ↓
official_url 이 있는 경우:
  - 웹: iframe (현재 IframeFallback 로직 그대로)
  - 네이티브: Pressable CTA 타일 (현재 그대로)
  
official_url 이 없는 경우:
  - "원문 URL 정보 없음" empty state 표시
  - fallbackUrl (detail screen 에서 props로 내려온) 로 외부 열기 버튼만 표시
```

### 1.3 노이즈 자동 강제 — Quality Gate

추출 품질이 낮을 때 사용자가 직접 발견하기 전에 앱이 먼저 알려야 한다.

**강제 조건 (backend 에서 quality_score 또는 frontend 에서 heuristic):**

```
조건 A: sections.length <= 1 이고 body._status === 'poc-stub'
조건 B: 모든 heading 이 15자 이하 AND 단어가 2개 이하 (저자명 패턴)
조건 C: sections.length >= 1 이고 모든 paragraphs 합산 글자 수 < 200
```

위 조건 중 하나라도 충족 시:
- 기본값을 `원본 PDF` 로 변경 (발췌본이 아니라)
- BodyHeader 에 아래 배너 추가:

```
┌─────────────────────────────────────────────────┐
│ [AlertTriangle amber] 추출 품질이 낮아 원본을     │
│ 먼저 표시합니다.  발췌본 보기 →                   │
└─────────────────────────────────────────────────┘
```

- 배너의 "발췌본 보기 →" 탭 시 토글을 `발췌본` 으로 전환 (사용자 선택 존중)

---

## 2. 본문 검색

### 2.1 위치: TOC 헤더 아래 Sticky Search Bar

Sticky = 해당 reader 컴포넌트 내부에서 sticky. 탭 바나 전체 화면 sticky 아님.

```
┌────────────────────────────────────────────────┐
│  [List 12px] 목차 · 8 섹션      [모두 펴기]      │  ← 기존 TOC 헤더 (유지)
├────────────────────────────────────────────────┤
│  [Search 14px]  섹션 검색...          [×]       │  ← 검색 바 (신규)
└────────────────────────────────────────────────┘
```

- 검색 바는 긴 가이드라인 (≥4 섹션) 에서만 표시
- 짧은 가이드라인 (< 4 섹션) 은 불필요 — 표시 안 함
- `[×]` 버튼: 검색어 clear + 모든 섹션 원래 상태 복귀
- 플레이스홀더: `섹션 제목·내용 검색`

### 2.2 검색 동작

**필터 방식 (scroll-to 보다 단순하고 모바일 친화적):**

```
입력값: "혈전"
→ heading 또는 paragraphs 에 "혈전" 포함된 섹션만 표시
→ 매칭 없는 섹션: 목록에서 사라짐 (DOM 에서 제거가 아니라 height:0 애니메이션)
→ 매칭 결과 0: empty state 표시 (아래 참조)
```

**하이라이트:**

```
heading 매칭: 텍스트에 bg-accent-100 highlight span
paragraph 매칭: 매칭 단어에 bg-yellow-100 rounded highlight
→ 대소문자 무시, 한글 자모 단위 아님 (어절 단위 포함 매칭)
```

**결과 카운터:**

TOC 헤더 옆 텍스트 업데이트:
```
기존: 목차 · 8 섹션
검색 중: 목차 · 3 / 8 섹션 매칭
```

**검색 결과 0 Empty State:**

```
┌────────────────────────────────────────────────┐
│         [Search 24px, fg-tertiary]              │
│     "혈전" 에 해당하는 섹션이 없어요              │
│                                                  │
│     [발췌본에서 못 찾으셨나요?                    │
│      원본 PDF 에서 직접 검색해보세요  →]          │
│                        ← 원본 PDF 토글 연계      │
└────────────────────────────────────────────────┘
```

### 2.3 검색 성능 제약

- 검색은 **클라이언트 사이드** 전용 (이미 로드된 body.sections 대상)
- debounce: 150 ms
- 외부 API 호출 없음 — 가이드라인 body 는 이미 메모리에 있음

---

## 3. Noisy Body Fallback 디자인

### 3.1 Quality Gate 시각화 (poc-stub 배지 확장)

현재 `poc-stub` 배지는 BodyHeader 오른쪽에 작은 amber 텍스트로만 있다. 이것이 "이 내용은 추출 오류가 있을 수 있음" 을 충분히 전달하지 못한다.

**개선: 품질 등급 배지**

```
추출 품질 등급 (backend 에서 quality_score 0–1 이나 frontend heuristic):

HIGH (≥ 0.8) : 배지 없음 (기본)
MED  (0.4–0.8): [BETA] amber 배지 (현재 poc-stub 그대로)
LOW  (< 0.4) : [검토 필요] red 배지 + 원본 강제 (섹션 1.3)
```

LOW 등급 배너 (섹션 1.3 배너 확장):

```
┌─────────────────────────────────────────────────┐
│ [AlertTriangle red]  발췌본 품질이 낮습니다        │
│ 저자명·참고문헌이 제목으로 잡혀 있을 수 있어요.    │
│                                                  │
│ [원본 PDF 보기]   or   [발췌본 그대로 보기]        │
└─────────────────────────────────────────────────┘
```

- 두 버튼 모두 배너를 닫고 해당 모드로 전환
- "발췌본 그대로 보기" 선택 시 이후 해당 가이드라인에서는 배너 재표시 안 함 (AsyncStorage preference)

### 3.2 Heading 노이즈 시각 힌트

추출 헤딩이 저자명·citation 패턴으로 의심될 때 (예: "Kim JH", "2023;45(2):123", "et al."):

- 해당 섹션 번호 앞에 `[?]` 아이콘 (HelpCircle 12px, amber) 표시
- tooltip/long-press: "이 제목은 자동 추출 오류일 수 있습니다"
- 임상 내용이 아닌 섹션을 "숨기기" 버튼은 Phase 2 로 미룸 (복잡도 대비 효과 불확실)

---

## 4. 레이아웃 — 모바일 + 데스크톱

### 4.1 모바일 (375 px, 기본)

```
┌──────────────────── 375 px ────────────────────┐
│  ← [뒤로]    가이드라인 제목 (1줄, 축약)   [공유]  │  ← NavigationBar
│──────────────────────────────────────────────── │
│  [메타 정보 헤더] 분과 배지 · 출판연도 · 학회명   │
│──────────────────────────────────────────────── │
│  [BodyHeader]  본문 발췌   [발췌본 | 원본 PDF]   │  ← 토글 우측 배치
│  출판사명 · URL 요약                              │
│  [BETA] 또는 [검토 필요] 배지                     │
│──────────────────────────────────────────────── │
│  [TOC 헤더]  목차 · 8섹션 매칭   [모두 펴기]      │
│  [Search] 섹션 검색...                    [×]   │  ← 검색바 (≥4섹션 시)
│──────────────────────────────────────────────── │
│  섹션 1 — STEMI 진단 기준                 [v]   │
│  ── 내용 펼침 ──                                 │
│  혈전 이 발생한 경우...  highlight                │
│──────────────────────────────────────────────── │
│  섹션 2 — 재관류 치료 전략                [>]   │
│──────────────────────────────────────────────── │
│  ...                                            │
│──────────────────────────────────────────────── │
│  [관련 자료] PDF 2개 · 알고리즘 1개              │  ← GuidelineAssets (유지)
│──────────────────────────────────────────────── │
│  [원문 페이지 열기 →]                            │  ← 기존 external CTA (유지)
│──────────────────────────────────────────────── │
│  교육·참고용 · 진료 판단은 의료진 책임            │  ← 면책 (F120/F121, 항상 표시)
└────────────────────────────────────────────────┘
```

**모바일 특이 사항:**

- 토글 텍스트: `발췌본` / `원본` (공간 절약, PDF 단어 생략)
- 검색 바: 키보드 올라올 때 reader 스크롤 영역이 줄어드는 것은 OS 기본 동작 활용
- iframe (원본 모드): 높이 고정 560 px → 내부 스크롤 가능 (현재 구현 그대로)

### 4.2 데스크톱 Tauri (1024 px+)

```
┌───────────── 1024 px+ ───────────────────────────────────────────────────┐
│ [NavBar / Sidebar] ← DESIGN.md v1 섹션 6 참조, reader 와 무관           │
├─────────────── 320 px TOC Panel ──┬──────── 메인 콘텐츠 영역 ───────────┤
│                                    │                                      │
│  [BodyHeader]                      │  섹션 1 — STEMI 진단 기준            │
│  본문 발췌  [발췌본 | 원본 PDF]     │  내용 내용...                        │
│  ────────────                      │                                      │
│  [Search] 검색...         [×]      │  섹션 2 — 재관류 치료 전략           │
│  ────────────                      │  내용 내용...                        │
│  01  STEMI 진단 기준      [v]      │                                      │
│  02  재관류 치료 전략     [>]      │  섹션 3...                           │
│  03  약물 치료            [>]      │                                      │
│  04  PCI 시술 타이밍      [>]      │                                      │
│  ...                               │                                      │
│  ────────────                      │                                      │
│  [원문 페이지 열기 →]               │  [관련 자료]                         │
│                                    │  [면책 텍스트]                        │
└───────────────────────────────────┴──────────────────────────────────────┘
```

**데스크톱 전용 동작:**

- TOC Panel: position fixed left, width 280–320 px, 독립 스크롤
- 메인 콘텐츠 클릭 시 TOC 에서 active 섹션 하이라이트
- 검색은 TOC Panel 내 — 메인 콘텐츠에서 매칭 섹션 auto-scroll
- 원본 PDF 모드: iframe 이 메인 콘텐츠 영역 100% 채움 (TOC 패널은 그대로 유지)
- Tauri window resize: TOC 패널은 breakpoint 768 px 미만 시 bottom sheet 로 전환 (모바일 레이아웃 복귀)

**TOC Panel 에서 섹션 클릭 → 메인 콘텐츠 scroll:**

```
동작:
  TOC 항목 클릭
  → 해당 섹션이 닫혀 있으면 강제 펼침
  → 메인 콘텐츠 영역 scroll-to 해당 섹션 (smooth)
  → TOC 에서 해당 항목 bg-accent-50 active 상태
```

---

## 5. 상태 매트릭스 (모든 조합)

| body kind | quality | 기본 view | 토글 표시 | 배너 |
|---|---|---|---|---|
| `body` | HIGH | 발췌본 | O | 없음 |
| `body` | MED | 발췌본 | O | [BETA] 배지 (현재 유지) |
| `body` | LOW | 원본 PDF | O | 빨간 품질 배너 |
| `pending` | — | 원본 iframe | X (토글 숨김) | "아직 발췌 준비 중" 안내 |
| `forbidden` | — | 원본 iframe | X | "원문 직접 방문" 안내 |
| error / null | — | external CTA | X | 없음 (현재 유지) |

토글은 `body` kind 일 때만 표시. pending / forbidden 은 발췌본 자체가 없으므로 토글 무의미.

---

## 6. 인터랙션 패턴

### 6.1 토글 전환 애니메이션

```
발췌본 → 원본 전환:
  1. 섹션 accordion 영역 opacity 0 (100 ms fade-out)
  2. IframeFallback 영역 opacity 1 (150 ms fade-in)
  3. 총 250 ms

역방향 동일.

모바일: useNativeDriver: true 로 Animated.timing 사용 (RN)
웹: CSS transition opacity
```

### 6.2 검색 입력 상태

```
idle (검색어 없음):
  - 검색바: placeholder 텍스트, [×] 버튼 숨김
  - 섹션 목록: 기존 상태 그대로

typing (검색어 있음, debounce 150ms 이내):
  - 검색바: 텍스트 입력 중, [×] 버튼 표시
  - 섹션 목록: 변화 없음 (debounce 대기)

filtering (debounce 완료):
  - 매칭 섹션: 표시, heading 하이라이트
  - 비매칭 섹션: LayoutAnimation collapse (높이 0, RN LayoutAnimation.configureNext)
  - 결과 0: empty state 카드 표시

clear (× 클릭):
  - 검색어 clear
  - 섹션 LayoutAnimation expand (원래 상태 복귀)
  - 섹션 open/close 상태는 검색 전 상태로 복귀 (ref 로 저장)
```

### 6.3 로딩 스켈레톤 (현재 ActivityIndicator → 교체)

```
현재: ActivityIndicator + 텍스트
교체 후:

┌────────────────────────────────────────────────┐
│  [skeleton rect h-12 rounded-2xl bg-bg-secondary animate-pulse] │
│  ─────────────────────────────                  │
│  [skeleton rect h-8 w-3/4 bg-bg-secondary]      │
│  [skeleton rect h-8 w-1/2 bg-bg-secondary mt-2] │
│  [skeleton rect h-8 w-2/3 bg-bg-secondary mt-2] │
└────────────────────────────────────────────────┘

4개의 skeleton 행 (섹션 row 를 흉내)
pulse 애니메이션 duration 1.5s

이유: 현재 ActivityIndicator 는 body 가 로드되면 레이아웃 shift 가 크다.
      skeleton 은 실제 높이와 유사해 CLS 를 줄인다.
```

### 6.4 오류 Toast

```
body fetch 실패 시:
  - 현재: IframeFallback 렌더 (올바름)
  - 추가: 상단 toast "본문을 불러오지 못했어요. 원본 페이지를 열어주세요."
  - toast 자동 해제: 4s
  - toast 위치: 화면 상단 safe area 아래 (모바일) / top-right (데스크톱)
```

---

## 7. 접근성 (WCAG 2.2 AA)

### 7.1 뷰 모드 토글

```
<View role="group" aria-label="본문 보기 방식 선택">
  <Pressable
    role="radio"
    aria-checked={mode === 'extracted'}
    aria-label="발췌본 보기"
  />
  <Pressable
    role="radio"
    aria-checked={mode === 'original'}
    aria-label="원본 PDF 보기"
  />
</View>
```

키보드 (Tauri 데스크톱):
- Tab → 토글 포커스
- ArrowLeft / ArrowRight → 두 옵션 간 전환
- Enter / Space → 선택

### 7.2 섹션 Accordion

현재 구현에 이미 `accessibilityRole="button"` + `accessibilityState={{ expanded }}` + `accessibilityLabel` 적용됨. 유지.

추가 개선:
```
- 각 섹션에 id 부여: id={`section-${i}`}
- TOC 항목 (데스크톱)에 aria-controls={`section-${i}`} 연결
- 검색 결과 collapse 시 aria-hidden={!visible} 추가 (스크린리더 skip)
```

### 7.3 검색 바

```
<TextInput
  accessibilityRole="searchbox"
  accessibilityLabel="섹션 내용 검색"
  accessibilityHint="키워드를 입력하면 관련 섹션만 표시됩니다"
/>
```

결과 카운터 live region:
```
<Text
  accessibilityLiveRegion="polite"
  accessibilityLabel={`${matchCount} 개 섹션 매칭`}
>
  {matchCount} / {totalCount} 섹션 매칭
</Text>
```

### 7.4 품질 배너

```
<View
  role="alert"   // 화면에 나타날 때 스크린리더 즉시 읽음
  accessibilityLabel="발췌본 품질이 낮습니다. 원본 PDF를 권장합니다."
>
```

### 7.5 색상 대비 체크

| 요소 | 전경 | 배경 | 비율 (목표 4.5:1) |
|---|---|---|---|
| 섹션 heading | fg-primary (#111827) | white (#FFFFFF) | 16.5:1 O |
| 섹션 번호 | accent-600 (#059669) | white (#FFFFFF) | 4.6:1 O |
| TOC 헤더 레이블 | fg-tertiary (#7A8497) | bg-secondary (#F3F4F6) | 4.5:1 O |
| [BETA] 배지 | warning (#F59E0B) | warning/10 | 주의: 텍스트 small → font-extrabold 로 보완 |
| [검토 필요] 배지 | danger-red | danger/10 | 동일 주의 사항 — font-extrabold 필수 |
| 하이라이트 텍스트 | fg-primary | bg-yellow-100 | 확인 필요 (노란 배경) |

`bg-yellow-100` (#FEF9C3) 에 fg-primary (#111827) 조합: 16:1 — 통과.

### 7.6 포커스 순서 (모바일)

```
1. NavigationBar 뒤로가기
2. 메타 정보 (읽기 전용)
3. BodyHeader 뷰모드 토글 (발췌본 / 원본)
4. 품질 배너 버튼 (있을 경우)
5. TOC 헤더 "모두 펴기/접기" 버튼
6. 검색 바 (있을 경우)
7. 섹션 row 1 → ... → 섹션 row N (accordion 버튼)
8. 각 섹션 내부 콘텐츠 (expanded 시 자연스럽게 포커스 포함)
9. 관련 자료 항목들
10. 원문 페이지 열기 버튼
11. 면책 텍스트 (read-only)
```

---

## 8. 컴포넌트 정의 (신규/변경)

### 8.1 ViewModeToggle (신규 Molecule)

```
props:
  mode: 'extracted' | 'original'
  onChange: (mode: 'extracted' | 'original') => void
  disabled?: boolean  // pending/forbidden 에서 토글 숨길 때

variants:
  compact  (모바일, 텍스트만)   — '발췌본' / '원본'
  default  (데스크톱, 아이콘+텍스트) — [BookOpen] '발췌본' / [FileText] '원본 PDF'

사용처: BodyHeader 내부 우측 배치
```

### 8.2 SectionSearchBar (신규 Molecule)

```
props:
  value: string
  onChange: (value: string) => void
  onClear: () => void
  matchCount: number
  totalCount: number
  visible: boolean  // < 4 섹션 시 false

상태:
  idle    — placeholder, × 숨김
  active  — × 표시, matchCount 업데이트
  empty   — matchCount === 0 → EmptyState 렌더
```

### 8.3 QualityBanner (신규 Molecule)

```
props:
  quality: 'med' | 'low'
  onChooseOriginal: () => void
  onDismiss: () => void   // 'extracted' 선택 + AsyncStorage 저장

variants:
  med  — [BETA] 배지만 (BodyHeader 오른쪽 배지로 처리, 별도 배너 없음)
  low  — 전체 배너 + 두 버튼 (원본 보기 / 발췌본 그대로)

자동 표시 조건: quality === 'low' AND 아직 dismiss 안 한 경우
```

### 8.4 기존 컴포넌트 변경 (최소한)

| 컴포넌트 | 변경 내용 |
|---|---|
| `BodyHeader` | ViewModeToggle + QualityBanner 추가 (오른쪽 배지 자리) |
| `BodySections` | SectionSearchBar + 검색 필터 로직 + LayoutAnimation |
| `IframeFallback` | 변경 없음 (기존 그대로 재활용) |
| `ActivityIndicator` 로딩 뷰 | skeleton rows 로 교체 |

---

## 9. 미해결 UX 질문 (개발 전 결정 필요)

| # | 질문 | 옵션 | 권고 |
|---|---|---|---|
| Q1 | quality score 를 backend 에서 내려줄 수 있는가? | A) backend field 추가 B) frontend heuristic | A 선호 (정확도) — 없으면 B로 임시 |
| Q2 | 원본 PDF 토글 상태를 저장해야 하는가? | A) session only (현재) B) AsyncStorage per-guideline | A (간단함). B 는 명확한 사용자 니즈 확인 후 |
| Q3 | 데스크톱 TOC 패널 기본 너비 | A) 280 px B) 320 px C) resizable | A 기본, resizable 은 v2 |
| Q4 | 검색 — 자모 분리 매칭 지원 여부 | A) 어절 포함만 B) 자모 분리 (예: ㅎㅎ → 혈흉) | A (Phase 1). 자모 분리는 별도 라이브러리 필요 |
| Q5 | 노이즈 섹션 (저자명 헤딩) 숨기기 기능 | A) Phase 2 B) Phase 1 포함 | A (복잡도). Q1 해결 후 재검토 |

---

## 10. 접근성 위험 항목

1. **iframe + 스크린리더**: 원본 PDF iframe 내부 콘텐츠는 OS 스크린리더가 접근 불가. 항상 "외부에서 열기" 버튼을 iframe 과 나란히 제공해야 함 (현재 구현대로 유지).
2. **LayoutAnimation + VoiceOver**: RN LayoutAnimation 으로 섹션 collapse 시 VoiceOver 포커스가 사라진 노드를 참조할 수 있음. collapse 후 포커스를 검색 바 또는 TOC 헤더로 명시적으로 이동해야 함.
3. **노란 하이라이트**: bg-yellow-100 은 고대비 모드(Windows High Contrast / iOS Increase Contrast)에서 강제 오버라이드될 수 있음. 하이라이트를 색상만으로 표현하지 않고 underline 또는 border 조합 권고.
4. **작은 토글 터치 영역**: 발췌본/원본 토글의 각 세그먼트 최소 터치 영역 44×44 pt 보장. 텍스트가 짧으면 padding 으로 보완.
