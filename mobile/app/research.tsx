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
  const [yearInput, setYearInput] = useState<string>('');
  // IF threshold = free-form number. null = no filter, otherwise the min IF.
  const [ifMin, setIfMin] = useState<number | null>(null);
  const [ifInput, setIfInput] = useState<string>('');

  // PubMed-side server sort: only 'pub_date' or 'relevance' are valid.
  // 'impact_factor' is handled in client (PubMedList re-sorts by IF desc).
  const serverSort: 'pub_date' | 'relevance' =
    sort === 'impact_factor' ? 'pub_date' : sort;
  const clientSortMode: 'pub_date' | 'impact_factor' =
    sort === 'impact_factor' ? 'impact_factor' : 'pub_date';

  // When IF sort/filter is active, fetch wider so IF-boost has data to work with
  const retmax = sort === 'impact_factor' || ifMin != null ? 40 : 20;

  function commitIfInput() {
    const n = parseFloat(ifInput);
    if (Number.isFinite(n) && n > 0) {
      setIfMin(n);
    } else if (ifInput.trim() === '') {
      setIfMin(null);
    }
  }

  function commitYearInput() {
    const n = parseInt(yearInput, 10);
    if (Number.isFinite(n) && n > 0 && n <= 100) {
      setYears(n);
    }
  }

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

          {/* Filters: IF threshold — free-form numeric input */}
          <View className="mt-4 px-5">
            <View className="flex-row items-center mb-2.5">
              <Filter size={11} color="#7A8497" strokeWidth={2.2} />
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                Impact Factor 필터
              </Text>
              {ifMin != null ? (
                <View className="ml-2 bg-accent-600 rounded-full px-2 py-0.5">
                  <Text className="text-white text-2xs font-extrabold tabular-nums">
                    ≥ {ifMin}
                  </Text>
                </View>
              ) : null}
            </View>
            <View className="flex-row items-center gap-2">
              <Pressable
                onPress={() => {
                  setIfMin(null);
                  setIfInput('');
                }}
                className={`rounded-full px-3.5 py-2 active:opacity-80 ${
                  ifMin == null
                    ? 'bg-accent-50 border border-accent-200'
                    : 'bg-white border border-bg-tertiary'
                }`}
                accessibilityRole="button"
                accessibilityLabel="IF 필터 해제"
              >
                <Text
                  className={`text-2xs font-extrabold ${
                    ifMin == null ? 'text-accent-700' : 'text-fg-secondary'
                  }`}
                >
                  전체
                </Text>
              </Pressable>

              <View className="flex-1 bg-white border border-bg-tertiary rounded-full pl-3.5 pr-1 py-1.5 flex-row items-center">
                <Text className="text-fg-tertiary text-2xs font-extrabold mr-1.5">IF ≥</Text>
                <TextInput
                  value={ifInput}
                  onChangeText={setIfInput}
                  onBlur={commitIfInput}
                  onSubmitEditing={commitIfInput}
                  keyboardType="decimal-pad"
                  placeholder="예: 8"
                  placeholderTextColor="#B0B8C1"
                  className="flex-1 text-fg-primary text-xs font-bold py-0 tabular-nums"
                  returnKeyType="done"
                  accessibilityLabel="Impact Factor 임계값 입력"
                />
                {ifInput ? (
                  <Pressable
                    onPress={() => {
                      setIfInput('');
                      setIfMin(null);
                    }}
                    className="p-1 mr-0.5 active:opacity-60"
                  >
                    <X size={11} color="#8B95A1" strokeWidth={2.2} />
                  </Pressable>
                ) : null}
                <Pressable
                  onPress={commitIfInput}
                  className="bg-fg-primary rounded-full px-3 py-1 active:opacity-80"
                  accessibilityRole="button"
                  accessibilityLabel="IF 적용"
                >
                  <Text className="text-white text-2xs font-extrabold">적용</Text>
                </Pressable>
              </View>
            </View>
            {ifMin != null ? (
              <Text className="text-fg-tertiary text-2xs mt-2 leading-4">
                IF ≥ {ifMin} 학술지 + IF 미상 학술지 표시. JCR 외 학술지는 자체 snapshot 기반.
              </Text>
            ) : (
              <Text className="text-fg-tertiary text-2xs mt-2 leading-4">
                숫자 입력 후 적용 — 임계값 이상 또는 IF 미상 학술지만 표시.
              </Text>
            )}
          </View>

          {/* Filters: year — presets + free-form */}
          <View className="mt-4 px-5">
            <View className="flex-row items-center mb-2.5">
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase">
                발행 연도
              </Text>
              <View className="ml-2 bg-accent-50 border border-accent-200 rounded-full px-2 py-0.5">
                <Text className="text-accent-700 text-2xs font-extrabold tabular-nums">
                  최근 {years}년
                </Text>
              </View>
            </View>
            <View className="flex-row items-center gap-2 flex-wrap">
              {[3, 5, 10].map((y) => (
                <Pressable
                  key={y}
                  onPress={() => {
                    setYears(y);
                    setYearInput('');
                  }}
                  className={`rounded-full px-3.5 py-2 active:opacity-80 ${
                    years === y && !yearInput
                      ? 'bg-accent-50 border border-accent-200'
                      : 'bg-white border border-bg-tertiary'
                  }`}
                >
                  <Text
                    className={`text-2xs font-extrabold ${
                      years === y && !yearInput ? 'text-accent-700' : 'text-fg-secondary'
                    }`}
                  >
                    최근 {y}년
                  </Text>
                </Pressable>
              ))}
              <View className="flex-1 min-w-[140px] bg-white border border-bg-tertiary rounded-full pl-3.5 pr-1 py-1.5 flex-row items-center">
                <TextInput
                  value={yearInput}
                  onChangeText={setYearInput}
                  onBlur={commitYearInput}
                  onSubmitEditing={commitYearInput}
                  keyboardType="number-pad"
                  placeholder="직접 입력"
                  placeholderTextColor="#B0B8C1"
                  className="flex-1 text-fg-primary text-xs font-bold py-0 tabular-nums"
                  returnKeyType="done"
                  accessibilityLabel="연도 직접 입력"
                />
                <Text className="text-fg-tertiary text-2xs font-bold mx-1">년</Text>
                <Pressable
                  onPress={commitYearInput}
                  className="bg-fg-primary rounded-full px-3 py-1 active:opacity-80"
                >
                  <Text className="text-white text-2xs font-extrabold">적용</Text>
                </Pressable>
              </View>
            </View>
          </View>

          {/* Results */}
          <View className="mt-5 px-5">
            {/* Use a stable key so sort/year/topic/IF changes refresh the query */}
            <PubMedList
              key={`${finalQuery}|${serverSort}|${years}|${retmax}|${ifMin}`}
              query={finalQuery}
              retmax={retmax}
              recentYears={years}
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
