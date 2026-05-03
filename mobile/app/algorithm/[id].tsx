/**
 * /algorithm/[id] — Pattern F (Algorithm Flowchart Visualizer) route.
 *
 * Phase 1 prototype:
 *   - opt-in entry from /(tabs)/guidelines/[id] when settings.aiSummaryEnabled
 *   - States: idle (no cached flow) / loading / success / error
 *   - On success: <AlgorithmFlowView> with "재생성" / "지움" controls
 *   - Citation tap → router.push back to /(tabs)/guidelines/[id]#section-N
 *
 * Cost notice on idle: ~₩15-20 per generation (longer output than AI summary).
 *
 * Privacy: body text → Anthropic via the user's own key (secureStore). The
 * GuideOne backend never sees the model output. No PHI risk — guideline body
 * is public, copyright-safe text.
 */

import { useQuery } from '@tanstack/react-query';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import {
  AlertTriangle,
  ChevronLeft,
  RefreshCw,
  Sparkles,
  Trash2,
  Workflow,
  X,
} from 'lucide-react-native';
import { lazy, Suspense, useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { generateAlgorithm, AlgorithmError } from '@/features/algorithm/generate';
import { fetchGuidelineBody, type GuidelineBodyDoc } from '@/lib/guidelineBody';
import { getAnthropicKey } from '@/lib/anthropicKey';
import { useGuidelinesIndex } from '@/lib/queries/useGuidelinesIndex';
import { useAlgorithmStore } from '@/stores/algorithm';
import { ICON_HIT_SLOP } from '@/theme/spacing';

/**
 * Round 51 perf — code-split AlgorithmFlowView.
 *
 * Always uses React.lazy on every platform. On web this becomes a separate
 * chunk; on native Metro inlines the dynamic import as a regular require so
 * there is no extra HTTP round trip — but the lazy boundary still defers
 * evaluation until the component is mounted, which is fine because the
 * algorithm route is the ONLY place this component is rendered.
 */
const AlgorithmFlowView = lazy(() =>
  import('@/ui/molecules/AlgorithmFlowView').then((m) => ({
    default: m.AlgorithmFlowView,
  })),
);

export default function AlgorithmScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const guidelineId = id ?? '';

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cached = useAlgorithmStore((s) =>
    guidelineId ? s.byGuidelineId[guidelineId] : undefined,
  );
  const setFlow = useAlgorithmStore((s) => s.setFlow);
  const removeFlow = useAlgorithmStore((s) => s.removeFlow);

  // Fetch guideline metadata for title display.
  const guidelinesQ = useGuidelinesIndex();
  const guideline = useMemo(
    () => guidelinesQ.data?.guidelines.find((g) => g.id === guidelineId),
    [guidelinesQ.data, guidelineId],
  );

  // Fetch body — needed both for generation input and for the citation
  // section headings rendered in the modal.
  const bodyQ = useQuery({
    queryKey: ['guideline-body', guidelineId],
    queryFn: ({ signal }) => fetchGuidelineBody(guidelineId, signal),
    enabled: !!guidelineId,
    staleTime: 5 * 60_000,
  });

  const body: GuidelineBodyDoc | null = useMemo(() => {
    const data = bodyQ.data;
    if (data?.kind !== 'body') return null;
    return data.body;
  }, [bodyQ.data]);

  const sectionHeadings = useMemo(
    () => body?.sections?.map((s) => s.heading) ?? [],
    [body?.sections],
  );

  const onGenerate = useCallback(async () => {
    if (!body) {
      setError('본문이 아직 준비되지 않았습니다.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const apiKey = await getAnthropicKey();
      if (!apiKey) {
        throw new AlgorithmError(
          'Anthropic API 키가 설정되지 않았습니다. /profile 에서 키를 등록해 주세요.',
        );
      }
      const flow = await generateAlgorithm(
        { ...body, _guidelineId: guidelineId } as GuidelineBodyDoc & {
          _guidelineId: string;
        },
        apiKey,
      );
      setFlow(guidelineId, flow);
    } catch (e) {
      const msg =
        e instanceof AlgorithmError
          ? e.userMessage
          : '알 수 없는 오류로 알고리듬 생성에 실패했습니다.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [body, guidelineId, setFlow]);

  const onClear = useCallback(() => {
    removeFlow(guidelineId);
    setError(null);
  }, [guidelineId, removeFlow]);

  const onCitationClick = useCallback(
    (sectionIdx: number) => {
      // Navigate back to the guideline detail with a section anchor. The
      // detail screen does not yet auto-scroll on hash, but the URL captures
      // intent for future linkification.
      router.push(
        `/(tabs)/guidelines/${guidelineId}#section-${sectionIdx}` as never,
      );
    },
    [guidelineId, router],
  );

  // ────────────────────────────────────────────────────────────
  // Loading guideline / body
  // ────────────────────────────────────────────────────────────
  if (guidelinesQ.isLoading || bodyQ.isLoading) {
    return (
      <View className="flex-1 bg-bg-primary items-center justify-center">
        <ActivityIndicator color="#10B981" />
        <Text className="text-fg-tertiary text-sm mt-3">불러오는 중…</Text>
      </View>
    );
  }

  // ────────────────────────────────────────────────────────────
  // Body forbidden / pending / not found
  // ────────────────────────────────────────────────────────────
  if (!guideline || !body) {
    return (
      <View className="flex-1 bg-bg-primary">
        <Stack.Screen options={{ headerShown: false }} />
        <SafeAreaView edges={['top']} className="bg-bg-primary flex-1">
          <View className="flex-row items-center px-2 pt-1 pb-3">
            <Pressable
              onPress={() => router.back()}
              accessibilityRole="button"
              accessibilityLabel="뒤로"
              hitSlop={ICON_HIT_SLOP}
              className="p-3 active:opacity-60"
            >
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
          </View>
          <View className="items-center pt-16 px-8">
            <View className="w-16 h-16 rounded-full bg-warning/10 items-center justify-center mb-5">
              <AlertTriangle size={28} color="#F59E0B" strokeWidth={2} />
            </View>
            <Text className="text-fg-primary text-xl font-extrabold tracking-tight text-center">
              알고리듬을 만들 수 없어요
            </Text>
            <Text className="text-fg-secondary text-sm mt-2 text-center leading-5">
              본문이 준비된 가이드라인 (Tier 1) 에서만 알고리듬 보기를 사용할 수 있습니다.
            </Text>
            <Pressable
              onPress={() => router.back()}
              className="self-start mt-6 px-4 py-2.5 rounded-full bg-bg-secondary border border-bg-tertiary active:opacity-70"
            >
              <Text className="text-fg-secondary text-xs font-extrabold">돌아가기</Text>
            </Pressable>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false, animation: 'slide_from_right' }} />
      <SafeAreaView edges={['top']} className="bg-bg-primary flex-1">
        <ScrollView contentContainerClassName="pb-32">
          {/* Header */}
          <View className="flex-row items-center px-2 pt-1 pb-2">
            <Pressable
              onPress={() => router.back()}
              accessibilityRole="button"
              accessibilityLabel="뒤로"
              hitSlop={ICON_HIT_SLOP}
              className="p-3 active:opacity-60"
            >
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <View className="flex-1" />
            {cached ? (
              <>
                <Pressable
                  onPress={onGenerate}
                  disabled={loading}
                  accessibilityRole="button"
                  accessibilityLabel="알고리듬 재생성"
                  className="mr-1.5 px-3 py-1.5 rounded-full bg-white border border-accent-100 active:opacity-70 flex-row items-center"
                >
                  <RefreshCw size={11} color="#0B7285" strokeWidth={2.2} />
                  <Text className="text-accent-700 text-2xs font-extrabold ml-1">재생성</Text>
                </Pressable>
                <Pressable
                  onPress={onClear}
                  accessibilityRole="button"
                  accessibilityLabel="알고리듬 지움"
                  className="mr-2 px-3 py-1.5 rounded-full bg-white border border-bg-tertiary active:opacity-70 flex-row items-center"
                >
                  <Trash2 size={11} color="#8B95A1" strokeWidth={2.2} />
                  <Text className="text-fg-tertiary text-2xs font-extrabold ml-1">지움</Text>
                </Pressable>
              </>
            ) : null}
          </View>

          {/* Title */}
          <View className="px-5 pt-2 pb-5">
            <View className="flex-row items-center mb-2">
              <Workflow size={14} color="#0B7285" strokeWidth={2.4} />
              <Text className="text-accent-700 text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                알고리듬 보기 (Pattern F · 베타)
              </Text>
            </View>
            <Text className="text-fg-primary text-2xl font-extrabold tracking-tight leading-8 mb-2">
              {guideline.title_ko}
            </Text>
            <Text className="text-fg-secondary text-sm leading-5">
              {guideline.society.name_ko}
            </Text>
          </View>

          {/* Body slot */}
          <View className="px-5">
            {loading ? <LoadingCard /> : null}
            {!loading && error ? (
              <ErrorCard message={error} onRetry={onGenerate} />
            ) : null}
            {!loading && !error && cached ? (
              <Suspense fallback={<LoadingCard />}>
                <AlgorithmFlowView
                  flow={cached}
                  sectionHeadings={sectionHeadings}
                  onCitationClick={onCitationClick}
                />
              </Suspense>
            ) : null}
            {!loading && !error && !cached ? (
              <IdleCard onGenerate={onGenerate} />
            ) : null}

            {/* Always-visible disclaimer footer */}
            <View className="mt-4 px-3 py-2.5 rounded-xl bg-bg-secondary border border-bg-tertiary">
              <Text className="text-fg-tertiary text-2xs leading-4">
                AI 생성 · 오류 가능 · 반드시 원문 확인 · 교육·참고용 · 진료 판단은 의료진의 책임입니다.
              </Text>
            </View>

            {cached ? (
              <View className="mt-2 flex-row items-center">
                <Text className="text-fg-tertiary text-2xs flex-1">
                  이번 생성: ₩{cached.costEstimateKrw.toFixed(2)} · {cached.modelUsed}
                </Text>
              </View>
            ) : null}
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Sub-cards
// ---------------------------------------------------------------------------

function LoadingCard() {
  return (
    <View className="bg-white border border-bg-tertiary rounded-2xl p-5 flex-row items-center">
      <ActivityIndicator color="#10B981" />
      <Text className="text-fg-secondary text-xs ml-3 leading-5 flex-1">
        Claude 가 알고리듬을 그리는 중… (~10초)
      </Text>
    </View>
  );
}

function ErrorCard({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <View className="bg-rose-50 border border-rose-200 rounded-2xl p-4">
      <View className="flex-row items-start">
        <X size={14} color="#DC2626" strokeWidth={2.4} />
        <View className="flex-1 ml-2">
          <Text className="text-rose-700 text-2xs font-extrabold tracking-widest uppercase">
            알고리듬 생성 실패
          </Text>
          <Text className="text-fg-primary text-xs mt-1.5 leading-5">{message}</Text>
          <Pressable
            onPress={onRetry}
            accessibilityRole="button"
            className="self-start mt-3 px-3 py-1.5 rounded-full bg-white border border-rose-200 active:opacity-70 flex-row items-center"
          >
            <RefreshCw size={11} color="#DC2626" strokeWidth={2.2} />
            <Text className="text-rose-700 text-2xs font-bold ml-1">다시 시도</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function IdleCard({ onGenerate }: { onGenerate: () => void }) {
  return (
    <View className="bg-white border border-bg-tertiary rounded-2xl p-4">
      <View className="flex-row items-start mb-3">
        <View className="w-8 h-8 rounded-full bg-accent-50 items-center justify-center mr-2.5 mt-0.5">
          <Sparkles size={14} color="#0B7285" strokeWidth={2.4} />
        </View>
        <View className="flex-1">
          <Text className="text-fg-primary text-sm font-extrabold">
            알고리듬 생성
          </Text>
          <Text className="text-fg-secondary text-2xs leading-4 mt-0.5">
            본문에서 의사결정 단계를 추출해 플로우차트로 표현합니다. 모든 노드는
            본문 인용을 포함합니다.
          </Text>
        </View>
      </View>
      <Pressable
        onPress={onGenerate}
        accessibilityRole="button"
        accessibilityLabel="알고리듬 생성"
        className="bg-accent-500 active:bg-accent-600 rounded-xl py-2.5 items-center"
      >
        <Text className="text-white text-sm font-extrabold">알고리듬 생성</Text>
      </Pressable>
      <Text className="text-fg-tertiary text-2xs mt-2 leading-4">
        Anthropic API 키 필요 · 약 ₩15-20 / 1회 (사용자 키로 직접 과금)
      </Text>
      <Text className="text-fg-tertiary text-2xs mt-1 leading-4">
        AI 가 생성하는 노드는 항상 본문 인용을 포함합니다. 누락된 인용이 있으면
        해당 단계는 표시되지 않습니다.
      </Text>
    </View>
  );
}
