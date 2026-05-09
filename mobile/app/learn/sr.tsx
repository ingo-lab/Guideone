/**
 * EDU01 — FSRS Spaced Repetition Queue Screen
 *
 * Implements the AnKing-style flashcard review UX:
 *   1. Show front (question / section title)
 *   2. User taps "정답 보기" (Show Answer)
 *   3. Back revealed (key point + attribution + URL)
 *   4. Four FSRS grade buttons: 다시(1) / 어려움(2) / 보통(3) / 쉬움(4)
 *
 * Progress bar shows today's completed / daily limit.
 * F120 DisclaimerFooter is mandatory (F350 lint rule).
 * Haptic feedback on each grade (expo-haptics).
 *
 * Copyright-safe: back text = key point keywords + society attribution + URL.
 * Full guideline text is never stored (see docs/LEGAL.md).
 */

import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { Calculator, ExternalLink, BookOpen, ChevronLeft, RotateCcw, Sparkles } from 'lucide-react-native';
import { useMemo, useState, useCallback, useRef } from 'react';
import { Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { useSrCardsStore, type SrCard } from '@/stores/srCards';
import type { Rating } from '@/features/sr/fsrs';

// ---------------------------------------------------------------------------
// Grade button config
// ---------------------------------------------------------------------------

interface GradeConfig {
  rating: Rating;
  labelKo: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
}

const GRADE_BUTTONS: GradeConfig[] = [
  {
    rating: 1,
    labelKo: '다시',
    bgClass: 'bg-white active:bg-red-50',
    textClass: 'text-red-600',
    borderClass: 'border border-red-300',
  },
  {
    rating: 2,
    labelKo: '어려움',
    bgClass: 'bg-white active:bg-orange-50',
    textClass: 'text-orange-500',
    borderClass: 'border border-orange-300',
  },
  {
    rating: 3,
    labelKo: '보통',
    bgClass: 'bg-accent-500 active:bg-accent-600',
    textClass: 'text-white',
    borderClass: '',
  },
  {
    rating: 4,
    labelKo: '쉬움',
    bgClass: 'bg-white active:bg-blue-50',
    textClass: 'text-blue-600',
    borderClass: 'border border-blue-300',
  },
];

// ---------------------------------------------------------------------------
// Retention badge
// ---------------------------------------------------------------------------

function RetentionBadge({ retention }: { retention: number }) {
  const pct = Math.round(retention * 100);
  const colorClass =
    pct >= 85 ? 'bg-accent-50 text-accent-700' :
    pct >= 70 ? 'bg-amber-50 text-amber-700' :
    'bg-red-50 text-red-700';

  return (
    <View className={`px-2.5 py-1 rounded-full ${colorClass.split(' ')[0]}`}>
      <Text className={`text-2xs font-bold tabular-nums ${colorClass.split(' ')[1]}`}>
        {retention === 0 ? '—' : `${pct}% 유지`}
      </Text>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Card front view
// ---------------------------------------------------------------------------

function CardFront({ card }: { card: SrCard }) {
  const isScoreCase = card.cardType === 'score-case';

  const typeLabel =
    card.cardType === 'guideline' ? '진료지침' :
    card.cardType === 'score' ? '임상점수' :
    card.cardType === 'calc' ? '계산기' :
    card.cardType === 'score-case' ? '케이스' :
    '노트';

  const TypeIcon = isScoreCase ? Calculator : BookOpen;

  return (
    <View className="flex-1 justify-center">
      <View className="flex-row items-center mb-3">
        <TypeIcon size={12} color="#0F7575" strokeWidth={2.4} />
        <Text className="text-brand-700 text-2xs font-extrabold tracking-widest uppercase ml-1.5">
          {typeLabel}
        </Text>
        {/* EDU02: badge for auto-generated case cards */}
        {isScoreCase ? (
          <View className="ml-2 bg-purple-100 px-2 py-0.5 rounded-full">
            <Text className="text-purple-700 text-2xs font-extrabold">케이스</Text>
          </View>
        ) : null}
      </View>
      <Text className="text-fg-primary text-2xl font-extrabold tracking-tight leading-8">
        {card.front}
      </Text>
      <Text className="text-fg-tertiary text-xs mt-3">
        출처 ID: {card.refId}
      </Text>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Card back view
// ---------------------------------------------------------------------------

function CardBack({ card }: { card: SrCard }) {
  const router = useRouter();
  const isScoreCase = card.cardType === 'score-case';

  // Parse the back field for external URL extraction (format: "... URL\n[원본]: /scores/code")
  const originalPathMatch = card.back.match(/\[원본\]:\s*(\/scores\/[^\s\n]+)/);
  const originalPath = originalPathMatch ? originalPathMatch[1] : null;

  // For display: strip the [원본] line from displayed text
  const displayText = card.back
    .replace(/\n?\[원본\]:[^\n]*/g, '')
    .trim();

  const urlMatch = displayText.match(/https?:\/\/[^\s\n]+/);
  const externalUrl = urlMatch ? urlMatch[0] : null;

  // For score-case cards: show the answer block without extracting a generic URL
  const mainText = isScoreCase
    ? displayText.replace(/\n관련 가이드라인:[^\n]*/g, '').trim()
    : displayText.replace(externalUrl ?? '', '').trim().replace(/—\s*$/, '').trim();

  function openExternalUrl() {
    if (externalUrl) {
      Linking.openURL(externalUrl).catch(() => {
        // No-op: URL open failure is non-critical
      });
    }
  }

  function goToOriginal() {
    if (originalPath) {
      router.push(originalPath as never);
    }
  }

  return (
    <View className="flex-1 justify-center">
      <Text className="text-fg-tertiary text-2xs font-bold tracking-widest uppercase mb-2">
        {isScoreCase ? '정답' : '핵심 키포인트'}
      </Text>
      <Text className="text-accent-600 text-xl font-extrabold tracking-tight leading-7 mb-4">
        {mainText}
      </Text>

      <View className="h-px bg-bg-tertiary mb-4" />

      <Text className="text-fg-tertiary text-2xs font-bold tracking-widest uppercase mb-1">
        {isScoreCase ? '계산기 출처' : '학회 출처'}
      </Text>
      <Text className="text-fg-primary text-sm font-semibold mb-1">
        {isScoreCase ? card.refId.split('#')[0] : `${card.refId} 진료지침`}
      </Text>

      {/* External guideline link for non-score-case cards */}
      {!isScoreCase && externalUrl ? (
        <Pressable
          onPress={openExternalUrl}
          className="mt-3 bg-brand-50 border border-brand-100 rounded-xl px-4 py-3 flex-row items-center active:opacity-80"
          accessibilityRole="link"
          accessibilityLabel="학회 원문 열기"
        >
          <Text className="text-brand-700 text-sm font-bold flex-1">
            학회 원문 보기
          </Text>
          <ExternalLink size={14} color="#0F7575" strokeWidth={2.4} />
        </Pressable>
      ) : null}

      {/* EDU02: "원본 보기" link for score-case cards — navigates back to calculator */}
      {isScoreCase && originalPath ? (
        <Pressable
          onPress={goToOriginal}
          className="mt-3 bg-purple-50 border border-purple-200 rounded-xl px-4 py-3 flex-row items-center active:opacity-80"
          accessibilityRole="link"
          accessibilityLabel="원본 계산기 화면으로 이동"
        >
          <Calculator size={14} color="#7C3AED" strokeWidth={2.4} />
          <Text className="text-purple-700 text-sm font-bold flex-1 ml-2">
            원본 보기 →
          </Text>
        </Pressable>
      ) : null}

      {/* External guideline link for score-case cards (separate from calculator link) */}
      {isScoreCase && externalUrl ? (
        <Pressable
          onPress={openExternalUrl}
          className="mt-2 bg-brand-50 border border-brand-100 rounded-xl px-4 py-3 flex-row items-center active:opacity-80"
          accessibilityRole="link"
          accessibilityLabel="관련 가이드라인 열기"
        >
          <Text className="text-brand-700 text-sm font-bold flex-1">
            관련 가이드라인 보기
          </Text>
          <ExternalLink size={14} color="#0F7575" strokeWidth={2.4} />
        </Pressable>
      ) : null}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Empty state
// ---------------------------------------------------------------------------

function EmptyState() {
  const router = useRouter();
  return (
    <View className="flex-1 items-center justify-center px-8">
      <Text className="text-5xl mb-4">🎉</Text>
      <Text className="text-fg-primary text-2xl font-extrabold tracking-tight text-center mb-2">
        오늘의 카드 다 풀었어요!
      </Text>
      <Text className="text-fg-secondary text-sm text-center mb-8 leading-5">
        훌륭합니다. 내일 복습할 카드가 준비됩니다.
      </Text>
      <Pressable
        onPress={() => router.replace('/(tabs)/learn' as never)}
        className="bg-accent-500 active:bg-accent-600 rounded-2xl py-4 px-8 items-center shadow-sm"
        accessibilityRole="button"
        accessibilityLabel="카드 더 추가"
      >
        <Text className="text-white text-base font-extrabold">카드 더 추가</Text>
      </Pressable>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------

export default function SrScreen() {
  const router = useRouter();

  const gradeCard = useSrCardsStore((s) => s.gradeCard);
  const recordReviewToday = useSrCardsStore((s) => s.recordReviewToday);
  const stats = useSrCardsStore((s) => s.stats);
  const dailyLimit = useSrCardsStore((s) => s.dailyLimit);
  const dueToday = useSrCardsStore((s) => s.dueToday);

  // EN01 — streak toast
  const [streakToast, setStreakToast] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Snapshot the due queue at mount time so the list doesn't shift mid-session
  const [sessionQueue] = useState<SrCard[]>(() => dueToday());
  const limit = useMemo(() => dailyLimit(), [dailyLimit]);
  const cappedQueue = useMemo(() => sessionQueue.slice(0, limit), [sessionQueue, limit]);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [completedCount, setCompletedCount] = useState(0);

  const currentCard = cappedQueue[currentIdx] ?? null;
  const currentStats = stats();

  const handleReveal = useCallback(() => {
    Haptics.selectionAsync().catch(() => {});
    setRevealed(true);
  }, []);

  const handleGrade = useCallback(
    (rating: Rating) => {
      if (!currentCard) return;

      const hapticStyle =
        rating === 1
          ? Haptics.ImpactFeedbackStyle.Heavy
          : rating === 2
          ? Haptics.ImpactFeedbackStyle.Medium
          : Haptics.ImpactFeedbackStyle.Light;

      Haptics.impactAsync(hapticStyle).catch(() => {});
      gradeCard(currentCard.id, rating);

      // EN01 — record learning activity for streak
      const reviewResult = recordReviewToday();
      if (reviewResult.streakChanged) {
        setStreakToast(true);
        if (toastTimer.current) clearTimeout(toastTimer.current);
        toastTimer.current = setTimeout(() => setStreakToast(false), 2000);
      }

      setCompletedCount((c) => c + 1);

      const nextIdx = currentIdx + 1;
      if (nextIdx < cappedQueue.length) {
        setCurrentIdx(nextIdx);
        setRevealed(false);
      } else {
        // Session complete — show empty state
        setCurrentIdx(nextIdx); // beyond array length → currentCard will be null
      }
    },
    [currentCard, currentIdx, cappedQueue.length, gradeCard, recordReviewToday],
  );

  const handleReset = useCallback(() => {
    setCurrentIdx(0);
    setRevealed(false);
    setCompletedCount(0);
  }, []);

  // Empty state: no cards due OR session complete
  if (cappedQueue.length === 0 || currentIdx >= cappedQueue.length) {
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
            <Text className="text-fg-primary text-base font-extrabold ml-1">간격 반복 학습</Text>
          </View>

          <EmptyState />
        </SafeAreaView>
        <DisclaimerFooter lang="ko" />
      </View>
    );
  }

  const progressPct = completedCount / cappedQueue.length;

  return (
    <View className="flex-1 bg-bg-primary">
      <SafeAreaView edges={['top']} className="flex-1">
        {/* Header */}
        <View className="flex-row items-center px-2 pt-1 pb-2">
          <Pressable
            onPress={() => router.back()}
            className="p-3 active:opacity-60"
            accessibilityRole="button"
            accessibilityLabel="뒤로 가기"
          >
            <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
          </Pressable>
          <Text className="text-fg-primary text-base font-extrabold ml-1">간격 반복 학습</Text>
          <View className="flex-1" />
          <RetentionBadge retention={currentStats.last7DayRetention} />
        </View>

        {/* Progress bar + counter */}
        <View className="px-5 mb-4">
          <View className="flex-row items-center justify-between mb-1.5">
            <Text className="text-fg-tertiary text-xs tabular-nums">
              {completedCount} / {cappedQueue.length} 오늘
            </Text>
            <Text className="text-fg-tertiary text-xs tabular-nums">
              전체 {currentStats.totalCards}장
            </Text>
          </View>
          <View className="h-1.5 bg-bg-tertiary rounded-full overflow-hidden">
            <View
              className="h-full bg-accent-500 rounded-full"
              style={{ width: `${Math.max(progressPct * 100, 2)}%` }}
            />
          </View>
        </View>

        {/* Card area */}
        <ScrollView
          contentContainerClassName="px-5 pb-40 flex-grow"
          showsVerticalScrollIndicator={false}
        >
          <View className="bg-white border border-bg-tertiary rounded-3xl p-6 shadow-sm min-h-[340px]">
            {!revealed ? (
              <CardFront card={currentCard} />
            ) : (
              <CardBack card={currentCard} />
            )}
          </View>

          {/* Session complete indicator */}
          {completedCount > 0 && !revealed && (
            <Pressable
              onPress={handleReset}
              className="mt-3 flex-row items-center justify-center py-2"
              accessibilityRole="button"
              accessibilityLabel="처음부터 다시"
            >
              <RotateCcw size={12} color="#6B7684" strokeWidth={2.4} />
              <Text className="text-fg-tertiary text-xs ml-1">처음부터 다시</Text>
            </Pressable>
          )}

          {/* Study tip */}
          {!revealed && (
            <View className="mt-4 flex-row items-start bg-bg-secondary rounded-xl p-3">
              <Sparkles size={12} color="#0F7575" strokeWidth={2} />
              <Text className="text-fg-tertiary text-2xs ml-2 flex-1 leading-4">
                정답을 떠올린 뒤 버튼을 눌러주세요. 정직한 자가평가가 학습 효과를 높입니다.
              </Text>
            </View>
          )}
        </ScrollView>

        {/* Action bar */}
        {!revealed ? (
          <View className="absolute bottom-12 left-0 right-0 px-5">
            <Pressable
              onPress={handleReveal}
              className="bg-fg-primary active:opacity-90 rounded-2xl py-4 items-center shadow-sm"
              accessibilityRole="button"
              accessibilityLabel="정답 보기"
            >
              <Text className="text-white text-base font-extrabold">정답 보기</Text>
            </Pressable>
          </View>
        ) : (
          <View className="absolute bottom-12 left-0 right-0 px-5">
            <View className="flex-row gap-2">
              {GRADE_BUTTONS.map((btn) => (
                <Pressable
                  key={btn.rating}
                  onPress={() => handleGrade(btn.rating)}
                  className={`flex-1 rounded-2xl py-3.5 items-center shadow-sm ${btn.bgClass} ${btn.borderClass}`}
                  accessibilityRole="button"
                  accessibilityLabel={btn.labelKo}
                >
                  <Text className={`text-sm font-extrabold ${btn.textClass}`}>
                    {btn.labelKo}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}
      </SafeAreaView>

      {/* EN01 — streak toast */}
      {streakToast ? (
        <View
          className="absolute top-20 left-0 right-0 items-center"
          pointerEvents="none"
          accessibilityLiveRegion="polite"
          accessibilityLabel="학습 streak 증가"
        >
          <View className="bg-fg-primary/90 rounded-full px-5 py-2.5 shadow-lg">
            <Text className="text-white text-sm font-extrabold">🔥 학습 streak +1!</Text>
          </View>
        </View>
      ) : null}

      <DisclaimerFooter lang="ko" />
    </View>
  );
}
