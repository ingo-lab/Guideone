import { useQuery } from '@tanstack/react-query';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Pill,
  Search as SearchIcon,
  Stethoscope,
  X,
} from 'lucide-react-native';
import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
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
import { fetchCards, fetchInsuranceList } from '@/lib/api';
import { useRecentSearchesStore } from '@/stores/recentSearches';

type DocFilter = 'all' | 'card' | 'insurance';

const SUGGESTIONS = ['STEMI', '흉통', 'PCI', 'aspirin', 'Wells', '재관류'];

const REC_TONES: Record<string, { dot: string; text: string }> = {
  'Class I': { dot: 'bg-rec-classI', text: 'text-rec-classI' },
  'Class IIa': { dot: 'bg-rec-classIIa', text: 'text-rec-classIIa' },
  'Class IIb': { dot: 'bg-rec-classIIb', text: 'text-rec-classIIb' },
  'Class III': { dot: 'bg-rec-classIII', text: 'text-rec-classIII' },
};

export default function SearchScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ q?: string; docType?: string }>();
  const [q, setQ] = useState(params.q ?? '');
  const [filter, setFilter] = useState<DocFilter>(
    (params.docType as DocFilter) === 'card' || (params.docType as DocFilter) === 'insurance'
      ? (params.docType as DocFilter)
      : 'all',
  );
  const deferredQ = useDeferredValue(q);
  const recents = useRecentSearchesStore((s) => s.queries);
  const addRecent = useRecentSearchesStore((s) => s.add);
  const removeRecent = useRecentSearchesStore((s) => s.remove);
  const clearRecents = useRecentSearchesStore((s) => s.clear);

  const cardsQ = useQuery({ queryKey: ['cards'], queryFn: fetchCards });
  const insQ = useQuery({ queryKey: ['insurance'], queryFn: fetchInsuranceList });

  // Build index whenever data lands
  useEffect(() => {
    if (cardsQ.data && insQ.data) {
      buildSearchIndex({
        cards: cardsQ.data.cards,
        guideline: cardsQ.data.guideline,
        insurance: insQ.data.insurance_cards,
      });
    }
  }, [cardsQ.data, insQ.data]);

  const indexReady = Boolean(cardsQ.data && insQ.data);

  const results: SearchResult[] = useMemo(() => {
    if (!indexReady) return [];
    const all = searchAll(deferredQ);
    if (filter === 'all') return all;
    return all.filter((r) => r.docType === filter);
  }, [deferredQ, indexReady, filter]);

  const showResults = q.trim().length > 0;

  function onResultPress(r: SearchResult) {
    addRecent(q.trim());
    if (r.docType === 'card') {
      router.push(`/cards/${r.id}`);
    } else {
      // insurance detail screen lands in next iteration — for now just navigate to card with linked code
      router.push(`/cards/card_stemi_initial_tx`);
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
          <View className="flex-1 mr-3 bg-white border border-bg-tertiary rounded-2xl px-4 py-2.5 flex-row items-center shadow-sm">
            <SearchIcon size={18} color="#0F7575" strokeWidth={2.2} />
            <TextInput
              value={q}
              onChangeText={setQ}
              placeholder="가이드라인·약·점수 검색"
              placeholderTextColor="#8B95A1"
              autoFocus
              className="flex-1 text-fg-primary text-base ml-2 py-0"
              onSubmitEditing={() => addRecent(q.trim())}
              returnKeyType="search"
            />
            {q.length > 0 ? (
              <Pressable onPress={() => setQ('')} className="p-1 active:opacity-60">
                <X size={16} color="#8B95A1" strokeWidth={2.2} />
              </Pressable>
            ) : null}
          </View>
        </View>

        {/* Filter row (only when there's a query) */}
        {showResults ? (
          <View className="px-5 pb-2 flex-row gap-2">
            {(['all', 'card', 'insurance'] as DocFilter[]).map((f) => {
              const label = f === 'all' ? '전체' : f === 'card' ? '가이드라인' : '보험';
              const active = filter === f;
              return (
                <Pressable
                  key={f}
                  onPress={() => setFilter(f)}
                  className={`px-3.5 py-1.5 rounded-full active:opacity-80 ${
                    active
                      ? 'bg-fg-primary'
                      : 'bg-white border border-bg-tertiary'
                  }`}
                >
                  <Text
                    className={`text-xs font-bold ${active ? 'text-white' : 'text-fg-secondary'}`}
                  >
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ) : null}

        <ScrollView contentContainerClassName="pb-24" showsVerticalScrollIndicator={false}>
          {/* Empty state — show recents + suggestions */}
          {!showResults ? (
            <View className="px-5 pt-4">
              {recents.length > 0 ? (
                <View>
                  <View className="flex-row items-center justify-between mb-3">
                    <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase">
                      최근 검색
                    </Text>
                    <Pressable onPress={clearRecents} className="active:opacity-60">
                      <Text className="text-fg-tertiary text-2xs font-bold">모두 지우기</Text>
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
                <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-3">
                  추천 검색어
                </Text>
                <View className="flex-row flex-wrap gap-2">
                  {SUGGESTIONS.map((s) => (
                    <Pressable
                      key={s}
                      onPress={() => setQ(s)}
                      className="bg-white border border-bg-tertiary rounded-full px-3.5 py-2 active:bg-bg-secondary shadow-sm"
                    >
                      <Text className="text-fg-primary text-xs font-bold">{s}</Text>
                    </Pressable>
                  ))}
                </View>
                <Text className="text-fg-tertiary text-2xs mt-3 px-1 leading-4">
                  한국어 ↔ 영어 동의어 자동 확장 — 'MI' 검색하면 '심근경색' / 'STEMI' 도 매칭됩니다.
                </Text>
              </View>
            </View>
          ) : null}

          {/* Loading */}
          {showResults && !indexReady ? (
            <View className="items-center pt-12">
              <ActivityIndicator color="#10B981" />
              <Text className="text-fg-tertiary text-xs mt-3">데이터 로딩 중…</Text>
            </View>
          ) : null}

          {/* No results */}
          {showResults && indexReady && results.length === 0 ? (
            <View className="items-center pt-12 px-8">
              <Text className="text-fg-primary text-base font-extrabold">검색 결과 없음</Text>
              <Text className="text-fg-secondary text-sm mt-2 text-center leading-5">
                다른 키워드로 시도해보세요.{'\n'}STEMI seed 5 카드 + 보험 5 카드만 인덱싱됨 (Phase 0).
              </Text>
            </View>
          ) : null}

          {/* Results */}
          {showResults && indexReady && results.length > 0 ? (
            <View className="px-5 pt-1">
              <Text className="text-fg-tertiary text-xs mb-3">
                {results.length}건 · 동의어 expand 적용
              </Text>
              <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                {results.map((r, i) => {
                  const isCard = r.docType === 'card';
                  const tone = r.recommendation ? REC_TONES[r.recommendation] : null;
                  return (
                    <Pressable
                      key={r.id}
                      onPress={() => onResultPress(r)}
                      className={`px-4 py-3.5 flex-row items-start active:bg-bg-secondary ${
                        i < results.length - 1 ? 'border-b border-bg-tertiary' : ''
                      }`}
                    >
                      <View className="w-9 h-9 rounded-full bg-bg-secondary items-center justify-center mr-3 mt-0.5">
                        {isCard ? (
                          <Stethoscope size={16} color="#4E5968" strokeWidth={2} />
                        ) : (
                          <Pill size={16} color="#4E5968" strokeWidth={2} />
                        )}
                      </View>
                      <View className="flex-1 mr-2">
                        <View className="flex-row items-center mb-1 gap-2 flex-wrap">
                          {tone ? (
                            <View className={`flex-row items-center`}>
                              <View className={`w-1.5 h-1.5 rounded-full ${tone.dot} mr-1.5`} />
                              <Text className={`${tone.text} text-2xs font-extrabold tracking-wide`}>
                                {r.recommendation}
                              </Text>
                            </View>
                          ) : (
                            <View className="bg-bg-secondary px-2 py-0.5 rounded-md">
                              <Text className="text-fg-secondary text-2xs font-bold">
                                {isCard ? '가이드라인' : '보험'}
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
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
