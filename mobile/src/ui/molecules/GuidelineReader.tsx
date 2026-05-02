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
  List,
  Search as SearchIcon,
  X,
} from 'lucide-react-native';
import { createElement, useMemo, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, Text, TextInput, View } from 'react-native';

import { fetchGuidelineBody, type GuidelineBodyDoc } from '@/lib/guidelineBody';
import {
  assetAbsoluteUrl,
  fetchGuidelineAssets,
  type GuidelineAssetItem,
} from '@/lib/api';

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

    // Round 32 — Tier 2: iframe-embed. Render embed_url inline (web) or
    // external CTA (native). Falls back to BodyShell sections if iframe blocked.
    if (body.tier === 2 && body.is_embed && body.embed_url) {
      return (
        <IframeFallback
          url={body.embed_url}
          copy={copy}
          setIframeFailed={setIframeFailed}
          iframeFailed={iframeFailed}
        />
      );
    }

    // Round 32 — Tier 3: external CTA only. Skip iframe entirely.
    if (body.tier === 3) {
      const target = data.official_url ?? fallbackUrl;
      return (
        <IframeFallback
          url={target}
          copy={copy}
          setIframeFailed={setIframeFailed}
          iframeFailed
          note="외부 학회 페이지에서 본문을 열람하세요."
        />
      );
    }

    // Tier 1 (or untagged legacy bodies) — render structured sections.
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
 * BodyShell — Round 28: PDF 토글 + 본문 검색 wrapper.
 *
 * View modes:
 *  - 'sections' (default): collapsible accordion
 *  - 'pdf': 다운로드된 원본 PDF (web iframe; native = open external)
 *
 * 검색어 입력 시 sections를 필터해 매치된 섹션만 펼침.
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
  const [query, setQuery] = useState('');

  const assetsQ = useQuery({
    queryKey: ['guideline-assets', guidelineId],
    queryFn: () => fetchGuidelineAssets(guidelineId),
    staleTime: 10 * 60_000,
    retry: 1,
  });

  // Pick first downloaded PDF as the "원본"
  const mainPdf: GuidelineAssetItem | undefined = useMemo(() => {
    const items = assetsQ.data?.items ?? [];
    return items.find((i) => i.downloaded && i.local_url);
  }, [assetsQ.data]);

  const pdfUrl = mainPdf?.local_url ? assetAbsoluteUrl(mainPdf.local_url) : null;

  return (
    <View>
      {/* Toolbar — view toggle + search */}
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
        {view === 'sections' ? (
          <View className="flex-1 bg-white border border-bg-tertiary rounded-full px-3 py-1.5 flex-row items-center">
            <SearchIcon size={12} color="#8B95A1" strokeWidth={2.2} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="본문 검색"
              placeholderTextColor="#B0B8C1"
              className="flex-1 text-fg-primary text-xs ml-1.5 py-0"
              accessibilityLabel="가이드라인 본문 검색"
            />
            {query ? (
              <Pressable onPress={() => setQuery('')} className="active:opacity-60">
                <X size={11} color="#8B95A1" strokeWidth={2.2} />
              </Pressable>
            ) : null}
          </View>
        ) : null}
      </View>

      <BodyHeader
        status={body._status}
        source={officialUrl}
        publisher={body.publisher}
        copy={copy}
      />

      {view === 'pdf' && pdfUrl ? (
        <PdfView url={pdfUrl} fallback={officialUrl} />
      ) : (
        <BodySections body={body} query={query} />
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
      <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden" style={{ height: 600 }}>
        {createElement('iframe', {
          src: url,
          style: { width: '100%', height: '100%', border: 'none' },
          title: 'Guideline PDF',
        })}
      </View>
    );
  }
  // Native: tap to open in system PDF viewer (avoid bundling react-native-pdf)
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
 * Collapsible body sections — Round 28 fix.
 *
 * 사용자 요청: "큰 주제 - 소주제 - 어떤 파트" 폴더 구조처럼 보이게.
 * 짧은 가이드라인 (< 4 sections) 은 모두 펼침, 길면 접힘 + TOC 우선.
 */
function BodySections({ body, query = '' }: { body: GuidelineBodyDoc; query?: string }) {
  const q = query.trim().toLowerCase();

  // Filter sections by query — match against heading + paragraphs
  const filteredSections = useMemo(() => {
    if (!q) return body.sections.map((s, i) => ({ s, originalIdx: i }));
    return body.sections
      .map((s, i) => ({ s, originalIdx: i }))
      .filter(({ s }) => {
        if (s.heading.toLowerCase().includes(q)) return true;
        return s.paragraphs.some((p) => p.toLowerCase().includes(q));
      });
  }, [body.sections, q]);

  const sectionCount = filteredSections.length;
  const isLong = sectionCount >= 4;
  const [openIdx, setOpenIdx] = useState<Set<number>>(() => {
    if (!isLong) return new Set(body.sections.map((_, i) => i));
    return new Set([0]);
  });

  // When a query is active, auto-expand all matching sections
  const effectiveOpen = useMemo(() => {
    if (!q) return openIdx;
    return new Set(filteredSections.map(({ originalIdx }) => originalIdx));
  }, [q, openIdx, filteredSections]);

  function toggle(i: number) {
    setOpenIdx((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  }
  function expandAll() {
    setOpenIdx(new Set(body.sections.map((_, i) => i)));
  }
  function collapseAll() {
    setOpenIdx(new Set());
  }

  const allOpen = openIdx.size === sectionCount;
  const noneOpen = openIdx.size === 0;

  return (
    <View>
      {/* TOC header (long guidelines only) */}
      {isLong ? (
        <View className="bg-bg-secondary rounded-2xl px-4 py-3 mb-3 flex-row items-center justify-between">
          <View className="flex-row items-center">
            <List size={12} color="#7A8497" strokeWidth={2.4} />
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
              목차 · {sectionCount} 섹션
            </Text>
          </View>
          <Pressable
            onPress={allOpen ? collapseAll : expandAll}
            className="px-2 py-0.5 active:opacity-60"
          >
            <Text className="text-accent-600 text-2xs font-extrabold">
              {allOpen ? '모두 접기' : '모두 펴기'}
            </Text>
          </Pressable>
        </View>
      ) : null}

      {/* Search empty state */}
      {q && filteredSections.length === 0 ? (
        <View className="bg-bg-secondary rounded-2xl p-6 items-center">
          <Text className="text-fg-tertiary text-sm">"{q}" 매칭 없음</Text>
          <Text className="text-fg-tertiary text-2xs mt-1.5">다른 키워드로 시도해보세요.</Text>
        </View>
      ) : null}

      {/* Sections — collapsible accordion (filtered by query) */}
      <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden">
        {filteredSections.map(({ s, originalIdx }, i) => {
          const open = effectiveOpen.has(originalIdx);
          const isLast = i === filteredSections.length - 1;
          return (
            <View key={originalIdx} className={!isLast ? 'border-b border-bg-tertiary' : ''}>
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
                <Text className="flex-1 text-fg-primary text-sm font-extrabold leading-5">
                  {s.heading}
                </Text>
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
                    <Text key={j} className="text-fg-secondary text-sm leading-6 mb-1.5">
                      {p}
                    </Text>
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

      {/* Web only: iframe embed. Sandbox permissive enough for content but
          blocks top-level redirects. URL is validated http(s) only and
          attribute-escaped before injection. */}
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
