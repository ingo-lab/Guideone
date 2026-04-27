import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { AlertTriangle, Check, ChevronLeft, RotateCcw } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { calculate } from '@/features/score/calculate';
import { getScore } from '@/features/score/registry';
import type { ScoreDef, ScoreInputs, Severity } from '@/features/score/types';

const SEVERITY_TONE: Record<Severity, { bg: string; text: string; dot: string }> = {
  low: { bg: 'bg-rec-classI/10', text: 'text-rec-classI', dot: 'bg-rec-classI' },
  medium: { bg: 'bg-warning/10', text: 'text-warning', dot: 'bg-warning' },
  high: { bg: 'bg-rec-classIII/10', text: 'text-rec-classIII', dot: 'bg-rec-classIII' },
};

export default function ScoreDetailScreen() {
  const router = useRouter();
  const { code } = useLocalSearchParams<{ code: string }>();
  const def = code ? getScore(code) : null;

  if (!def) {
    return (
      <View className="flex-1 bg-bg-primary">
        <Stack.Screen options={{ headerShown: false }} />
        <SafeAreaView edges={['top']} className="bg-bg-primary flex-1">
          <View className="flex-row items-center px-2 pt-1 pb-3">
            <Pressable onPress={() => router.back()} className="p-3 active:opacity-60">
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
          </View>
          <View className="items-center pt-16 px-8">
            <View className="w-16 h-16 rounded-full bg-bg-secondary items-center justify-center mb-5">
              <AlertTriangle size={28} color="#8B95A1" strokeWidth={2} />
            </View>
            <Text className="text-fg-primary text-xl font-extrabold tracking-tight">
              곧 추가됩니다
            </Text>
            <Text className="text-fg-secondary text-sm mt-2 text-center leading-5">
              이 점수 계산기는 시험 후 활성됩니다.
            </Text>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  return <GenericScoreCalculator def={def} />;
}

function GenericScoreCalculator({ def }: { def: ScoreDef }) {
  const router = useRouter();
  const [inputs, setInputs] = useState<ScoreInputs>({});
  const result = calculate(def, inputs);
  const tone = SEVERITY_TONE[result.severity];
  const anySelected = Object.values(inputs).some(Boolean);

  function toggle(key: string) {
    setInputs((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function reset() {
    setInputs({});
  }

  // Score range for tier table display
  const minScore = def.items.reduce((s, it) => s + (it.weight < 0 ? it.weight : 0), 0);
  const maxScore = def.items.reduce((s, it) => s + (it.weight > 0 ? it.weight : 0), 0);

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false, animation: 'slide_from_right' }} />
      <SafeAreaView edges={['top']} className="bg-bg-primary flex-1">
        <ScrollView contentContainerClassName="pb-44" showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View className="flex-row items-center justify-between px-2 pt-1 pb-2">
            <Pressable onPress={() => router.back()} className="p-3 active:opacity-60">
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <Pressable
              onPress={reset}
              disabled={!anySelected}
              className={`flex-row items-center px-3 py-2 rounded-full mr-2 ${anySelected ? 'bg-bg-secondary active:opacity-70' : 'opacity-40'}`}
            >
              <RotateCcw size={14} color="#4E5968" strokeWidth={2.2} />
              <Text className="text-fg-secondary text-xs font-bold ml-1">초기화</Text>
            </Pressable>
          </View>

          {/* Title block */}
          <View className="px-5 pt-2">
            <View className="bg-brand-50 self-start px-2 py-0.5 rounded-md mb-3">
              <Text className="text-brand-700 text-2xs font-extrabold tracking-wide">
                {def.categoryKo} · 점수
              </Text>
            </View>
            <Text className="text-fg-primary text-3xl font-extrabold tracking-tight">
              {def.nameKo}
            </Text>
            <Text className="text-fg-secondary text-base mt-2 leading-6">
              {def.description}. {def.items.length} 항목 · 점수 {minScore} ~ +{maxScore}.
            </Text>
            <Text className="text-fg-tertiary text-2xs mt-3 leading-4">
              draft · {def.source} · 출시 전 검수 필요
            </Text>
          </View>

          {/* Input list */}
          <View className="mt-6 px-5">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-3">
              해당하는 항목 선택
            </Text>
            <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
              {def.items.map((item, i) => {
                const checked = Boolean(inputs[item.key]);
                const isLast = i === def.items.length - 1;
                const negative = item.weight < 0;
                const weightLabel = item.weight > 0 ? `+${item.weight}점` : `${item.weight}점`;
                return (
                  <Pressable
                    key={item.key}
                    onPress={() => toggle(item.key)}
                    accessibilityRole="checkbox"
                    accessibilityLabel={`${item.labelKo}, ${weightLabel}`}
                    accessibilityHint={item.detailKo}
                    accessibilityState={{ checked }}
                    className={`px-4 py-3.5 flex-row items-start active:bg-bg-secondary ${!isLast ? 'border-b border-bg-tertiary' : ''}`}
                  >
                    <View
                      className={`w-6 h-6 rounded-full items-center justify-center mt-0.5 mr-3 ${
                        checked
                          ? negative
                            ? 'bg-warning'
                            : 'bg-accent-500'
                          : 'bg-bg-secondary border border-bg-tertiary'
                      }`}
                    >
                      {checked ? <Check size={14} color="#FFFFFF" strokeWidth={3} /> : null}
                    </View>
                    <View className="flex-1 mr-2">
                      <Text className="text-fg-primary text-sm font-semibold leading-5">
                        {item.labelKo}
                      </Text>
                      {item.detailKo ? (
                        <Text className="text-fg-tertiary text-xs mt-0.5 leading-4">
                          {item.detailKo}
                        </Text>
                      ) : null}
                    </View>
                    <Text
                      className={`text-xs font-extrabold tabular-nums ${
                        item.weight > 0 ? 'text-accent-600' : 'text-warning'
                      }`}
                    >
                      {item.weight > 0 ? `+${item.weight}` : item.weight}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Result strip */}
          <View className="mt-6 px-5">
            <View className={`${tone.bg} rounded-3xl p-5`}>
              <View className="flex-row items-center mb-2">
                <View className={`w-1.5 h-1.5 rounded-full ${tone.dot} mr-1.5`} />
                <Text className={`${tone.text} text-2xs font-extrabold tracking-widest uppercase`}>
                  사전 확률 {result.labelKo}
                </Text>
              </View>
              <View className="flex-row items-baseline">
                <Text className="text-fg-primary text-5xl font-extrabold tabular-nums">
                  {result.score}
                </Text>
                <Text className="text-fg-secondary text-base ml-2">점</Text>
                <View className="flex-1" />
                {typeof result.probabilityPct === 'number' ? (
                  <Text className={`${tone.text} text-3xl font-extrabold tabular-nums`}>
                    {result.probabilityPct}%
                  </Text>
                ) : null}
              </View>
              <Text className="text-fg-secondary text-sm mt-3 leading-5">
                {result.recommendationKo}
              </Text>
            </View>
          </View>

          {/* Tier table */}
          <View className="mt-6 px-5">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-3">
              해석 기준
            </Text>
            <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
              {def.tiers.map((t, i) => {
                const active = result.severity === t.severity;
                const tToneColor = SEVERITY_TONE[t.severity].dot;
                const lo = t.range[0] === -Infinity ? minScore : t.range[0];
                const hi = t.range[1] === Infinity ? maxScore : t.range[1];
                const rangeText = lo === hi ? `${lo}점` : `${lo} ~ ${hi}점`;
                return (
                  <View
                    key={t.severity + i}
                    className={`px-4 py-3 flex-row items-center ${i < def.tiers.length - 1 ? 'border-b border-bg-tertiary' : ''} ${active ? 'bg-bg-secondary' : ''}`}
                  >
                    <View className={`w-2 h-2 rounded-full ${tToneColor} mr-3`} />
                    <Text
                      className={`text-sm flex-1 ${active ? 'text-fg-primary font-extrabold' : 'text-fg-secondary'}`}
                    >
                      {t.labelKo}
                      {typeof t.probabilityPct === 'number' ? ` (${t.probabilityPct}%)` : ''}
                    </Text>
                    <Text className="text-fg-tertiary text-xs">{rangeText}</Text>
                    {active ? (
                      <Text className="text-accent-600 text-2xs font-extrabold ml-2">현재</Text>
                    ) : null}
                  </View>
                );
              })}
            </View>
          </View>

          {/* Source */}
          <View className="mt-7 mx-5 bg-bg-secondary rounded-2xl p-5">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
              출처
            </Text>
            <Text className="text-fg-primary text-sm leading-6">{def.source}</Text>
            <Text className="text-fg-tertiary text-xs mt-1">
              가이드라인 카드 연결은 시험 후 콘텐츠 작업 단계에서 활성됩니다.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* Sticky disclaimer */}
      <View className="absolute bottom-0 left-0 right-0 bg-white/95 border-t border-bg-tertiary px-5 pt-2.5 pb-3">
        <Text className="text-fg-tertiary text-2xs text-center leading-4">
          교육·참고용 · 진료 판단은 의료진의 책임입니다
        </Text>
      </View>
    </View>
  );
}
