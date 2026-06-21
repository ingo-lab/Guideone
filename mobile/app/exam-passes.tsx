/**
 * /exam-passes — 회독 진도 화면 (본과 시험 학습 OS).
 *
 * 시험 종류(기종평·임종평·국시) 선택 → 과목별 회독 +/- 스테퍼(ReviewPassesCard).
 * 저작권 0: 과목명(공개) + 본인 회독 횟수만. PHI 0 · SaMD 비접촉 · F250.
 */
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft } from 'lucide-react-native';

import { EXAM_TYPES, type ExamTypeId } from '@/features/examPrep/examTaxonomy';
import { t } from '@/i18n/strings';
import { useSettingsStore } from '@/stores/settings';
import { fg } from '@/theme/tokens';
import { ExamAnalysisCard } from '@/ui/molecules/ExamAnalysisCard';
import { ReviewPassesCard } from '@/ui/molecules/ReviewPassesCard';

export default function ExamPassesScreen() {
  const router = useRouter();
  const lang = useSettingsStore((s) => s.lang);
  const [examId, setExamId] = useState<ExamTypeId>(EXAM_TYPES[0]!.id);

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <SafeAreaView edges={['top']} className="flex-1">
        {/* Header */}
        <View className="flex-row items-center px-2 pt-1 pb-3">
          <Pressable
            onPress={() => router.back()}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={t(lang, 'common.back')}
            className="p-2"
          >
            <ChevronLeft size={24} color={fg.secondary} strokeWidth={2} />
          </Pressable>
          <Text className="text-lg font-extrabold text-fg-primary dark:text-fg-d-primary">
            {t(lang, 'reviewpass.eyebrow')}
          </Text>
        </View>

        <ScrollView contentContainerClassName="px-5 pb-32" showsVerticalScrollIndicator={false}>
          {/* 시험 종류 선택 칩 */}
          <View className="mb-4 flex-row" style={{ gap: 8 }}>
            {EXAM_TYPES.map((e) => {
              const active = e.id === examId;
              return (
                <Pressable
                  key={e.id}
                  onPress={() => setExamId(e.id)}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={e.labelKo}
                  className={`rounded-full border px-3.5 py-1.5 ${
                    active
                      ? 'border-accent-500 bg-accent-500'
                      : 'border-bg-tertiary bg-white dark:border-bg-d-tertiary dark:bg-bg-d-secondary'
                  }`}
                >
                  <Text
                    className={`text-2xs font-bold ${
                      active ? 'text-white' : 'text-fg-secondary dark:text-fg-d-secondary'
                    }`}
                  >
                    {e.shortKo}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* 준비도 분석 — 병목 과목 칩 → 과목 개념(검색/도감) */}
          <View className="mb-4">
            <ExamAnalysisCard
              examId={examId}
              onWeakSubject={(subject) =>
                router.push({ pathname: '/search', params: { q: subject } })
              }
              testID="exam-analysis-card"
            />
          </View>

          <ReviewPassesCard examId={examId} testID="exam-passes-card" />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
