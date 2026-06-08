import { useQuery } from '@tanstack/react-query';
import * as Linking from 'expo-linking';
import {
  AlertTriangle,
  BookOpen,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  FileText,
  Globe,
} from 'lucide-react-native';
import { createElement, useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, Text, View } from 'react-native';

import { fetchGuidelineBody, type GuidelineBodyDoc } from '@/lib/guidelineBody';
import {
  assetAbsoluteUrl,
  fetchGuidelineAssets,
  fetchGuidelinePdfUrl,
  type GuidelineAssetItem,
} from '@/lib/api';
import { t } from '@/i18n/strings';
import { useResponsive } from '@/lib/useResponsive';
import { useSettingsStore, type BodyViewMode, type Lang } from '@/stores/settings';
import { PdfViewer, PdfLicenseBlocked } from './PdfViewer';

import { AiSummaryCard } from './AiSummaryCard';
import { HighlightedText } from './HighlightedText';
import { InGuidelineSearch } from './InGuidelineSearch';
import { QuickReferenceCard } from './QuickReferenceCard';
import { RecommendationsSummary } from './RecommendationsSummary';
import { SectionTOC } from './SectionTOC';

interface Props {
  guidelineId: string;
  /** Fallback URL when body unavailable — shown as "원문 페이지 열기" button */
  fallbackUrl: string;
  /**
   * Pattern C — Reading mode font scale multiplier.
   * 1.0 = normal. Injected by detail screen based on readingFontScale store.
   * BodySections applies this to paragraph text size and line-height.
   */
  readingFontScale?: number;
  /**
   * F102 — Global font scale preference from settings (0.9–1.3).
   * Combined multiplicatively with readingFontScale in BodySections.
   * Defaults to 1.0 when not provided.
   */
  globalFontScale?: number;
  /** Lang-aware copy injected by parent screen */
  copy: {
    loadingBody: string;
    bodySource: string;
    pocBadge: string;
    sectionPending: string;
    sectionForbidden: string;
    iframeFallback: string;
    openExternal: string;
    showInapp: string;
    showExternal: string;
  };
  /**
   * Pattern G — Quick Reference Card navigation callbacks.
   * When provided, a QuickReferenceCard is rendered at the top of the Tier 1
   * body shell (below hero, above 3-mode toggle) for 5-second lookup.
   */
  quickRefNav?: {
    onNavigateToCards: () => void;
    onNavigateToCalc: () => void;
    onNavigateToInsurance: () => void;
    onScrollToBody: () => void;
    /** Count of curated Cards tab cards linked to this guideline */
    relatedCardCount?: number;
  };
}

/**
 * Multi-strategy guideline viewer.
 *
 * State machine:
 *   1. Backend body endpoint returns 'body' → render structured sections inline
 *   2. Returns 'pending' (Tier 1 but no body yet) → render placeholder + iframe
 *   3. Returns 'forbidden' (Tier 2/3) → render iframe of fallback URL
 *
 * For (2)/(3) we attempt iframe embedding (web only). Society sites that
 * set X-Frame-Options: DENY render blank — we always show a fallback
 * "open in new tab" link beside the frame so users have a path forward.
 *
 * On native (RN), we render a CTA tile instead of an iframe (RN web-view
 * dependency would balloon the bundle on web). Tap → Linking.openURL.
 */
export function GuidelineReader({ guidelineId, fallbackUrl, copy, readingFontScale = 1.0, globalFontScale = 1.0, quickRefNav }: Props) {
  const lang = useSettingsStore((s) => s.lang);
  const bodyQ = useQuery({
    queryKey: ['guideline-body', guidelineId],
    queryFn: ({ signal }) => fetchGuidelineBody(guidelineId, signal),
    staleTime: 5 * 60_000,
    retry: 1,
  });

  const [iframeFailed, setIframeFailed] = useState(false);

  if (bodyQ.isLoading) {
    return (
      <View className="bg-white border border-bg-tertiary rounded-2xl p-5 flex-row items-center">
        <ActivityIndicator color="#10B981" />
        <Text className="text-fg-tertiary text-xs ml-3">{copy.loadingBody}</Text>
      </View>
    );
  }

  if (bodyQ.isError || !bodyQ.data) {
    return (
      <IframeFallback
        url={fallbackUrl}
        copy={copy}
        setIframeFailed={setIframeFailed}
        iframeFailed={iframeFailed}
      />
    );
  }

  const data = bodyQ.data;

  if (data.kind === 'body') {
    const body = data.body;

    // Tier 2: iframe-embed. Render embed_url inline (web) or external CTA (native).
    if (body.tier === 2 && body.is_embed && body.embed_url) {
      // Round 50e — auto-downgrade notice. Hide it when OCR fallback already
      // upgraded the body successfully (extraction_method=ocr-* AND quality=good).
      const ocrSucceeded =
        body._extraction_method?.startsWith('ocr-') === true &&
        body._ocr_quality === 'good';
      return (
        <>
          {/* Round 50e — auto-downgrade notice. body 본문 추출 글리프 손상으로
              Tier 1 에서 Tier 2 로 강등된 경우 사용자에게 친절 안내. */}
          {body._garbled_downgrade && !ocrSucceeded ? <GarbledDowngradeNotice /> : null}
          <IframeSearchNotice />
          <IframeFallback
            url={body.embed_url}
            copy={copy}
            setIframeFailed={setIframeFailed}
            iframeFailed={iframeFailed}
          />
        </>
      );
    }

    // Tier 3: external CTA only. Skip iframe entirely.
    if (body.tier === 3) {
      const target = data.official_url ?? fallbackUrl;
      return (
        <>
          <IframeSearchNotice />
          <IframeFallback
            url={target}
            copy={copy}
            setIframeFailed={setIframeFailed}
            iframeFailed
            note={t(lang, 'guidelinereader.tier3Note')}
          />
        </>
      );
    }

    // Tier 1 (or untagged legacy bodies) — render structured sections with search.
    return (
      <BodyShell
        body={body}
        guidelineId={guidelineId}
        officialUrl={data.official_url}
        copy={copy}
        readingFontScale={readingFontScale}
        globalFontScale={globalFontScale}
        quickRefNav={quickRefNav}
      />
    );
  }

  return (
    <IframeFallback
      url={fallbackUrl}
      copy={copy}
      setIframeFailed={setIframeFailed}
      iframeFailed={iframeFailed}
      note={data.kind === 'pending' ? copy.sectionPending : copy.sectionForbidden}
    />
  );
}

/** Small one-line notice rendered above iframe/Tier-2/3 blocks in lieu of the search bar. */
function IframeSearchNotice() {
  const lang = useSettingsStore((s) => s.lang);
  return (
    <View className="mb-3 bg-bg-secondary border border-bg-tertiary rounded-xl px-3 py-2 flex-row items-center">
      <Text className="text-fg-tertiary text-2xs leading-4 flex-1">
        {t(lang, 'guidelinereader.embedNotice')}
      </Text>
    </View>
  );
}

/**
 * Round 50e — friendly notice when a Tier 1 body was auto-downgraded to
 * Tier 2 due to garbled glyph extraction (>=50% sections unreadable).
 * Shown above the iframe so users understand why the inline reader is gone.
 */
function GarbledDowngradeNotice() {
  const lang = useSettingsStore((s) => s.lang);
  return (
    <View className="mb-3 bg-warning/5 border border-warning/30 rounded-xl px-3 py-2.5 flex-row items-start">
      <AlertTriangle size={13} color="#F59E0B" strokeWidth={2.4} />
      <View className="flex-1 ml-2">
        <Text className="text-warning text-2xs font-extrabold leading-4">
          {t(lang, 'guidelinereader.garbledTitle')}
        </Text>
        <Text className="text-fg-secondary text-2xs mt-0.5 leading-4">
          {t(lang, 'guidelinereader.garbledBody')}
        </Text>
      </View>
    </View>
  );
}

function BodyHeader({
  status,
  source,
  publisher,
  copy,
  extractionMethod,
}: {
  status: string | undefined;
  source: string | undefined;
  publisher: string | undefined;
  copy: Props['copy'];
  /**
   * OCR fallback marker. Shows a small "OCR 추출" pill when the body was
   * re-extracted via tesseract/Claude vision (i.e. _extraction_method
   * starts with 'ocr-'). Hidden for normal pypdf-extracted bodies.
   */
  extractionMethod?: GuidelineBodyDoc['_extraction_method'];
}) {
  const lang = useSettingsStore((s) => s.lang);
  const ocrBadge = extractionMethod && extractionMethod.startsWith('ocr-');
  return (
    <View className="bg-accent-50 border border-accent-100 rounded-2xl p-3 mb-3 flex-row items-start">
      <BookOpen size={14} color="#059669" strokeWidth={2.4} />
      <View className="flex-1 ml-2">
        <Text className="text-accent-700 text-2xs font-extrabold">{copy.bodySource}</Text>
        <Text className="text-fg-secondary text-2xs mt-0.5" numberOfLines={2}>
          {publisher ?? '—'}
          {source ? ` · ${source.replace(/^https?:\/\//, '').slice(0, 50)}` : ''}
        </Text>
      </View>
      {ocrBadge ? (
        <View className="bg-accent-100 px-2 py-0.5 rounded-md ml-1.5">
          <Text className="text-accent-700 text-2xs font-extrabold">{t(lang, 'guidelinereader.ocrBadge')}</Text>
        </View>
      ) : null}
      {status === 'poc-stub' ? (
        <View className="bg-warning/10 px-2 py-0.5 rounded-md ml-1.5">
          <Text className="text-warning text-2xs font-extrabold">{copy.pocBadge}</Text>
        </View>
      ) : null}
    </View>
  );
}

/**
 * Match-count computation result — used to wire InGuidelineSearch status row.
 */
interface MatchCounts {
  totalMatches: number;
  /** sectionMatches[i] = number of paragraph-level token hits in section i */
  sectionMatches: Record<number, number>;
  matchingSections: number;
}

function computeMatchCounts(
  sections: GuidelineBodyDoc['sections'],
  query: string,
): MatchCounts {
  const q = query.trim();
  if (!q) return { totalMatches: 0, sectionMatches: {}, matchingSections: 0 };

  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  let re: RegExp;
  try {
    re = new RegExp(escaped, 'giu');
  } catch {
    return { totalMatches: 0, sectionMatches: {}, matchingSections: 0 };
  }

  const sectionMatches: Record<number, number> = {};
  let totalMatches = 0;
  let matchingSections = 0;

  sections.forEach((s, i) => {
    const headingCount = (s.heading.match(re) ?? []).length;
    const paraCount = s.paragraphs.reduce(
      (acc, p) => acc + (p.match(re) ?? []).length,
      0,
    );
    const count = headingCount + paraCount;
    // Reset lastIndex on global regex after each use
    re.lastIndex = 0;
    if (count > 0) {
      sectionMatches[i] = count;
      totalMatches += count;
      matchingSections += 1;
    }
  });

  return { totalMatches, sectionMatches, matchingSections };
}

/**
 * BodyShell — Tier 1 full viewer.
 *
 * View modes:
 *   'text'  — structured section accordion (always available)
 *   'pdf'   — PdfViewer canvas renderer (only when pdfUrl available)
 *   'split' — side-by-side text + PDF (wide screens only, needs pdfUrl)
 *
 * Toggle UI:
 *   Mobile + has-PDF:   2 segments  (텍스트 / PDF)
 *   Wide   + has-PDF:   3 segments  (텍스트 / PDF / 분할)
 *   No PDF:             no toggle shown
 *
 * Preference persisted in useSettingsStore.bodyViewMode.
 *
 * Search integration:
 *  - InGuidelineSearch only in 'text' and 'split' modes.
 *  - Match counts fed to InGuidelineSearch via useMemo.
 *  - currentMatch / onPrev / onNext cycle through matches.
 */
function BodyShell({
  body,
  guidelineId,
  officialUrl,
  copy,
  readingFontScale,
  globalFontScale = 1.0,
  quickRefNav,
}: {
  body: GuidelineBodyDoc;
  guidelineId: string;
  officialUrl?: string;
  copy: Props['copy'];
  readingFontScale: number;
  globalFontScale?: number;
  quickRefNav?: Props['quickRefNav'];
}) {
  const lang = useSettingsStore((s) => s.lang);
  const { isWide } = useResponsive();
  const persistedMode = useSettingsStore((s) => s.bodyViewMode);
  const setPersistedMode = useSettingsStore((s) => s.setBodyViewMode);
  // Pattern E — AI summary opt-in flag.
  const aiSummaryEnabled = useSettingsStore((s) => s.aiSummaryEnabled);

  // Lifted query: shared by InGuidelineSearch + BodySections
  const [query, setQuery] = useState('');
  // currentMatch: 1-based index cycling through all hits
  const [currentMatch, setCurrentMatch] = useState(0);
  // PDF section nav page state (lifted so PdfSectionNav + PdfViewer share)
  const [pdfPage, setPdfPage] = useState(1);

  const assetsQ = useQuery({
    queryKey: ['guideline-assets', guidelineId],
    queryFn: () => fetchGuidelineAssets(guidelineId),
    staleTime: 10 * 60_000,
    retry: 1,
  });

  const mainPdf: GuidelineAssetItem | undefined = useMemo(() => {
    const items = assetsQ.data?.items ?? [];
    return items.find((i) => i.downloaded && i.local_url);
  }, [assetsQ.data]);

  // Round 49b — PDF URL 우선순위 재정렬:
  //   1) backend /pdf-url 응답 (실시간, 단일 source of truth)
  //   2) assets manifest (assetAbsoluteUrl 로 backend host 적용)
  //   3) body.pdf_url 캐시 (마지막 폴백, 상대 경로면 backend host 적용)
  // 이전 순서는 body.pdf_url (enriched 시점의 캐시) 가 1순위였는데,
  // PDF 가 새로 다운/교체되면 캐시가 stale 한 filename 을 가리켜 404.
  // 또한 body.pdf_url 의 상대 경로 (`/static/...`) 가 frontend host 로
  // 잘못 resolve 되어 8081/static (404) 으로 가는 회귀 발생.
  const pdfUrl: string | null = useMemo(() => {
    // body.pdf_url 가 절대 경로면 trust (이전 enrich 가 절대 경로 박았던
    // 케이스). 상대면 assetAbsoluteUrl 로 backend host 결합.
    if (body.pdf_url) {
      return body.pdf_url.startsWith('http')
        ? body.pdf_url
        : assetAbsoluteUrl(body.pdf_url);
    }
    if (mainPdf?.local_url) return assetAbsoluteUrl(mainPdf.local_url);
    return null;
  }, [body.pdf_url, mainPdf]);

  // Round 46 — PDF license gate probe. Phase 0 returns 'ok' for everything
  // (no UI change). Phase 1 returns 'blocked' for UNKNOWN/proprietary →
  // PdfViewer is replaced by PdfLicenseBlocked empty state.
  const pdfGateQ = useQuery({
    queryKey: ['guideline-pdf-gate', guidelineId],
    queryFn: () => fetchGuidelinePdfUrl(guidelineId),
    staleTime: 10 * 60_000,
    retry: 0,
    // Only probe when we actually have a candidate PDF to show.
    enabled: pdfUrl !== null,
  });

  const licenseBlocked = pdfGateQ.data?.kind === 'blocked' ? pdfGateQ.data.data : null;
  // Round 49b — backend /pdf-url 응답이 도착하면 그걸 single source of
  // truth 로. body.pdf_url 캐시는 stale 가능 (PDF 교체 후 enrich 미실행
  // 시). backend 의 ok 응답 = filesystem 실시간 매니페스트.
  const liveBackendUrl =
    pdfGateQ.data?.kind === 'ok' ? pdfGateQ.data.data.pdf_url : null;
  const effectivePdfUrl = liveBackendUrl ?? pdfUrl;
  // hasPdf: there is something to render in the PDF tab — either the actual
  // viewer (license OK) or the license-blocked empty state. Both keep the
  // toggle visible so users can reach the explanation.
  const hasPdf = effectivePdfUrl !== null;

  // Clamp persisted mode to what is currently available
  const effectiveMode: BodyViewMode = useMemo(() => {
    if (!hasPdf) return 'text';
    if (persistedMode === 'split' && !isWide) return 'pdf';
    return persistedMode;
  }, [hasPdf, persistedMode, isWide]);

  const setMode = useCallback(
    (m: BodyViewMode) => {
      setPersistedMode(m);
    },
    [setPersistedMode],
  );

  // Compute match counts from query — memoised, recomputes only when query/sections change
  const matchCounts = useMemo(
    () => computeMatchCounts(body.sections, query),
    [body.sections, query],
  );

  const handleQueryChange = useCallback((q: string) => {
    setQuery(q);
    setCurrentMatch(q.trim() ? 1 : 0);
  }, []);

  const handlePrev = useCallback(() => {
    setCurrentMatch((prev) =>
      prev <= 1 ? matchCounts.totalMatches : prev - 1,
    );
  }, [matchCounts.totalMatches]);

  const handleNext = useCallback(() => {
    setCurrentMatch((prev) =>
      prev >= matchCounts.totalMatches ? 1 : prev + 1,
    );
  }, [matchCounts.totalMatches]);

  const isLong = body.sections.length >= 4;

  const sectionAnchors = body.section_anchors ?? [];

  // Show text pane when mode is 'text' or 'split'
  const showText = effectiveMode === 'text' || effectiveMode === 'split';
  // Show PDF pane when mode is 'pdf' or 'split'
  const showPdf = (effectiveMode === 'pdf' || effectiveMode === 'split') && hasPdf;

  return (
    <View>
      {/* ── Pattern G: Quick Reference Card (above mode toggle) ──── */}
      {quickRefNav ? (
        <QuickReferenceCard
          guidelineId={guidelineId}
          recommendations={body.recommendations ?? []}
          quickRef={body.quick_ref}
          relatedCardCount={quickRefNav.relatedCardCount ?? 0}
          onNavigateToCards={quickRefNav.onNavigateToCards}
          onNavigateToCalc={quickRefNav.onNavigateToCalc}
          onNavigateToInsurance={quickRefNav.onNavigateToInsurance}
          onScrollToBody={quickRefNav.onScrollToBody}
        />
      ) : null}

      {/* ── View mode toggle ─────────────────────────────────────── */}
      {hasPdf ? (
        <View className="flex-row items-center mb-3">
          <View className="flex-row bg-bg-secondary rounded-full p-0.5">
            <ModeTab
              label={t(lang, 'guidelinereader.modeText')}
              active={effectiveMode === 'text'}
              onPress={() => setMode('text')}
            />
            <ModeTab
              label={t(lang, 'guidelinereader.modePdf')}
              active={effectiveMode === 'pdf'}
              onPress={() => setMode('pdf')}
            />
            {/* 분할 모드는 wide 스크린에서만 노출 */}
            {isWide ? (
              <ModeTab
                label={t(lang, 'guidelinereader.modeSplit')}
                active={effectiveMode === 'split'}
                onPress={() => setMode('split')}
              />
            ) : null}
          </View>
        </View>
      ) : null}

      {/* ── In-guideline search bar — text/split modes only ──────── */}
      {showText ? (
        <InGuidelineSearch
          query={query}
          onQueryChange={handleQueryChange}
          totalMatches={matchCounts.totalMatches}
          matchingSections={matchCounts.matchingSections}
          currentMatch={currentMatch}
          onPrev={handlePrev}
          onNext={handleNext}
          iframeMode={false}
        />
      ) : null}

      <BodyHeader
        status={body._status}
        source={officialUrl}
        publisher={body.publisher}
        copy={copy}
        extractionMethod={body._extraction_method}
      />

      {/* ── Pattern A: Recommendations summary (Tier 1 only) ─────── */}
      {body.recommendations && body.recommendations.length > 0 ? (
        <RecommendationsSummary recommendations={body.recommendations} />
      ) : null}

      {/* ── Pattern E: AI Summary (opt-in via aiSummaryEnabled flag) ── */}
      {aiSummaryEnabled && body.sections.length > 0 ? (
        <AiSummaryCard guidelineId={guidelineId} body={body} />
      ) : null}

      {/* ── Content area ─────────────────────────────────────────── */}
      {effectiveMode === 'split' && isWide && showPdf ? (
        // Split layout — flex-row, each side 50%
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ flex: 1 }}>
            <BodySections
              body={body}
              query={query}
              sectionMatches={matchCounts.sectionMatches}
              isLong={isLong}
              readingFontScale={readingFontScale}
              globalFontScale={globalFontScale}
            />
          </View>
          <View style={{ flex: 1 }}>
            {licenseBlocked ? (
              <PdfLicenseBlocked
                message={licenseBlocked.message}
                officialUrl={licenseBlocked.official_url ?? officialUrl}
              />
            ) : (
              // Round 49d — PdfSectionNav 외부 sidebar 제거. PdfViewer 의
              // 자체 toolbar 의 "≡ 목차" 버튼 + drawer 가 같은 기능을
              // 담당. 두 컴포넌트 동시 렌더 시 화면에 "목차" UI 가 두 개
              // 떠서 사용자 혼란 (보고: "목차 뜨는 게 이상하다").
              <PdfViewer
                pdfUrl={effectivePdfUrl!}
                initialPage={pdfPage}
                sectionAnchors={sectionAnchors}
                searchQuery={query}
              />
            )}
          </View>
        </View>
      ) : showPdf && !showText ? (
        // PDF-only mode
        <View>
          {licenseBlocked ? (
            <PdfLicenseBlocked
              message={licenseBlocked.message}
              officialUrl={licenseBlocked.official_url ?? officialUrl}
            />
          ) : (
            <>
              {/* Round 49d — 외부 PdfSectionNav 제거 (toolbar 의 ≡ 목차 와 중복) */}
              <PdfViewer
                pdfUrl={effectivePdfUrl!}
                initialPage={pdfPage}
                sectionAnchors={sectionAnchors}
                searchQuery={query}
              />
            </>
          )}
        </View>
      ) : (
        // Text-only mode (default)
        <BodySections
          body={body}
          query={query}
          sectionMatches={matchCounts.sectionMatches}
          isLong={isLong}
          readingFontScale={readingFontScale}
          globalFontScale={globalFontScale}
        />
      )}

      {officialUrl ? (
        <Pressable
          onPress={() => Linking.openURL(officialUrl)}
          className="mt-3 bg-bg-secondary rounded-xl px-4 py-3 flex-row items-center justify-center active:opacity-80"
        >
          <Globe size={13} color="#0F7575" strokeWidth={2.4} />
          <Text className="text-brand-700 text-xs font-extrabold ml-1.5">
            {copy.openExternal}
          </Text>
          <ExternalLink size={11} color="#0F7575" strokeWidth={2.4} />
        </Pressable>
      ) : null}
    </View>
  );
}

/** Single pill in the 3-segment mode toggle */
function ModeTab({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      className={`px-3 py-1.5 rounded-full ${active ? 'bg-white shadow-sm' : ''}`}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
    >
      <Text
        className={`text-2xs font-extrabold ${active ? 'text-fg-primary' : 'text-fg-tertiary'}`}
      >
        {label}
      </Text>
    </Pressable>
  );
}

/**
 * Collapsible body sections — Round 28 + Round 33 integration.
 *
 * When query is active: shows only matching sections (auto-expanded).
 * When query is empty: all sections shown; long guidelines start with first
 * section open. SectionTOC tap expands the target section.
 * Every paragraph renders through HighlightedText so matches glow amber.
 *
 * Pattern C: readingFontScale scales paragraph font size and line-height
 * when reading mode is active. Heading size stays fixed for navigation clarity.
 *
 * F102: globalFontScale applies the user's persistent font size preference
 * (0.9–1.3) from settings. Combined multiplicatively with readingFontScale.
 */
function BodySections({
  body,
  query = '',
  sectionMatches,
  isLong,
  readingFontScale = 1.0,
  globalFontScale = 1.0,
}: {
  body: GuidelineBodyDoc;
  query?: string;
  sectionMatches: Record<number, number>;
  isLong: boolean;
  readingFontScale?: number;
  globalFontScale?: number;
}) {
  const lang = useSettingsStore((s) => s.lang);
  const q = query.trim();

  // When query active: show only sections that have matches.
  // When empty: show all.
  const visibleSections = useMemo(() => {
    if (!q) return body.sections.map((s, i) => ({ s, originalIdx: i }));
    return body.sections
      .map((s, i) => ({ s, originalIdx: i }))
      .filter(({ originalIdx }) => (sectionMatches[originalIdx] ?? 0) > 0);
  }, [body.sections, q, sectionMatches]);

  const [openIdx, setOpenIdx] = useState<Set<number>>(() => {
    if (!isLong) return new Set(body.sections.map((_, i) => i));
    return new Set([0]);
  });

  // When query is active, auto-expand all visible (matching) sections.
  const effectiveOpen = useMemo(() => {
    if (!q) return openIdx;
    return new Set(visibleSections.map(({ originalIdx }) => originalIdx));
  }, [q, openIdx, visibleSections]);

  const allExpanded = openIdx.size === body.sections.length;

  function toggle(i: number) {
    setOpenIdx((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  }

  // SectionTOC onJump: expand the target section + collapse others if long.
  const handleJump = useCallback(
    (index: number) => {
      setOpenIdx((prev) => {
        const next = new Set(prev);
        next.add(index);
        return next;
      });
    },
    [],
  );

  const handleToggleAll = useCallback(() => {
    if (allExpanded) {
      setOpenIdx(new Set<number>());
    } else {
      setOpenIdx(new Set(body.sections.map((_, i) => i)));
    }
  }, [allExpanded, body.sections]);

  // F102 + Pattern C — derive scaled font size and line height.
  // Base paragraph: 14px / 24px.
  // effectiveScale = globalFontScale (F102, 0.9–1.3) * readingFontScale (Pattern C, 0.8–2.0).
  // Minimum rendered size is clamped to 13px so recommendation-grade markers stay legible.
  const BASE_FONT = 14;
  const BASE_LINE = 24;
  const effectiveScale = globalFontScale * readingFontScale;
  const scaledFontSize = Math.max(13, BASE_FONT * effectiveScale);
  const scaledLineHeight = effectiveScale > 1.0 ? scaledFontSize * 1.8 : BASE_LINE;

  return (
    <View>
      {/* SectionTOC — long guidelines only, shown when no active query */}
      {isLong && !q ? (
        <SectionTOC
          sections={body.sections}
          onJump={handleJump}
          allExpanded={allExpanded}
          onToggleAll={handleToggleAll}
        />
      ) : null}

      {/* Search empty state */}
      {q && visibleSections.length === 0 ? (
        <View className="bg-bg-secondary rounded-2xl p-6 items-center">
          <Text className="text-fg-tertiary text-sm">{t(lang, 'guidelinereader.searchEmptyTitle')}</Text>
          <Text className="text-fg-tertiary text-2xs mt-1.5">
            {t(lang, 'guidelinereader.searchEmptyBody')}
          </Text>
        </View>
      ) : null}

      {/* Accordion sections */}
      <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden">
        {visibleSections.map(({ s, originalIdx }, i) => {
          const open = effectiveOpen.has(originalIdx);
          const isLast = i === visibleSections.length - 1;
          const hitCount = sectionMatches[originalIdx];
          return (
            <View
              key={originalIdx}
              className={!isLast ? 'border-b border-bg-tertiary' : ''}
            >
              <Pressable
                onPress={() => toggle(originalIdx)}
                className="px-4 py-3 flex-row items-start active:bg-bg-secondary"
                accessibilityRole="button"
                accessibilityState={{ expanded: open }}
                accessibilityLabel={`${s.heading} ${open ? t(lang, 'guidelinereader.a11yCollapse') : t(lang, 'guidelinereader.a11yExpand')}`}
              >
                <Text className="text-accent-600 text-2xs font-extrabold w-7 mt-0.5 tabular-nums">
                  {String(originalIdx + 1).padStart(2, '0')}
                </Text>
                <View className="flex-1">
                  <HighlightedText
                    text={s.heading}
                    query={query}
                    className="text-fg-primary text-sm font-extrabold leading-5"
                  />
                  {q && hitCount ? (
                    <Text className="text-accent-600 text-2xs mt-0.5">
                      {t(lang, 'guidelinereader.matchCount').replace('{count}', String(hitCount))}
                    </Text>
                  ) : null}
                </View>
                <View className="ml-2 mt-0.5">
                  {open ? (
                    <ChevronDown size={14} color="#8B95A1" strokeWidth={2.4} />
                  ) : (
                    <ChevronRight size={14} color="#8B95A1" strokeWidth={2.4} />
                  )}
                </View>
              </Pressable>
              {open ? (
                <View className="px-4 pb-4 pl-11">
                  {s.paragraphs.map((p, j) => (
                    <HighlightedText
                      key={j}
                      text={p}
                      query={query}
                      // F102 + Pattern C: apply scaled font size via style
                      // when either globalFontScale or readingFontScale differ from 1.0
                      className="text-fg-secondary leading-6 mb-1.5"
                      style={
                        effectiveScale !== 1.0
                          ? { fontSize: scaledFontSize, lineHeight: scaledLineHeight }
                          : { fontSize: BASE_FONT }
                      }
                    />
                  ))}
                </View>
              ) : null}
            </View>
          );
        })}
      </View>

      {/* External references */}
      {body.references_external && body.references_external.length > 0 ? (
        <View className="mt-4 px-4">
          <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
            {t(lang, 'guidelinereader.referencesLabel')}
          </Text>
          {body.references_external.map((r, i) => (
            <Text key={i} className="text-fg-tertiary text-2xs leading-5" numberOfLines={1}>
              · {r}
            </Text>
          ))}
        </View>
      ) : null}
    </View>
  );
}

/** Reject anything that isn't an http(s) URL — defense in depth before iframe injection. */
function isSafeHttpUrl(u: string): boolean {
  try {
    const url = new URL(u);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

/** Render a real DOM <iframe> on web. RN-web's View filters non-RN props,
 *  so we go through React.createElement which yields a raw DOM element. */
function WebIframe({ src }: { src: string }) {
  return createElement('iframe', {
    src,
    style: { width: '100%', height: 560, border: 0, display: 'block' },
    sandbox: 'allow-same-origin allow-scripts allow-forms allow-popups',
    referrerPolicy: 'no-referrer-when-downgrade',
    loading: 'lazy',
    title: 'guideline-source',
  });
}

function IframeFallback({
  url,
  copy,
  setIframeFailed,
  iframeFailed,
  note,
}: {
  url: string;
  copy: Props['copy'];
  setIframeFailed: (v: boolean) => void;
  iframeFailed: boolean;
  note?: string;
}) {
  const isWeb = Platform.OS === 'web';
  const isPdf = url.toLowerCase().endsWith('.pdf');
  const safeUrl = isSafeHttpUrl(url) ? url : null;

  return (
    <View>
      {note ? (
        <View className="bg-bg-secondary border border-bg-tertiary rounded-xl px-3 py-2 mb-3 flex-row items-start">
          <AlertTriangle size={12} color="#F59E0B" strokeWidth={2.4} />
          <Text className="text-fg-secondary text-2xs ml-2 flex-1 leading-4">{note}</Text>
        </View>
      ) : null}

      {isWeb && !iframeFailed && safeUrl ? (
        <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden">
          <WebIframe src={safeUrl} />
          <View className="px-3 py-2 bg-bg-secondary flex-row items-center justify-between">
            <Text className="text-fg-tertiary text-2xs flex-1" numberOfLines={1}>
              {copy.iframeFallback}
            </Text>
            <Pressable
              onPress={() => Linking.openURL(safeUrl)}
              className="bg-fg-primary rounded-full px-3 py-1.5 flex-row items-center active:opacity-80"
            >
              <Text className="text-white text-2xs font-extrabold mr-1">{copy.openExternal}</Text>
              <ExternalLink size={11} color="#FFFFFF" strokeWidth={2.4} />
            </Pressable>
          </View>
        </View>
      ) : (
        <Pressable
          onPress={() => Linking.openURL(url)}
          className="bg-fg-primary rounded-2xl p-4 flex-row items-center active:opacity-90"
        >
          <View className="w-10 h-10 rounded-xl bg-white/10 items-center justify-center mr-3">
            {isPdf ? (
              <FileText size={18} color="#FFFFFF" strokeWidth={2.2} />
            ) : (
              <ExternalLink size={18} color="#FFFFFF" strokeWidth={2.2} />
            )}
          </View>
          <View className="flex-1 mr-2">
            <Text className="text-white text-base font-extrabold">{copy.openExternal}</Text>
            <Text className="text-white/60 text-xs mt-0.5" numberOfLines={1}>
              {url.replace(/^https?:\/\//, '').slice(0, 60)}
            </Text>
          </View>
          <ExternalLink size={16} color="#FFFFFF" strokeWidth={2.2} />
        </Pressable>
      )}
    </View>
  );
}
