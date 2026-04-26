import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { AlertTriangle, Check, ChevronLeft, RotateCcw } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  calculateWellsDvt,
  WELLS_DVT_ITEMS,
  WELLS_DVT_META,
  type WellsInputs,
} from '@/features/score/wellsDvt';

const SEVERITY_TONE: Record<string, { bg: string; text: string; dot: string; ringBg: string }> = {
  low: { bg: 'bg-rec-classI/10', text: 'text-rec-classI', dot: 'bg-rec-classI', ringBg: 'bg-rec-classI' },
  medium: { bg: 'bg-warning/10', text: 'text-warning', dot: 'bg-warning', ringBg: 'bg-warning' },
  high: { bg: 'bg-rec-classIII/10', text: 'text-rec-classIII', dot: 'bg-rec-classIII', ringBg: 'bg-rec-classIII' },
};

export default function ScoreDetailScreen() {
  const router = useRouter();
  const { code } = useLocalSearchParams<{ code: string }>();

  // For now we only have wells-dvt — anything else falls back to a "준비 중"
  if (code !== WELLS_DVT_META.code) {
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
              이 점수 계산기는 시험 후 활성됩니다. {'\n'}현재는 Wells (DVT) 만 작동.
            </Text>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  return <WellsDvtCalculator />;
}

function WellsDvtCalculator() {
  const router = useRouter();
  const [inputs, setInputs] = useState<WellsInputs>({});
  const result = calculateWellsDvt(inputs);
  const tone = SEVERITY_TONE[result.severity];
  const anySelected = Object.values(inputs).some(Boolean);

  function toggle(key: string) {
    setInputs((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function reset() {
    setInputs({});
  }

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
                심혈관 · 점수
              </Text>
            </View>
            <Text className="text-fg-primary text-3xl font-extrabold tracking-tight">
              {WELLS_DVT_META.nameKo}
            </Text>
            <Text className="text-fg-secondary text-base mt-2 leading-6">
              {WELLS_DVT_META.description}. 9 항목 · 점수 -2 ~ +9.
            </Text>
            <Text className="text-fg-tertiary text-2xs mt-3 leading-4">
              draft · {WELLS_DVT_META.source} · 출시 전 검수 필요
            </Text>
          </View>

          {/* Input list */}
          <View className="mt-6 px-5">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-3">
              해당하는 항목 선택
            </Text>
            <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
              {WELLS_DVT_ITEMS.map((item, i) => {
                const checked = Boolean(inputs[item.key]);
                const isLast = i === WELLS_DVT_ITEMS.length - 1;
                const negative = item.weight < 0;
                return (
                  <Pressable
                    key={item.key}
                    onPress={() => toggle(item.key)}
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
                <Text className={`${tone.text} text-3xl font-extrabold tabular-nums`}>
                  {result.probabilityPct}%
                </Text>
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
              {[
                { label: '낮음 (5%)', range: '0점 이하', sev: 'low' },
                { label: '중간 (17%)', range: '1 ~ 2점', sev: 'medium' },
                { label: '높음 (53%)', range: '3점 이상', sev: 'high' },
              ].map((t, i) => {
                const active = result.severity === t.sev;
                return (
                  <View
                    key={t.sev}
                    className={`px-4 py-3 flex-row items-center ${i < 2 ? 'border-b border-bg-tertiary' : ''} ${active ? 'bg-bg-secondary' : ''}`}
                  >
                    <View
                      className={`w-2 h-2 rounded-full ${SEVERITY_TONE[t.sev].dot} mr-3`}
                    />
                    <Text
                      className={`text-sm flex-1 ${active ? 'text-fg-primary font-extrabold' : 'text-fg-secondary'}`}
                    >
                      {t.label}
                    </Text>
                    <Text className="text-fg-tertiary text-xs">{t.range}</Text>
                    {active ? (
                      <Text className="text-accent-600 text-2xs font-extrabold ml-2">현재</Text>
                    ) : null}
                  </View>
                );
              })}
            </View>
          </View>

          {/* Related guideline */}
          <View className="mt-7 mx-5 bg-bg-secondary rounded-2xl p-5">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
              관련 가이드라인
            </Text>
            <Text className="text-fg-primary text-sm leading-6">
              AHA/ASA Venous Thromboembolism Guideline 2020
            </Text>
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
