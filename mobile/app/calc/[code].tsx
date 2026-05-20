import * as Linking from 'expo-linking';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  NotebookPen,
  RotateCcw,
} from 'lucide-react-native';
import { BookmarkButton } from '@/ui/molecules/BookmarkButton';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { ShareButton } from '@/ui/molecules/ShareButton';
import { useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getCalc } from '@/features/calc/registry';
import type { CalcDef, CalcInputs, CalcResult, Severity } from '@/features/calc/types';
import { buildCalcMemoPrefill, prefillToNote } from '@/lib/notes/prefill';
import { useCaseNotesStore } from '@/stores/caseNotes';
import { ICON_HIT_SLOP, TOUCH_TARGET } from '@/theme/spacing';
import { StickyBottomCTA } from '@/ui/molecules/StickyBottomCTA';

const TONE: Record<Severity, { bg: string; text: string; dot: string }> = {
  low: { bg: 'bg-info/10', text: 'text-info', dot: 'bg-info' },
  normal: { bg: 'bg-rec-classI/10', text: 'text-rec-classI', dot: 'bg-rec-classI' },
  medium: { bg: 'bg-warning/10', text: 'text-warning', dot: 'bg-warning' },
  high: { bg: 'bg-rec-classIII/10', text: 'text-rec-classIII', dot: 'bg-rec-classIII' },
};

export default function CalcDetailScreen() {
  const router = useRouter();
  const { code } = useLocalSearchParams<{ code: string }>();
  const def = code ? getCalc(code) : null;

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
              이 계산기는 시험 후 활성됩니다.
            </Text>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  return <GenericCalcScreen def={def} />;
}

function GenericCalcScreen({ def }: { def: CalcDef }) {
  const router = useRouter();
  const upsert = useCaseNotesStore((s) => s.upsert);

  // Initialize choice inputs to their defaults
  const initialInputs = useMemo(() => {
    const s: CalcInputs = {};
    for (const i of def.inputs) {
      if (i.kind === 'choice') {
        s[i.key] = i.defaultValue ?? i.options[0]?.value ?? '';
      } else {
        s[i.key] = '';
      }
    }
    return s;
  }, [def]);
  const [inputs, setInputs] = useState<CalcInputs>(initialInputs);

  const result: CalcResult | null = useMemo(() => {
    try {
      return def.compute(inputs);
    } catch {
      return null;
    }
  }, [def, inputs]);

  function saveToNote() {
    if (!result) {
      router.push('/(tabs)/notes' as never);
      return;
    }
    const prefill = buildCalcMemoPrefill(def, inputs, result);
    upsert(prefillToNote(prefill));
    router.push(`/notes/${prefill.id}` as never);
  }

  const tone = result?.tierSeverity ? TONE[result.tierSeverity] : null;
  const anyTouched = Object.entries(initialInputs).some(
    ([k, v]) => inputs[k] !== v,
  );

  function setInput(key: string, value: string | number) {
    setInputs((prev) => ({ ...prev, [key]: value }));
  }
  function reset() {
    setInputs(initialInputs);
  }

  async function openRelated() {
    if (!def.relatedGuidelineUrl) return;
    if (await Linking.canOpenURL(def.relatedGuidelineUrl)) {
      await Linking.openURL(def.relatedGuidelineUrl);
    } else {
      Alert.alert('열 수 없음', `브라우저에서 열어주세요:\n${def.relatedGuidelineUrl}`);
    }
  }

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false, animation: 'slide_from_right' }} />
      <SafeAreaView edges={['top']} className="bg-bg-primary flex-1">
        <ScrollView contentContainerClassName="pb-44" showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          {/* Header */}
          <View className="flex-row items-center justify-between px-2 pt-1 pb-2">
            <Pressable
              onPress={() => router.back()}
              hitSlop={ICON_HIT_SLOP}
              accessibilityRole="button"
              accessibilityLabel="뒤로"
              className="p-3 active:opacity-60"
            >
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <View className="flex-row items-center">
              <Pressable
                onPress={reset}
                disabled={!anyTouched}
                hitSlop={ICON_HIT_SLOP}
                className={`flex-row items-center px-3 py-2 rounded-full mr-1 ${anyTouched ? 'bg-bg-secondary active:opacity-70' : 'opacity-40'}`}
              >
                <RotateCcw size={14} color="#4E5968" strokeWidth={2.2} />
                <Text className="text-fg-secondary text-xs font-bold ml-1">초기화</Text>
              </Pressable>
              <ShareButton
                shareOpts={{
                  type: 'calc',
                  id: def.code,
                  title: def.nameKo,
                  societyName: def.categoryKo,
                }}
                size="md"
              />
              <BookmarkButton
                targetType="calc"
                targetId={def.code}
                titleSnapshot={def.nameKo}
                categorySnapshot={def.categoryKo}
              />
            </View>
          </View>

          {/* Title block */}
          <View className="px-5 pt-2">
            <View className="bg-brand-50 self-start px-2 py-0.5 rounded-md mb-3">
              <Text className="text-brand-700 text-2xs font-extrabold tracking-wide">
                {def.categoryKo} · 공식
              </Text>
            </View>
            <Text className="text-fg-primary text-3xl font-extrabold tracking-tight">
              {def.nameKo}
            </Text>
            <Text className="text-fg-secondary text-base mt-2 leading-6">
              {def.description}
            </Text>
            <View className="bg-bg-secondary self-start px-3 py-2 rounded-lg mt-3">
              <Text className="text-fg-primary text-xs font-mono leading-5">
                {def.formulaKo}
              </Text>
            </View>
          </View>

          {/* Input list */}
          <View className="mt-6 px-5">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-3">
              입력
            </Text>
            <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
              {def.inputs.map((input, i) => {
                const isLast = i === def.inputs.length - 1;
                if (input.kind === 'number') {
                  const val = String(inputs[input.key] ?? '');
                  return (
                    <View
                      key={input.key}
                      className={`px-4 py-3 ${!isLast ? 'border-b border-bg-tertiary' : ''}`}
                    >
                      <Text className="text-fg-tertiary text-2xs font-bold mb-1">
                        {input.labelKo}
                        {typeof input.min === 'number' && typeof input.max === 'number'
                          ? ` (${input.min}–${input.max})`
                          : ''}
                      </Text>
                      <View className="flex-row items-center">
                        <TextInput
                          value={val}
                          onChangeText={(t) => setInput(input.key, t.replace(/[^0-9.]/g, ''))}
                          placeholder={input.example ?? '0'}
                          placeholderTextColor="#8B95A1"
                          keyboardType="decimal-pad"
                          inputMode="decimal"
                          className="flex-1 text-fg-primary text-xl font-extrabold tabular-nums py-1"
                          accessibilityLabel={`${input.labelKo} 숫자 입력`}
                        />
                        <Text className="text-fg-tertiary text-sm ml-2">{input.unit}</Text>
                      </View>
                    </View>
                  );
                }
                // choice
                const current = String(inputs[input.key] ?? input.defaultValue ?? '');
                return (
                  <View
                    key={input.key}
                    className={`px-4 py-3 ${!isLast ? 'border-b border-bg-tertiary' : ''}`}
                  >
                    <Text className="text-fg-tertiary text-2xs font-bold mb-2">
                      {input.labelKo}
                    </Text>
                    <View className="flex-row gap-2 flex-wrap">
                      {input.options.map((opt) => {
                        const active = current === opt.value;
                        return (
                          <Pressable
                            key={opt.value}
                            onPress={() => setInput(input.key, opt.value)}
                            accessibilityRole="radio"
                            accessibilityState={{ selected: active }}
                            accessibilityLabel={opt.labelKo}
                            style={{ minHeight: TOUCH_TARGET.calc }}
                            className={`px-4 justify-center rounded-full border ${
                              active
                                ? 'bg-fg-primary border-fg-primary'
                                : 'bg-white border-bg-tertiary active:bg-bg-secondary'
                            }`}
                          >
                            <Text
                              className={`text-sm font-bold ${active ? 'text-white' : 'text-fg-secondary'}`}
                            >
                              {opt.labelKo}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                );
              })}
            </View>
          </View>

          {/* Result strip */}
          <View className="mt-6 px-5">
            <View className={`${tone?.bg ?? 'bg-bg-secondary'} rounded-3xl p-5`}>
              {result ? (
                <>
                  {result.tierLabelKo ? (
                    <View className="flex-row items-center mb-2">
                      <View className={`w-1.5 h-1.5 rounded-full ${tone?.dot ?? 'bg-fg-tertiary'} mr-1.5`} />
                      <Text className={`${tone?.text ?? 'text-fg-secondary'} text-2xs font-extrabold tracking-widest uppercase`}>
                        {result.tierLabelKo}
                      </Text>
                    </View>
                  ) : (
                    <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
                      결과
                    </Text>
                  )}
                  <View className="flex-row items-baseline">
                    <Text className="text-fg-primary text-5xl font-extrabold tabular-nums">
                      {result.formatted}
                    </Text>
                    <Text className="text-fg-secondary text-base ml-2">{result.unit}</Text>
                  </View>
                  {result.tierSubtitle ? (
                    <Text className="text-fg-tertiary text-xs mt-2">
                      {result.tierSubtitle}
                    </Text>
                  ) : null}
                  <Text className="text-fg-tertiary text-2xs mt-3 leading-4">
                    공식 결과만 표시. 임상 권고·약물 용량 결정은 환자 상황 따라 의료인 책임.
                  </Text>
                </>
              ) : (
                <>
                  <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
                    결과
                  </Text>
                  <Text className="text-fg-tertiary text-base">
                    값을 입력하면 결과가 즉시 계산돼요.
                  </Text>
                </>
              )}
            </View>
          </View>

          {/* Related guideline */}
          {def.relatedGuidelineUrl ? (
            <View className="mt-3 mx-5">
              <Pressable
                onPress={openRelated}
                className="bg-white border border-bg-tertiary rounded-2xl px-4 py-3.5 flex-row items-center justify-between active:bg-bg-secondary shadow-sm"
                accessibilityRole="link"
                accessibilityLabel="관련 가이드라인 외부 페이지에서 보기"
              >
                <View className="flex-row items-center flex-1">
                  <ExternalLink size={16} color="#059669" strokeWidth={2.4} />
                  <Text className="text-fg-primary text-sm font-bold ml-2">
                    관련 가이드라인 보기
                  </Text>
                </View>
                <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
              </Pressable>
            </View>
          ) : null}

          {/* R196 Fix 4 — NICU v2 beta note */}
          {def.betaNote ? (
            <View className="mt-3 mx-5 bg-bg-secondary border border-bg-tertiary rounded-2xl px-4 py-3 flex-row items-start">
              <Text className="text-fg-tertiary text-2xs mr-2 mt-0.5">ℹ</Text>
              <Text className="text-fg-tertiary text-xs leading-5 flex-1">{def.betaNote}</Text>
            </View>
          ) : null}

          {/* References */}
          <View className="mt-6 mx-5 bg-bg-secondary rounded-2xl p-5">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-3">
              출처 · References
            </Text>
            {def.references.map((ref, i) => (
              <View
                key={i}
                className={`flex-row ${i > 0 ? 'mt-2.5 pt-2.5 border-t border-bg-tertiary' : ''}`}
              >
                <Text className="text-fg-tertiary text-xs font-bold w-5">[{i + 1}]</Text>
                <Text className="text-fg-primary text-xs leading-5 flex-1">{ref}</Text>
              </View>
            ))}
          </View>

          {/* Medical-device disclaimer */}
          <View className="mt-5 mx-5 bg-warning/5 border border-warning/30 rounded-2xl px-4 py-3">
            <Text className="text-fg-secondary text-2xs leading-5">
              본 계산기는 공식 결과만 제공합니다. 약물 용량·치료 결정은 환자 상황에
              맞춰 의료인이 직접 판단해야 합니다 (의료기기 회피 — ingo_clinical
              spec §2.2).
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* Sticky CTA — "메모에 저장" (B4) — pre-populates note when result exists */}
      <StickyBottomCTA
        label="메모에 저장"
        icon={NotebookPen}
        onPress={saveToNote}
        accessibilityLabel="계산 결과를 메모에 저장"
      />
      {/* F120: sticky disclaimer footer */}
      <DisclaimerFooter lang="ko" />
    </View>
  );
}
