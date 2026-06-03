import * as Haptics from 'expo-haptics';
import * as Linking from 'expo-linking';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { AlertTriangle, BookmarkCheck, Check, ChevronLeft, ExternalLink, GraduationCap, NotebookPen, RotateCcw } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { Alert, Animated, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { calculate } from '@/features/score/calculate';
import { getScore } from '@/features/score/registry';
import type { ScoreDef, ScoreInputs, Severity } from '@/features/score/types';
import { generateCardFromScore } from '@/features/sr/autoGenerate';
import { useSrCardsStore } from '@/stores/srCards';
import { BookmarkButton } from '@/ui/molecules/BookmarkButton';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { ShareButton } from '@/ui/molecules/ShareButton';
import { buildScoreMemoPrefill, prefillToNote } from '@/lib/notes/prefill';
import { useSafeBack } from '@/lib/useSafeBack';
import { useCaseNotesStore } from '@/stores/caseNotes';
import { severityToHex, useScoreHistoryStore } from '@/stores/scoreHistory';
import { ICON_HIT_SLOP, TOUCH_TARGET } from '@/theme/spacing';
import { StickyBottomCTA } from '@/ui/molecules/StickyBottomCTA';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { Fonts } from '@/constants/theme';

const SEVERITY_TONE: Record<Severity, { bg: string; text: string; dot: string }> = {
  low: { bg: 'bg-rec-classI/10', text: 'text-rec-classI', dot: 'bg-rec-classI' },
  medium: { bg: 'bg-warning/10', text: 'text-warning', dot: 'bg-warning' },
  high: { bg: 'bg-rec-classIII/10', text: 'text-rec-classIII', dot: 'bg-rec-classIII' },
};

export default function ScoreDetailScreen() {
  const onBack = useSafeBack();
  const { code } = useLocalSearchParams<{ code: string }>();
  const def = code ? getScore(code) : null;

  if (!def) {
    return (
      <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
        <Stack.Screen options={{ headerShown: false }} />
        <SafeAreaView edges={['top']} className="bg-bg-primary dark:bg-bg-d-primary flex-1">
          <View className="flex-row items-center px-2 pt-1 pb-3">
            <Pressable
              onPress={onBack}
              className="p-3 active:opacity-60"
              accessibilityRole="button"
              accessibilityLabel="뒤로"
            >
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
          </View>
          <View className="items-center pt-16 px-8">
            <View className="w-16 h-16 rounded-full bg-bg-secondary dark:bg-bg-d-secondary items-center justify-center mb-5">
              <AlertTriangle size={28} color="#8B95A1" strokeWidth={2} />
            </View>
            <Text className="text-fg-primary dark:text-fg-d-primary text-xl font-extrabold tracking-tight">
              곧 추가됩니다
            </Text>
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-2 text-center leading-5">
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
  const onBack = useSafeBack();
  const upsert = useCaseNotesStore((s) => s.upsert);
  const addRecord = useScoreHistoryStore((s) => s.addRecord);
  const addCard = useSrCardsStore((s) => s.addCard);
  const [inputs, setInputs] = useState<ScoreInputs>({});
  const [savedFlash, setSavedFlash] = useState(false);
  const [srSaved, setSrSaved] = useState(false);
  const [srToastVisible, setSrToastVisible] = useState(false);
  const srToastOpacity = useRef(new Animated.Value(0)).current;
  const result = calculate(def, inputs);
  const tone = SEVERITY_TONE[result.severity];
  const anySelected = Object.values(inputs).some(Boolean);

  function toggle(key: string) {
    setInputs((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function reset() {
    setInputs({});
    setSavedFlash(false);
    setSrSaved(false);
  }

  function saveToNote() {
    const prefill = buildScoreMemoPrefill(def, result);
    upsert(prefillToNote(prefill));
    router.push(`/notes/${prefill.id}` as never);
  }

  function saveToHistory() {
    addRecord({
      scoreCode: def.code,
      scoreNameKo: def.nameKo,
      categoryKo: def.categoryKo,
      totalScore: result.score,
      tierLabelKo: result.labelKo,
      tierColorHex: severityToHex(result.severity),
      severity: result.severity,
      selectedItems: Object.entries(inputs)
        .filter(([, v]) => v)
        .map(([k]) => k),
    });
    setSavedFlash(true);
  }

  function saveToSrCard() {
    if (!anySelected) return;
    const card = generateCardFromScore({ scoreDef: def, inputs, result });
    addCard(card);
    setSrSaved(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    // Show toast
    setSrToastVisible(true);
    Animated.sequence([
      Animated.timing(srToastOpacity, { toValue: 1, duration: 200, useNativeDriver: true }),
      Animated.delay(2000),
      Animated.timing(srToastOpacity, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start(() => setSrToastVisible(false));
  }

  // Score range for tier table display
  const minScore = def.items.reduce((s, it) => s + (it.weight < 0 ? it.weight : 0), 0);
  const maxScore = def.items.reduce((s, it) => s + (it.weight > 0 ? it.weight : 0), 0);

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <Stack.Screen options={{ headerShown: false, animation: 'slide_from_right' }} />
      <SafeAreaView edges={['top']} className="bg-bg-primary dark:bg-bg-d-primary flex-1">
        <ScrollView contentContainerClassName="pb-44" showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View className="flex-row items-center justify-between px-2 pt-1 pb-2">
            <Pressable
              onPress={onBack}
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
                disabled={!anySelected}
                hitSlop={ICON_HIT_SLOP}
                className={`flex-row items-center px-3 py-2 rounded-full mr-1 ${anySelected ? 'bg-bg-secondary dark:bg-bg-d-secondary active:opacity-70' : 'opacity-40'}`}
              >
                <RotateCcw size={14} color="#4E5968" strokeWidth={2.2} />
                <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs font-bold ml-1">초기화</Text>
              </Pressable>
              <ShareButton
                shareOpts={{
                  type: 'score',
                  id: def.code,
                  title: def.nameKo,
                  societyName: def.categoryKo,
                }}
                size="md"
              />
              <BookmarkButton
                targetType="score"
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
                {def.categoryKo} · 점수
              </Text>
            </View>
            <Text className="text-fg-primary dark:text-fg-d-primary text-3xl font-extrabold tracking-tight">
              {def.nameKo}
            </Text>
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-base mt-2 leading-6">
              {def.description}. {def.items.length} 항목 · 점수 {minScore} ~ +{maxScore}.
            </Text>
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-3 leading-4">
              draft · {def.source} · 출시 전 검수 필요
            </Text>
          </View>

          {/* Input list */}
          <View className="mt-6 px-5">
            <Eyebrow>입력값</Eyebrow>
            <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm">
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
                    style={{ minHeight: TOUCH_TARGET.calc }}
                    className={`px-4 flex-row items-center active:bg-bg-secondary dark:active:bg-bg-d-elevated ${!isLast ? 'border-b border-bg-tertiary dark:border-bg-d-tertiary' : ''}`}
                  >
                    <View
                      className={`w-6 h-6 rounded-full items-center justify-center mt-0.5 mr-3 ${
                        checked
                          ? negative
                            ? 'bg-warning'
                            : 'bg-accent-500'
                          : 'bg-bg-secondary dark:bg-bg-d-tertiary border border-bg-tertiary dark:border-bg-d-tertiary'
                      }`}
                    >
                      {checked ? <Check size={14} color="#FFFFFF" strokeWidth={3} /> : null}
                    </View>
                    <View className="flex-1 mr-2">
                      <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-semibold leading-5">
                        {item.labelKo}
                      </Text>
                      {item.detailKo ? (
                        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-0.5 leading-4">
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

          {/* Result strip — score + tier label only.
              No action recommendation text per ingo_clinical spec §2.2 (의료기기 회피).
              Users follow `references` below for actionable interpretation. */}
          <View className="mt-6 px-5">
            <Eyebrow>점수</Eyebrow>
            <View className={`${tone.bg} rounded-3xl p-5`}>
              <View className="flex-row items-center mb-2">
                <View className={`w-1.5 h-1.5 rounded-full ${tone.dot} mr-1.5`} />
                <Text className={`${tone.text} text-2xs font-extrabold tracking-widest uppercase`}>
                  결과: {result.labelKo}
                </Text>
              </View>
              <View className="flex-row items-baseline">
                <Text
                  style={{
                    fontFamily: Fonts.monoSemiBold,
                    fontVariant: ['tabular-nums'],
                    fontSize: 48,
                    lineHeight: 56,
                    color: '#191F28',
                  }}
                >
                  {result.score}
                </Text>
                <Text className="text-fg-secondary dark:text-fg-d-secondary text-base ml-2">점</Text>
                <View className="flex-1" />
                {typeof result.probabilityPct === 'number' ? (
                  <View className="items-end">
                    <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold">확률</Text>
                    <Text className={`${tone.text} text-3xl font-extrabold tabular-nums`}>
                      {result.probabilityPct}%
                    </Text>
                  </View>
                ) : null}
              </View>
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-3 leading-4">
                해석·다음 단계는 아래 출처 또는 관련 가이드라인을 참고하세요.
                본 앱은 임상 권고를 제공하지 않습니다.
              </Text>

              {/* Save to history + SR card — only visible when items are selected */}
              {anySelected ? (
                <View className="flex-row mt-4 gap-2 flex-wrap">
                  <Pressable
                    onPress={saveToHistory}
                    disabled={savedFlash}
                    hitSlop={ICON_HIT_SLOP}
                    accessibilityRole="button"
                    accessibilityLabel="계산 결과 기록에 저장"
                    className={`flex-row items-center justify-center rounded-xl py-2.5 px-4 ${
                      savedFlash
                        ? 'bg-accent-500/20 active:opacity-70'
                        : 'bg-white/60 active:opacity-70'
                    }`}
                  >
                    <BookmarkCheck
                      size={15}
                      color={savedFlash ? '#059669' : '#4E5968'}
                      strokeWidth={2.4}
                    />
                    <Text
                      className={`text-xs font-extrabold ml-1.5 ${savedFlash ? 'text-accent-600' : 'text-fg-secondary dark:text-fg-d-secondary'}`}
                    >
                      {savedFlash ? '저장됨' : '저장'}
                    </Text>
                  </Pressable>

                  {/* EDU02 — SR 카드 저장 button */}
                  <Pressable
                    onPress={saveToSrCard}
                    disabled={srSaved}
                    hitSlop={ICON_HIT_SLOP}
                    accessibilityRole="button"
                    accessibilityLabel="이 케이스를 SR 카드로 저장"
                    accessibilityHint="1주일 후 재테스트됩니다"
                    className={`flex-row items-center justify-center rounded-xl py-2.5 px-4 ${
                      srSaved
                        ? 'bg-purple-500/20 active:opacity-70'
                        : 'bg-white/60 active:opacity-70'
                    }`}
                  >
                    <GraduationCap
                      size={15}
                      color={srSaved ? '#7C3AED' : '#4E5968'}
                      strokeWidth={2.4}
                    />
                    <Text
                      className={`text-xs font-extrabold ml-1.5 ${srSaved ? 'text-purple-700' : 'text-fg-secondary dark:text-fg-d-secondary'}`}
                    >
                      {srSaved ? 'SR 저장됨' : 'SR 카드 추가'}
                    </Text>
                  </Pressable>
                </View>
              ) : null}
            </View>
          </View>

          {/* Tier table */}
          <View className="mt-6 px-5">
            <Eyebrow>해석 기준</Eyebrow>
            <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm">
              {def.tiers.map((t, i) => {
                const active = result.severity === t.severity;
                const tToneColor = SEVERITY_TONE[t.severity].dot;
                const lo = t.range[0] === -Infinity ? minScore : t.range[0];
                const hi = t.range[1] === Infinity ? maxScore : t.range[1];
                const rangeText = lo === hi ? `${lo}점` : `${lo} ~ ${hi}점`;
                return (
                  <View
                    key={t.severity + i}
                    className={`px-4 py-3 flex-row items-center ${i < def.tiers.length - 1 ? 'border-b border-bg-tertiary dark:border-bg-d-tertiary' : ''} ${active ? 'bg-bg-secondary dark:bg-bg-d-elevated' : ''}`}
                  >
                    <View className={`w-2 h-2 rounded-full ${tToneColor} mr-3`} />
                    <Text
                      className={`text-sm flex-1 ${active ? 'text-fg-primary dark:text-fg-d-primary font-extrabold' : 'text-fg-secondary dark:text-fg-d-secondary'}`}
                    >
                      {t.labelKo}
                      {typeof t.probabilityPct === 'number' ? ` (${t.probabilityPct}%)` : ''}
                    </Text>
                    <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs">{rangeText}</Text>
                    {active ? (
                      <Text className="text-accent-600 text-2xs font-extrabold ml-2">현재</Text>
                    ) : null}
                  </View>
                );
              })}
            </View>
          </View>

          {/* References — required per ingo_clinical spec §5.2.3 (출처 항상 표기) */}
          <View className="mt-7 mx-5 bg-bg-secondary dark:bg-bg-d-secondary rounded-2xl p-5">
            <Eyebrow>출처 · References</Eyebrow>
            {def.references.map((ref, i) => (
              <View
                key={i}
                className={`flex-row ${i > 0 ? 'mt-2.5 pt-2.5 border-t border-bg-tertiary dark:border-bg-d-tertiary' : ''}`}
              >
                <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs font-bold w-5">[{i + 1}]</Text>
                <Text className="text-fg-primary dark:text-fg-d-primary text-xs leading-5 flex-1">{ref}</Text>
              </View>
            ))}
          </View>

          {/* 관련 가이드라인 보기 — spec §2.2 explicitly OK ("[관련 가이드라인 보기 →]").
              Linking.openURL → external browser. URL is curated per ScoreDef.relatedGuidelineUrl. */}
          {def.relatedGuidelineUrl ? (
            <View className="mt-3 mx-5">
              <Pressable
                onPress={async () => {
                  const url = def.relatedGuidelineUrl!;
                  if (await Linking.canOpenURL(url)) {
                    await Linking.openURL(url);
                  } else {
                    Alert.alert('열 수 없음', `브라우저에서 열어주세요:\n${url}`);
                  }
                }}
                className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4 py-3.5 flex-row items-center justify-between active:bg-bg-secondary dark:active:bg-bg-d-elevated shadow-sm"
                accessibilityRole="link"
                accessibilityLabel="관련 가이드라인 외부 페이지에서 보기"
              >
                <View className="flex-row items-center flex-1">
                  <ExternalLink size={16} color="#059669" strokeWidth={2.4} />
                  <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold ml-2">
                    관련 가이드라인 보기
                  </Text>
                </View>
                <Text className="text-accent-600 text-sm font-extrabold">→</Text>
              </Pressable>
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-1.5 px-1" numberOfLines={1}>
                {def.relatedGuidelineUrl}
              </Text>
            </View>
          ) : null}

          {/* Medical-device avoidance disclaimer */}
          <View className="mt-5 mx-5 bg-warning/5 border border-warning/30 rounded-2xl px-4 py-3">
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-2xs leading-5">
              본 계산기는 점수 산출만 제공합니다. 임상 권고·치료 결정은 환자 상황에 맞춰
              의료인이 직접 판단해야 합니다 (의료기기 회피 — ingo_clinical spec §2.2).
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* Sticky CTA — "점수 저장 + 메모 작성" (B4) — pre-populates note */}
      <StickyBottomCTA
        label="점수 저장 + 메모 작성"
        icon={NotebookPen}
        onPress={saveToNote}
        accessibilityLabel="점수를 메모에 저장하고 메모 작성"
      />
      {/* F120: sticky disclaimer footer */}
      <DisclaimerFooter lang="ko" />

      {/* EDU02 — SR 카드 저장 toast notification */}
      {srToastVisible ? (
        <Animated.View
          style={{ opacity: srToastOpacity }}
          className="absolute bottom-24 left-5 right-5 bg-purple-700 rounded-2xl px-5 py-3.5 flex-row items-center shadow-lg"
          accessibilityLiveRegion="polite"
          accessibilityLabel="SR 카드가 추가되었습니다. 1주일 후 재테스트됩니다."
        >
          <GraduationCap size={18} color="#FFFFFF" strokeWidth={2.4} />
          <Text className="text-white text-sm font-extrabold ml-3 flex-1">
            카드가 추가되었습니다 — 1주일 후 재테스트
          </Text>
        </Animated.View>
      ) : null}
    </View>
  );
}
