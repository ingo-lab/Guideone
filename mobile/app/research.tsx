import { Stack, useLocalSearchParams } from 'expo-router';
import {
  ArrowDownAZ,
  CalendarDays,
  ChevronLeft,
  Microscope,
  Search as SearchIcon,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { fg } from '@/theme/tokens';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  POPULAR_TOPICS,
  RESEARCH_CATEGORIES,
  type PopularTag,
  getCategory,
  getTopic,
  type ResearchTopic,
} from '@/data/researchTopics';
import { useSafeBack } from '@/lib/useSafeBack';
import { NetworkBanner } from '@/ui/molecules/NetworkBanner';
import { PubMedList } from '@/ui/molecules/PubMedList';
import { RangeSlider } from '@/ui/molecules/RangeSlider';

/**
 * 임상 연구 (Round 19) — easyPubMedicine 패턴.
 *
 * Surface:
 *  - 인기 토픽 (30+ 태그 분류: 뜨는/필독/한국/신토픽)
 *  - 카테고리 선택 (9 분과)
 *  - 토픽 chip (분과당 3-5개 hot topics)
 *  - 자유 검색 입력
 *  - IF 범위 슬라이더 (0–50, 듀얼 썸)
 *  - 발행 연도 범위 슬라이더 (1990–현재, 듀얼 썸)
 *  - 최신순 / 관련도 / IF 높은순 정렬
 *
 * URL params: ?cat=cardiology  → 해당 분과 펼침
 *             ?topic=af        → 토픽 선택 후 즉시 검색
 *             ?q=xxx           → 자유 검색
 */

type SortKey = 'pub_date' | 'relevance' | 'impact_factor';

const TAG_LABELS: Record<PopularTag, string> = {
  '뜨는': '🔥 뜨는',
  '필독': '📌 필독',
  '한국': '🇰🇷 한국',
  '신토픽': '✨ 신토픽',
};

const ALL_TAGS: PopularTag[] = ['뜨는', '필독', '한국', '신토픽'];

export default function ResearchScreen() {
  const onBack = useSafeBack();
  const params = useLocalSearchParams<{ cat?: string; topic?: string; q?: string }>();

  const initialCat = params.cat || 'cardiology';
  const initialTopic = params.topic ? (getTopic(params.topic) ?? null) : null;

  const [activeCat, setActiveCat] = useState<string>(initialCat);
  const [activeTopic, setActiveTopic] = useState<ResearchTopic | null>(initialTopic);
  const [q, setQ] = useState<string>(params.q || '');
  const [sort, setSort] = useState<SortKey>('pub_date');
  const [activePopularTag, setActivePopularTag] = useState<PopularTag | null>(null);
  const [activePopularId, setActivePopularId] = useState<string | null>(null);

  const currentYear = new Date().getFullYear();

  // IF range: [lo, hi], default [5, 20], 0–50
  const [ifRange, setIfRange] = useState<[number, number]>([5, 20]);

  // Year range: [from, to], default [currentYear-5, currentYear]
  const [yearRange, setYearRange] = useState<[number, number]>([currentYear - 5, currentYear]);

  const [ifLo, ifHi] = ifRange;
  const [yearFrom, yearTo] = yearRange;

  // ifMin: null when slider is all the way left (≤0)
  const ifMin: number | null = ifLo > 0 ? ifLo : null;
  // ifMax: null when slider is all the way right (50+)
  const ifMaxFilter: number | null = ifHi < 50 ? ifHi : null;

  // PubMed-side server sort
  const serverSort: 'pub_date' | 'relevance' =
    sort === 'impact_factor' ? 'pub_date' : sort;
  const clientSortMode: 'pub_date' | 'impact_factor' =
    sort === 'impact_factor' ? 'impact_factor' : 'pub_date';

  const retmax = sort === 'impact_factor' || ifMin != null ? 40 : 20;

  // If user changes category, reset topic
  useEffect(() => {
    setActiveTopic(null);
  }, [activeCat]);

  const cat = useMemo(() => getCategory(activeCat) ?? RESEARCH_CATEGORIES[0], [activeCat]);

  // Filtered popular topics by active tag
  const filteredPopular = useMemo(
    () =>
      activePopularTag
        ? POPULAR_TOPICS.filter((t) => t.tag === activePopularTag)
        : POPULAR_TOPICS,
    [activePopularTag]
  );

  // Popular topic query (if one is selected and no free text)
  const popularTopic = activePopularId
    ? POPULAR_TOPICS.find((t) => t.id === activePopularId) ?? null
    : null;

  // Resolve query: free text > popular topic > category topic > category-wide
  const finalQuery = useMemo(() => {
    if (q.trim()) return q.trim();
    if (popularTopic) return popularTopic.query;
    if (activeTopic) return activeTopic.query;
    return cat.topics.map((t) => `(${t.query})`).join(' OR ');
  }, [q, popularTopic, activeTopic, cat]);

  const heroTitle = q.trim()
    ? `검색: "${q.trim()}"`
    : popularTopic
      ? `${popularTopic.emoji} ${popularTopic.labelKo}`
      : activeTopic
        ? `${activeTopic.emoji} ${activeTopic.labelKo}`
        : `${cat.emoji} ${cat.labelKo}`;

  const yearRangeLabel = `${yearFrom}–${yearTo}`;
  const heroSub = q.trim()
    ? `자유 검색 · ${yearRangeLabel}`
    : popularTopic
      ? `${popularTopic.labelEn} · ${yearRangeLabel}`
      : activeTopic
        ? `${activeTopic.hint} · ${yearRangeLabel}`
        : `${cat.topics.length}개 토픽 통합 · ${yearRangeLabel}`;

  const pubmedSearchHref = `https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(finalQuery)}`;

  const ifLabel = `IF ${ifLo <= 0 ? '0' : ifLo}–${ifHi >= 50 ? '50+' : ifHi}`;

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false }} />
      {/* F240: Offline indicator banner — shown at very top before SafeArea */}
      <NetworkBanner />
      <SafeAreaView edges={['top']} className="bg-bg-primary flex-1">
        <ScrollView contentContainerClassName="pb-24" showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View className="flex-row items-center px-2 pt-1 pb-3">
            <Pressable
              onPress={onBack}
              className="p-3 active:opacity-60"
              accessibilityRole="button"
              accessibilityLabel="뒤로"
            >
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
            <Text
              className="text-fg-primary text-2xl font-extrabold tracking-tight leading-8"
              numberOfLines={2}
            >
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
                onChangeText={(v) => {
                  setQ(v);
                  if (v.trim()) {
                    setActivePopularId(null);
                    setActiveTopic(null);
                  }
                }}
                placeholder="자유 검색 (영문/MeSH term)"
                placeholderTextColor={fg.tertiary}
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

          {/* Popular topics */}
          {!q.trim() ? (
            <View className="mt-5">
              <View className="px-5 flex-row items-center justify-between mb-2.5">
                <View className="flex-row items-center">
                  <TrendingUp size={11} color="#7A8497" strokeWidth={2.2} />
                  <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                    인기 토픽
                  </Text>
                </View>
                {/* Tag filter chips */}
                <View className="flex-row gap-1.5">
                  {ALL_TAGS.map((tag) => {
                    const isActive = activePopularTag === tag;
                    return (
                      <Pressable
                        key={tag}
                        onPress={() => setActivePopularTag(isActive ? null : tag)}
                        className={`px-2.5 py-1 rounded-full active:opacity-80 ${
                          isActive ? 'bg-fg-primary' : 'bg-white border border-bg-tertiary'
                        }`}
                      >
                        <Text
                          className={`text-2xs font-extrabold ${
                            isActive ? 'text-white' : 'text-fg-secondary'
                          }`}
                        >
                          {TAG_LABELS[tag]}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerClassName="px-5 gap-2"
              >
                {filteredPopular.map((t) => {
                  const isActive = activePopularId === t.id;
                  return (
                    <Pressable
                      key={t.id}
                      onPress={() => {
                        setActivePopularId(isActive ? null : t.id);
                        setActiveTopic(null);
                      }}
                      className={`px-3 py-2 rounded-2xl flex-row items-center active:opacity-80 ${
                        isActive
                          ? 'bg-brand-700'
                          : 'bg-white border border-bg-tertiary'
                      }`}
                    >
                      <Text className="text-sm mr-1.5">{t.emoji}</Text>
                      <View>
                        <Text
                          className={`text-xs font-extrabold ${
                            isActive ? 'text-white' : 'text-fg-primary'
                          }`}
                        >
                          {t.labelKo}
                        </Text>
                        <Text
                          className={`text-2xs ${
                            isActive ? 'text-white/70' : 'text-fg-tertiary'
                          }`}
                        >
                          {TAG_LABELS[t.tag]}
                        </Text>
                      </View>
                    </Pressable>
                  );
                })}
                <View className="w-2" />
              </ScrollView>
            </View>
          ) : null}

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
                const isActive = activeCat === c.key && !q.trim() && !activePopularId;
                return (
                  <Pressable
                    key={c.key}
                    onPress={() => {
                      setActiveCat(c.key);
                      setQ('');
                      setActivePopularId(null);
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

          {/* Topic chips (category-specific, shown when no popular topic selected) */}
          {!q.trim() && !activePopularId ? (
            <View className="mt-4 px-5">
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2.5">
                {cat.labelKo} 세부 토픽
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

          {/* Sort */}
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
                      isActive ? 'bg-fg-primary' : 'bg-white border border-bg-tertiary'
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

          {/* IF range slider */}
          <View className="mt-5 px-5">
            <View className="flex-row items-center mb-3 justify-between">
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase">
                Impact Factor 범위
              </Text>
              <View
                className={`px-2.5 py-0.5 rounded-full ${
                  ifMin != null ? 'bg-accent-600' : 'bg-bg-secondary'
                }`}
              >
                <Text
                  className={`text-2xs font-extrabold tabular-nums ${
                    ifMin != null ? 'text-white' : 'text-fg-tertiary'
                  }`}
                >
                  {ifLabel}
                </Text>
              </View>
            </View>

            <RangeSlider
              min={0}
              max={50}
              step={1}
              value={ifRange}
              onChange={setIfRange}
              format={(n) => n >= 50 ? '50+' : String(n)}
            />

            <Text className="text-fg-tertiary text-2xs mt-3 leading-4">
              두 동그라미를 드래그하거나 값을 탭해 직접 입력. 0 왼쪽 = 필터 없음, 50+ = 상한 없음.
              JCR 외 학술지는 자체 snapshot 기준.
            </Text>
          </View>

          {/* Year range slider */}
          <View className="mt-5 px-5">
            <View className="flex-row items-center mb-3 justify-between">
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase">
                발행 연도 범위
              </Text>
              <View className="bg-accent-50 border border-accent-200 rounded-full px-2 py-0.5">
                <Text className="text-accent-700 text-2xs font-extrabold tabular-nums">
                  {yearFrom}–{yearTo}
                </Text>
              </View>
            </View>

            <RangeSlider
              min={1990}
              max={currentYear}
              step={1}
              value={yearRange}
              onChange={setYearRange}
              format={String}
            />

            {/* Year presets */}
            <View className="flex-row gap-2 mt-3">
              {[3, 5, 10, 20].map((y) => {
                const presetFrom = currentYear - y + 1;
                const isActive = yearFrom === presetFrom && yearTo === currentYear;
                return (
                  <Pressable
                    key={y}
                    onPress={() => setYearRange([presetFrom, currentYear])}
                    className={`rounded-full px-3 py-1.5 active:opacity-80 ${
                      isActive
                        ? 'bg-accent-50 border border-accent-200'
                        : 'bg-white border border-bg-tertiary'
                    }`}
                  >
                    <Text
                      className={`text-2xs font-extrabold ${
                        isActive ? 'text-accent-700' : 'text-fg-secondary'
                      }`}
                    >
                      최근 {y}년
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Results */}
          <View className="mt-5 px-5">
            <PubMedList
              key={`${finalQuery}|${serverSort}|${yearFrom}|${yearTo}|${retmax}|${ifMin}|${ifMaxFilter}`}
              query={finalQuery}
              retmax={retmax}
              from={yearFrom}
              to={yearTo}
              serverSort={serverSort}
              pubmedSearchHref={pubmedSearchHref}
              clientSort={clientSortMode}
              minImpactFactor={ifMin}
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
