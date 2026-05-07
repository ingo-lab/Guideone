import { useQuery } from '@tanstack/react-query';
import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import { ChevronRight, ExternalLink, Microscope, Sparkles, TrendingUp, WifiOff } from 'lucide-react-native';
import { memo } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { getCachedJSON } from '@/data/cache';
import { searchPubMed, type PubMedPaper, type PubMedSearchParams } from '@/lib/pubmed';

interface Props {
  /** Search expression — typically guideline title_en + key terms */
  query: string;
  /** Limit results — default 8 (compact list inside detail page) */
  retmax?: number;
  /** Filter to last N years — default 5. Ignored when `from`/`to` provided. */
  recentYears?: number;
  /** Year range filter — start year inclusive (overrides recentYears). */
  from?: number;
  /** Year range filter — end year inclusive (overrides recentYears). */
  to?: number;
  /** PubMed server sort. 'pub_date' (default) or 'relevance'. */
  serverSort?: 'pub_date' | 'relevance';
  /** Show "PubMed에서 더 보기" link to NCBI search results */
  pubmedSearchHref?: string;
  /**
   * Client-side post-sort applied AFTER PubMed returns results.
   *  - 'pub_date'      = leave as PubMed-returned (NCBI sort)
   *  - 'impact_factor' = our own JCR snapshot, descending
   * Default: 'pub_date'
   */
  clientSort?: 'pub_date' | 'impact_factor';
  /** Drop papers with IF below this threshold. null/0 = no filter. */
  minImpactFactor?: number | null;
  /** When IF filter is active, show "missing IF" papers as well? Default true (IF unknown shouldn't disappear). */
  includeUnknownIf?: boolean;
  /** Localized strings — passed in to keep component lang-agnostic */
  copy?: {
    loading: string;
    error: string;
    empty: string;
    seeMore: string;
    impactFactor: string;
  };
}

/**
 * Renders a compact list of PubMed papers with title / authors / journal /
 * year / approximate impact factor. Tap a row → opens the article on
 * PubMed (NCBI). easyPubMedicine-style affordances:
 *
 *   • Each row shows the journal IF if we have a snapshot for it
 *   • IF >= 20 gets a "highlight" tint to surface high-impact papers
 *   • Recency-first sort (NCBI `sort=pub_date`)
 *   • Caps results to keep the detail page from becoming a paper firehose
 */
export function PubMedList({
  query,
  retmax = 8,
  recentYears = 5,
  from,
  to,
  serverSort = 'pub_date',
  pubmedSearchHref,
  clientSort = 'pub_date',
  minImpactFactor = null,
  includeUnknownIf = true,
  copy = {
    loading: 'PubMed 에서 검색 중…',
    error: 'PubMed 에 닿지 못했어요. 잠시 후 다시 시도해주세요.',
    empty: '관련 논문이 없습니다',
    seeMore: 'PubMed 에서 더 보기',
    impactFactor: 'IF',
  },
}: Props) {
  // Year range overrides recentYears when provided
  const useRange = typeof from === 'number' || typeof to === 'number';

  // Build a deterministic cache key based on all query params
  const cacheKey = `pubmed:${query}:${retmax}:${useRange ? `${from}-${to}` : `last-${recentYears}`}:${serverSort}`;

  const searchParams: PubMedSearchParams = useRange
    ? { term: query, retmax, from, to, sort: serverSort }
    : { term: query, retmax, recentYears, sort: serverSort };

  const q = useQuery({
    queryKey: ['pubmed', query, retmax, useRange ? `${from}-${to}` : `last-${recentYears}`, serverSort],
    queryFn: () =>
      // F240: wrap with getCachedJSON for 24hr offline cache
      getCachedJSON<PubMedPaper[]>(
        cacheKey,
        () => searchPubMed(searchParams),
        { ttlMs: 24 * 60 * 60 * 1000 },
      ),
    staleTime: 5 * 60_000, // TanStack Query in-memory staleness (shorter than AsyncStorage TTL)
    enabled: query.length > 0,
    retry: 1,
  });

  const router = useRouter();

  if (q.isLoading) {
    return (
      <View className="bg-white border border-bg-tertiary rounded-2xl p-5 flex-row items-center">
        <ActivityIndicator color="#10B981" />
        <Text className="text-fg-tertiary text-xs ml-3">{copy.loading}</Text>
      </View>
    );
  }

  if (q.isError) {
    // F240: differentiate between offline (no data) and generic error
    const isOffline =
      q.error instanceof TypeError &&
      (q.error.message.includes('Network request failed') ||
        q.error.message.includes('Failed to fetch'));

    if (isOffline) {
      return (
        <View className="bg-bg-secondary border border-bg-tertiary rounded-2xl p-5 items-center">
          <WifiOff size={24} color="#B0B8C1" strokeWidth={2} />
          <Text className="text-fg-secondary text-sm font-bold mt-2 text-center">
            오프라인 — 마지막 검색 결과 없음
          </Text>
          <Text className="text-fg-tertiary text-xs mt-1.5 text-center leading-4">
            온라인 복구 시 검색 결과를 불러옵니다.{'\n'}
            이전에 검색한 결과가 있으면 자동으로 표시됩니다.
          </Text>
        </View>
      );
    }

    return (
      <View className="bg-white border border-bg-tertiary rounded-2xl p-4">
        <Text className="text-fg-tertiary text-sm">{copy.error}</Text>
      </View>
    );
  }

  const rawPapers = q.data ?? [];

  // Client-side filter (IF threshold) + sort (IF desc when requested).
  // PubMed E-utilities can't sort by IF — that's our own JCR snapshot field.
  let papers = rawPapers;
  if (typeof minImpactFactor === 'number' && minImpactFactor > 0) {
    papers = papers.filter((p) => {
      if (p.impactFactor == null) return includeUnknownIf;
      return p.impactFactor >= minImpactFactor;
    });
  }
  if (clientSort === 'impact_factor') {
    papers = [...papers].sort((a, b) => (b.impactFactor ?? -1) - (a.impactFactor ?? -1));
  }

  if (papers.length === 0) {
    return (
      <View className="bg-bg-secondary rounded-2xl p-5">
        <Text className="text-fg-tertiary text-sm">{copy.empty}</Text>
      </View>
    );
  }

  return (
    <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden">
      {papers.map((p, i) => (
        <PaperRow
          key={p.pmid}
          paper={p}
          isLast={i === papers.length - 1}
          impactLabel={copy.impactFactor}
          onPress={() => router.push({ pathname: '/paper/[pmid]', params: { pmid: p.pmid } })}
        />
      ))}
      {pubmedSearchHref ? (
        <Pressable
          onPress={() => Linking.openURL(pubmedSearchHref)}
          accessibilityRole="link"
          className="px-4 py-3 flex-row items-center justify-center bg-bg-secondary active:opacity-80"
        >
          <Microscope size={13} color="#0F7575" strokeWidth={2.4} />
          <Text className="text-brand-700 text-xs font-extrabold ml-1.5">{copy.seeMore}</Text>
          <ExternalLink size={12} color="#0F7575" strokeWidth={2.4} />
        </Pressable>
      ) : null}
    </View>
  );
}

/**
 * PaperRow — memoized so re-renders of the parent PubMedList (e.g. on parent
 * scroll, deferred query updates) don't repaint each row.  Round 51 perf.
 */
const PaperRow = memo(function PaperRow({
  paper,
  isLast,
  impactLabel,
  onPress,
}: {
  paper: PubMedPaper;
  isLast: boolean;
  impactLabel: string;
  onPress: () => void;
}) {
  const high = (paper.impactFactor ?? 0) >= 20;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${paper.title}, ${paper.journal} ${paper.year ?? ''}`}
      className={`px-4 py-3 active:bg-bg-secondary ${
        !isLast ? 'border-b border-bg-tertiary' : ''
      }`}
    >
      <View className="flex-row items-center gap-1.5 flex-wrap mb-1">
        {paper.journal ? (
          <Text className="text-brand-700 text-2xs font-extrabold">{paper.journal}</Text>
        ) : null}
        {paper.year ? (
          <Text className="text-fg-tertiary text-2xs font-bold tabular-nums">
            · {paper.year}
          </Text>
        ) : null}
        {paper.impactFactor != null ? (
          <View
            className={`flex-row items-center px-1.5 py-0.5 rounded-md ${
              high ? 'bg-accent-50' : 'bg-bg-secondary'
            }`}
          >
            {high ? (
              <Sparkles size={9} color="#059669" strokeWidth={2.6} />
            ) : (
              <TrendingUp size={9} color="#4E5968" strokeWidth={2.4} />
            )}
            <Text
              className={`text-2xs font-extrabold ml-0.5 tabular-nums ${
                high ? 'text-accent-700' : 'text-fg-secondary'
              }`}
            >
              {impactLabel} {paper.impactFactor.toFixed(1)}
            </Text>
          </View>
        ) : null}
      </View>
      <Text className="text-fg-primary text-sm font-semibold leading-5" numberOfLines={3}>
        {paper.title}
      </Text>
      <Text className="text-fg-tertiary text-2xs mt-1" numberOfLines={1}>
        {paper.authors}
      </Text>
    </Pressable>
  );
});
