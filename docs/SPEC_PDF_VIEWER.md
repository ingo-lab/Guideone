# GuideOne — PDF Viewer Spec v0.1

> **상태**: v0.1. 2026-05-03. UI/UX Designer 작성. 시험 후 mobile-dev + backend-dev 와 함께 v0.2 로 구체화.

---

## 1. 참고 앱 패턴 연구

### 1.1 Apple Books PDF (iOS 17)

**URL**: Apple Human Interface Guidelines — Reading & Viewing (developer.apple.com/design/human-interface-guidelines)

**잘 된 것**:
- **Continuous scroll + page boundary indicator**: 페이지 끝에서 다음 페이지로 자동 흐름. 수직 스크롤 중 페이지 구분선이 그림자로 표시 — 독자가 몇 번째 페이지인지 맥락을 잃지 않는다.
- **Smart Zoom**: 더블탭 → 컬럼/단락 너비에 맞춰 자동 확대. 단순 2x zoom 이 아니라 텍스트 컨텍스트 인식.
- **Thumbnail strip**: 화면 하단 스크럽 바 (mini-thumbnail 가로 줄). 빠른 페이지 점프. GuideOne 의 섹션 TOC 대안이 될 수 있다.
- **Reading progress pill**: 우상단 "페이지 5 / 38" 오버레이 — 반투명, 3초 자동 사라짐.

**GuideOne 에 복사할 패턴**:
- 페이지 구분선 (shadow rule)
- "x / n 페이지" 반투명 pill (자동 숨김)
- 더블탭 Smart Zoom (컬럼 폭 맞춤)

**안 맞는 것**: Books 는 단일 컨텐츠 뷰어다. GuideOne 은 텍스트 뷰 + PDF 뷰 모드 전환이 필요. Books 의 전체화면 단일 뷰 패러다임은 우리의 split/toggle 요구사항과 충돌.

---

### 1.2 Adobe Acrobat Liquid Mode (Android/iOS)

**URL**: helpx.adobe.com/acrobat/using/use-liquid-mode.html — "Reflow PDF for mobile"

**잘 된 것**:
- **Liquid Mode** (핵심): PDF 를 모바일에서 "읽기 뷰" 로 재배치. 단단한 2-컬럼 PDF 를 단일 스크롤 텍스트로 변환. 인포그래픽/표는 원본 PDF 로 fallback.
- **Section-aware navigation**: Liquid Mode 상태에서도 PDF 의 bookmark 구조 (PDF /Outlines 딕셔너리) 를 TOC 로 노출. 섹션 이름 탭 → 해당 "Liquid 섹션" 이동.
- **Annotation layer 유지**: Liquid 뷰에서도 highlight / sticky note 가 살아있다.
- **Figure/table fallback**: 텍스트로 변환이 어려운 요소는 원본 PDF 이미지를 그대로 표시 — "이 그림은 원본 형식으로 표시됩니다" 안내.

**GuideOne 에 복사할 패턴**:
- Liquid Mode 의 핵심 아이디어 = **텍스트 뷰 (이미 있음) 가 곧 Liquid Mode**. 우리 기존 `BodyShell` 컴포넌트는 이미 PDF → 텍스트 reflow 를 하고 있다. 새로 만들 필요 없음.
- 인포그래픽/알고리즘 페이지 = 원본 PDF 뷰 fallback. KSH Fact Sheet, ESC Algorithm 페이지들이 여기 해당.
- Figure fallback 안내 문구 패턴: "이 페이지는 시각적 콘텐츠가 많아 원본 PDF 로 표시합니다."

**안 맞는 것**: Liquid Mode 는 클라우드 AI 처리 (Adobe ML) 의존. GuideOne 은 로컬 PDF 렌더링 필요. Acrobat 의 annotation sync (Adobe Document Cloud) 는 우리 아키텍처와 무관.

---

### 1.3 Notion PDF Embed (Web)

**URL**: notion.so — PDF block 컴포넌트

**잘 된 것**:
- **Inline embed without page exit**: Notion 은 PDF 를 페이지 떠나지 않고 카드 안에 iframe 으로 embed. 컨텍스트가 유지되면서 문서를 볼 수 있다.
- **Resize handle**: embed 블록을 드래그해서 높이 조정 — 콘텐츠 우선순위에 따라 영역 할당.
- **"Open in full page" escape hatch**: 항상 전체화면 옵션을 제공. 좁은 embed 가 불편하면 나갈 수 있다.
- **No extra dependency on viewer**: 브라우저 내장 PDF 렌더러 (Chrome PDF viewer) 에 위임. Notion 측에서 추가 라이브러리 없음.

**GuideOne 에 복사할 패턴**:
- Split 뷰의 "divide handle" 개념: 텍스트 패널과 PDF 패널의 경계를 드래그로 조정. (태블릿)
- "전체화면으로 열기" 탈출구 — 모바일에서 split 뷰가 좁을 때 PDF 만 전체화면 전환.
- Inline embed = 앱을 떠나지 않고 PDF 열람. 현재 `GuidelineAssets` 의 "인앱 보기" 배지가 이 방향이지만 실제론 외부 링크로 열린다. 이걸 진짜 in-app 으로 만드는 것이 이번 스펙의 목표.

**안 맞는 것**: Notion 의 iframe 접근은 web 전용. React Native 에서는 `react-native-pdf` 필요.

---

### 1.4 GoodNotes 5 (iOS)

**URL**: goodnotes.com — PDF annotation app

**잘 된 것**:
- **Outline panel (TOC sidebar)**: PDF 내 `/Outlines` 구조 + 직접 추가한 북마크를 좌측 패널로 표시. 섹션 헤딩 탭 → 해당 페이지 jump.
- **Thumbnail grid + search**: 우측 패널에서 썸네일 그리드 표시. 검색 시 모든 페이지에서 OCR 텍스트 히트 하이라이트.
- **두 손가락 스크롤 + 한 손가락 펜**: 스크롤과 드로잉 제스처 충돌 없이 구분. GuideOne 에서는 스크롤(1손가락) + 줌(핀치) 만 필요하므로 단순.
- **북마크 페이지**: 리본 아이콘으로 현재 페이지를 북마크. 나중에 북마크 탭에서 모아보기.

**GuideOne 에 복사할 패턴**:
- Outline panel → 우리의 `SectionTOC` 을 PDF 모드에서도 왼쪽 drawer/sheet 로 재사용.
- "현재 페이지 북마크" → 앱 북마크 기능과 연결. `pageNumber` 를 guideline bookmark 에 같이 저장.
- 썸네일 그리드 = 빠른 페이지 탐색. 모바일에서는 하단 스크럽 바 (Thumbnail strip, Apple Books 패턴) 가 더 적합.

**안 맞는 것**: GoodNotes 는 annotation first. GuideOne 에서 사용자가 PDF 에 직접 쓸 필요 없음. annotation 레이어 복잡도 불필요.

---

### 1.5 Microsoft Edge PDF Viewer (Web)

**URL**: learn.microsoft.com/en-us/deployedge/microsoft-edge-pdf — Edge PDF viewer 공식 문서

**잘 된 것**:
- **Text layer (selectable + searchable)**: Edge 는 PDF.js 기반으로 `<canvas>` 위에 invisible `<span>` text layer 를 오버레이. 텍스트 선택, Ctrl+F 검색, 복사 가능. 이미지로만 렌더된 PDF 에서는 OCR fallback.
- **Read aloud**: TTS 와 PDF text layer 연결 — 접근성 강화. ARIA 속성으로 읽기 순서 명시.
- **Vertical tab strip (섹션 목록)**: PDF bookmark 구조 → 좌측 세로 탭 리스트. 탭 클릭 → smooth scroll.
- **Page fit modes**: "Fit to page" / "Fit to width" / "Actual size" 토글. 우리의 zoom 레벨 프리셋과 동일.

**GuideOne 에 복사할 패턴**:
- Text layer (pdfjs-dist 의 TextLayerBuilder) → 텍스트 선택 + Ctrl+F (Web). 우리 기존 `InGuidelineSearch` 와 연결 포인트.
- Fit to width (= 기본값) + pinch zoom. 모바일 기본이 Fit to width 여야 한다.
- "섹션 이동" 에서 Edge 의 Smooth scroll to anchor 패턴 사용.

---

## 2. UX 플로우 및 와이어프레임

### 2.1 진입 플로우

```
GuidelineDetailScreen (기존 화면)
  │
  ├─ [기존] 텍스트 뷰어 (GuidelineReader → BodyShell)
  │         InGuidelineSearch + SectionTOC + HighlightedText 이미 있음
  │
  └─ [신규] 뷰어 모드 토글 (ViewModeToggle) — Tier 1 entries 에서만 노출
              ├─ "텍스트" (기본, 기존 BodyShell)
              ├─ "PDF 원본" (신규 PdfViewerPanel)
              └─ "분할" (신규 SplitViewLayout, 태블릿만)
```

**토글 진입 조건**:
- `body.tier === 1` 이고 해당 가이드라인에 `_source_pdf` 가 있을 때만 토글 표시.
- `body.tier === 2 || 3`: 기존 iframe/외부링크 플로우 유지. PDF 뷰 없음.

---

### 2.2 모바일 와이어프레임 (380×812, 1열)

#### 뷰어 모드 토글 (Segmented Control)

```
┌─────────────────────────────────────────┐
│  [← 가이드라인] [알림 🔔]                │  ← 기존 상단 바
├─────────────────────────────────────────┤
│  한국 고혈압 진료지침 2022               │  ← 기존 타이틀
│  대한고혈압학회 · 순환기 · Tier 1         │
│                                          │
│  ┌──────────────────────────────────┐    │
│  │  텍스트  │  PDF 원본  │   분할    │    │  ← ViewModeToggle
│  │ (선택됨) │           │ (태블릿만) │    │
│  └──────────────────────────────────┘    │
├─────────────────────────────────────────┤
│  [텍스트 모드 — 기존 BodyShell 그대로]   │
└─────────────────────────────────────────┘
```

#### PDF 원본 모드 — 모바일

```
┌─────────────────────────────────────────┐
│  [← 가이드라인] [알림 🔔]                │
├─────────────────────────────────────────┤
│  한국 고혈압 진료지침 2022               │
│  대한고혈압학회 · 순환기 · Tier 1         │
│                                          │
│  ┌──────────────────────────────────┐    │
│  │  텍스트  │  PDF 원본  │   분할    │    │
│  │          │  (선택됨)  │          │    │
│  └──────────────────────────────────┘    │
├─────────────────────────────────────────┤
│                                          │
│  ┌──────────────────────────────────┐    │  ← PdfToolbar (고정)
│  │ [≡ 목차]      3 / 38쪽  [⊕][⊖]  │    │
│  └──────────────────────────────────┘    │
│                                          │
│  ┌──────────────────────────────────┐    │  ← PDF Canvas 영역
│  │                                  │    │
│  │                                  │    │
│  │         PDF 페이지 렌더링          │    │
│  │    (react-native-pdf / pdfjs)     │    │
│  │                                  │    │
│  │                                  │    │
│  │                                  │    │
│  │                                  │    │
│  └──────────────────────────────────┘    │
│                                          │
│  ─ ─ ─ 페이지 구분선 ─ ─ ─               │
│                                          │
│  [다음 페이지...]                         │
│                                          │
├─────────────────────────────────────────┤
│                                          │
│  [이전 페이지 ←]  ■■■□□□□□  [→ 다음 페이지]│  ← PageNavBar (하단 고정)
│                                          │
├─────────────────────────────────────────┤
│  교육·참고용 · 진료 판단은 의료진의 책임   │  ← DisclaimerFooter (기존)
└─────────────────────────────────────────┘
```

#### 목차 Drawer (모바일 — bottom sheet)

```
[목차 버튼 탭 → bottom sheet 올라옴]

┌─────────────────────────────────────────┐
│  ●●●●●●●●●●●●●●●●● (드래그 핸들)       │
├─────────────────────────────────────────┤
│  목차 · 8 섹션                     [✕]  │
├─────────────────────────────────────────┤
│                                          │
│  01  본문                         [→]   │  ← 탭 → 해당 페이지 jump + sheet 닫힘
│      p.1                                 │
│  ──────────────────────────────────────  │
│  02  치료율 고혈압 유병자 중…        [→]   │
│      p.4                                 │
│  ──────────────────────────────────────  │
│  03  치료 고혈압을 진단명으로…       [→]   │
│      p.12                                │
│  ──────────────────────────────────────  │
│  04  치료제                        [→]   │
│      p.18                                │
│  ──────────────────────────────────────  │
│  05  치료제 분류                    [→]   │
│      p.19                                │
│  ──────────────────────────────────────  │
│  ...                                     │
│                                          │
└─────────────────────────────────────────┘
```

---

### 2.3 태블릿/와이드 와이어프레임 (≥768px — 분할 모드)

```
┌───────────────────────────────────────────────────────────────────┐
│  [← 가이드라인]  한국 고혈압 진료지침 2022  [알림 🔔]               │
├───────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────────────┐  │
│  │    텍스트   │  PDF 원본   │    분할 (선택됨)                 │  │
│  └─────────────────────────────────────────────────────────────┘  │
├──────────────────────────────┬────────────────────────────────────┤
│                              │                                     │
│  [≡ 목차 · 8섹션]            │  [목차] 3 / 38쪽  [⊕][⊖]         │
│                              │                                     │
│  ┌──────────────────────┐    │  ┌─────────────────────────────┐   │
│  │ 01  본문          →  │    │  │                             │   │
│  │     p.1              │    │  │                             │   │
│  ├──────────────────────┤    │  │    PDF 캔버스 (pdfjs/rn-pdf) │   │
│  │ 02  치료율        →  │    │  │                             │   │
│  │     p.4              │    │  │                             │   │
│  ├──────────────────────┤    │  │                             │   │
│  │ 03  치료 고혈압…  →  │    │  └─────────────────────────────┘   │
│  │     p.12             │    │                                     │
│  ├──────────────────────┤    │  [← 이전]   ■■■□□□  [다음 →]       │
│  │ ...                  │    │                                     │
│  └──────────────────────┘    │                                     │
│                              │                                     │
│  [텍스트 뷰 (BodyShell)]     │                                     │
│  InGuidelineSearch           │                                     │
│  SectionTOC                  │                                     │
│  HighlightedText             │                                     │
│                              │                                     │
│  ...전체 텍스트 스크롤...      │                                     │
│                              │                                     │
├──────────────────────────────┴────────────────────────────────────┤
│  교육·참고용 · 진료 판단은 의료진의 책임                              │
└───────────────────────────────────────────────────────────────────┘

        ← 좌: 텍스트 패널 (40%)    →  ← 우: PDF 패널 (60%) →
           (기존 GuidelineReader)         (신규 PdfViewerPanel)
```

**Divider handle**: 두 패널 사이 8px 드래그 가능 구분선. 드래그로 비율 조정 (30/70 ~ 60/40). 태블릿 전용.

---

### 2.4 검색 오버레이 (Web — pdfjs text layer)

```
[InGuidelineSearch 검색창에 쿼리 입력 → PDF 모드에서도 작동]

PDF 캔버스 위에 invisible text layer (pdfjs TextLayerBuilder)
→ 검색어 히트 → `<mark>` 스타일 highlight 오버레이
→ 현재 hit 강조 (주황), 나머지 hit 노란 반투명

[이전 hit ↑]  "고혈압" 12 / 47  [다음 hit ↓]
```

**네이티브 (iOS/Android)**: `react-native-pdf` 의 `keyword` prop 또는 `source.searchQuery`. text layer 없으므로 PDF 내부 텍스트 검색은 라이브러리 기능 의존. 선택 불가.

---

## 3. 기술 스택 추천

### 3.1 라이브러리 후보 비교

| 항목 | react-native-pdf | pdfjs-dist | expo-print + WebView |
|---|---|---|---|
| 플랫폼 | iOS (PDFKit) + Android (PdfRenderer) | Web 전용 | 모든 플랫폼 (WebView 내) |
| Bundle 추가 | ~200KB native (no JS cost) | ~1MB JS + ~3MB wasm | WebView 자체가 무거움 |
| 텍스트 선택 | 불가 (RN 제약) | 가능 (text layer) | 가능 |
| 핀치 줌 | 기본 내장 | ctrl+scroll / 버튼 | WebView 제스처 위임 |
| TOC/Outline | 없음 (manual) | pdfjs `getOutline()` | 없음 |
| 링크: GitHub | github.com/wonday/react-native-pdf | github.com/mozilla/pdf.js | |
| 우리 앱 호환 | Expo managed → bare 전환 필요 | Web 빌드에서 즉시 | 성능 나쁨 |

### 3.2 권장 스택 (Dual-path)

**Web 빌드** (`expo export --platform web`):
- `pdfjs-dist` v4.x (CDN or npm). WASM build.
- 번들 크기: tree-shaking 후 ~900KB JS + ~2.5MB WASM (lazy-load 시 초기 번들 영향 없음).
- `import('pdfjs-dist')` — PDF 탭 탭했을 때만 dynamic import.
- TextLayerBuilder → 텍스트 선택 + 검색.
- `pdfDocument.getOutline()` → TOC 자동 추출 (PDF outline 있을 때).

**Native iOS / Android**:
- `react-native-pdf` v6.x (github.com/wonday/react-native-pdf).
- PDFKit (iOS) / PdfRenderer (Android) native bindings — JS 번들 추가 없음.
- Expo managed workflow 에서는 `expo-build-properties` + development build 필요. EAS Build 에서 처리.
- 번들 사이즈 영향: +~200KB (native code only, JS 영향 없음).
- TOC: `react-native-pdf` 는 `getOutline()` 미지원 → `sectionAnchors` prop (우리 서버에서 추출한 `{ heading, pageNumber }[]`) 으로 대체.

**결론 — 두 라이브러리 병렬 사용, 플랫폼별 분기**:
```ts
// PdfViewerPanel.tsx
import { Platform } from 'react-native';

const PdfViewer = Platform.select({
  web: () => import('./PdfViewerWeb'),    // pdfjs-dist
  default: () => import('./PdfViewerNative'), // react-native-pdf
});
```

**번들 사이즈 요약**:
- Web: pdfjs lazy-load → 초기 bundle 영향 0, PDF 탭 탭 후 ~900KB + ~2.5MB WASM (캐시 가능)
- Native: react-native-pdf +~200KB native (EAS Build), JS bundle 영향 없음

---

## 4. TypeScript API Surface

### 4.1 PdfViewerProps

```ts
/** 뷰어 모드 — 기존 텍스트 뷰, PDF 원본, 분할 (태블릿) */
export type ViewMode = 'text' | 'pdf' | 'split';

/** PDF TOC 항목 — 서버 추출 또는 pdfjs getOutline() 결과 */
export interface SectionAnchor {
  heading: string;
  /** 1-indexed PDF page number */
  pageNumber: number;
  /** Nesting depth for visual indent (0 = top-level) */
  level?: number;
}

export interface PdfViewerProps {
  /** Backend-served PDF URL e.g. http://localhost:8000/static/assets/C01/file.pdf */
  pdfUrl: string;
  /**
   * Section anchors from server-extracted body (body.sections[].heading → page mapping).
   * Falls back to pdfjs getOutline() on web if not provided.
   */
  sectionAnchors?: SectionAnchor[];
  /** Initial page to open (1-indexed). Default: 1. */
  initialPage?: number;
  /**
   * Layout mode.
   * - 'full': single PDF pane, full screen (mobile default in pdf mode)
   * - 'split': side-by-side with text panel (tablet/wide only)
   */
  mode: 'full' | 'split';
  /** Called when user taps a TOC heading (for syncing text panel scroll in split mode) */
  onSectionJump?: (heading: string, pageNumber: number) => void;
  /** Called when current page changes (for URL state / bookmark persistence) */
  onPageChange?: (page: number, totalPages: number) => void;
  /** Accessibility: human-readable title for screen reader context */
  accessibilityTitle?: string;
}
```

### 4.2 ViewModeToggle Props

```ts
/** Segmented control for Text / PDF / Split modes */
export interface ViewModeToggleProps {
  value: ViewMode;
  onChange: (mode: ViewMode) => void;
  /** Hide 'split' option when not on tablet/wide. Default: false hides it on mobile. */
  showSplit?: boolean;
  /** Whether PDF mode is available (Tier 1 + source_pdf exists) */
  pdfAvailable: boolean;
}
```

### 4.3 PdfTocDrawer Props

```ts
export interface PdfTocDrawerProps {
  sections: SectionAnchor[];
  currentPage: number;
  onJump: (anchor: SectionAnchor) => void;
  /** Whether drawer is open (bottom sheet on mobile, sidebar on tablet) */
  visible: boolean;
  onClose: () => void;
}
```

### 4.4 서버-side body 확장 (content/bodies/*.json)

기존 body 구조에 PDF 페이지 매핑 추가:

```ts
interface GuidelineBodySection {
  heading: string;
  level: number;
  paragraphs: string[];
  /** NEW: PDF page number where this section starts. Null if not mapped. */
  pdf_page?: number;
}
```

백엔드 응답 타입 (`/api/v1/guidelines/{id}/body`) 에도 추가:
```ts
interface GuidelineBodyDoc {
  // ... existing fields ...
  /** NEW: relative path to PDF asset, e.g. /static/assets/C01/file.pdf */
  pdf_path?: string;
  /** NEW: total PDF pages */
  pdf_pages?: number;
}
```

---

## 5. 성능 플랜

### 5.1 Lazy Load (Web)

```ts
// PdfViewerPanel.tsx — Web
const PdfViewerWebLazy = lazy(() =>
  import('./PdfViewerWeb').then((m) => ({ default: m.PdfViewerWeb }))
);

// pdfjs-dist 자체도 dynamic import 로 지연 로드
// PdfViewerWeb.tsx 내부
async function initPdfjs() {
  const pdfjs = await import('pdfjs-dist');
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url,
  ).toString();
  return pdfjs;
}
```

**로드 순서**:
1. 사용자가 "PDF 원본" 탭 탭
2. `<Suspense>` + `<PdfViewerWebLazy>` → pdfjs dynamic import 시작
3. 로딩: `PdfViewerSkeleton` (페이지 크기 회색 block + 스피너)
4. pdfjs 준비 완료 → 1페이지 렌더
5. 이후 페이지는 뷰포트 진입 시 렌더 (IntersectionObserver)

**총 지연 예상**: 3G/4G 에서 첫 번 탭 시 약 2-3초 (2.5MB WASM 다운로드). 이후 캐시.

### 5.2 Page-level Rendering

페이지 전체를 한 번에 그리지 않는다. `VirtualizedList` 패턴:
- Web: `IntersectionObserver` — 뷰포트에서 ±2페이지만 canvas 유지, 나머지는 placeholder div (높이 유지, canvas 없음).
- Native: `react-native-pdf` 는 내부적으로 페이지 재활용 처리 (ScrollView + lazy page load).

```ts
// Web 페이지 렌더 관리 (개념)
const VISIBLE_PAGE_BUFFER = 2; // 현재 페이지 ±2 = 최대 5페이지 렌더

function isPageVisible(pageNum: number, currentPage: number): boolean {
  return Math.abs(pageNum - currentPage) <= VISIBLE_PAGE_BUFFER;
}
```

### 5.3 Zoom Debounce

```ts
// Pinch zoom / button zoom
const [scale, setScale] = useState(1.0);
const debouncedScale = useDebounce(scale, 150); // 150ms 디바운스

// debouncedScale 변경 시에만 pdfjs re-render (viewport update)
useEffect(() => {
  if (pdfPage) renderPage(pdfPage, debouncedScale);
}, [debouncedScale, pdfPage]);
```

**Zoom 범위**: 0.5x ~ 4x. 기본값 "Fit to width" (자동 계산). 프리셋 버튼: 0.75x / 1x / 1.5x / Fit.

### 5.4 PDF 캐싱

- Web: Service Worker + Cache API (pdfjs fetches via range requests). 한 번 열어본 PDF 는 오프라인 캐시.
- Native: `react-native-pdf` 는 `source.uri` 를 `NSURLCache` (iOS) / OkHttp 캐시 (Android) 에 자동 캐시.
- 백엔드: `/static/assets/` 경로에 `Cache-Control: public, max-age=86400` 헤더 추가 필요. (backend-dev 에 요청)

---

## 6. 마이그레이션 플랜

### 6.1 영향 범위

| Tier | 현재 | 변경 |
|---|---|---|
| Tier 1 (~100개) | BodyShell (텍스트 reflow) | 텍스트 뷰 유지 + PDF 원본 탭 추가 (source_pdf 있을 때만) |
| Tier 2 (is_embed) | iframe embed | 변경 없음 |
| Tier 3 (external) | 외부 링크 CTA | 변경 없음 |

**Additive 원칙**: 기존 `GuidelineReader` → `BodyShell` 플로우는 그대로. `ViewModeToggle` 을 `BodyShell` 위에 추가 삽입.

### 6.2 단계별 출시

**Phase A — Backend (백엔드 선행)**:
1. `GuidelineBodyDoc` 응답에 `pdf_path`, `pdf_pages` 필드 추가.
2. `sections[].pdf_page` 필드 추가 (기존 JSON bodies 에는 null, 새 ingest 라운드에서 채움).
3. `/static/assets/` Cache-Control 헤더 추가.
4. 유효한 `pdf_path` 가 있는 guideline ID 목록 endpoint 또는 flag.

**Phase B — Web 빌드 (pdfjs)**:
1. `PdfViewerWeb.tsx` 구현 (pdfjs-dist dynamic import + canvas + text layer).
2. `ViewModeToggle` 컴포넌트.
3. `PdfTocDrawer` (bottom sheet on mobile, sidebar panel on tablet).
4. `GuidelineReader` 에 토글 삽입 — Tier 1 + pdf_path 있을 때만.
5. Web 빌드 테스트 (surge 배포).

**Phase C — Native 빌드 (react-native-pdf)**:
1. `expo-build-properties` 설정 + EAS development build.
2. `PdfViewerNative.tsx` 구현 (react-native-pdf + custom toolbar + TOC sheet).
3. Platform.select 분기 확인.
4. iOS TestFlight + Android internal track 테스트.

**Phase D — 검색 연동**:
1. Web: pdfjs text layer → `InGuidelineSearch` 쿼리 전달 → highlight.
2. Native: `react-native-pdf` `keyword` prop 연결.

### 6.3 Rollout 플래그

```ts
// Feature flag (settings store 또는 env)
const PDF_VIEWER_ENABLED =
  process.env.EXPO_PUBLIC_PDF_VIEWER_ENABLED === 'true';

// GuidelineReader 내
{PDF_VIEWER_ENABLED && body.tier === 1 && body.pdf_path && (
  <ViewModeToggle value={viewMode} onChange={setViewMode} ... />
)}
```

Phase B 까지는 flag off (기존 사용자에게 변경 없음). Phase C 완료 후 flag on.

---

## 7. Open Questions

### OQ-PDF-1. 유료·접근 불가 PDF

현재 `content/assets/<id>/*.pdf` 에 있는 ~157개 PDF 는 우리가 직접 다운로드한 것. 일부 파일은:
- 학회 회원 전용 (비공개) → 다운로드가 처음부터 안 됐을 수 있음.
- 무료이지만 재배포 제한 라이선스.

**질문**: PDF 를 앱에서 직접 serve 하는 것이 각 학회의 이용약관에 허용되는가?

**잠정 대응**:
- 저작권 안전 전략 (CLAUDE.md §저작권 회피 핵심 전략) 에 따라 PDF 자체를 앱 번들에 포함하거나 무조건 serve 하는 건 위험.
- 안전한 접근: PDF 를 backend `/static/assets/` 로 serve 하되, 각 guideline 의 `license` 필드가 `public` 또는 `cc-by` 일 때만 PDF 뷰어 탭 활성화. 나머지는 "학회 공식 페이지에서 직접 다운로드" CTA.
- legal-counsel 에게 라이선스 체크 위임 (Phase B 이전에 필요).

### OQ-PDF-2. 저작권 워터마크

PDF 원본 뷰어 위에 저작권 안내 오버레이 필요 여부.

**제안**:
- PDF 캔버스 상단에 반투명 1줄 배너: "교육·참고용 원본 문서 — 저작권은 [학회명]에 있습니다"
- 텍스트 복사 비활성화 여부: 기술적으로 `user-select: none` 적용 가능하지만, 텍스트 선택이 접근성에 필요함. 복사 완전 차단은 하지 않는 것 권장.

### OQ-PDF-3. 2GB PDF 자산 용량

현재 `content/assets/` 에 ~2GB. 백엔드 `/static/assets/` 로 serve 시 Fly.io 볼륨 비용 + CDN 비용 발생.

**제안**:
- 2GB 전체를 항상 serve 하지 말고, 사용자가 PDF 탭 탭 시 on-demand 다운로드 (현재 구조와 동일).
- Supabase Storage (`source_pdf_path` 컬럼 이미 있음) → CloudFront CDN 경유. Fly.io 볼륨에 저장 X.
- 가이드라인 ingest 시 PDF 를 Supabase Storage 에 업로드 → signed URL 발급 → 클라이언트에 전달.

### OQ-PDF-4. 네이티브에서 텍스트 선택 불가

`react-native-pdf` 는 PDFKit/PdfRenderer 로 렌더링하므로 RN layer 에서 텍스트 선택이 불가능. 이는 `InGuidelineSearch` 의 PDF 모드 검색 경험이 Web 보다 열등함을 의미.

**제안**:
- 네이티브에서는 "검색" 버튼 탭 시 텍스트 모드로 자동 전환 + 안내 toast: "PDF 내 검색은 텍스트 뷰에서 지원됩니다".
- 또는 `react-native-pdf` 의 `keyword` prop 사용 (페이지 jump 가능, highlight 없음).

### OQ-PDF-5. 오프라인에서 PDF 접근

현재 오프라인 동기화는 텍스트 카드만 캐시. PDF 파일 (~수MB) 의 오프라인 캐시는 디바이스 용량 문제.

**제안**:
- 기본: PDF 는 온라인 전용. 오프라인 시 "PDF 뷰어는 인터넷 연결이 필요합니다. 텍스트 뷰는 오프라인에서도 사용 가능합니다" 안내.
- v2: 즐겨찾기 가이드라인의 PDF 를 선택적 다운로드 (GoodNotes 패턴).

---

## 8. 접근성

### 8.1 WCAG 2.2 AA 체크리스트 (PDF 뷰어 전용)

| 항목 | 기준 | 대응 |
|---|---|---|
| 1.1.1 Non-text Content | PDF 페이지는 canvas — alt text 필요 | `aria-label="[guideline 제목] PDF, {n}페이지"` |
| 1.3.1 Info and Relationships | TOC 드로어는 nav 역할 | `<nav aria-label="PDF 목차">` / RN: `accessibilityRole="menu"` |
| 1.4.4 Resize text | 줌 0.5x–4x 지원 | 버튼 줌 + 핀치 줌 모두 지원 |
| 2.1.1 Keyboard | 키보드로 페이지 이동 | `←/→` 키: 이전/다음 페이지. `Ctrl+F`: 검색 활성화 (Web) |
| 2.4.3 Focus Order | 포커스 순서 논리적 | 토글 → 툴바 → PDF 캔버스 → 페이지 네비 → footer |
| 4.1.2 Name, Role, Value | 모든 버튼에 aria-label | "목차 열기", "다음 페이지", "확대", "축소" |

### 8.2 키보드 네비게이션 (Web)

```
Tab 순서:
ViewModeToggle → PdfToolbar(목차 버튼) → PdfToolbar(확대) → PdfToolbar(축소)
→ PDF 캔버스 (tabIndex=0, arrow keys 스크롤) → PageNavBar(이전) → PageNavBar(다음)
→ DisclaimerFooter

PDF 캔버스 포커스 시:
  ← / →: 이전/다음 페이지
  PageUp / PageDown: 이전/다음 페이지 (동일)
  Home: 1페이지
  End: 마지막 페이지
  +/-: 확대/축소 (Ctrl 없이)

TOC 드로어 열린 상태:
  Esc: 드로어 닫기, 포커스 → 목차 버튼으로 복귀
  Tab: 섹션 항목 이동
  Enter/Space: 해당 페이지로 jump
```

### 8.3 스크린 리더

```
ViewModeToggle:
  accessibilityRole="tablist"
  각 탭: accessibilityRole="tab", accessibilityState={{ selected }}

PDF 캔버스 (Web):
  role="img" aria-label="{guideline 제목}, {n}페이지 / {total}페이지"
  pdfjs text layer: aria-hidden="false" (선택 가능한 텍스트로 노출)

PDF 캔버스 (Native react-native-pdf):
  accessibilityLabel="{guideline 제목} PDF, {n}페이지"
  accessibilityHint="핀치 줌으로 확대, 좌우 스와이프로 페이지 이동"

페이지 변경 시:
  Live region announce: "{guideline 제목}, {n}페이지 / {total}페이지"
  aria-live="polite" (Web) / AccessibilityInfo.announceForAccessibility (RN)
```

### 8.4 모션 감소 (prefers-reduced-motion)

- 페이지 전환 애니메이션 → 즉시 전환 (fade 없음).
- TOC sheet 스프링 애니메이션 → 즉시 snap.
- 기존 앱의 `reduceMotion` 감지 로직 재사용.

---

## 9. 신규 컴포넌트 목록

이번 스펙에서 추가되는 컴포넌트 (기존 컴포넌트 변경 없음, additive):

| 컴포넌트 | 위치 | 설명 |
|---|---|---|
| `ViewModeToggle` | `src/ui/atoms/ViewModeToggle.tsx` | 텍스트/PDF/분할 3-way segmented control |
| `PdfViewerPanel` | `src/ui/organisms/PdfViewerPanel.tsx` | Platform.select 진입점 (shell) |
| `PdfViewerWeb` | `src/ui/organisms/PdfViewerWeb.tsx` | pdfjs-dist 구현 (web only) |
| `PdfViewerNative` | `src/ui/organisms/PdfViewerNative.tsx` | react-native-pdf 구현 (ios/android) |
| `PdfToolbar` | `src/ui/molecules/PdfToolbar.tsx` | 목차 버튼 + 페이지 카운터 + 줌 버튼 |
| `PdfTocDrawer` | `src/ui/molecules/PdfTocDrawer.tsx` | TOC — bottom sheet (mobile) / sidebar (tablet) |
| `PageNavBar` | `src/ui/molecules/PageNavBar.tsx` | 이전/다음 버튼 + 프로그레스 바 (하단 고정) |
| `PdfViewerSkeleton` | `src/ui/atoms/PdfViewerSkeleton.tsx` | PDF 로딩 중 skeleton (회색 페이지 block) |
| `SplitViewLayout` | `src/ui/organisms/SplitViewLayout.tsx` | 태블릿 2패널 + divider handle |

**수정되는 파일**:
- `src/ui/molecules/GuidelineReader.tsx`: `ViewModeToggle` + `PdfViewerPanel` 삽입
- `mobile/app/(tabs)/guidelines/[id].tsx`: `mode: 'split'` 태블릿 조건 전달
- `content/bodies/*.json` (ingest 라운드에서): `sections[].pdf_page` 필드 추가

---

## 10. 미결 UX 질문 (PDF 뷰어 전용)

| # | 질문 | 영향 | 해결 시점 |
|---|---|---|---|
| UQ-PDF-1 | 재배포 라이선스 문제 — 학회별 PDF serve 허용 여부 | PDF 탭 활성화 범위 | legal-counsel 검토 후 (Phase B 이전) |
| UQ-PDF-2 | 저작권 워터마크 오버레이 필요 여부 | 모든 PDF 뷰 | legal-counsel + compliance-officer |
| UQ-PDF-3 | Supabase Storage vs Fly.io volume — PDF 2GB serve 위치 | 인프라 비용 | backend-dev (Phase A) |
| UQ-PDF-4 | 네이티브 텍스트 선택 불가 — UX 열등감 수용 또는 대안 | iOS/Android PDF 검색 경험 | 베타 사용자 피드백 후 |
| UQ-PDF-5 | sections[].pdf_page 매핑 자동화 수준 — heuristic 충분? | TOC 정확도 | guideline-pipeline-engineer (Phase A) |
