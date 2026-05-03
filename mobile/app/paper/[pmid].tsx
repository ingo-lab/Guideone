import { useQuery } from '@tanstack/react-query';
import * as Linking from 'expo-linking';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import {
  AlertTriangle,
  ChevronLeft,
  ExternalLink,
  FileText,
  Microscope,
  Sparkles,
  Tag,
  Users,
} from 'lucide-react-native';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { fetchPaperDetail } from '@/lib/pubmedDetail';

/**
 * 논문 상세 화면 (Round 20).
 *
 * /research 의 PubMedList 에서 논문 클릭 시 진입. NCBI 외부 링크 대신
 * 자체 상세 화면에서 abstract + 메타데이터 + 키워드 + 학술지 IF 표시,
 * "PubMed 에서 열기" 와 "DOI 로 원문 열기" 는 별도 CTA 로.
 */

export default function PaperDetailScreen() {
  const router = useRouter();
  const { pmid } = useLocalSearchParams<{ pmid: string }>();

  const detailQ = useQuery({
    queryKey: ['paper-detail', pmid],
    queryFn: ({ signal }) => fetchPaperDetail(pmid!, signal),
    enabled: Boolean(pmid),
    staleTime: 10 * 60_000,
    retry: 1,
  });

  async function openExternal(url: string) {
    if (await Linking.canOpenURL(url)) await Linking.openURL(url);
    else Alert.alert('열 수 없음', `브라우저에서 열어주세요:\n${url}`);
  }

  const data = detailQ.data;
  const highIf = (data?.impactFactor ?? 0) >= 20;

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} className="bg-bg-primary flex-1">
        <ScrollView contentContainerClassName="pb-32" showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View className="flex-row items-center px-2 pt-1 pb-3">
            <Pressable onPress={() => router.back()} className="p-3 active:opacity-60">
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <Text className="text-fg-primary text-base font-extrabold ml-1">논문 상세</Text>
          </View>

          {/* Loading */}
          {detailQ.isLoading ? (
            <View className="items-center pt-24">
              <ActivityIndicator color="#10B981" />
              <Text className="text-fg-tertiary text-xs mt-3">PubMed 에서 가져오는 중…</Text>
            </View>
          ) : null}

          {/* Error */}
          {detailQ.isError || (!detailQ.isLoading && !data) ? (
            <View className="px-5 pt-12 items-center">
              <View className="w-14 h-14 rounded-full bg-warning/10 items-center justify-center mb-4">
                <AlertTriangle size={26} color="#F59E0B" strokeWidth={2} />
              </View>
              <Text className="text-fg-primary text-base font-extrabold">
                논문을 가져오지 못했어요
              </Text>
              <Text className="text-fg-secondary text-xs mt-2 text-center leading-5">
                NCBI 응답 실패. 잠시 후 다시 시도하거나{'\n'}PubMed 에서 직접 확인하세요.
              </Text>
              {pmid ? (
                <Pressable
                  onPress={() => openExternal(`https://pubmed.ncbi.nlm.nih.gov/${pmid}/`)}
                  className="mt-5 bg-fg-primary rounded-full px-5 py-3 flex-row items-center active:opacity-90"
                >
                  <Microscope size={14} color="#FFFFFF" strokeWidth={2.4} />
                  <Text className="text-white text-xs font-extrabold ml-1.5">PubMed 에서 열기</Text>
                </Pressable>
              ) : null}
            </View>
          ) : null}

          {/* Content */}
          {data ? (
            <>
              {/* Hero */}
              <View className="px-5 pt-2 pb-4">
                {/* Meta row: journal + year + IF */}
                <View className="flex-row items-center gap-2 flex-wrap mb-3">
                  {data.journal ? (
                    <Text className="text-brand-700 text-xs font-extrabold">{data.journal}</Text>
                  ) : null}
                  {data.year ? (
                    <Text className="text-fg-tertiary text-xs font-bold tabular-nums">
                      · {data.year}
                    </Text>
                  ) : null}
                  {data.impactFactor != null ? (
                    <View
                      className={`flex-row items-center px-2 py-0.5 rounded-md ${
                        highIf ? 'bg-accent-50' : 'bg-bg-secondary'
                      }`}
                    >
                      {highIf ? (
                        <Sparkles size={10} color="#059669" strokeWidth={2.6} />
                      ) : null}
                      <Text
                        className={`text-2xs font-extrabold ml-0.5 tabular-nums ${
                          highIf ? 'text-accent-700' : 'text-fg-secondary'
                        }`}
                      >
                        IF {data.impactFactor.toFixed(1)}
                      </Text>
                    </View>
                  ) : null}
                </View>

                {/* Title */}
                <Text className="text-fg-primary text-2xl font-extrabold tracking-tight leading-9">
                  {data.title}
                </Text>

                {/* Source line */}
                {data.source ? (
                  <Text className="text-fg-tertiary text-xs mt-2">{data.source}</Text>
                ) : null}
              </View>

              {/* Publication types */}
              {data.publicationTypes.length > 0 ? (
                <View className="px-5 mb-4">
                  <View className="flex-row items-center mb-2">
                    <Tag size={11} color="#7A8497" strokeWidth={2.2} />
                    <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                      논문 유형
                    </Text>
                  </View>
                  <View className="flex-row flex-wrap gap-1.5">
                    {data.publicationTypes
                      .filter((t) => !/journal article/i.test(t))
                      .slice(0, 8)
                      .map((t) => (
                        <View
                          key={t}
                          className="bg-brand-50 border border-brand-100 px-2 py-0.5 rounded-md"
                        >
                          <Text className="text-brand-700 text-2xs font-bold">{t}</Text>
                        </View>
                      ))}
                  </View>
                </View>
              ) : null}

              {/* Authors */}
              {data.authorsFull.length > 0 ? (
                <View className="px-5 mb-4">
                  <View className="flex-row items-center mb-2">
                    <Users size={11} color="#7A8497" strokeWidth={2.2} />
                    <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                      저자 ({data.authorsFull.length})
                    </Text>
                  </View>
                  <View className="bg-white border border-bg-tertiary rounded-2xl p-4 shadow-sm">
                    <Text className="text-fg-primary text-sm leading-6">
                      {data.authorsFull.join(', ')}
                    </Text>
                  </View>
                </View>
              ) : null}

              {/* Abstract */}
              <View className="px-5 mb-4">
                <View className="flex-row items-center mb-2">
                  <FileText size={11} color="#7A8497" strokeWidth={2.2} />
                  <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                    Abstract
                  </Text>
                </View>
                <View className="bg-white border border-bg-tertiary rounded-2xl p-5 shadow-sm">
                  {data.abstract ? (
                    data.abstract.split('\n\n').map((para, i) => (
                      <Text
                        key={i}
                        className={`text-fg-primary text-sm leading-6 ${i > 0 ? 'mt-3' : ''}`}
                      >
                        {para}
                      </Text>
                    ))
                  ) : (
                    <Text className="text-fg-tertiary text-sm leading-6">
                      이 논문은 abstract 가 PubMed 에 등재되지 않았습니다. PubMed 또는 학술지 사이트에서
                      원문을 확인하세요.
                    </Text>
                  )}
                </View>
              </View>

              {/* Keywords */}
              {data.keywords.length > 0 ? (
                <View className="px-5 mb-5">
                  <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
                    키워드
                  </Text>
                  <View className="flex-row flex-wrap gap-1.5">
                    {data.keywords.map((k) => (
                      <View
                        key={k}
                        className="bg-bg-secondary px-2.5 py-1 rounded-md"
                      >
                        <Text className="text-fg-secondary text-2xs font-semibold">{k}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              ) : null}

              {/* External CTAs */}
              <View className="px-5 mt-2 gap-2">
                <Pressable
                  onPress={() => openExternal(data.pubmedUrl)}
                  className="bg-fg-primary rounded-2xl px-4 py-3.5 flex-row items-center justify-center active:opacity-90"
                >
                  <Microscope size={14} color="#FFFFFF" strokeWidth={2.4} />
                  <Text className="text-white text-sm font-extrabold ml-2">
                    PubMed 에서 열기
                  </Text>
                  <ExternalLink size={12} color="#FFFFFF" strokeWidth={2.4} className="ml-1" />
                </Pressable>
                {data.doi ? (
                  <Pressable
                    onPress={() => openExternal(`https://doi.org/${data.doi}`)}
                    className="bg-white border border-bg-tertiary rounded-2xl px-4 py-3.5 flex-row items-center justify-center active:bg-bg-secondary"
                  >
                    <Text className="text-fg-secondary text-sm font-bold">DOI: {data.doi}</Text>
                    <ExternalLink size={12} color="#4E5968" strokeWidth={2.2} className="ml-2" />
                  </Pressable>
                ) : null}
              </View>

              <Text className="text-fg-tertiary text-2xs text-center mt-5 px-8 leading-4">
                PubMed (NCBI) 에서 가져온 메타데이터 · 본문 / 그림은 학술지 사이트에서
              </Text>
            </>
          ) : null}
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
