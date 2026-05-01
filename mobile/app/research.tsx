import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import {
  ArrowDownAZ,
  CalendarDays,
  ChevronLeft,
  Filter,
  Microscope,
  Search as SearchIcon,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  RESEARCH_CATEGORIES,
  getCategory,
  getTopic,
  type ResearchTopic,
} from '@/data/researchTopics';
import { PubMedList } from '@/ui/molecules/PubMedList';

/**
 * 임상 연구 (Round 18) — easyPubMedicine 패턴.
 *
 * Surface:
 *  - 카테고리 선택 (8 분과)
 *  - 토픽 chip (분과당 3-4개 hot topics)
 *  - 자유 검색 입력
 *  - IF / 최신순 / 관련도 정렬
 *  - 최근 N년 필터 (3 / 5 / 10)
 *
 * URL params: ?cat=cardiology  → 해당 분과 펼침
 *             ?topic=af        → 토픽 선택 후 즉시 검색
 *             ?q=xxx           → 자유 검색
 */

/**
 * Sort key combines NCBI server sort (pub_date / relevance) with our own
 * client-side IF re-ordering. 'impact_factor' triggers a wider fetch and
 * client sort so high-IF papers float to top regardless of recency.
 */
type SortKey = 'pub_date' | 'relevance' | 'impact_factor';

/** IF threshold tiers — null = no filter */
type IfTier = null | 5 | 10 | 20;

export default function ResearchScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ cat?: string; topic?: string; q?: string }>();

  const initialCat = params.cat || 'cardiology';
  const initialTopic = params.topic ? getTopic(params.topic) : null;

  const [activeCat, setActiveCat] = useState<string>(initialCat);
  const [activeTopic, setActiveTopic] = useState<ResearchTopic | null>(initialTopic);
  const [q, setQ] = useState<string>(params.q || '');
  const [sort, setSort] = useState<SortKey>('pub_date');
  const [years, setYears] = useState<number>(5);
  const [ifTier, setIfTier] = useState<IfTier>(null);

  // PubMed-side server sort: only 'pub_date' or 'relevance' are valid.
  // 'impact_factor' is handled in client (PubMedList re-sorts by IF desc).
  const serverSort: 'pub_date' | 'relevance' =
    sort === 'impact_factor' ? 'pub_date' : sort;
  const clientSortMode: 'pub_date' | 'impact_factor' =
    sort === 'impact_factor' ? 'impact_factor' : 'pub_date';

  // When IF sort/filter is active, fetch wider so IF-boost has data to work with
  const retmax = sort === 'impact_factor' || ifTier ? 40 : 20;

  // If user changes category, reset topic
  useEffect(() => {
    setActiveTopic(null);
  }, [activeCat]);

  const cat = useMemo(() => getCategory(activeCat) ?? RESEARCH_CATEGORIES[0], [activeCat]);

  // Resolve query: free text > topic > category-wide
  const finalQuery = useMemo(() => {
    if (q.trim()) return q.trim();
    if (activeTopic) return activeTopic.query;
    // category-wide: union of topic queries (broad)
    return cat.topics.map((t) => `(${t.query})`).join(' OR ');
  }, [q, activeTopic, cat]);

  const heroTitle = q.trim()
    ? `검색: "${q.trim()}"`
    : activeTopic
      ? `${activeTopic.emoji} ${activeTopic.labelKo}`
      : `${cat.emoji} ${cat.labelKo}`;

  const heroSub = q.trim()
    ? '자유 검색 · 최근 ' + years + '년'
    : activeTopic
      ? activeTopic.hint + ' · 최근 ' + years + '년'
      : `${cat.topics.length}개 토픽 통합 · 최근 ${years}년`;

  const pubmedSearchHref = `https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(finalQuery)}`;

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} className="bg-bg-primary flex-1">
        <ScrollView contentContainerClassName="pb-24" showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View className="flex-row items-center px-2 pt-1 pb-3">
            <Pressable onPress={() => router.back()} className="p-3 active:opacity-60">
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <Text className="text-fg-primary text-base font-extrabold ml-1">임상 연구</Text>
            <View className="flex-1" />
          </View>

          {/* Hero */}
          <View className="px-5 pb-2">
            <View className="flex-row items-center mb-3">
              <Microscope size={12} color="#0F7575" strokeWidth={2.4} />
              <Text className="text-brand-700 text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                PubMed 검색
              </Text>
            </View>
            <Text className="text-fg-primary text-2xl font-extrabold tracking-tight leading-8" numberOfLines={2}>
              {heroTitle}
            </Text>
            <Text className="text-fg-secondary text-sm mt-1.5">{heroSub}</Text>
          </View>

          {/* Free search input */}
          <View className="px-5 mt-4">
            <View className="bg-white border border-bg-tertiary rounded-2xl px-4 py-2.5 flex-row items-center shadow-sm">
              <SearchIcon size={16} color="#0F7575" strokeWidth={2.2} />
              <TextInput
                value={q}
                onChangeText={setQ}
                placeholder="자유 검색 (영문/MeSH term)"
                placeholderTextColor="#B0B8C1"
                className="flex-1 text-fg-primary text-sm ml-2 py-0"
                returnKeyType="search"
              />
              {q.length > 0 ? (
                <Pressable onPress={() => setQ('')} className="p-1 active:opacity-60">
                  <X size={14} color="#8B95A1" strokeWidth={2.2} />
                </Pressable>
              ) : null}
            </View>
          </View>

          {/* Category strip */}
          <View className="mt-5">
            <Text className="px-5 text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2.5">
              분과
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="px-5 gap-2"
            >
              {RESEARCH_CATEGORIES.map((c) => {
                const isActive = activeCat === c.key && !q.trim();
                return (
                  <Pressable
                    key={c.key}
                    onPress={() => {
                      setActiveCat(c.key);
                      setQ('');
                    }}
                    className={`px-3.5 py-2 rounded-full flex-row items-center active:opacity-80 ${
                      isActive ? 'bg-fg-primary' : 'bg-white border border-bg-tertiary'
                    }`}
                  >
                    <Text className="text-base mr-1.5">{c.emoji}</Text>
                    <Text
                      className={`text-xs font-extrabold ${
                        isActive ? 'text-white' : 'text-fg-secondary'
                      }`}
                    >
                      {c.labelKo}
                    </Text>
                  </Pressable>
                );
              })}
              <View className="w-2" />
            </ScrollView>
          </View>

          {/* Topic chips */}
          {!q.trim() ? (
            <View className="mt-4 px-5">
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2.5">
                인기 토픽
              </Text>
              <View className="flex-row flex-wrap gap-2">
                <Pressable
                  onPress={() => setActiveTopic(null)}
                  className={`px-3 py-1.5 rounded-full flex-row items-center ${
                    activeTopic === null ? 'bg-accent-500' : 'bg-white border border-bg-tertiary'
                  }`}
                >
                  <Text
                    className={`text-2xs font-extrabold ${
                      activeTopic === null ? 'text-white' : 'text-fg-secondary'
                    }`}
                  >
                    전체 ({cat.topics.length})
                  </Text>
                </Pressable>
                {cat.topics.map((t) => {
                  const isActive = activeTopic?.key === t.key;
                  return (
                    <Pressable
                      key={t.key}
                      onPress={() => setActiveTopic(t)}
                      className={`px-3 py-1.5 rounded-full flex-row items-center active:opacity-80 ${
                        isActive ? 'bg-accent-500' : 'bg-white border border-bg-tertiary'
                      }`}
                    >
                      <Text className="text-sm mr-1">{t.emoji}</Text>
                      <Text
                        className={`text-2xs font-extrabold ${
                          isActive ? 'text-white' : 'text-fg-secondary'
                        }`}
                      >
                        {t.labelKo}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : null}

          {/* Filters: sort */}
          <View className="mt-5 px-5">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2.5">
              정렬
            </Text>
            <View className="flex-row gap-2">
              {(
                [
                  { key: 'pub_date', labelKo: '최신순', Icon: CalendarDays },
                  { key: 'relevance', labelKo: '관련도', Icon: ArrowDownAZ },
                  { key: 'impact_factor', labelKo: 'IF 높은 순', Icon: Sparkles },
                ] as const
              ).map((s) => {
                const isActive = sort === s.key;
                return (
                  <Pressable
                    key={s.key}
                    onPress={() => setSort(s.key)}
                    className={`rounded-full px-3 py-1.5 flex-row items-center active:opacity-80 ${
                      isActive
                        ? 'bg-fg-primary'
                        : 'bg-white border border-bg-tertiary'
                    }`}
                  >
                    <s.Icon
                      size={11}
                      color={isActive ? '#FFFFFF' : '#4E5968'}
                      strokeWidth={2.4}
                    />
                    <Text
                      className={`text-2xs font-extrabold ml-1.5 ${
                        isActive ? 'text-white' : 'text-fg-secondary'
                      }`}
                    >
                      {s.labelKo}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Filters: IF threshold */}
          <View className="mt-4 px-5">
            <View className="flex-row items-center mb-2.5">
              <Filter size={11} color="#7A8497" strokeWidth={2.2} />
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                Impact Factor 필터
              </Text>
            </View>
            <View className="flex-row flex-wrap gap-2">
              {(
                [
                  { tier: null as IfTier, labelKo: '전체' },
                  { tier: 5 as IfTier, labelKo: 'IF ≥ 5' },
                  { tier: 10 as IfTier, labelKo: 'IF ≥ 10' },
                  { tier: 20 as IfTier, labelKo: 'IF ≥ 20', highlight: true },
                ] as const
              ).map((f) => {
                const isActive = ifTier === f.tier;
                const isHighlight = 'highlight' in f && f.highlight;
                return (
                  <Pressable
                    key={String(f.tier)}
                    onPress={() => setIfTier(f.tier)}
                    className={`rounded-full px-3 py-1.5 active:opacity-80 ${
                      isActive
                        ? isHighlight
                          ? 'bg-accent-600'
                          : 'bg-accent-50 border border-accent-200'
                        : 'bg-white border border-bg-tertiary'
                    }`}
                  >
                    <Text
                      className={`text-2xs font-extrabold ${
                        isActive
                          ? isHighlight
                            ? 'text-white'
                            : 'text-accent-700'
                          : 'text-fg-secondary'
                      }`}
                    >
                      {f.labelKo}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            {ifTier ? (
              <Text className="text-fg-tertiary text-2xs mt-2 leading-4">
                IF ≥ {ifTier} 학술지 + IF 미상 학술지 표시. JCR 외 학술지는 자체 snapshot 기반.
              </Text>
            ) : null}
          </View>

          {/* Filters: year */}
          <View className="mt-4 px-5">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2.5">
              발행 연도
            </Text>
            <View className="flex-row gap-2">
              {[3, 5, 10].map((y) => (
                <Pressable
                  key={y}
                  onPress={() => setYears(y)}
                  className={`rounded-full px-3 py-1.5 active:opacity-80 ${
                    years === y
                      ? 'bg-accent-50 border border-accent-200'
                      : 'bg-white border border-bg-tertiary'
                  }`}
                >
                  <Text
                    className={`text-2xs font-extrabold ${
                      years === y ? 'text-accent-700' : 'text-fg-secondary'
                    }`}
                  >
                    최근 {y}년
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Results */}
          <View className="mt-5 px-5">
            {/* Use a stable key so sort/year/topic/IF changes refresh the query */}
            <PubMedList
              key={`${finalQuery}|${serverSort}|${years}|${retmax}|${ifTier}`}
              query={finalQuery}
              retmax={retmax}
              recentYears={years}
              serverSort={serverSort}
              pubmedSearchHref={pubmedSearchHref}
              clientSort={clientSortMode}
              minImpactFactor={ifTier}
            />
          </View>

          {/* Footer note */}
          <View className="mt-6 mx-5 bg-bg-secondary border border-bg-tertiary rounded-2xl px-4 py-3">
            <View className="flex-row items-center mb-1">
              <Sparkles size={11} color="#7A8497" strokeWidth={2} />
              <Text className="text-fg-tertiary text-2xs font-extrabold ml-1.5 tracking-widest uppercase">
                EasyPubMedicine 패턴
              </Text>
            </View>
            <Text className="text-fg-tertiary text-2xs leading-5">
              NCBI E-utilities 직접 호출 · Impact factor 는 ~120개 학술지 snapshot 기반.
              Phase 1 에서 즐겨찾기 + Anki 변환 + RIS export 추가 예정.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>

      <View className="absolute bottom-0 left-0 right-0 bg-white/95 border-t border-bg-tertiary px-5 pt-2.5 pb-3">
        <Text className="text-fg-tertiary text-2xs text-center leading-4">
          교육·참고용 · 진료 판단은 의료진의 책임입니다
        </Text>
      </View>
    </View>
  );
}
