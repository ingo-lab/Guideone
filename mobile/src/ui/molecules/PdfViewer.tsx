/**
 * PdfViewer — 원본 PDF 뷰어 컴포넌트.
 *
 * Web: pdfjs-dist 를 lazy import 해 초기 번들에서 완전히 분리.
 *       Canvas 기반 page-by-page 렌더링 + zoom + fullscreen.
 *       Polish (Round 47+): keyboard shortcuts, in-PDF search overlays,
 *       match navigation, page progress bar, improved loading skeleton.
 * Native: Expo Go 환경에서는 react-native-pdf 네이티브 빌드가 불가.
 *         "PDF 앱에서 열기" CTA (Linking.openURL) 를 대신 표시.
 *
 * @module PdfViewer
 * CLIENT COMPONENT — interactive (zoom, page nav, fullscreen, search)
 */
import * as Linking from 'expo-linking';
import { ExternalLink, FileText } from 'lucide-react-native';
import { createElement, useCallback, useEffect, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  Text,
  View,
} from 'react-native';

import { loadNativePdf, type RnPdfComponent } from './nativePdfLoader';

/** 섹션-페이지 매핑 항목 */
export interface SectionAnchor {
  heading: string;
  page: number;
  /**
   * Round 51 — 'pdf-outline' (PDF native bookmarks; trusted)
   * | 'manual' (overrides)
   * | 'heuristic' (pypdf text-search guess; show "추정" when match_score<0.5).
   * Optional for legacy bodies (treat as 'heuristic').
   */
  source?: 'pdf-outline' | 'manual' | 'heuristic';
  /** Round 46 — heuristic confidence 0.0–1.0. Mobile UI shows "추정" when < 0.5. */
  match_score?: number;
  /** Round 51 — hierarchical level (1=chapter, 2=section, 3+=subsection). */
  level?: number;
}

export interface PdfViewerProps {
  /** 절대 URL or relative path — isSafeHttpUrl 검사 통과 필요 */
  pdfUrl: string;
  /** 초기 페이지 (1-based). 기본 1. */
  initialPage?: number;
  /** 섹션 앵커 목록. PdfSectionNav 에 전달 (선택). */
  sectionAnchors?: SectionAnchor[];
  /**
   * 현재 검색 쿼리 — GuidelineReader 에서 전달.
   * 비어있으면 overlay 없음. Web 전용 (Native 는 텍스트 레이어 없음).
   */
  searchQuery?: string;
}

// ─── 지원 줌 단계 ──────────────────────────────────────────────────
const ZOOM_LEVELS = [0.5, 0.75, 1.0, 1.25, 1.5, 2.0] as const;
type ZoomLevel = (typeof ZOOM_LEVELS)[number];

const ZOOM_LABELS: Record<ZoomLevel, string> = {
  0.5: '50%',
  0.75: '75%',
  1.0: '100%',
  1.25: '125%',
  1.5: '150%',
  2.0: '200%',
};

// PDF.js CDN worker — 동적 버전 매칭. pdfjs.version 으로 자동 동기화.
// cdnjs 는 v5 path 재구성 안 됨 (404), unpkg 는 모든 버전 OK.
// Round 49b — hardcoded URL 의 API/Worker 버전 mismatch 회귀 방지.
function pdfjsWorkerUrl(version: string): string {
  return `https://unpkg.com/pdfjs-dist@${version}/build/pdf.worker.min.mjs`;
}

// Round 50c — CJK glyph 렌더링. pdfjs 의 기본 CJK 폰트 매핑 (cMap) +
// Adobe 표준 14 폰트 데이터를 fetch 해야 한국어 PDF 의 한글 + 표 cell
// 라벨 이 정상 렌더. 없으면 *수치만 보임* 회귀 (사용자 보고).
function pdfjsCmapUrl(version: string): string {
  return `https://unpkg.com/pdfjs-dist@${version}/cmaps/`;
}
function pdfjsStandardFontUrl(version: string): string {
  return `https://unpkg.com/pdfjs-dist@${version}/standard_fonts/`;
}

// ─── 검색 히트 위치 타입 ─────────────────────────────────────────────
interface SearchHitRect {
  left: number;   // px relative to canvas
  top: number;
  width: number;
  height: number;
}

// ─── 키보드 단축키 목록 ──────────────────────────────────────────────
const SHORTCUT_LIST: { key: string; label: string }[] = [
  { key: '→ / Space / PageDown', label: '다음 페이지' },
  { key: '← / PageUp', label: '이전 페이지' },
  { key: '+ / =', label: '확대' },
  { key: '- / _', label: '축소' },
  { key: '0', label: '100% 초기화' },
  { key: 'f', label: '전체화면 전환' },
  { key: 'Esc', label: '전체화면 종료' },
  { key: 't', label: '목차 토글' },
  { key: '?', label: '단축키 도움말' },
];

// ─── CSS keyframe 주입 (한 번만) ─────────────────────────────────────
let spinnerInjected = false;
function ensureSpinnerKeyframe() {
  if (spinnerInjected || typeof document === 'undefined') return;
  spinnerInjected = true;
  const style = document.createElement('style');
  // Safe: purely static CSS constant, no user input
  style.textContent = '@keyframes spin { to { transform: rotate(360deg); } }';
  document.head.appendChild(style);
}

// ─── Web 전용 렌더러 ────────────────────────────────────────────────

/**
 * Web 환경 — pdfjs-dist lazy import 로 페이지 canvas 렌더링.
 */
function WebPdfViewer({
  pdfUrl,
  initialPage = 1,
  sectionAnchors,
  searchQuery: externalSearchQuery = '',
}: PdfViewerProps) {
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [zoom, setZoom] = useState<ZoomLevel>(1.0);
  const [loading, setLoading] = useState(true);
  const [isFirstLoad, setIsFirstLoad] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [tocOpen, setTocOpen] = useState(false);
  // Round 53c — chapter-level TOC filter (사용자 보고 "목차는 크게크게
  // 나눠주면 좋을 것 같은디"). 토글 ON 시 level 1 만 노출, OFF 시 모두.
  const [chaptersOnly, setChaptersOnly] = useState(true);
  // Round 53c — PDF 내부 검색. 사용자 보고 "PDF 내부에서 찾을 수 있도록".
  // external (lift) prop 이 비어있으면 local state 사용. PDF only 모드
  // 에서도 검색 가능. 둘 다 있으면 external 우선 (text mode 의 InGuidelineSearch
  // 가 lift 한 query 가 표면적으로는 동기화).
  const [localSearchQuery, setLocalSearchQuery] = useState('');
  const searchQuery = externalSearchQuery || localSearchQuery;

  // Search overlay state
  const [pageHits, setPageHits] = useState<SearchHitRect[]>([]);
  const [allHits, setAllHits] = useState<SearchHitRect[][]>([]);
  const [currentHitIndex, setCurrentHitIndex] = useState(0);

  const globalHitCount = allHits.reduce((s, h) => s + h.length, 0);
  const hitsBeforePage = allHits.slice(0, currentPage - 1).reduce((s, h) => s + h.length, 0);
  const totalHitsOnPage = pageHits.length;
  const localHitIndex = currentHitIndex - hitsBeforePage;

  // reason: pdfjs-dist 는 런타임 dynamic import 이며 strict 타입 정보 없음
  const pdfDocRef = useRef<any>(null); // reason: pdfjs PDFDocumentProxy
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const renderTaskRef = useRef<any>(null); // reason: pdfjs RenderTask
  const tocBtnRef = useRef<HTMLButtonElement | null>(null);
  const hitCacheRef = useRef<Map<string, SearchHitRect[]>>(new Map());

  // ── PDF.js lazy load ────────────────────────────────────────────
  const loadPdfJs = useCallback(async () => {
    ensureSpinnerKeyframe();
    setLoading(true);
    setError(null);
    try {
      const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs' as string);
      const version = (pdfjs as any).version || '5.7.284';
      (pdfjs as any).GlobalWorkerOptions.workerSrc = pdfjsWorkerUrl(version);
      const doc = await (pdfjs as any).getDocument({
        url: pdfUrl,
        // Round 50c — CJK glyph rendering. 한국어 PDF 의 표/본문 한글이
        // 빈칸으로 보이는 회귀 fix.
        cMapUrl: pdfjsCmapUrl(version),
        cMapPacked: true,
        standardFontDataUrl: pdfjsStandardFontUrl(version),
        // 임베드 폰트가 부분 (subset) 인 경우 OS 폰트로 fallback 허용
        useSystemFonts: true,
      }).promise;
      pdfDocRef.current = doc;
      setTotalPages(doc.numPages);
      setCurrentPage(initialPage);
      setIsFirstLoad(false);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setError(`PDF 로드 실패: ${msg}`);
      setIsFirstLoad(false);
    } finally {
      setLoading(false);
    }
  }, [pdfUrl, initialPage]);

  // ── PDF 렌더링 ──────────────────────────────────────────────────
  const renderPage = useCallback(async (pageNum: number, scale: number) => {
    const doc = pdfDocRef.current;
    if (!doc || !canvasRef.current) return;

    if (renderTaskRef.current) {
      try { renderTaskRef.current.cancel(); } catch { /* ignore cancel */ }
    }
    try {
      const page = await doc.getPage(pageNum);
      const viewport = page.getViewport({ scale });
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const task = page.render({ canvasContext: ctx, viewport });
      renderTaskRef.current = task;
      await task.promise;
    } catch (e: unknown) {
      if (
        e instanceof Error &&
        e.name !== 'RenderingCancelledException' &&
        e.message !== 'Rendering cancelled'
      ) {
        setError(`페이지 렌더링 실패: ${e.message}`);
      }
    }
  }, []);

  // ── 검색 히트 위치 계산 (pdfjs getTextContent 기반) ────────────
  const computePageHits = useCallback(
    async (pageNum: number, query: string): Promise<SearchHitRect[]> => {
      const doc = pdfDocRef.current;
      if (!doc || !query.trim()) return [];

      const cacheKey = `${pageNum}:${query}:${zoom}`;
      const cached = hitCacheRef.current.get(cacheKey);
      if (cached) return cached;

      try {
        const page = await doc.getPage(pageNum);
        const viewport = page.getViewport({ scale: zoom });
        const textContent = await page.getTextContent();

        const q = query.trim().toLowerCase();
        const rects: SearchHitRect[] = [];

        for (const item of (textContent as any).items) {
          if (!('str' in item)) continue;
          const str: string = (item as any).str;
          const lowerStr = str.toLowerCase();
          let idx = lowerStr.indexOf(q);
          while (idx !== -1) {
            const tx = (item as any).transform as number[];
            const rawWidth: number | undefined = (item as any).width;
            const charWidth = rawWidth != null ? rawWidth / Math.max(str.length, 1) : 6;
            const itemHeight: number = (item as any).height ?? 12;
            const pdfX = tx[4] + idx * charWidth;
            const pdfY = tx[5];
            const hitWidth = q.length * charWidth;
            const vt = viewport.transform as number[];
            const canvasX = vt[0] * pdfX + vt[2] * pdfY + vt[4];
            const canvasY = vt[1] * pdfX + vt[3] * pdfY + vt[5];
            rects.push({
              left: canvasX,
              top: canvasY - itemHeight * Math.abs(vt[3]),
              width: Math.max(hitWidth * Math.abs(vt[0]), 8),
              height: itemHeight * Math.abs(vt[3]) + 2,
            });
            idx = lowerStr.indexOf(q, idx + 1);
          }
        }

        hitCacheRef.current.set(cacheKey, rects);
        return rects;
      } catch {
        return [];
      }
    },
    [zoom],
  );

  // ── Effects ─────────────────────────────────────────────────────
  useEffect(() => {
    void loadPdfJs();
    return () => {
      if (renderTaskRef.current) {
        try { renderTaskRef.current.cancel(); } catch { /* ignore */ }
      }
    };
  }, [loadPdfJs]);

  // Round 49c — totalPages 도 dependency 에 추가. loadPdfJs 가 완료되면
  // setTotalPages 가 0 → N 으로 변하면서 이 effect 가 트리거되어 첫 페이지
  // canvas 렌더 시작. 이전 버전은 currentPage/zoom 만 의존했고, 둘 다
  // 초기값이므로 mount 후 변화 없음 → 첫 페이지가 영원히 default 300×150
  // canvas 로 머무름 (사용자 보고: "PDF 안 뜨는디").
  useEffect(() => {
    if (pdfDocRef.current && totalPages > 0) void renderPage(currentPage, zoom);
  }, [currentPage, zoom, totalPages, renderPage]);

  // Current-page hit overlay
  useEffect(() => {
    if (!searchQuery.trim() || !pdfDocRef.current) { setPageHits([]); return; }
    void (async () => {
      setPageHits(await computePageHits(currentPage, searchQuery));
    })();
  }, [currentPage, searchQuery, computePageHits]);

  // All-pages hit pre-compute (on query change)
  useEffect(() => {
    hitCacheRef.current.clear();
    if (!searchQuery.trim() || !pdfDocRef.current || totalPages === 0) {
      setAllHits([]); setCurrentHitIndex(0); return;
    }
    void (async () => {
      const results: SearchHitRect[][] = [];
      for (let p = 1; p <= totalPages; p++) {
        results.push(await computePageHits(p, searchQuery));
      }
      setAllHits(results);
      setCurrentHitIndex(0);
    })();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery, totalPages]);

  // Fullscreen sync
  useEffect(() => {
    const h = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', h);
    return () => document.removeEventListener('fullscreenchange', h);
  }, []);

  // ── Actions ─────────────────────────────────────────────────────
  const toggleFullscreen = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) { void el.requestFullscreen?.(); setIsFullscreen(true); }
    else { void document.exitFullscreen?.(); setIsFullscreen(false); }
  }, []);

  const zoomIn = useCallback(() => {
    const idx = ZOOM_LEVELS.indexOf(zoom);
    if (idx < ZOOM_LEVELS.length - 1) setZoom(ZOOM_LEVELS[idx + 1]);
  }, [zoom]);

  const zoomOut = useCallback(() => {
    const idx = ZOOM_LEVELS.indexOf(zoom);
    if (idx > 0) setZoom(ZOOM_LEVELS[idx - 1]);
  }, [zoom]);

  const resetZoom = useCallback(() => setZoom(1.0), []);

  const goToPrev = useCallback(() => setCurrentPage((p) => Math.max(1, p - 1)), []);
  const goToNext = useCallback(() => setCurrentPage((p) => Math.min(totalPages, p + 1)), [totalPages]);

  const handlePageInput = useCallback((text: string) => {
    const n = parseInt(text, 10);
    if (!isNaN(n) && n >= 1 && n <= totalPages) setCurrentPage(n);
  }, [totalPages]);

  const goToPrevHit = useCallback(() => {
    if (globalHitCount === 0) return;
    const next = (currentHitIndex - 1 + globalHitCount) % globalHitCount;
    setCurrentHitIndex(next);
    let acc = 0;
    for (let p = 0; p < allHits.length; p++) {
      acc += allHits[p].length;
      if (next < acc) { setCurrentPage(p + 1); break; }
    }
  }, [currentHitIndex, globalHitCount, allHits]);

  const goToNextHit = useCallback(() => {
    if (globalHitCount === 0) return;
    const next = (currentHitIndex + 1) % globalHitCount;
    setCurrentHitIndex(next);
    let acc = 0;
    for (let p = 0; p < allHits.length; p++) {
      acc += allHits[p].length;
      if (next < acc) { setCurrentPage(p + 1); break; }
    }
  }, [currentHitIndex, globalHitCount, allHits]);

  // ── Keyboard shortcuts ──────────────────────────────────────────
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName ?? '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      switch (e.key) {
        case 'ArrowRight': case ' ': case 'PageDown':
          goToNext(); e.preventDefault(); break;
        case 'ArrowLeft': case 'PageUp':
          goToPrev(); e.preventDefault(); break;
        case '+': case '=':
          zoomIn(); e.preventDefault(); break;
        case '-': case '_':
          zoomOut(); e.preventDefault(); break;
        case '0':
          resetZoom(); e.preventDefault(); break;
        case 'Escape':
          if (showShortcuts) { setShowShortcuts(false); e.preventDefault(); }
          else if (isFullscreen) { void document.exitFullscreen?.(); e.preventDefault(); }
          else if (tocOpen) {
            setTocOpen(false);
            setTimeout(() => tocBtnRef.current?.focus(), 50);
            e.preventDefault();
          }
          break;
        case 'f': case 'F': toggleFullscreen(); e.preventDefault(); break;
        case 't': case 'T': setTocOpen((v) => !v); e.preventDefault(); break;
        case '?': setShowShortcuts((v) => !v); e.preventDefault(); break;
        default: break;
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [
    goToNext, goToPrev, zoomIn, zoomOut, resetZoom,
    toggleFullscreen, isFullscreen, showShortcuts, tocOpen,
  ]);

  const progressPct = totalPages > 0 ? (currentPage / totalPages) * 100 : 0;
  const hasQuery = searchQuery.trim().length > 0;

  // ── Render ──────────────────────────────────────────────────────
  return createElement(
    'div',
    {
      ref: containerRef,
      style: {
        display: 'flex',
        flexDirection: 'column',
        background: '#F3F4F6',
        borderRadius: 16,
        overflow: 'hidden',
        border: '1px solid #E5E7EB',
        minHeight: 520,
        position: 'relative',
      },
    },

    // ── Toolbar ───────────────────────────────────────────────────
    createElement(
      'div',
      {
        style: {
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '8px 12px',
          background: '#FFFFFF',
          borderBottom: '1px solid #E5E7EB',
          flexWrap: 'wrap',
        },
      },
      createElement('button', {
        ref: tocBtnRef,
        onClick: () => setTocOpen((v) => !v),
        style: toolbar_btn_style(false, tocOpen),
        'aria-label': '목차 열기/닫기',
        'aria-expanded': String(tocOpen),
        title: '목차 (t)',
      }, '≡ 목차'),
      createElement('div', { style: divider_style() }),
      createElement('button', {
        onClick: goToPrev,
        disabled: currentPage <= 1,
        style: toolbar_btn_style(currentPage <= 1),
        'aria-label': '이전 페이지',
        title: '이전 페이지 (←)',
      }, '‹'),
      createElement(
        'div',
        { style: { display: 'flex', alignItems: 'center', gap: 4 } },
        createElement('input', {
          type: 'number',
          value: currentPage,
          min: 1,
          max: totalPages,
          onChange: (e: any) => handlePageInput(e.target.value), // reason: raw DOM event
          style: {
            width: 48,
            textAlign: 'center',
            border: '1px solid #D1D5DB',
            borderRadius: 6,
            padding: '2px 4px',
            fontSize: 13,
            fontFamily: 'monospace',
          },
          'aria-label': '현재 페이지 번호',
        }),
        createElement('span', { style: { fontSize: 13, color: '#6B7280' } }, `/ ${totalPages}`),
      ),
      createElement('button', {
        onClick: goToNext,
        disabled: currentPage >= totalPages,
        style: toolbar_btn_style(currentPage >= totalPages),
        'aria-label': '다음 페이지',
        title: '다음 페이지 (→)',
      }, '›'),
      createElement('div', { style: divider_style() }),
      createElement('button', {
        onClick: zoomOut,
        disabled: ZOOM_LEVELS.indexOf(zoom) === 0,
        style: toolbar_btn_style(ZOOM_LEVELS.indexOf(zoom) === 0),
        'aria-label': '축소',
        title: '축소 (-)',
      }, '−'),
      createElement('button', {
        onClick: resetZoom,
        style: toolbar_btn_style(false),
        'aria-label': '줌 100% 초기화',
        title: '100% 초기화 (0)',
      }, ZOOM_LABELS[zoom]),
      createElement('button', {
        onClick: zoomIn,
        disabled: ZOOM_LEVELS.indexOf(zoom) === ZOOM_LEVELS.length - 1,
        style: toolbar_btn_style(ZOOM_LEVELS.indexOf(zoom) === ZOOM_LEVELS.length - 1),
        'aria-label': '확대',
        title: '확대 (+)',
      }, '+'),
      createElement('div', { style: { flex: 1 } }),

      // Round 53c — PDF 내부 검색 입력. external prop 이 없을 때만 표시
      // (text mode 의 InGuidelineSearch 가 이미 검색 입력 제공 시 중복 회피).
      !externalSearchQuery
        ? createElement('input', {
            type: 'search',
            value: localSearchQuery,
            onChange: (e: { target: HTMLInputElement }) => setLocalSearchQuery(e.target.value),
            placeholder: '🔍 PDF 내 검색',
            'aria-label': 'PDF 내 검색',
            style: {
              border: '1px solid #E5E8EB',
              borderRadius: 8,
              padding: '4px 10px',
              fontSize: 12,
              minWidth: 140,
              outline: 'none',
              color: '#191F28',
              background: '#FFFFFF',
            },
          })
        : null,

      // Search hit navigator — only when query is active
      hasQuery
        ? createElement(
            'div',
            { style: { display: 'flex', alignItems: 'center', gap: 4 } },
            createElement('button', {
              onClick: goToPrevHit,
              disabled: globalHitCount === 0,
              style: toolbar_btn_style(globalHitCount === 0),
              'aria-label': '이전 검색 결과',
              title: '이전 결과',
            }, '↑'),
            createElement('span', {
              style: {
                fontSize: 12,
                color: globalHitCount > 0 ? '#D97706' : '#9CA3AF',
                fontWeight: 700,
                minWidth: 90,
                textAlign: 'center',
              },
              'aria-live': 'polite',
            }, globalHitCount > 0
              ? `이 페이지 ${totalHitsOnPage}건 · 전체 ${globalHitCount}건`
              : '검색 결과 없음'),
            createElement('button', {
              onClick: goToNextHit,
              disabled: globalHitCount === 0,
              style: toolbar_btn_style(globalHitCount === 0),
              'aria-label': '다음 검색 결과',
              title: '다음 결과',
            }, '↓'),
          )
        : null,

      createElement('div', { style: divider_style() }),
      createElement('button', {
        onClick: () => setShowShortcuts((v) => !v),
        style: toolbar_btn_style(false, showShortcuts),
        'aria-label': '키보드 단축키 도움말',
        title: '단축키 도움말 (?)',
      }, '?'),
      createElement('button', {
        onClick: toggleFullscreen,
        style: toolbar_btn_style(false),
        'aria-label': isFullscreen ? '전체화면 종료' : '전체화면',
        title: isFullscreen ? '전체화면 종료 (Esc)' : '전체화면 (f)',
      }, isFullscreen ? '⊡' : '⊞'),
    ),

    // ── Canvas area ───────────────────────────────────────────────
    createElement(
      'div',
      {
        style: {
          flex: 1,
          overflow: 'auto',
          display: 'flex',
          justifyContent: 'center',
          padding: 16,
          background: '#6B7280',
          position: 'relative',
          minHeight: 440,
        },
      },
      loading
        ? createElement(
            'div',
            {
              style: {
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'column',
                gap: 12,
                color: '#FFFFFF',
              },
            },
            createElement('div', {
              style: {
                width: 32,
                height: 32,
                border: '3px solid rgba(255,255,255,0.3)',
                borderTopColor: '#10B981',
                borderRadius: '50%',
                animation: 'spin 0.8s linear infinite',
              },
            }),
            createElement('span', { style: { fontSize: 14, fontWeight: 700 } }, 'PDF 준비 중…'),
            isFirstLoad
              ? createElement('span', {
                  style: { fontSize: 11, color: 'rgba(255,255,255,0.65)', textAlign: 'center', maxWidth: 220 },
                }, '처음 1회 ~1MB 다운로드 (이후 캐시)')
              : null,
          )
        : error
          ? createElement(
              'div',
              {
                style: {
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexDirection: 'column',
                  gap: 12,
                  color: '#FFFFFF',
                  padding: 24,
                  textAlign: 'center',
                },
              },
              createElement('span', { style: { fontSize: 24 } }, '⚠️'),
              createElement('span', { style: { fontSize: 14 } }, error),
              createElement('button', {
                onClick: () => void loadPdfJs(),
                style: {
                  marginTop: 8,
                  padding: '6px 16px',
                  background: '#10B981',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 8,
                  cursor: 'pointer',
                  fontSize: 13,
                },
              }, '다시 시도'),
            )
          : createElement(
              'div',
              { style: { position: 'relative', display: 'inline-block' } },
              createElement('canvas', {
                ref: canvasRef,
                style: {
                  boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
                  maxWidth: '100%',
                  display: 'block',
                },
                'aria-label': `PDF 페이지 ${currentPage} / ${totalPages}`,
              }),
              // Search hit overlay rectangles
              ...pageHits.map((hit, i) => {
                const isCurrent = i === localHitIndex && hasQuery;
                return createElement('div', {
                  key: i,
                  'aria-hidden': 'true',
                  style: {
                    position: 'absolute',
                    left: `${hit.left}px`,
                    top: `${hit.top}px`,
                    width: `${hit.width}px`,
                    height: `${hit.height}px`,
                    background: isCurrent ? 'rgba(251,146,60,0.75)' : 'rgba(253,224,71,0.50)',
                    borderRadius: 2,
                    pointerEvents: 'none',
                    boxShadow: isCurrent ? '0 0 0 1.5px rgba(234,88,12,0.9)' : undefined,
                  },
                });
              }),
            ),
    ),

    // ── Page progress bar ─────────────────────────────────────────
    createElement(
      'div',
      {
        style: { height: 3, background: '#E5E7EB', flexShrink: 0 },
        role: 'progressbar',
        'aria-valuemin': 1,
        'aria-valuemax': totalPages,
        'aria-valuenow': currentPage,
        'aria-label': 'PDF 진행률',
      },
      createElement('div', {
        style: {
          height: '100%',
          width: `${progressPct}%`,
          background: '#10B981',
          transition: 'width 0.2s ease',
        },
      }),
    ),

    // ── Round 50c — TOC drawer (목차) ─────────────────────────────
    // 사용자 보고: "목차 버튼 눌러도 목차 안 뜨네" — state 만 있고
    // drawer JSX 누락이었음. 클릭 → sectionAnchors 리스트 + 페이지 점프.
    tocOpen && sectionAnchors && sectionAnchors.length > 0
      ? createElement(
          'div',
          {
            role: 'dialog',
            'aria-modal': 'true',
            'aria-label': '목차',
            onClick: (e: MouseEvent) => {
              const target = e.target as HTMLElement;
              if (target.getAttribute('data-pdf-overlay') === 'true') {
                setTocOpen(false);
              }
            },
            'data-pdf-overlay': 'true',
            style: {
              position: 'absolute',
              inset: 0,
              background: 'rgba(0,0,0,0.4)',
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'flex-start',
              zIndex: 49,
            },
          },
          createElement(
            'div',
            {
              style: {
                background: '#FFFFFF',
                borderRadius: '0 14px 14px 0',
                padding: '14px 0 14px 0',
                width: 280,
                maxHeight: '100%',
                boxShadow: '4px 0 16px rgba(0,0,0,0.15)',
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
              },
            },
            createElement(
              'div',
              {
                style: {
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0 16px 12px 16px',
                  borderBottom: '1px solid #E5E8EB',
                },
              },
              createElement('span', {
                style: { fontWeight: 800, fontSize: 14, color: '#191F28' },
              }, `목차 (${(sectionAnchors ?? []).filter((a: SectionAnchor) => !chaptersOnly || (a.level ?? 2) === 1).length})`),
              // Chapter-only toggle — 사용자 요청 "크게크게 나눠주면 좋을 것".
              createElement('button', {
                onClick: () => setChaptersOnly((v) => !v),
                'aria-label': chaptersOnly ? '세부 항목 펼치기' : '큰 단위만 보기',
                title: chaptersOnly ? '세부 항목 펼치기' : '큰 단위만 보기',
                style: {
                  border: '1px solid #E5E8EB',
                  background: chaptersOnly ? '#E6F4F4' : '#FFFFFF',
                  borderRadius: 6,
                  fontSize: 11,
                  fontWeight: 700,
                  cursor: 'pointer',
                  color: chaptersOnly ? '#0F7575' : '#4E5968',
                  padding: '4px 8px',
                  marginLeft: 'auto',
                  marginRight: 8,
                },
              }, chaptersOnly ? '큰 단위' : '세부'),
              createElement('button', {
                onClick: () => setTocOpen(false),
                'aria-label': '닫기',
                style: {
                  border: 'none',
                  background: 'transparent',
                  fontSize: 18,
                  cursor: 'pointer',
                  color: '#8B95A1',
                  padding: 4,
                },
              }, '×'),
            ),
            // Round 51 — hierarchical TOC. Indent by `level` (1=chapter, 2=section,
            // 3+=subsection). Show "추정" badge only when source='heuristic' and
            // match_score < 0.5. PDF outline anchors are trusted (no badge).
            // Round 53c — chaptersOnly filter (level === 1 만)
            ...(sectionAnchors ?? [])
              .filter((a: SectionAnchor) => !chaptersOnly || (a.level ?? 2) === 1)
              .map((a: SectionAnchor, i: number) => {
              const lvl = Math.max(1, Math.min(5, a.level ?? 2));
              // Indent: 16px base + 12px per level beyond 1
              const indent = 16 + Math.max(0, lvl - 1) * 12;
              // Font size shrinks for deeper levels (chapter=14, sub=12)
              const fontSize = lvl === 1 ? 14 : lvl === 2 ? 13 : 12;
              const fontWeight = a.page === currentPage ? 700 : lvl === 1 ? 600 : 500;
              const isHeuristicLow =
                a.source === 'heuristic' && (a.match_score ?? 1) < 0.5;
              return createElement(
                'button',
                {
                  key: i,
                  onClick: () => {
                    setCurrentPage(a.page);
                    setTocOpen(false);
                  },
                  style: {
                    textAlign: 'left',
                    border: 'none',
                    background: a.page === currentPage ? '#E6F4F4' : 'transparent',
                    borderLeft: a.page === currentPage ? '3px solid #0F7575' : '3px solid transparent',
                    padding: `${lvl === 1 ? 12 : 8}px ${indent}px ${lvl === 1 ? 12 : 8}px ${indent}px`,
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 2,
                    fontSize,
                    color: a.page === currentPage ? '#0F7575' : lvl === 1 ? '#191F28' : '#4E5968',
                    fontWeight,
                  },
                },
                createElement(
                  'span',
                  { style: { fontSize, lineHeight: 1.4 } },
                  a.heading || `섹션 ${i + 1}`,
                ),
                createElement(
                  'span',
                  { style: { fontSize: 11, color: '#8B95A1', fontWeight: 400 } },
                  `${a.page}p${isHeuristicLow ? ' · 추정' : ''}`,
                ),
              );
            }),
          ),
        )
      : null,

    // ── Keyboard shortcuts help modal ─────────────────────────────
    showShortcuts
      ? createElement(
          'div',
          {
            role: 'dialog',
            'aria-modal': 'true',
            'aria-label': '키보드 단축키',
            onClick: (e: MouseEvent) => {
              const target = e.target as HTMLElement;
              // Only close when clicking the backdrop overlay, not the card
              if (target.getAttribute('data-pdf-overlay') === 'true') {
                setShowShortcuts(false);
              }
            },
            'data-pdf-overlay': 'true',
            style: {
              position: 'absolute',
              inset: 0,
              background: 'rgba(0,0,0,0.55)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 50,
            },
          },
          // Card (click won't bubble to backdrop because stopPropagation via pointer-events none on parent not needed — overlay check handles it)
          createElement(
            'div',
            {
              style: {
                background: '#FFFFFF',
                borderRadius: 14,
                padding: '20px 24px',
                minWidth: 280,
                maxWidth: 360,
                boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
              },
            },
            createElement(
              'div',
              {
                style: {
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 16,
                },
              },
              createElement('span', { style: { fontSize: 14, fontWeight: 800, color: '#191F28' } }, '키보드 단축키'),
              createElement('button', {
                onClick: () => setShowShortcuts(false),
                style: {
                  background: '#F2F4F6',
                  border: 'none',
                  borderRadius: '50%',
                  width: 26,
                  height: 26,
                  cursor: 'pointer',
                  fontSize: 14,
                  color: '#4E5968',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                },
                'aria-label': '닫기',
              }, '✕'),
            ),
            ...SHORTCUT_LIST.map(({ key, label }) =>
              createElement(
                'div',
                {
                  key,
                  style: {
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '5px 0',
                    borderBottom: '1px solid #F2F4F6',
                    fontSize: 13,
                  },
                },
                createElement('code', {
                  style: {
                    background: '#F2F4F6',
                    borderRadius: 5,
                    padding: '2px 8px',
                    fontSize: 11,
                    fontFamily: 'monospace',
                    color: '#0F7575',
                    fontWeight: 700,
                    whiteSpace: 'nowrap',
                  },
                }, key),
                createElement('span', { style: { color: '#4E5968', marginLeft: 12 } }, label),
              ),
            ),
          ),
        )
      : null,
  );
}

/** CSS-in-JS toolbar button style helper */
function toolbar_btn_style(
  disabled: boolean,
  active = false,
): Record<string, unknown> {
  return {
    padding: '4px 10px',
    border: '1px solid #D1D5DB',
    borderRadius: 6,
    background: active ? '#ECFDF5' : disabled ? '#F9FAFB' : '#FFFFFF',
    color: active ? '#047857' : disabled ? '#9CA3AF' : '#374151',
    cursor: disabled ? 'not-allowed' : 'pointer',
    fontSize: 14,
    lineHeight: 1.4,
    minWidth: 30,
    transition: 'background 0.12s, color 0.12s',
    fontWeight: active ? 700 : 400,
  };
}

/** Vertical divider for toolbar */
function divider_style(): Record<string, unknown> {
  return { width: 1, height: 20, background: '#E5E7EB', margin: '0 4px', flexShrink: 0 };
}

// ─── Native PDF renderer (react-native-pdf via Platform extension) ──
//
// R191: react-native-pdf is loaded from `nativePdfLoader` which is a
// Platform-extension pair:
//   - nativePdfLoader.ts        → web stub (returns null)
//   - nativePdfLoader.native.ts → iOS/Android require
//
// This keeps `react-native-pdf` (and its native-only peer deps like
// `react-native-blob-util`) out of the web bundle entirely, fixing the
// Cloudflare Pages build that was failing with "Unable to resolve module
// react-native-blob-util".
//
// On native, the require may still throw in Expo Go (no linked native
// code) — the loader's try/catch returns null and we fall back to the
// external-app CTA.
//
// NOTE: Requires EAS Build or bare workflow for native module linking.

let _NativePdf: RnPdfComponent | null = null;
let _nativePdfLoadAttempted = false;

function tryLoadNativePdf(): void {
  if (_nativePdfLoadAttempted) return;
  _nativePdfLoadAttempted = true;
  _NativePdf = loadNativePdf();
}

/** Renders the PDF with react-native-pdf when available, or falls back to external CTA. */
function NativePdfViewer({ pdfUrl }: { pdfUrl: string }) {
  tryLoadNativePdf();

  if (_NativePdf) {
    const NativePdf = _NativePdf;
    return (
      <View style={{ flex: 1 }}>
        <NativePdf
          source={{ uri: pdfUrl }}
          // reason: RN style flex requires number; width accepts string at runtime
          style={{ flex: 1, width: '100%' as unknown as number }}
          trustAllCerts={false}
        />
      </View>
    );
  }

  // EAS Build required card
  return (
    <View className="bg-white border border-bg-tertiary rounded-2xl p-6 items-center gap-3">
      <View className="w-14 h-14 bg-accent-50 rounded-2xl items-center justify-center">
        <FileText size={28} color="#0F7575" strokeWidth={2.2} />
      </View>
      <View className="items-center">
        <Text className="text-fg-primary text-base font-extrabold">인앱 PDF 뷰어</Text>
        <Text className="text-fg-tertiary text-xs mt-1 text-center leading-5">
          PDF 뷰어는 EAS Build 에서 사용 가능합니다.{'\n'}
          지금은 외부 앱에서 열 수 있습니다.
        </Text>
      </View>
      <NativePdfCta pdfUrl={pdfUrl} />
    </View>
  );
}

// ─── Native CTA (Expo Go / iOS / Android) ──────────────────────────

function NativePdfCta({ pdfUrl }: { pdfUrl: string }) {
  const [opened, setOpened] = useState(false);

  const handleOpen = useCallback(async () => {
    await Linking.openURL(pdfUrl);
    setOpened(true);
  }, [pdfUrl]);

  return (
    <View className="bg-white border border-bg-tertiary rounded-2xl p-6 items-center gap-3">
      <View className="w-14 h-14 bg-accent-50 rounded-2xl items-center justify-center">
        <FileText size={28} color="#0F7575" strokeWidth={2.2} />
      </View>
      <View className="items-center">
        <Text className="text-fg-primary text-base font-extrabold">원본 PDF</Text>
        <Text className="text-fg-tertiary text-xs mt-1 text-center leading-5">
          네이티브 빌드에서 인앱 PDF 뷰어가 지원됩니다.{'\n'}
          지금은 외부 앱에서 열 수 있습니다.
        </Text>
      </View>
      <Pressable
        onPress={() => void handleOpen()}
        className="bg-fg-primary rounded-xl px-5 py-2.5 flex-row items-center gap-2 active:opacity-80"
        accessibilityRole="button"
        accessibilityLabel="PDF 앱에서 열기"
      >
        <ExternalLink size={14} color="#FFFFFF" strokeWidth={2.4} />
        <Text className="text-white text-sm font-extrabold">PDF 앱에서 열기</Text>
      </Pressable>
      {opened ? (
        <Text className="text-accent-600 text-2xs">PDF 앱으로 전달됨</Text>
      ) : null}
    </View>
  );
}

// ─── 공개 컴포넌트 ──────────────────────────────────────────────────

/**
 * PdfViewer
 *
 * Web: pdfjs-dist 기반 canvas 렌더러 (lazy import).
 *   + keyboard shortcuts (→←+−0fEsc?t)
 *   + in-PDF search hit overlays (amber) when searchQuery provided
 *   + match navigation (prev/next hit, page jump)
 *   + page progress bar (green, 3px at bottom)
 *   + improved loading skeleton with first-time download hint
 *
 * Native: 외부 앱 열기 CTA (keyboard/search features are web-only).
 *
 * @example
 * ```tsx
 * <PdfViewer
 *   pdfUrl="http://localhost:8000/static/assets/C01/drive_ff37fc3a91.pdf"
 *   initialPage={1}
 *   sectionAnchors={body.section_anchors}
 *   searchQuery={activeQuery}
 * />
 * ```
 */
export function PdfViewer({
  pdfUrl,
  initialPage = 1,
  sectionAnchors,
  searchQuery,
}: PdfViewerProps) {
  if (Platform.OS === 'web') {
    return (
      <WebPdfViewer
        pdfUrl={pdfUrl}
        initialPage={initialPage}
        sectionAnchors={sectionAnchors}
        searchQuery={searchQuery}
      />
    );
  }
  // R191: NativePdfViewer tries react-native-pdf first; falls back to CTA.
  return <NativePdfViewer pdfUrl={pdfUrl} />;
}

// ─── License blocked empty state ────────────────────────────────────

export interface PdfLicenseBlockedProps {
  message: string;
  officialUrl?: string;
}

/**
 * PdfLicenseBlocked — PDF 라이선스 차단 시 표시되는 empty state.
 * Round 46 license gate 에서 'blocked' 응답 시 PdfViewer 대신 렌더.
 */
export function PdfLicenseBlocked({ message, officialUrl }: PdfLicenseBlockedProps) {
  return (
    <View className="bg-white border border-bg-tertiary rounded-2xl p-5 items-center gap-3">
      <View className="w-12 h-12 bg-warning/10 rounded-2xl items-center justify-center">
        <FileText size={24} color="#F59E0B" strokeWidth={2.2} />
      </View>
      <View className="items-center">
        <Text className="text-fg-primary text-sm font-extrabold text-center">PDF 열람 불가</Text>
        <Text className="text-fg-tertiary text-xs mt-1.5 text-center leading-5">
          {message}
        </Text>
      </View>
      {officialUrl ? (
        <Pressable
          onPress={() => void Linking.openURL(officialUrl)}
          className="bg-bg-secondary rounded-xl px-4 py-2.5 flex-row items-center gap-2 active:opacity-80"
          accessibilityRole="button"
          accessibilityLabel="학회 공식 페이지에서 열기"
        >
          <ExternalLink size={13} color="#0F7575" strokeWidth={2.4} />
          <Text className="text-brand-700 text-xs font-extrabold">학회 공식 페이지에서 열기</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

// ─── Page jump helper ───────────────────────────────────────────────

/**
 * PdfViewer 에 페이지 점프를 지시하는 이벤트 이름.
 * PdfSectionNav → PdfViewer 간 통신에 사용 (ref 대신 콜백 props).
 */
export type PdfJumpHandler = (page: number) => void;
