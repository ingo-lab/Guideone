/**
 * R195 Phase D — 분과별 보드 prep 카드 목록 + 카드 리뷰어
 *
 * Route: /learn/board-prep/specialty?specialty=internal
 *
 * 기능:
 * - 해당 분과의 카드 목록 (list phase)
 * - 카드 선택 시 MCQ 풀이 (question phase)
 * - 정답 확인 + FSRS 평가 (answer phase)
 *
 * F120 준수: DisclaimerFooter 필수.
 * F250 준수: UI 문자열에 "처방/권고/시행/투여" 없음.
 */
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  XCircle,
} from 'lucide-react-native';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import {
  BOARD_PREP_CARDS,
  SPECIALTY_LABELS,
  type BoardPrepCard,
  type BoardPrepSpecialty,
} from '@/data/boardPrepCards';
import { useSrCardsStore } from '@/stores/srCards';
import { schedule, type Rating, type SrCardState } from '@/features/sr/fsrs';

/**
 * R196 Fix 1 — FSRS due-date preview.
 * Given the current card's SR state, preview how many days until next review
 * for each rating (1=Again, 2=Hard, 3=Good, 4=Easy).
 */
function previewNextDueDays(state: SrCardState, rating: Rating): number {
  const next = schedule(state, rating);
  const msPerDay = 24 * 60 * 60 * 1000;
  const days = Math.round((next.nextReview - Date.now()) / msPerDay);
  return Math.max(0, days);
}

type ReviewPhase = 'list' | 'question' | 'answer';

export default function BoardPrepSpecialtyScreen() {
  const router = useRouter();
  const { specialty } = useLocalSearchParams<{ specialty: string }>();

  const validSpecialty = specialty as BoardPrepSpecialty;
  const label = SPECIALTY_LABELS[validSpecialty] ?? specialty ?? '분과';

  const cards = useMemo(
    () => BOARD_PREP_CARDS.filter((c) => c.specialty === validSpecialty),
    [validSpecialty],
  );

  const addCard = useSrCardsStore((s) => s.addCard);
  const gradeCard = useSrCardsStore((s) => s.gradeCard);
  const srCards = useSrCardsStore((s) => s.cards);

  // Seed board prep cards into SR store on mount (idempotent via store check)
  useEffect(() => {
    for (const card of cards) {
      addCard({
        cardType: 'guideline',
        refId: card.deck_id,
        front: card.stem_ko,
        back: card.choices
          .map((c) => (c.correct ? `[정답] ${c.text}` : c.text))
          .join(' | '),
      });
    }
  }, [cards, addCard]);

  // Map boardPrepCard.id → SR store card id
  const srIdMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const card of cards) {
      const srEntry = Object.values(srCards).find(
        (sc) => sc.refId === card.deck_id && sc.front === card.stem_ko,
      );
      if (srEntry) map[card.id] = srEntry.id;
    }
    return map;
  }, [cards, srCards]);

  const [phase, setPhase] = useState<ReviewPhase>('list');
  const [activeIdx, setActiveIdx] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);

  const activeCard: BoardPrepCard | undefined = cards[activeIdx];

  function startCard(idx: number) {
    setActiveIdx(idx);
    setSelectedChoice(null);
    setAnswered(false);
    setPhase('question');
  }

  function selectChoice(idx: number) {
    if (answered) return;
    setSelectedChoice(idx);
    setAnswered(true);
    setPhase('answer');
  }

  const submitRating = useCallback(
    (rating: Rating) => {
      if (!activeCard) return;
      const srId = srIdMap[activeCard.id];
      if (srId) gradeCard(srId, rating);
      if (activeIdx < cards.length - 1) {
        setActiveIdx((i) => i + 1);
        setSelectedChoice(null);
        setAnswered(false);
        setPhase('question');
      } else {
        setPhase('list');
      }
    },
    [activeCard, srIdMap, gradeCard, activeIdx, cards.length],
  );

  function choiceClassName(idx: number): string {
    if (!answered) {
      return 'bg-white border border-bg-tertiary rounded-xl p-3 mb-2 active:bg-bg-secondary';
    }
    if (cards[activeIdx]?.choices[idx]?.correct) {
      return 'bg-accent-50 border border-accent-300 rounded-xl p-3 mb-2';
    }
    if (idx === selectedChoice) {
      return 'bg-red-50 border border-red-300 rounded-xl p-3 mb-2';
    }
    return 'bg-white border border-bg-tertiary rounded-xl p-3 mb-2 opacity-50';
  }

  // ---- List phase ----
  if (phase === 'list') {
    return (
      <View className="flex-1 bg-bg-primary">
        <SafeAreaView edges={['top']} className="flex-1">
          <View className="flex-row items-center px-2 pt-1 pb-3">
            <Pressable
              onPress={() => router.back()}
              className="p-3 active:opacity-60"
              accessibilityRole="button"
              accessibilityLabel="뒤로 가기"
            >
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <View className="flex-1 ml-1">
              <Text className="text-fg-primary text-base font-extrabold">{label}</Text>
              <Text className="text-fg-tertiary text-xs mt-0.5">
                {cards.length}장 · 보드 prep SR 카드
              </Text>
            </View>
          </View>

          <ScrollView
            contentContainerClassName="px-5 pb-32"
            showsVerticalScrollIndicator={false}
          >
            <Eyebrow>카드 목록</Eyebrow>
            <View className="gap-2">
              {cards.map((card, idx) => {
                const srId = srIdMap[card.id];
                const srCard = srId ? srCards[srId] : undefined;
                const isReviewed = srCard != null && srCard.reps > 0;

                return (
                  <Pressable
                    key={card.id}
                    onPress={() => startCard(idx)}
                    className="bg-white border border-bg-tertiary rounded-2xl p-4 shadow-sm flex-row items-start active:bg-bg-secondary"
                    accessibilityRole="button"
                    accessibilityLabel={card.title_ko}
                  >
                    <View className="mr-3 mt-0.5">
                      {isReviewed ? (
                        <CheckCircle2 size={16} color="#059669" strokeWidth={2} />
                      ) : (
                        <Circle size={16} color="#8B95A1" strokeWidth={2} />
                      )}
                    </View>
                    <View className="flex-1">
                      <Text className="text-fg-primary text-sm font-bold leading-5">
                        {card.title_ko}
                      </Text>
                      <Text
                        className="text-fg-tertiary text-xs mt-0.5 leading-4"
                        numberOfLines={2}
                      >
                        {card.stem_ko}
                      </Text>
                      <Text className="text-fg-tertiary text-2xs mt-1">
                        {card.source_text_short}
                      </Text>
                    </View>
                    <ChevronRight size={14} color="#6B7684" strokeWidth={2.2} />
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>
        </SafeAreaView>

        <DisclaimerFooter lang="ko" />
      </View>
    );
  }

  // ---- Question / Answer phase ----
  if (!activeCard) return null;

  const isCorrect =
    answered &&
    selectedChoice !== null &&
    activeCard.choices[selectedChoice]?.correct === true;

  return (
    <View className="flex-1 bg-bg-primary">
      <SafeAreaView edges={['top']} className="flex-1">
        <View className="flex-row items-center px-2 pt-1 pb-2">
          <Pressable
            onPress={() => setPhase('list')}
            className="p-3 active:opacity-60"
            accessibilityRole="button"
            accessibilityLabel="목록으로"
          >
            <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
          </Pressable>
          <Text className="text-fg-primary text-sm font-extrabold flex-1 ml-1">
            {label} · {activeIdx + 1}/{cards.length}
          </Text>
        </View>

        {/* Progress bar */}
        <View className="px-5 mb-3">
          <View className="h-1 bg-bg-tertiary rounded-full overflow-hidden">
            <View
              className="h-full bg-accent-500"
              style={{ width: `${((activeIdx + 1) / cards.length) * 100}%` }}
            />
          </View>
        </View>

        <ScrollView
          contentContainerClassName="px-5 pb-44"
          showsVerticalScrollIndicator={false}
        >
          <Eyebrow>{activeCard.title_ko}</Eyebrow>

          {/* Stem */}
          <View className="bg-white border border-bg-tertiary rounded-3xl p-5 shadow-sm mb-4">
            <Text className="text-fg-primary text-base font-bold leading-6">
              {activeCard.stem_ko}
            </Text>
          </View>

          {/* Choices */}
          <View className="mb-4">
            {activeCard.choices.map((choice, idx) => (
              <Pressable
                key={idx}
                onPress={() => selectChoice(idx)}
                className={choiceClassName(idx)}
                accessibilityRole="radio"
                accessibilityLabel={choice.text}
                accessibilityState={{ selected: selectedChoice === idx }}
              >
                <View className="flex-row items-start">
                  <Text className="text-fg-tertiary text-xs font-extrabold mr-2 mt-0.5 w-5">
                    {(['A', 'B', 'C', 'D'] as const)[idx]}.
                  </Text>
                  <Text className="text-fg-primary text-sm leading-5 flex-1">
                    {choice.text}
                  </Text>
                  {answered && choice.correct ? (
                    <CheckCircle2 size={16} color="#059669" strokeWidth={2} />
                  ) : answered && idx === selectedChoice && !choice.correct ? (
                    <XCircle size={16} color="#DC2626" strokeWidth={2} />
                  ) : null}
                </View>
              </Pressable>
            ))}
          </View>

          {/* Source + keywords — only shown after answering */}
          {answered ? (
            <View className="bg-bg-secondary rounded-2xl p-4 mb-4">
              <Text className="text-fg-tertiary text-2xs font-bold tracking-widest uppercase mb-2">
                참고 가이드라인
              </Text>
              <Text className="text-fg-primary text-xs font-semibold leading-5">
                {activeCard.source_text_short}
              </Text>
              {activeCard.keyword_keys.length > 0 ? (
                <>
                  <Text className="text-fg-tertiary text-2xs font-bold tracking-widest uppercase mt-3 mb-2">
                    핵심 키워드
                  </Text>
                  <View className="flex-row flex-wrap gap-1.5">
                    {activeCard.keyword_keys.map((kw) => (
                      <View
                        key={kw}
                        className="bg-white border border-bg-tertiary rounded-full px-2.5 py-1"
                      >
                        <Text className="text-fg-secondary text-xs font-semibold">{kw}</Text>
                      </View>
                    ))}
                  </View>
                </>
              ) : null}
            </View>
          ) : null}
        </ScrollView>

        {/* FSRS rating bar — R196 Fix 1: per-button due-date preview */}
        {answered ? (
          <View className="absolute bottom-12 left-0 right-0 px-5">
            <View className="bg-bg-secondary rounded-2xl p-3">
              <Text className="text-fg-tertiary text-2xs font-bold text-center mb-2">
                {isCorrect ? '정답' : '오답'} — 다음 복습 일정 선택
              </Text>
              <View className="flex-row gap-2">
                {(
                  [
                    { rating: 1 as Rating, label: '다시', bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-600', previewText: 'text-red-400' },
                    { rating: 2 as Rating, label: '어려움', bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-600', previewText: 'text-orange-400' },
                    { rating: 3 as Rating, label: '보통', bg: 'bg-accent-50', border: 'border-accent-200', text: 'text-accent-600', previewText: 'text-accent-400' },
                    { rating: 4 as Rating, label: '쉬움', bg: 'bg-sky-50', border: 'border-sky-200', text: 'text-sky-600', previewText: 'text-sky-400' },
                  ] as const
                ).map(({ rating, label: rLabel, bg, border, text, previewText }) => {
                  const srId = srIdMap[activeCard.id];
                  const srState = srId ? srCards[srId] : undefined;
                  const dueDays = srState
                    ? previewNextDueDays(srState, rating)
                    : null;
                  return (
                    <Pressable
                      key={rating}
                      onPress={() => submitRating(rating)}
                      className={`flex-1 ${bg} border ${border} rounded-xl py-2.5 items-center active:opacity-80`}
                      accessibilityRole="button"
                      accessibilityLabel={
                        dueDays != null
                          ? `${rLabel}, ${dueDays}일 뒤 재출현`
                          : rLabel
                      }
                    >
                      <Text className={`${text} text-xs font-extrabold`}>{rLabel}</Text>
                      {dueDays != null ? (
                        <Text className={`${previewText} text-2xs mt-0.5`}>
                          {dueDays === 0 ? '오늘' : `${dueDays}일 뒤`}
                        </Text>
                      ) : null}
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </View>
        ) : null}
      </SafeAreaView>

      <DisclaimerFooter lang="ko" />
    </View>
  );
}
