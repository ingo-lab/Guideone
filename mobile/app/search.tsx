import { useQuery } from '@tanstack/react-query';
import * as Linking from 'expo-linking';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Pill,
  Search as SearchIcon,
  Stethoscope,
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
import { fetchCards, fetchInsuranceList } from '@/lib/api';
import { useGuidelinesIndex } from '@/lib/queries/useGuidelinesIndex';
import { useRecentSearchesStore } from '@/stores/recentSearches';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';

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
}: {
  result: SearchResult;
  isLast: boolean;
  onPress: () => void;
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

      {/* Row 4: "학회 사이트로 이동" deep-link button */}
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
    </View>
  );
}

export default function SearchScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ q?: string }>();
  const [q, setQ] = useState(params.q ?? '');
  const deferredQ = useDeferredValue(q);
  const recents = useRecentSearchesStore((s) => s.queries);
  const addRecent = useRecentSearchesStore((s) => s.add);
  const removeRecent = useRecentSearchesStore((s) => s.remove);
  const clearRecents = useRecentSearchesStore((s) => s.clear);

  const cardsQ = useQuery({ queryKey: ['cards'], queryFn: fetchCards });
  const insQ = useQuery({ queryKey: ['insurance'], queryFn: fetchInsuranceList });
  const guidelinesQ = useGuidelinesIndex();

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

  const results: SearchResult[] = useMemo(() => {
    if (!indexReady) return [];
    return searchAll(deferredQ);
  }, [deferredQ, indexReady]);

  const showResults = q.trim().length > 0;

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
          <View className="flex-1 mr-3 bg-white border border-bg-tertiary rounded-2xl px-4 py-2.5 flex-row items-center shadow-sm">
            <SearchIcon size={18} color="#0F7575" strokeWidth={2.2} />
            <TextInput
              value={q}
              onChangeText={setQ}
              placeholder="검색어를 입력해주세요"
              placeholderTextColor="#B0B8C1"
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

        {/* Filter row removed in 2026-04-30 IA redesign — sub-tab navigation
            now lives inside dedicated 가이드라인 / 카드 / 보험 tabs. Search
            stays a unified result list; users browse via tabs for filtered
            views. */}

        <ScrollView contentContainerClassName="pb-36" showsVerticalScrollIndicator={false}>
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
                  {'한국어 ↔ 영어 동의어 자동 확장 — \'MI\' 검색하면 \'심근경색\' / \'STEMI\' 도 매칭됩니다.'}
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
                다른 키워드로 시도해보세요.{'\n'}현재 인덱스: {guidelinesQ.data?.guidelines.length ?? 0} 가이드라인 + STEMI 5 카드 + 보험 5 카드.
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
                  <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
                    가이드라인 — 학회 원문 링크
                  </Text>
                  <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                    {results
                      .filter((r) => r.docType === 'guideline')
                      .map((r, i, arr) => (
                        <GuidelineResultCard
                          key={`guideline:${r.id}`}
                          result={r}
                          isLast={i === arr.length - 1}
                          onPress={() => onGuidelinePress(r)}
                        />
                      ))}
                  </View>
                </View>
              ) : null}

              {/* Non-guideline results (cards + insurance) */}
              {results.some((r) => r.docType !== 'guideline') ? (
                <View className="mb-4">
                  {results.some((r) => r.docType === 'guideline') ? (
                    <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
                      임상 카드 · 보험
                    </Text>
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
      </SafeAreaView>
    </View>
  );
}
