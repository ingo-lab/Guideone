/**
 * Learn — MCQ Practice screen.
 *
 * One question at a time with 5 options (A-E).
 * Tap to select → confirm → correct/incorrect with explanation.
 * Progress bar at top (N/M 문제).
 * Topic selector at top (specialty-filtered).
 * Score summary at end.
 *
 * Phase 1: "랜덤 5문제 생성" button calls useMcqGenerate (network-first,
 * offline fallback to bundled MCQ bank).
 *
 * DisclaimerFooter mandatory (F120).
 * Area 1 — EDU05.
 */

import { useRouter } from 'expo-router';
import {
  Award,
  ChevronLeft,
  RefreshCw,
  CheckCircle,
  XCircle,
  Sparkles,
  WifiOff,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  useMcqGenerate,
  FALLBACK_QUESTIONS,
  type McqItem,
  type McqOptionKey,
} from '@/lib/queries/useMcqGenerate';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { Eyebrow } from '@/ui/atoms/Eyebrow';

// ---------------------------------------------------------------------------
// MCQ data — local bank used as offline fallback
// The hook (useMcqGenerate) owns the full fallback list; we import McqItem
// and McqOptionKey from there and adapt to the screen's display needs.
// ---------------------------------------------------------------------------

/**
 * Adapts a backend McqItem to the display shape the screen uses.
 * The `specialty` field comes from the generation topic when using the API;
 * for the bundled bank we hardcode it per question.
 */
interface DisplayQuestion {
  id: string;
  specialty: string;
  question: string;
  options: Array<{ key: McqOptionKey; text: string }>;
  correctKey: McqOptionKey;
  explanation: string;
  reference: string;
  /** Whether this question came from offline fallback */
  isOffline: boolean;
}

function mcqItemToDisplay(item: McqItem, specialty: string, isOffline: boolean): DisplayQuestion {
  return {
    id: item.question_id,
    specialty,
    question: item.stem,
    options: item.options,
    correctKey: item.correct_answer,
    explanation: item.explanation,
    reference: item.references.join(' · ') || '참고문헌 없음',
    isOffline,
  };
}

// Bundled bank specialties — kept in sync with useMcqGenerate FALLBACK_QUESTIONS
// Round 127: expanded for q006-q015
const BUNDLED_SPECIALTIES: Record<string, string> = {
  q001: '호흡기',
  q002: '감염/중환자',
  q003: '내분비',
  q004: '심장내과',
  q005: '신장내과',
  q006: '호흡기',
  q007: '호흡기',
  q008: '신장내과',
  q009: '내분비',
  q010: '내분비',
  q011: '혈액',
  q012: '호흡기',
  q013: '감염/중환자',
  q014: '심장내과',
  q015: '심장내과',
};

const SPECIALTY_OPTIONS = ['전체', '호흡기', '심장내과', '내분비', '신장내과', '혈액', '감염/중환자'];

// ---------------------------------------------------------------------------
// Score summary view
// ---------------------------------------------------------------------------

function ScoreSummary({
  total,
  correct,
  onReset,
}: {
  total: number;
  correct: number;
  onReset: () => void;
}) {
  const pct = Math.round((correct / total) * 100);
  const router = useRouter();

  return (
    <View className="flex-1 bg-bg-primary">
      <SafeAreaView edges={['top']} className="flex-1">
        <ScrollView contentContainerClassName="px-5 pb-32" showsVerticalScrollIndicator={false}>
          <View className="flex-row items-center pt-1 pb-3">
            <Pressable
              onPress={() => router.back()}
              className="p-3 active:opacity-60"
              accessibilityRole="button"
              accessibilityLabel="뒤로"
            >
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <Text className="text-fg-primary text-base font-extrabold ml-1">결과</Text>
          </View>

          <View className="items-center mt-6 mb-8">
            <View className="w-20 h-20 rounded-3xl bg-accent-50 items-center justify-center mb-5">
              <Award size={36} color="#059669" strokeWidth={1.8} />
            </View>
            <Text className="text-fg-primary text-3xl font-extrabold tracking-tight">
              {correct} / {total} 정답
            </Text>
            <Text className="text-fg-secondary text-sm mt-2">{pct}% 정확도</Text>
          </View>

          <View className="bg-white border border-bg-tertiary rounded-2xl p-5 shadow-sm mb-5">
            <View className="h-2 bg-bg-tertiary rounded-full overflow-hidden">
              <View
                className="h-full bg-accent-500 rounded-full"
                style={{ width: `${pct}%` }}
              />
            </View>
            <View className="flex-row mt-4">
              <View className="flex-1 items-center">
                <Text className="text-accent-600 text-2xl font-extrabold tabular-nums">
                  {correct}
                </Text>
                <Text className="text-fg-tertiary text-xs mt-1">정답</Text>
              </View>
              <View className="w-px bg-bg-tertiary" />
              <View className="flex-1 items-center">
                <Text className="text-red-500 text-2xl font-extrabold tabular-nums">
                  {total - correct}
                </Text>
                <Text className="text-fg-tertiary text-xs mt-1">오답</Text>
              </View>
            </View>
          </View>

          <Pressable
            onPress={onReset}
            className="bg-accent-500 active:bg-accent-600 rounded-2xl py-4 items-center shadow-sm flex-row justify-center mb-3"
            accessibilityRole="button"
            accessibilityLabel="다시 풀기"
          >
            <RefreshCw size={16} color="#FFFFFF" strokeWidth={2.4} />
            <Text className="text-white text-base font-extrabold ml-2">다시 풀기</Text>
          </Pressable>
          <Pressable
            onPress={() => router.back()}
            className="bg-white border border-bg-tertiary rounded-2xl py-4 items-center active:bg-bg-secondary"
            accessibilityRole="button"
            accessibilityLabel="학습으로 돌아가기"
          >
            <Text className="text-fg-secondary text-base font-bold">학습으로 돌아가기</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
      <DisclaimerFooter lang="ko" />
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------

export default function QuestionsScreen() {
  const router = useRouter();
  const mcqGenerate = useMcqGenerate();

  const [selectedSpecialty, setSelectedSpecialty] = useState('전체');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedKey, setSelectedKey] = useState<McqOptionKey | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);
  // activeQuestions: populated either from hook result or bundled fallback
  const [activeQuestions, setActiveQuestions] = useState<DisplayQuestion[] | null>(null);
  // Whether the last generated set was from fallback
  const [generatedOffline, setGeneratedOffline] = useState(false);

  const bundledDisplayQuestions: DisplayQuestion[] = useMemo(
    () =>
      FALLBACK_QUESTIONS.map((item) =>
        mcqItemToDisplay(
          item,
          BUNDLED_SPECIALTIES[item.question_id] ?? '내과',
          false,
        ),
      ),
    [],
  );

  // The questions to show: prefer activeQuestions, else bundled bank
  const allQuestions: DisplayQuestion[] = activeQuestions ?? bundledDisplayQuestions;

  const filteredQuestions = useMemo(
    () =>
      selectedSpecialty === '전체'
        ? allQuestions
        : allQuestions.filter((q) => q.specialty === selectedSpecialty),
    [selectedSpecialty, allQuestions],
  );

  const question = filteredQuestions[currentIdx] ?? null;
  const total = filteredQuestions.length;
  const progress = total > 0 ? (currentIdx + (confirmed ? 1 : 0)) / total : 0;

  function handleGenerate() {
    const topic = selectedSpecialty === '전체' ? '임상 핵심 개념' : selectedSpecialty;
    mcqGenerate.mutate(
      { topic, specialty: selectedSpecialty === '전체' ? undefined : selectedSpecialty },
      {
        onSuccess: (result) => {
          const newQs = result.questions.map((item) =>
            mcqItemToDisplay(item, topic, result.source === 'fallback'),
          );
          setActiveQuestions(newQs.length > 0 ? newQs : null);
          setGeneratedOffline(result.source === 'fallback');
          setCurrentIdx(0);
          setSelectedKey(null);
          setConfirmed(false);
          setCorrectCount(0);
          setFinished(false);
        },
      },
    );
  }

  function handleConfirm() {
    if (!selectedKey || confirmed) return;
    setConfirmed(true);
    if (selectedKey === question?.correctKey) {
      setCorrectCount((c) => c + 1);
    }
  }

  function handleNext() {
    if (currentIdx + 1 >= total) {
      setFinished(true);
    } else {
      setCurrentIdx((i) => i + 1);
      setSelectedKey(null);
      setConfirmed(false);
    }
  }

  function handleReset() {
    setCurrentIdx(0);
    setSelectedKey(null);
    setConfirmed(false);
    setCorrectCount(0);
    setFinished(false);
  }

  if (finished) {
    return (
      <ScoreSummary total={total} correct={correctCount} onReset={handleReset} />
    );
  }

  if (!question) {
    return (
      <View className="flex-1 bg-bg-primary items-center justify-center px-8">
        <Text className="text-fg-secondary text-sm text-center">
          해당 분과에 문제가 없습니다. 다른 분과를 선택해주세요.
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-bg-primary">
      <SafeAreaView edges={['top']} className="flex-1">
        <ScrollView contentContainerClassName="px-5 pb-32" showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View className="flex-row items-center pt-1 pb-3">
            <Pressable
              onPress={() => router.back()}
              className="p-3 active:opacity-60"
              accessibilityRole="button"
              accessibilityLabel="뒤로"
            >
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <Text className="text-fg-primary text-base font-extrabold ml-1">MCQ 연습</Text>
            <View className="flex-1" />
          </View>

          {/* Progress bar — 4px brand-100 track with brand-600 fill + count label */}
          <View className="mb-4">
            <View
              style={{
                height: 4,
                backgroundColor: '#CDEAEA', // brand-100
                borderRadius: 2,
                overflow: 'hidden',
              }}
            >
              <View
                style={{
                  height: '100%',
                  backgroundColor: '#0B5C5C', // brand-600
                  borderRadius: 2,
                  width: `${Math.max(progress * 100, 3)}%`,
                }}
              />
            </View>
            <Text
              style={{
                marginTop: 6,
                fontSize: 10,
                fontWeight: '800',
                letterSpacing: 1.8,
                textTransform: 'uppercase',
                color: '#0B5C5C',
              }}
            >
              {currentIdx + 1} / {total} 문제
            </Text>
          </View>

          {/* Generate button */}
          <Pressable
            onPress={handleGenerate}
            disabled={mcqGenerate.isPending}
            className={`flex-row items-center justify-center rounded-2xl py-3 mb-4 ${
              mcqGenerate.isPending ? 'bg-bg-tertiary' : 'bg-brand-600 active:opacity-80'
            }`}
            accessibilityRole="button"
            accessibilityLabel="랜덤 5문제 생성"
          >
            {mcqGenerate.isPending ? (
              <>
                <ActivityIndicator size="small" color="#0B5C5C" />
                <Text className="text-fg-secondary text-sm font-extrabold ml-2">생성 중...</Text>
              </>
            ) : (
              <>
                <Sparkles size={14} color="#FFFFFF" strokeWidth={2.4} />
                <Text className="text-white text-sm font-extrabold ml-1.5">랜덤 5문제 생성</Text>
              </>
            )}
          </Pressable>

          {/* Cache badge — shown when generated set came from fallback (Round 127: softened from "오프라인" to "캐시") */}
          {generatedOffline && activeQuestions ? (
            <View className="flex-row items-center mb-3 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
              <WifiOff size={12} color="#92400E" strokeWidth={2.4} />
              <Text className="text-amber-800 text-xs font-extrabold ml-1.5">
                캐시 문제 — 기본 문제 세트
              </Text>
            </View>
          ) : null}

          {/* Specialty filter */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8, paddingBottom: 12 }}
          >
            {SPECIALTY_OPTIONS.map((sp) => (
              <Pressable
                key={sp}
                onPress={() => {
                  setSelectedSpecialty(sp);
                  handleReset();
                }}
                className={`px-3 py-1.5 rounded-full border ${
                  selectedSpecialty === sp
                    ? 'bg-accent-500 border-accent-500'
                    : 'bg-white border-bg-tertiary'
                }`}
                accessibilityRole="button"
                accessibilityLabel={`${sp} 분과 선택`}
                accessibilityState={{ selected: selectedSpecialty === sp }}
              >
                <Text
                  className={`text-xs font-bold ${
                    selectedSpecialty === sp ? 'text-white' : 'text-fg-secondary'
                  }`}
                >
                  {sp}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          {/* Specialty badge */}
          <View className="bg-brand-50 self-start px-2 py-0.5 rounded-md mb-3">
            <Text className="text-brand-700 text-2xs font-extrabold tracking-wide">
              {question.specialty}
            </Text>
          </View>

          {/* Question */}
          <View className="bg-white border border-bg-tertiary rounded-2xl p-5 shadow-sm mb-4">
            <Text className="text-fg-primary text-lg font-bold leading-7">
              {question.question}
            </Text>
          </View>

          {/* Options */}
          <View className="gap-2 mb-4">
            {question.options.map((opt) => {
              const isSelected = selectedKey === opt.key;
              const isCorrect = opt.key === question.correctKey;
              // State-driven inline styles (design token colors, not Tailwind utilities)
              let bgColor = '#FFFFFF';
              let borderColor = '#E5E8EB'; // bg-tertiary
              if (confirmed) {
                if (isCorrect) {
                  bgColor = 'rgba(22,163,74,0.10)'; // rec-classI fade
                  borderColor = '#16A34A';
                } else if (isSelected && !isCorrect) {
                  bgColor = 'rgba(220,38,38,0.10)'; // rec-classIII fade
                  borderColor = '#DC2626';
                }
              } else if (isSelected) {
                bgColor = '#F0FAFB'; // accent-50 (using brand-50 equivalent)
                borderColor = '#6EE7B7'; // accent-300
              }

              return (
                <Pressable
                  key={opt.key}
                  onPress={() => !confirmed && setSelectedKey(opt.key)}
                  disabled={confirmed}
                  style={{
                    backgroundColor: bgColor,
                    borderColor,
                    borderWidth: 1,
                    borderRadius: 16,
                    paddingHorizontal: 16,
                    paddingVertical: 14,
                    flexDirection: 'row',
                    alignItems: 'center',
                  }}
                  accessibilityRole="radio"
                  accessibilityLabel={`${opt.key}. ${opt.text}`}
                  accessibilityState={{ checked: isSelected, disabled: confirmed }}
                >
                  <View
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 14,
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginRight: 12,
                      flexShrink: 0,
                      backgroundColor: confirmed
                        ? isCorrect
                          ? '#16A34A'
                          : isSelected && !isCorrect
                          ? '#DC2626'
                          : '#E5E8EB'
                        : isSelected
                        ? '#0B5C5C'
                        : '#F0F2F5',
                    }}
                  >
                    {confirmed && isCorrect ? (
                      <CheckCircle size={14} color="#FFFFFF" strokeWidth={2.4} />
                    ) : confirmed && isSelected && !isCorrect ? (
                      <XCircle size={14} color="#FFFFFF" strokeWidth={2.4} />
                    ) : (
                      <Text
                        style={{
                          fontSize: 12,
                          fontWeight: '800',
                          color: isSelected && !confirmed ? '#FFFFFF' : '#6B7684',
                        }}
                      >
                        {opt.key}
                      </Text>
                    )}
                  </View>
                  <Text
                    style={{
                      fontSize: 14,
                      flex: 1,
                      lineHeight: 20,
                      color: confirmed && isCorrect
                        ? '#15803D'
                        : confirmed && isSelected && !isCorrect
                        ? '#B91C1C'
                        : '#191F28',
                      fontWeight: (confirmed && isCorrect) ? '600' : '400',
                    }}
                  >
                    {opt.text}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Explanation (post-confirm) */}
          {confirmed ? (
            <View className="bg-bg-secondary border border-bg-tertiary rounded-2xl p-4 mb-4">
              <Eyebrow>해설</Eyebrow>
              <Text className="text-fg-primary text-sm leading-6">{question.explanation}</Text>
              <View className="mt-3 pt-3 border-t border-bg-tertiary">
                <Text className="text-brand-700 text-xs font-semibold">
                  출처: {question.reference}
                </Text>
              </View>
            </View>
          ) : null}

          {/* Action button */}
          {!confirmed ? (
            <Pressable
              onPress={handleConfirm}
              disabled={!selectedKey}
              className={`rounded-2xl py-4 items-center shadow-sm ${
                selectedKey ? 'bg-fg-primary active:opacity-90' : 'bg-bg-tertiary'
              }`}
              accessibilityRole="button"
              accessibilityLabel="정답 확인"
            >
              <Text
                className={`text-base font-extrabold ${selectedKey ? 'text-white' : 'text-fg-tertiary'}`}
              >
                정답 확인
              </Text>
            </Pressable>
          ) : (
            <Pressable
              onPress={handleNext}
              className="bg-accent-500 active:bg-accent-600 rounded-2xl py-4 items-center shadow-sm"
              accessibilityRole="button"
              accessibilityLabel={currentIdx + 1 < total ? '다음 문제' : '결과 보기'}
            >
              <Text className="text-white text-base font-extrabold">
                {currentIdx + 1 < total ? '다음 문제' : '결과 보기'}
              </Text>
            </Pressable>
          )}
        </ScrollView>
      </SafeAreaView>

      <DisclaimerFooter lang="ko" />
    </View>
  );
}
