import { useQuery } from '@tanstack/react-query';
import * as Linking from 'expo-linking';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import {
  Bot,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FilePlus,
  Pill,
  Search as SearchIcon,
  Stethoscope,
  WifiOff,
  X,
} from 'lucide-react-native';
import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  buildSearchIndex,
  searchAll,
  type SearchResult,
} from '@/features/search/searchEngine';
import { t } from '@/i18n/strings';
import { fetchCards, fetchInsuranceList } from '@/lib/api';
import { useGuidelinesIndex } from '@/lib/queries/useGuidelinesIndex';
import { useClinicalSearch } from '@/lib/queries/useClinicalSearch';
import { useUnifiedSearch } from '@/lib/queries/useUnifiedSearch';
import { useRecentSearchesStore } from '@/stores/recentSearches';
import { useSearchFiltersStore } from '@/stores/searchFilters';
import { useSettingsStore } from '@/stores/settings';
import { useTimeout } from '@/lib/hooks/useTimeout';
import { SearchFilterChipBar } from '@/ui/molecules/SearchFilterChipBar';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { TimeoutOverlay } from '@/ui/molecules/TimeoutOverlay';
import { Eyebrow } from '@/ui/atoms/Eyebrow';

const SUGGESTIONS = ['고혈압', '당뇨병', '결핵', 'STEMI', '폐렴', '심방세동', '갑상선', '예방접종'];

const REC_TONES: Record<string, { dot: string; text: string }> = {
  'Class I': { dot: 'bg-rec-classI', text: 'text-rec-classI' },
  'Class IIa': { dot: 'bg-rec-classIIa', text: 'text-rec-classIIa' },
  'Class IIb': { dot: 'bg-rec-classIIb', text: 'text-rec-classIIb' },
  'Class III': { dot: 'bg-rec-classIII', text: 'text-rec-classIII' },
};

/**
 * Citation-pinned guideline result card (F210).
 *
 * Copyright safety: only metadata is rendered — no body text from the
 * guideline is stored or displayed. The "학회 사이트로 이동" button
 * opens the society's official URL via Linking.openURL (external browser).
 */
function GuidelineResultCard({
  result,
  isLast,
  onPress,
  onOpdPress,
}: {
  result: SearchResult;
  isLast: boolean;
  onPress: () => void;
  /** R195 Phase B — navigate to /opd/[id] */
  onOpdPress: () => void;
}) {
  const tone = result.recommendation ? REC_TONES[result.recommendation] : null;

  return (
    <View
      className={`px-4 py-3.5 ${isLast ? '' : 'border-b border-bg-tertiary'}`}
    >
      {/* Row 1: type badge + 권고등급 badge */}
      <View className="flex-row items-center gap-2 flex-wrap mb-1.5">
        <View className="bg-brand-50 px-2 py-0.5 rounded-md">
          <Text className="text-brand-700 text-2xs font-bold">가이드라인</Text>
        </View>

        {tone ? (
          <View className="flex-row items-center">
            <View className={`w-1.5 h-1.5 rounded-full ${tone.dot} mr-1.5`} />
            <Text className={`${tone.text} text-2xs font-extrabold tracking-wide`}>
              {result.recommendation}
            </Text>
          </View>
        ) : null}

        {result.publicationYear ? (
          <View className="bg-bg-secondary px-2 py-0.5 rounded-md">
            <Text className="text-fg-tertiary text-2xs font-semibold">
              {result.publicationYear}
            </Text>
          </View>
        ) : null}
      </View>

      {/* Row 2: guideline title */}
      <Text
        className="text-fg-primary text-base font-semibold leading-snug mb-1"
        numberOfLines={2}
        accessibilityRole="header"
      >
        {result.titleKo}
      </Text>

      {/* Row 3: society badge (citation anchor) */}
      {result.societyNameKo ? (
        <View className="flex-row items-center mb-2">
          <View className="w-1 h-1 rounded-full bg-brand-400 mr-1.5" />
          <Text
            className="text-brand-700 text-xs font-semibold"
            numberOfLines={1}
            accessibilityLabel={`출처: ${result.societyNameKo}`}
          >
            {result.societyNameKo}
          </Text>
        </View>
      ) : null}

      {/* Row 4: CTA row — "학회 사이트로 이동" + "→ 외래 카드" (R195-B) */}
      <View className="flex-row items-center gap-2 flex-wrap">
        <Pressable
          onPress={onPress}
          className="flex-row items-center self-start bg-brand-50 border border-brand-200 rounded-xl px-3 py-2 mt-0.5 active:bg-brand-100"
          accessibilityRole="link"
          accessibilityLabel={`학회 사이트로 이동, ${result.societyNameKo ?? '학회'}`}
          accessibilityHint="외부 브라우저에서 학회 공식 페이지가 열립니다"
        >
          <Text className="text-brand-700 text-xs font-bold mr-1.5">
            학회 사이트로 이동
          </Text>
          <ExternalLink size={12} color="#0F7575" strokeWidth={2.4} />
        </Pressable>

        {/* R195 Phase B / R196 Fix 5 — OPD Quick-Card entry point (enhanced discoverability) */}
        <Pressable
          onPress={onOpdPress}
          className="flex-row items-center self-start bg-accent-500 rounded-xl px-3 py-2 mt-0.5 gap-1.5 active:opacity-80"
          accessibilityRole="button"
          accessibilityLabel={`외래 카드로 보기, ${result.titleKo}`}
          accessibilityHint="가이드라인·약물·ICD-10·메모를 한 화면에 모아봐요"
        >
          <FilePlus size={12} color="#FFFFFF" strokeWidth={2.4} />
          <Text className="text-white text-xs font-bold">
            외래 카드
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function SearchScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ q?: string }>();
  const [q, setQ] = useState(params.q ?? '');
  const deferredQ = useDeferredValue(q);
  const [aiSearchEnabled, setAiSearchEnabled] = useState(false);
  const lang = useSettingsStore((s) => s.lang);
  const recents = useRecentSearchesStore((s) => s.queries);
  const addRecent = useRecentSearchesStore((s) => s.add);
  const removeRecent = useRecentSearchesStore((s) => s.remove);
  const clearRecents = useRecentSearchesStore((s) => s.clear);

  const cardsQ = useQuery({ queryKey: ['cards'], queryFn: fetchCards });
  const insQ = useQuery({ queryKey: ['insurance'], queryFn: fetchInsuranceList });
  const guidelinesQ = useGuidelinesIndex();
  const clinicalSearch = useClinicalSearch();

  // F012 — search filters
  const selectedSocieties = useSearchFiltersStore((s) => s.selectedSocieties);
  const yearRange = useSearchFiltersStore((s) => s.yearRange);
  const selectedDocTypes = useSearchFiltersStore((s) => s.selectedDocTypes);

  // Unified search — fires on every keystroke once query >= 3 chars.
  // Network-first with offline fallback: source='network' or source='fallback'.
  const unifiedQ = useUnifiedSearch(deferredQ, '전체', deferredQ.trim().length > 2);

  // Build index whenever data lands
  useEffect(() => {
    if (cardsQ.data && insQ.data) {
      buildSearchIndex({
        cards: cardsQ.data.cards,
        guideline: cardsQ.data.guideline,
        insurance: insQ.data.insurance_cards,
        guidelinesIndex: guidelinesQ.data?.guidelines,
      });
    }
  }, [cardsQ.data, insQ.data, guidelinesQ.data]);

  const indexReady = Boolean(cardsQ.data && insQ.data);

  const currentYear = new Date().getFullYear();

  const results: SearchResult[] = useMemo(() => {
    if (!indexReady) return [];
    const rawResults = searchAll(deferredQ);

    // F012 — client-side filtering
    return rawResults.filter((r) => {
      // Society filter: if any societies selected, result must match one
      if (selectedSocieties.length > 0) {
        const code = r.societyNameKo ?? '';
        const matched = selectedSocieties.some(
          (sc) =>
            code.toLowerCase().includes(sc.toLowerCase()) ||
            (r as SearchResult & { societyCode?: string }).societyCode === sc,
        );
        if (!matched) return false;
      }

      // Year range filter
      if (yearRange !== 'all' && r.publicationYear) {
        const cutoff = yearRange === 'last2' ? currentYear - 2 : currentYear - 5;
        if (r.publicationYear < cutoff) return false;
      }

      // Doc type filter: empty = accept all
      if (selectedDocTypes.length > 0) {
        const typeMap: Record<string, string> = {
          card: '카드',
          insurance: '보험',
          guideline: '가이드라인',
        };
        const mappedType = typeMap[r.docType] ?? r.docType;
        if (!selectedDocTypes.includes(mappedType as import('@/stores/searchFilters').DocTypeFilter)) {
          return false;
        }
      }

      return true;
    });
  }, [deferredQ, indexReady, selectedSocieties, yearRange, selectedDocTypes, currentYear]);

  const showResults = q.trim().length > 0;

  // R188 Tier 1 #5 — 5s timeout on AI search pending
  const aiSearchTimedOut = useTimeout(clinicalSearch.isPending, 5000);

  // AI search results — only populated when aiSearchEnabled and user submitted
  const aiResults = clinicalSearch.data;
  const hasAiResults =
    aiSearchEnabled &&
    aiResults !== undefined &&
    aiResults.source === 'network' &&
    (aiResults.guidelines.length > 0 || aiResults.pubmed_results.length > 0 || aiResults.summary.length > 0);

  function handleAiSearch() {
    const trimmed = q.trim();
    if (!trimmed || clinicalSearch.isPending) return;
    addRecent(trimmed);
    clinicalSearch.mutate({ query: trimmed, max_results: 5 });
  }

  async function onGuidelinePress(r: SearchResult) {
    // Guideline — link-only mode per spec §1.1.
    // Open the society's official URL externally; never navigate within the app.
    const url = r.officialUrl;
    if (!url) {
      Alert.alert('링크 없음', '학회 공식 페이지 URL 이 등록되지 않았어요.');
      return;
    }
    addRecent(q.trim());
    if (await Linking.canOpenURL(url)) {
      await Linking.openURL(url);
    } else {
      Alert.alert('열 수 없음', `브라우저에서 열어주세요:\n${url}`);
    }
  }

  async function onResultPress(r: SearchResult) {
    if (r.docType === 'card') {
      addRecent(q.trim());
      router.push(`/(tabs)/cards/${r.id}`);
    } else if (r.docType === 'insurance') {
      addRecent(q.trim());
      router.push({ pathname: '/(tabs)/insurance/[code]', params: { code: r.id } });
    } else {
      await onGuidelinePress(r);
    }
  }

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen
        options={{
          headerShown: false,
          presentation: 'modal',
          animation: 'slide_from_bottom',
        }}
      />
      <SafeAreaView edges={['top']} className="bg-bg-primary flex-1">
        {/* Header — back + search input */}
        <View className="flex-row items-center px-2 pt-1 pb-2">
          <Pressable onPress={() => router.back()} className="p-3 active:opacity-60">
            <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
          </Pressable>
          <View
            className="flex-1 mr-3 bg-white border border-bg-tertiary rounded-2xl flex-row items-center shadow-sm"
            style={{ paddingHorizontal: 16, paddingVertical: 14 }}
          >
            <SearchIcon size={18} color="#084848" strokeWidth={2.2} />
            <TextInput
              value={q}
              onChangeText={setQ}
              placeholder={t(lang, 'search.placeholder')}
              placeholderTextColor="#B0B8C1"
              autoFocus
              className="flex-1 text-fg-primary text-base ml-2 py-0"
              onSubmitEditing={() => {
                addRecent(q.trim());
                if (aiSearchEnabled) handleAiSearch();
              }}
              returnKeyType="search"
            />
            {q.length > 0 ? (
              <Pressable onPress={() => setQ('')} className="p-1 active:opacity-60">
                <X size={16} color="#8B95A1" strokeWidth={2.2} />
              </Pressable>
            ) : null}
          </View>
        </View>

        {/* AI search toggle row */}
        <View className="flex-row items-center px-5 pb-3 gap-3">
          <Pressable
            onPress={() => setAiSearchEnabled((v) => !v)}
            className={`flex-row items-center rounded-full px-3 py-1.5 border ${
              aiSearchEnabled
                ? 'bg-brand-600 border-brand-600'
                : 'bg-white border-bg-tertiary'
            } active:opacity-80`}
            accessibilityRole="switch"
            accessibilityLabel={t(lang, 'search.aiToggleA11y')}
            accessibilityState={{ checked: aiSearchEnabled }}
          >
            <Bot size={13} color={aiSearchEnabled ? '#FFFFFF' : '#4E5968'} strokeWidth={2.2} />
            <Text
              className={`text-xs font-extrabold ml-1.5 ${
                aiSearchEnabled ? 'text-white' : 'text-fg-secondary'
              }`}
            >
              {t(lang, 'search.aiToggle')}
            </Text>
          </Pressable>

          {aiSearchEnabled ? (
            <Pressable
              onPress={handleAiSearch}
              disabled={!q.trim() || clinicalSearch.isPending}
              className={`flex-row items-center rounded-full px-3 py-1.5 border ${
                q.trim() && !clinicalSearch.isPending
                  ? 'bg-accent-500 border-accent-500 active:bg-accent-600'
                  : 'bg-bg-tertiary border-bg-tertiary'
              }`}
              accessibilityRole="button"
              accessibilityLabel={t(lang, 'search.aiRunA11y')}
            >
              {clinicalSearch.isPending ? (
                <ActivityIndicator size="small" color="#059669" />
              ) : (
                <SearchIcon
                  size={13}
                  color={q.trim() ? '#FFFFFF' : '#8B95A1'}
                  strokeWidth={2.4}
                />
              )}
              <Text
                className={`text-xs font-extrabold ml-1.5 ${
                  q.trim() && !clinicalSearch.isPending ? 'text-white' : 'text-fg-tertiary'
                }`}
              >
                {t(lang, 'search.aiRun')}
              </Text>
            </Pressable>
          ) : null}

          {aiSearchEnabled ? (
            <Text className="text-fg-tertiary text-2xs flex-1 leading-4">
              {t(lang, 'search.aiAnalyze')}
            </Text>
          ) : null}
        </View>

        {/* F012 — 검색 필터 (학회 · 연도 · doc_type) */}
        <SearchFilterChipBar />

        <ScrollView contentContainerClassName="pb-36" showsVerticalScrollIndicator={false}>
          {/* Empty state — show recents + suggestions */}
          {!showResults ? (
            <View className="px-5 pt-4">
              {recents.length > 0 ? (
                <View>
                  <View className="flex-row items-center justify-between mb-3">
                    <Eyebrow>{t(lang, 'search.recent')}</Eyebrow>
                    <Pressable onPress={clearRecents} className="active:opacity-60">
                      <Text className="text-fg-tertiary text-2xs font-bold">{t(lang, 'search.clearAll')}</Text>
                    </Pressable>
                  </View>
                  <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                    {recents.map((r, i) => (
                      <View
                        key={r}
                        className={`flex-row items-center px-4 py-3 ${
                          i < recents.length - 1 ? 'border-b border-bg-tertiary' : ''
                        }`}
                      >
                        <Pressable
                          onPress={() => setQ(r)}
                          className="flex-1 flex-row items-center active:opacity-70"
                        >
                          <SearchIcon size={14} color="#8B95A1" strokeWidth={2} />
                          <Text className="text-fg-primary text-sm ml-2">{r}</Text>
                        </Pressable>
                        <Pressable
                          onPress={() => removeRecent(r)}
                          className="p-2 active:opacity-60"
                        >
                          <X size={14} color="#8B95A1" strokeWidth={2.2} />
                        </Pressable>
                      </View>
                    ))}
                  </View>
                </View>
              ) : null}

              <View className={recents.length > 0 ? 'mt-7' : ''}>
                <Eyebrow>{t(lang, 'search.suggestions')}</Eyebrow>
                <View className="flex-row flex-wrap gap-2">
                  {SUGGESTIONS.map((s) => (
                    <Pressable
                      key={s}
                      onPress={() => setQ(s)}
                      className="bg-white border border-bg-tertiary rounded-full px-3.5 py-2 active:bg-bg-secondary shadow-sm"
                      accessibilityRole="button"
                      accessibilityLabel={t(lang, 'search.suggestionA11y').replace('{q}', s)}
                    >
                      <Text className="text-fg-secondary text-xs font-bold">{s}</Text>
                    </Pressable>
                  ))}
                </View>
                <Text className="text-fg-tertiary text-2xs mt-3 px-1 leading-4">
                  {t(lang, 'search.synonymHint')}
                </Text>
              </View>
            </View>
          ) : null}

          {/* Loading */}
          {showResults && !indexReady ? (
            <View className="items-center pt-12">
              <ActivityIndicator color="#10B981" />
              <Text className="text-fg-tertiary text-xs mt-3">{t(lang, 'search.dataLoading')}</Text>
            </View>
          ) : null}

          {/* No results */}
          {showResults && indexReady && results.length === 0 ? (
            <View className="items-center pt-12 px-8">
              <Text className="text-fg-primary text-base font-extrabold">{t(lang, 'search.noResults')}</Text>
              <Text className="text-fg-secondary text-sm mt-2 text-center leading-5">
                {t(lang, 'search.noResultsHint')}
              </Text>
            </View>
          ) : null}

          {/* Unified search results — network backend or offline fallback */}
          {showResults && deferredQ.trim().length > 2 && unifiedQ.data && unifiedQ.data.results.length > 0 ? (
            <View className="px-5 pt-1 mb-2">
              <View className="flex-row items-center mb-2">
                <Eyebrow>{t(lang, 'search.unifiedHeader')}</Eyebrow>
                {/* Round 127: "캐시 결과" replaces bare WifiOff icon — less alarming for offline users */}
                {unifiedQ.data.source === 'fallback' ? (
                  <View className="flex-row items-center ml-2 bg-amber-50 border border-amber-200 rounded-md px-1.5 py-0.5">
                    <WifiOff size={10} color="#92400E" strokeWidth={2.2} />
                    <Text className="text-amber-800 text-2xs font-extrabold ml-1">캐시 결과</Text>
                  </View>
                ) : null}
              </View>
              <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                {unifiedQ.data.results.slice(0, 8).map((r, i, arr) => {
                  const typeLabel: Record<string, string> = {
                    guideline: t(lang, 'search.filter.guideline'),
                    score: t(lang, 'search.filter.score'),
                    insurance: t(lang, 'search.filter.insurance'),
                    drug: t(lang, 'search.filter.drug'),
                    learning: t(lang, 'search.filter.learning'),
                  };
                  return (
                    <Pressable
                      key={`unified:${r.id}`}
                      onPress={async () => {
                        if (r.href) {
                          // External society URL — open in browser
                          if (r.href.startsWith('http') && await Linking.canOpenURL(r.href)) {
                            await Linking.openURL(r.href);
                          }
                          // Internal route — navigate within app
                          else if (r.href.startsWith('/')) {
                            router.push(r.href as Parameters<typeof router.push>[0]);
                          }
                        }
                      }}
                      className={`px-4 py-3 flex-row items-center active:bg-bg-secondary ${
                        i < arr.length - 1 ? 'border-b border-bg-tertiary' : ''
                      }`}
                      accessibilityRole={r.href?.startsWith('http') ? 'link' : 'button'}
                      accessibilityLabel={`${r.title_ko}${r.society ? `, ${r.society}` : ''}`}
                    >
                      <View className="flex-1 mr-2">
                        <View className="flex-row items-center gap-2 mb-0.5 flex-wrap">
                          <View className="bg-bg-secondary px-2 py-0.5 rounded-md">
                            <Text className="text-fg-tertiary text-2xs font-bold">
                              {typeLabel[r.type] ?? r.type}
                            </Text>
                          </View>
                          {r.year ? (
                            <Text className="text-fg-tertiary text-2xs">{r.year}</Text>
                          ) : null}
                          {r.society ? (
                            <Text className="text-brand-700 text-2xs font-semibold">{r.society}</Text>
                          ) : null}
                        </View>
                        <Text className="text-fg-primary text-sm font-semibold" numberOfLines={2}>
                          {r.title_ko}
                        </Text>
                        {r.subtitle ? (
                          <Text className="text-fg-tertiary text-xs mt-0.5" numberOfLines={1}>
                            {r.subtitle}
                          </Text>
                        ) : null}
                      </View>
                      {r.href?.startsWith('http') ? (
                        <ExternalLink size={14} color="#8B95A1" strokeWidth={2} />
                      ) : (
                        <ChevronRight size={14} color="#8B95A1" strokeWidth={2.2} />
                      )}
                    </Pressable>
                  );
                })}
              </View>
              {/* F120 disclaimer from backend */}
              <Text className="text-fg-tertiary text-2xs mt-1.5 px-1 leading-4">
                {unifiedQ.data.disclaimer}
              </Text>
            </View>
          ) : null}

          {/* Results */}
          {showResults && indexReady && results.length > 0 ? (
            <View className="px-5 pt-1">
              <Text className="text-fg-tertiary text-xs mb-3">
                {results.length}건 · 동의어 expand 적용
              </Text>

              {/* Guideline results — citation-pinned cards (F210) */}
              {results.some((r) => r.docType === 'guideline') ? (
                <View className="mb-4">
                  <Eyebrow>{t(lang, 'search.guidelineHeader')}</Eyebrow>
                  <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                    {results
                      .filter((r) => r.docType === 'guideline')
                      .map((r, i, arr) => (
                        <GuidelineResultCard
                          key={`guideline:${r.id}`}
                          result={r}
                          isLast={i === arr.length - 1}
                          onPress={() => onGuidelinePress(r)}
                          onOpdPress={() =>
                            router.push(`/opd/${encodeURIComponent(r.id)}` as Parameters<typeof router.push>[0])
                          }
                        />
                      ))}
                  </View>
                </View>
              ) : null}

              {/* Non-guideline results (cards + insurance) */}
              {results.some((r) => r.docType !== 'guideline') ? (
                <View className="mb-4">
                  {results.some((r) => r.docType === 'guideline') ? (
                    <Eyebrow>{t(lang, 'search.cardsHeader')}</Eyebrow>
                  ) : null}
                  <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                    {results
                      .filter((r) => r.docType !== 'guideline')
                      .map((r, i, arr) => {
                        const tone = r.recommendation ? REC_TONES[r.recommendation] : null;
                        const Icon = r.docType === 'card' ? Stethoscope : Pill;
                        const iconColor = '#4E5968';
                        return (
                          <Pressable
                            key={`${r.docType}:${r.id}`}
                            onPress={() => onResultPress(r)}
                            className={`px-4 py-3.5 flex-row items-start active:bg-bg-secondary ${
                              i < arr.length - 1 ? 'border-b border-bg-tertiary' : ''
                            }`}
                            accessibilityRole="button"
                            accessibilityLabel={`${r.titleKo}, ${r.subtitle}`}
                          >
                            <View className="w-9 h-9 rounded-full items-center justify-center mr-3 mt-0.5 bg-bg-secondary">
                              <Icon size={16} color={iconColor} strokeWidth={2} />
                            </View>
                            <View className="flex-1 mr-2">
                              <View className="flex-row items-center mb-1 gap-2 flex-wrap">
                                {tone ? (
                                  <View className="flex-row items-center">
                                    <View className={`w-1.5 h-1.5 rounded-full ${tone.dot} mr-1.5`} />
                                    <Text className={`${tone.text} text-2xs font-extrabold tracking-wide`}>
                                      {r.recommendation}
                                    </Text>
                                  </View>
                                ) : (
                                  <View className="bg-bg-secondary px-2 py-0.5 rounded-md">
                                    <Text className="text-fg-secondary text-2xs font-bold">
                                      {r.docType === 'card' ? 'STEMI' : '보험'}
                                    </Text>
                                  </View>
                                )}
                                {r.coverageClass ? (
                                  <View className="bg-ins-covered/10 px-2 py-0.5 rounded-md">
                                    <Text className="text-ins-covered text-2xs font-bold">
                                      {r.coverageClass}
                                    </Text>
                                  </View>
                                ) : null}
                              </View>
                              <Text className="text-fg-primary text-base font-semibold" numberOfLines={1}>
                                {r.titleKo}
                              </Text>
                              <Text className="text-fg-tertiary text-xs mt-0.5" numberOfLines={1}>
                                {r.subtitle}
                              </Text>
                            </View>
                            <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
                          </Pressable>
                        );
                      })}
                  </View>
                </View>
              ) : null}

              {/* AI Search results section */}
              {hasAiResults && aiResults ? (
                <View className="mb-4">
                  <View className="flex-row items-center mb-2">
                    <Bot size={13} color="#0F7575" strokeWidth={2} />
                    <View style={{ marginLeft: 4 }}>
                      <Eyebrow>{t(lang, 'search.aiResults')}</Eyebrow>
                    </View>
                    {/* Round 127: label the fallback clearly instead of bare icon */}
                    {aiResults.source === 'fallback' ? (
                      <View className="flex-row items-center ml-2 mb-2 bg-amber-50 border border-amber-200 rounded-md px-1.5 py-0.5">
                        <WifiOff size={10} color="#92400E" strokeWidth={2.2} />
                        <Text className="text-amber-800 text-2xs font-extrabold ml-1">캐시 결과</Text>
                      </View>
                    ) : null}
                  </View>

                  {aiResults.summary.length > 0 ? (
                    <View className="bg-brand-50 border border-brand-200 rounded-2xl p-4 mb-3">
                      <Text className="text-brand-800 text-sm leading-6">{aiResults.summary}</Text>
                      <Text className="text-fg-tertiary text-2xs mt-2 leading-4">
                        {aiResults.disclaimer}
                      </Text>
                    </View>
                  ) : null}

                  {aiResults.guidelines.length > 0 ? (
                    <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm mb-3">
                      {aiResults.guidelines.map((g, i, arr) => (
                        <Pressable
                          key={g.guideline_id}
                          onPress={async () => {
                            if (g.official_url && await Linking.canOpenURL(g.official_url)) {
                              await Linking.openURL(g.official_url);
                            }
                          }}
                          className={`px-4 py-3.5 active:bg-bg-secondary ${
                            i < arr.length - 1 ? 'border-b border-bg-tertiary' : ''
                          }`}
                          accessibilityRole="link"
                          accessibilityLabel={`${g.title_ko}, ${g.society}`}
                        >
                          <Text className="text-fg-primary text-sm font-semibold" numberOfLines={2}>
                            {g.title_ko}
                          </Text>
                          <View className="flex-row items-center mt-1">
                            <Text className="text-brand-700 text-xs font-semibold">{g.society}</Text>
                            {g.published_year ? (
                              <Text className="text-fg-tertiary text-xs ml-2">{g.published_year}</Text>
                            ) : null}
                          </View>
                          <View className="flex-row items-center mt-1.5">
                            <ExternalLink size={11} color="#0F7575" strokeWidth={2.4} />
                            <Text className="text-brand-700 text-xs font-bold ml-1">
                              학회 사이트로 이동
                            </Text>
                          </View>
                        </Pressable>
                      ))}
                    </View>
                  ) : null}
                </View>
              ) : null}

              {/* Copyright safety notice — no body text stored */}
              <Text className="text-fg-tertiary text-2xs text-center leading-4 px-2 mb-2">
                가이드라인 본문은 GuideOne 에 저장되지 않습니다.{'\n'}
                학회 공식 사이트로 이동하여 전문을 확인하세요.
              </Text>
            </View>
          ) : null}
        </ScrollView>

        {/* F120 / F350 — DisclaimerFooter required on all clinical screens */}
        <DisclaimerFooter lang="ko" />

        {/* R188 Tier 1 #5 — AI search 5s timeout overlay */}
        <TimeoutOverlay
          visible={aiSearchTimedOut}
          onRetry={() => {
            clinicalSearch.reset();
            handleAiSearch();
          }}
          onCancel={() => clinicalSearch.reset()}
          message={'AI 검색 응답이 없어요.\n네트워크 상태를 확인하고 다시 시도해 주세요.'}
        />
      </SafeAreaView>
    </View>
  );
}
