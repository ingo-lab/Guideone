/**
 * PdfViewer — 원본 PDF 뷰어 컴포넌트.
 *
 * Web: pdfjs-dist 를 lazy import 해 초기 번들에서 완전히 분리.
 *       Canvas 기반 page-by-page 렌더링 + zoom + fullscreen.
 * Native: Expo Go 환경에서는 react-native-pdf 네이티브 빌드가 불가.
 *         "PDF 앱에서 열기" CTA (Linking.openURL) 를 대신 표시.
 *
 * @module PdfViewer
 * CLIENT COMPONENT — interactive (zoom, page nav, fullscreen)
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

/** 섹션-페이지 매핑 항목 */
export interface SectionAnchor {
  heading: string;
  page: number;
}

export interface PdfViewerProps {
  /** 절대 URL or relative path — isSafeHttpUrl 검사 통과 필요 */
  pdfUrl: string;
  /** 초기 페이지 (1-based). 기본 1. */
  initialPage?: number;
  /** 섹션 앵커 목록. PdfSectionNav 에 전달 (선택). */
  sectionAnchors?: SectionAnchor[];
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

// PDF.js CDN worker (버전은 pdfjs-dist 4.8.x 와 맞춤)
const PDFJS_WORKER_CDN =
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.8.69/pdf.worker.min.mjs';

// ─── Web 전용 렌더러 ────────────────────────────────────────────────

/**
 * Web 환경 — pdfjs-dist lazy import 로 페이지 canvas 렌더링.
 * 이 파일을 import 하는 것만으로 pdfjs-dist 번들이 로드되지 않음.
 * 실제 로드는 컴포넌트 mount 이후 `loadPdfJs()` 호출 시점.
 */
function WebPdfViewer({ pdfUrl, initialPage = 1 }: PdfViewerProps) {
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [zoom, setZoom] = useState<ZoomLevel>(1.0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // pdf.js 타입을 any 로 처리 — lazy import 결과 타입 보장 불가
  // reason: pdfjs-dist 는 런타임 dynamic import 이며 strict 타입 정보 없음
  const pdfDocRef = useRef<any>(null); // reason: pdfjs PDFDocumentProxy — dynamic import
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const renderTaskRef = useRef<any>(null); // reason: pdfjs RenderTask — cancel on re-render

  // PDF.js lazy load + document load
  const loadPdfJs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Lazy import — NOT in module scope, so zero cost on non-web
      const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs' as string);
      // Worker via CDN — avoids bundling the 300 kB worker
      (pdfjs as any).GlobalWorkerOptions.workerSrc = PDFJS_WORKER_CDN;

      const doc = await (pdfjs as any).getDocument({ url: pdfUrl }).promise;
      pdfDocRef.current = doc;
      setTotalPages(doc.numPages);
      setCurrentPage(initialPage);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setError(`PDF 로드 실패: ${msg}`);
    } finally {
      setLoading(false);
    }
  }, [pdfUrl, initialPage]);

  // PDF 렌더링
  const renderPage = useCallback(
    async (pageNum: number, scale: number) => {
      const doc = pdfDocRef.current;
      if (!doc || !canvasRef.current) return;

      // 이전 렌더 task 취소
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch {
          // ignore cancel errors
        }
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
        // RenderingCancelledException 는 정상 취소 — 무시
        if (
          e instanceof Error &&
          e.name !== 'RenderingCancelledException' &&
          e.message !== 'Rendering cancelled'
        ) {
          setError(`페이지 렌더링 실패: ${e.message}`);
        }
      }
    },
    [],
  );

  // 최초 mount 시 PDF 로드
  useEffect(() => {
    void loadPdfJs();
    return () => {
      // cleanup on unmount
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch {
          // ignore
        }
      }
    };
  }, [loadPdfJs]);

  // 페이지 or 줌 변경 시 재렌더
  useEffect(() => {
    if (pdfDocRef.current) {
      void renderPage(currentPage, zoom);
    }
  }, [currentPage, zoom, renderPage]);

  // Fullscreen toggle
  const toggleFullscreen = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      void el.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      void document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  }, []);

  useEffect(() => {
    const handler = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handler);
    return () => document.removeEventListener('fullscreenchange', handler);
  }, []);

  // Zoom controls
  const zoomIn = useCallback(() => {
    const idx = ZOOM_LEVELS.indexOf(zoom);
    if (idx < ZOOM_LEVELS.length - 1) setZoom(ZOOM_LEVELS[idx + 1]);
  }, [zoom]);

  const zoomOut = useCallback(() => {
    const idx = ZOOM_LEVELS.indexOf(zoom);
    if (idx > 0) setZoom(ZOOM_LEVELS[idx - 1]);
  }, [zoom]);

  // Page navigation
  const goToPrev = useCallback(() => {
    setCurrentPage((p) => Math.max(1, p - 1));
  }, []);

  const goToNext = useCallback(() => {
    setCurrentPage((p) => Math.min(totalPages, p + 1));
  }, [totalPages]);

  const handlePageInput = useCallback(
    (text: string) => {
      const n = parseInt(text, 10);
      if (!isNaN(n) && n >= 1 && n <= totalPages) {
        setCurrentPage(n);
      }
    },
    [totalPages],
  );

  // Web 전용 래퍼 — createElement 로 raw DOM div 생성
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
      },
    },
    // 툴바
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
      // 페이지 내비게이션
      createElement(
        'button',
        {
          onClick: goToPrev,
          disabled: currentPage <= 1,
          style: toolbar_btn_style(currentPage <= 1),
          'aria-label': '이전 페이지',
          title: '이전 페이지',
        },
        '‹',
      ),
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
        createElement(
          'span',
          { style: { fontSize: 13, color: '#6B7280' } },
          `/ ${totalPages}`,
        ),
      ),
      createElement(
        'button',
        {
          onClick: goToNext,
          disabled: currentPage >= totalPages,
          style: toolbar_btn_style(currentPage >= totalPages),
          'aria-label': '다음 페이지',
          title: '다음 페이지',
        },
        '›',
      ),
      // 구분선
      createElement('div', {
        style: { width: 1, height: 20, background: '#E5E7EB', margin: '0 4px' },
      }),
      // 줌 컨트롤
      createElement(
        'button',
        {
          onClick: zoomOut,
          disabled: ZOOM_LEVELS.indexOf(zoom) === 0,
          style: toolbar_btn_style(ZOOM_LEVELS.indexOf(zoom) === 0),
          'aria-label': '축소',
          title: '축소',
        },
        '−',
      ),
      createElement(
        'span',
        { style: { fontSize: 13, color: '#374151', minWidth: 40, textAlign: 'center' } },
        ZOOM_LABELS[zoom],
      ),
      createElement(
        'button',
        {
          onClick: zoomIn,
          disabled: ZOOM_LEVELS.indexOf(zoom) === ZOOM_LEVELS.length - 1,
          style: toolbar_btn_style(ZOOM_LEVELS.indexOf(zoom) === ZOOM_LEVELS.length - 1),
          'aria-label': '확대',
          title: '확대',
        },
        '+',
      ),
      // Spacer
      createElement('div', { style: { flex: 1 } }),
      // Fullscreen
      createElement(
        'button',
        {
          onClick: toggleFullscreen,
          style: toolbar_btn_style(false),
          'aria-label': isFullscreen ? '전체화면 종료' : '전체화면',
          title: isFullscreen ? '전체화면 종료' : '전체화면',
        },
        isFullscreen ? '⊡' : '⊞',
      ),
    ),

    // Canvas 영역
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
                borderTopColor: '#FFFFFF',
                borderRadius: '50%',
                animation: 'spin 1s linear infinite',
              },
            }),
            createElement('span', { style: { fontSize: 13 } }, 'PDF 로드 중…'),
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
              createElement(
                'button',
                {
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
                },
                '다시 시도',
              ),
            )
          : createElement('canvas', {
              ref: canvasRef,
              style: {
                boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
                maxWidth: '100%',
              },
              'aria-label': `PDF 페이지 ${currentPage} / ${totalPages}`,
            }),
    ),
  );
}

/** CSS-in-JS toolbar button style helper */
function toolbar_btn_style(disabled: boolean): Record<string, unknown> {
  return {
    padding: '4px 10px',
    border: '1px solid #D1D5DB',
    borderRadius: 6,
    background: disabled ? '#F9FAFB' : '#FFFFFF',
    color: disabled ? '#9CA3AF' : '#374151',
    cursor: disabled ? 'not-allowed' : 'pointer',
    fontSize: 14,
    lineHeight: 1.4,
    minWidth: 30,
  };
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
 * Native: 외부 앱 열기 CTA.
 *
 * @example
 * ```tsx
 * <PdfViewer
 *   pdfUrl="http://localhost:8000/static/assets/C01/drive_ff37fc3a91.pdf"
 *   initialPage={1}
 *   sectionAnchors={body.section_anchors}
 * />
 * ```
 */
export function PdfViewer({ pdfUrl, initialPage = 1, sectionAnchors }: PdfViewerProps) {
  if (Platform.OS === 'web') {
    return (
      <WebPdfViewer
        pdfUrl={pdfUrl}
        initialPage={initialPage}
        sectionAnchors={sectionAnchors}
      />
    );
  }
  return <NativePdfCta pdfUrl={pdfUrl} />;
}

// ─── Page jump helper (외부에서 호출 가능) ──────────────────────────

/**
 * PdfViewer 에 페이지 점프를 지시하는 이벤트 이름.
 * PdfSectionNav → PdfViewer 간 통신에 사용 (ref 대신 콜백 props).
 */
export type PdfJumpHandler = (page: number) => void;
