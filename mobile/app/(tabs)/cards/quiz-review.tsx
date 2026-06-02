/**
 * 오답노트 — 학습 퀴즈에서 틀린 문항만 다시 점검하는 화면.
 *
 * 완전 오프라인 — bundled seed bank(src/data/quizQuestions.ts) 에서
 * quizReview 스토어의 wrongIds 에 해당하는 문항만 추려서 보여줘요.
 * 백엔드 호출 없음.
 *
 * 흐름: 오답 문항 stem + 보기(Pressable, 타이핑 없음) → 탭하면 정답/오답 + 해설 공개
 *      → 정답을 고르면 markCorrect(id) 로 오답노트에서 빠짐(마스터)
 *      → "다음" → 마지막 이후 마무리 요약. 오답이 없으면 빈 상태.
 *
 * F250: 모든 내용 정보형/명사형. 진단·처방·권고 동사 없음.
 * F120: DisclaimerFooter 하단 고정 (AI 초안 교육 콘텐츠).
 * SaMD-safe: 시험 대비 회상 연습 — 환자 진단/치료 아님.
 */

import { useRouter } from 'expo-router';
import {
  CheckCircle2,
  ChevronLeft,
  Sparkles,
  XCircle,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { QUIZ_QUESTIONS } from '@/data/quizQuestions';
import { useQuizReviewStore } from '@/stores/quizReview';
import { ICON_COLORS } from '@/theme/iconColors';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';

const OPTION_LABELS = ['A', 'B', 'C', 'D', 'E'] as const;

export default function QuizReviewScreen() {
  const router = useRouter();
  const markCorrect = useQuizReviewStore((s) => s.markCorrect);

  // 진입 시점의 오답 집합으로 고정 — 풀면서 markCorrect 로 비워져도 세션은 유지.
  const wrongIds = useMemo(() => useQuizReviewStore.getState().wrongIds, []);
  const questions = useMemo(
    () => QUIZ_QUESTIONS.filter((q) => wrongIds.includes(q.id)),
    [wrongIds],
  );

  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() =>
    questions.map(() => null),
  );
  const [revealed, setRevealed] = useState(false);
  const [finished, setFinished] = useState(false);

  const current = questions[index];
  const selected = answers[index];
  const isLast = index === questions.length - 1;

  const masteredCount = useMemo(
    () =>
      questions.reduce(
        (acc, q, i) => (answers[i] === q.answerIndex ? acc + 1 : acc),
        0,
      ),
    [questions, answers],
  );

  function handleSelect(optionIndex: number) {
    if (revealed) return;
    setAnswers((prev) => {
      const next = [...prev];
      next[index] = optionIndex;
      return next;
    });
    setRevealed(true);
    // 정답을 고르면 오답노트에서 제거(마스터).
    if (optionIndex === current.answerIndex) {
      markCorrect(current.id);
    }
  }

  function handleNext() {
    if (isLast) {
      setFinished(true);
      return;
    }
    setIndex((i) => i + 1);
    setRevealed(false);
  }

  // -------------------------------------------------------------------------
  // Header (shared)
  // -------------------------------------------------------------------------
  const header = (
    <View className="px-5 pt-3 pb-1">
      <Pressable
        onPress={() => router.back()}
        accessibilityRole="button"
        accessibilityLabel="뒤로 가기"
        className="flex-row items-center self-start py-1 active:opacity-70"
      >
        <ChevronLeft size={20} color={ICON_COLORS.muted} strokeWidth={2.2} />
        <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm ml-0.5">
          돌아가기
        </Text>
      </Pressable>
      <Eyebrow color={ICON_COLORS.accent} className="mt-3">
        오답노트 · 오프라인
      </Eyebrow>
      <Text className="text-fg-primary dark:text-fg-d-primary text-2xl font-extrabold tracking-tight leading-8">
        틀린 문항 다시 보기
      </Text>
    </View>
  );

  // -------------------------------------------------------------------------
  // Empty state — 오답이 없을 때
  // -------------------------------------------------------------------------
  if (questions.length === 0) {
    return (
      <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
        <SafeAreaView edges={['top']} className="flex-1">
          {header}
          <View className="flex-1 items-center justify-center px-8">
            <View className="w-14 h-14 rounded-full bg-accent-50 items-center justify-center mb-4">
              <Sparkles size={26} color={ICON_COLORS.accent} strokeWidth={2} />
            </View>
            <Text className="text-fg-primary dark:text-fg-d-primary text-base font-bold text-center">
              틀린 문항이 없어요
            </Text>
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm text-center leading-5 mt-1.5">
              학습 퀴즈에서 틀린 문항이 여기에 모여요.
            </Text>
          </View>
          <DisclaimerFooter lang="ko" />
        </SafeAreaView>
      </View>
    );
  }

  // -------------------------------------------------------------------------
  // Finish summary
  // -------------------------------------------------------------------------
  if (finished) {
    return (
      <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
        <SafeAreaView edges={['top']} className="flex-1">
          {header}
          <ScrollView
            contentContainerClassName="px-5 pt-4 pb-32"
            showsVerticalScrollIndicator={false}
          >
            <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-5 py-6 items-center shadow-sm">
              <View className="w-14 h-14 rounded-full bg-accent-50 items-center justify-center mb-3">
                <Sparkles size={26} color={ICON_COLORS.accent} strokeWidth={2} />
              </View>
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase">
                마무리
              </Text>
              <Text className="text-fg-primary dark:text-fg-d-primary text-4xl font-extrabold tabular-nums mt-1">
                {masteredCount}
                <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xl">
                  {' '}
                  / {questions.length}
                </Text>
              </Text>
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-1 text-center leading-5">
                이번에 맞힌 문항은 오답노트에서 빠졌어요.
              </Text>
            </View>

            <Pressable
              onPress={() => router.back()}
              accessibilityRole="button"
              accessibilityLabel="돌아가기"
              className="bg-accent-500 rounded-full px-5 py-4 mt-6 active:opacity-90"
            >
              <Text className="text-white text-sm font-extrabold text-center">
                돌아가기
              </Text>
            </Pressable>
          </ScrollView>
          <DisclaimerFooter lang="ko" />
        </SafeAreaView>
      </View>
    );
  }

  // -------------------------------------------------------------------------
  // Question flow
  // -------------------------------------------------------------------------
  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <SafeAreaView edges={['top']} className="flex-1">
        {header}
        <ScrollView
          contentContainerClassName="px-5 pt-3 pb-32"
          showsVerticalScrollIndicator={false}
        >
          {/* Progress */}
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase">
              {current.topic}
            </Text>
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs font-bold tabular-nums">
              {index + 1} / {questions.length}
            </Text>
          </View>

          {/* Stem */}
          <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-5 py-5 shadow-sm">
            <Text className="text-fg-primary dark:text-fg-d-primary text-base font-bold leading-6">
              {current.stem}
            </Text>
          </View>

          {/* Options */}
          <View className="gap-2.5 mt-4">
            {current.options.map((option, optionIndex) => {
              const isCorrectOption = optionIndex === current.answerIndex;
              const isChosen = selected === optionIndex;

              let stateClass =
                'bg-white dark:bg-bg-d-secondary border-bg-tertiary dark:border-bg-d-tertiary';
              if (revealed) {
                if (isCorrectOption) {
                  stateClass = 'bg-rec-classI/10 border-rec-classI';
                } else if (isChosen) {
                  stateClass = 'bg-rec-classIII/10 border-rec-classIII';
                }
              }

              return (
                <Pressable
                  key={optionIndex}
                  onPress={() => handleSelect(optionIndex)}
                  disabled={revealed}
                  accessibilityRole="button"
                  accessibilityLabel={`보기 ${OPTION_LABELS[optionIndex]}: ${option}`}
                  accessibilityState={{ selected: isChosen, disabled: revealed }}
                  className={`border rounded-2xl px-4 py-3.5 flex-row items-center active:opacity-80 ${stateClass}`}
                >
                  <View className="w-7 h-7 rounded-full bg-bg-secondary dark:bg-bg-d-tertiary items-center justify-center mr-3">
                    <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs font-extrabold">
                      {OPTION_LABELS[optionIndex]}
                    </Text>
                  </View>
                  <Text className="flex-1 text-fg-primary dark:text-fg-d-primary text-sm font-medium leading-5">
                    {option}
                  </Text>
                  {revealed && isCorrectOption ? (
                    <CheckCircle2
                      size={18}
                      color={ICON_COLORS.recClassI}
                      strokeWidth={2.2}
                    />
                  ) : null}
                  {revealed && isChosen && !isCorrectOption ? (
                    <XCircle
                      size={18}
                      color={ICON_COLORS.muted}
                      strokeWidth={2.2}
                    />
                  ) : null}
                </Pressable>
              );
            })}
          </View>

          {/* Explanation */}
          {revealed ? (
            <View className="bg-bg-secondary dark:bg-bg-d-tertiary rounded-2xl px-4 py-4 mt-4">
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase mb-1.5">
                {selected === current.answerIndex
                  ? '정답이에요 · 오답노트에서 빠졌어요'
                  : '다시 확인해요'}
              </Text>
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm leading-5">
                {current.explanation}
              </Text>
            </View>
          ) : (
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs text-center mt-4">
              보기를 눌러 정답을 확인해요.
            </Text>
          )}

          {/* Next */}
          {revealed ? (
            <Pressable
              onPress={handleNext}
              accessibilityRole="button"
              accessibilityLabel={isLast ? '마무리 보기' : '다음 문항'}
              className="bg-accent-500 rounded-full px-5 py-4 mt-6 active:opacity-90"
            >
              <Text className="text-white text-sm font-extrabold text-center">
                {isLast ? '마무리' : '다음'}
              </Text>
            </Pressable>
          ) : null}
        </ScrollView>
        <DisclaimerFooter lang="ko" />
      </SafeAreaView>
    </View>
  );
}
