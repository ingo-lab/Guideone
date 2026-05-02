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
  type GuidelineAssetItem,
} from '@/lib/api';

import { HighlightedText } from './HighlightedText';
import { InGuidelineSearch } from './InGuidelineSearch';
import { SectionTOC } from './SectionTOC';

interface Props {
  guidelineId: string;
  /** Fallback URL when body unavailable — shown as "원문 페이지 열기" button */
  fallbackUrl: string;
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
export function GuidelineReader({ guidelineId, fallbackUrl, copy }: Props) {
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
      return (
        <>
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
            note="외부 학회 페이지에서 본문을 열람하세요."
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
  return (
    <View className="mb-3 bg-bg-secondary border border-bg-tertiary rounded-xl px-3 py-2 flex-row items-center">
      <Text className="text-fg-tertiary text-2xs leading-4 flex-1">
        본문 임베드 모드 — 검색은 학회 페이지에서 직접 이용하세요.
      </Text>
    </View>
  );
}

function BodyHeader({
  status,
  source,
  publisher,
  copy,
}: {
  status: string | undefined;
  source: string | undefined;
  publisher: string | undefined;
  copy: Props['copy'];
}) {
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
      {status === 'poc-stub' ? (
        <View className="bg-warning/10 px-2 py-0.5 rounded-md">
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
 * Lifts `query` state so InGuidelineSearch, SectionTOC, and BodySections
 * all share the same query + match data. View modes: 'sections' | 'pdf'.
 *
 * Search integration:
 *  - InGuidelineSearch rendered above SectionTOC and sections.
 *  - SectionTOC rendered below search (long guidelines only).
 *  - When query non-empty: BodySections auto-expands matching sections only;
 *    empty query → TOC-jump-expanded sections take priority.
 *  - Match counts fed to InGuidelineSearch via useMemo.
 *  - currentMatch / onPrev / onNext cycle through matches by incrementing
 *    a counter (visual only — no per-paragraph scroll position on RN without
 *    measured refs, which would require a separate round).
 */
function BodyShell({
  body,
  guidelineId,
  officialUrl,
  copy,
}: {
  body: GuidelineBodyDoc;
  guidelineId: string;
  officialUrl?: string;
  copy: Props['copy'];
}) {
  const [view, setView] = useState<'sections' | 'pdf'>('sections');
  // Lifted query: shared by InGuidelineSearch + BodySections
  const [query, setQuery] = useState('');
  // currentMatch: 1-based index cycling through all hits
  const [currentMatch, setCurrentMatch] = useState(0);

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

  const pdfUrl = mainPdf?.local_url ? assetAbsoluteUrl(mainPdf.local_url) : null;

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

  return (
    <View>
      {/* View mode toggle (섹션 / 원본 PDF) */}
      <View className="flex-row items-center gap-2 mb-3">
        <View className="flex-row bg-bg-secondary rounded-full p-0.5">
          <Pressable
            onPress={() => setView('sections')}
            className={`px-3 py-1.5 rounded-full ${
              view === 'sections' ? 'bg-white shadow-sm' : ''
            }`}
            accessibilityRole="button"
            accessibilityState={{ selected: view === 'sections' }}
          >
            <Text
              className={`text-2xs font-extrabold ${
                view === 'sections' ? 'text-fg-primary' : 'text-fg-tertiary'
              }`}
            >
              섹션
            </Text>
          </Pressable>
          <Pressable
            onPress={() => pdfUrl && setView('pdf')}
            disabled={!pdfUrl}
            className={`px-3 py-1.5 rounded-full ${
              view === 'pdf' ? 'bg-white shadow-sm' : ''
            } ${!pdfUrl ? 'opacity-40' : ''}`}
            accessibilityRole="button"
            accessibilityState={{ selected: view === 'pdf', disabled: !pdfUrl }}
          >
            <Text
              className={`text-2xs font-extrabold ${
                view === 'pdf' ? 'text-fg-primary' : 'text-fg-tertiary'
              }`}
            >
              원본 PDF
            </Text>
          </Pressable>
        </View>
      </View>

      {/* In-guideline search bar — sections mode only */}
      {view === 'sections' ? (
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
      />

      {view === 'pdf' && pdfUrl ? (
        <PdfView url={pdfUrl} fallback={officialUrl} />
      ) : (
        <BodySections
          body={body}
          query={query}
          sectionMatches={matchCounts.sectionMatches}
          isLong={isLong}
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

function PdfView({ url, fallback }: { url: string; fallback?: string }) {
  if (Platform.OS === 'web') {
    return (
      <View
        className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden"
        style={{ height: 600 }}
      >
        {createElement('iframe', {
          src: url,
          style: { width: '100%', height: '100%', border: 'none' },
          title: 'Guideline PDF',
        })}
      </View>
    );
  }
  return (
    <Pressable
      onPress={() => Linking.openURL(url)}
      className="bg-white border border-bg-tertiary rounded-2xl p-6 items-center active:opacity-80"
    >
      <FileText size={28} color="#0F7575" strokeWidth={2.2} />
      <Text className="text-fg-primary text-sm font-extrabold mt-3">PDF 열기</Text>
      <Text className="text-fg-tertiary text-2xs mt-1.5">
        시스템 PDF 뷰어에서 열립니다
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
 */
function BodySections({
  body,
  query = '',
  sectionMatches,
  isLong,
}: {
  body: GuidelineBodyDoc;
  query?: string;
  sectionMatches: Record<number, number>;
  isLong: boolean;
}) {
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
          <Text className="text-fg-tertiary text-sm">검색 결과 없음</Text>
          <Text className="text-fg-tertiary text-2xs mt-1.5">
            다른 키워드로 시도해보세요.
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
                accessibilityLabel={`${s.heading} ${open ? '접기' : '펼치기'}`}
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
                      {hitCount}개 일치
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
                      className="text-fg-secondary text-sm leading-6 mb-1.5"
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
            참고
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
