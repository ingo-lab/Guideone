/**
 * /exam-target — 목표시험 설정 화면 (본과 시험 학습 OS).
 *
 * 시험종류(기종평·임종평·국시) + 날짜 선택 → ddayEvents 에 시험 일정 추가.
 * category=시험 약칭이라 ExamPrepHubCard 가 "어느 시험"인지 자동 인지 → 정조준 스케줄이
 * 그 날짜에 걸린다. 범용 /dday(모든 일정 평등) 대비, 시험을 학습 OS 의 *앵커*로 승격.
 *
 * 저작권 0: 공개 시험명·본인 날짜만(기출/문항 본문 0). PHI 0(시험명 라벨, looksLikePhi 통과).
 * SaMD 비접촉(달력) · F250(명사형). 디자인 토큰 only.
 */
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft } from 'lucide-react-native';

import { isValidYmd } from '@/features/dday/ddayCalc';
import {
  EXAM_TYPES,
  examTargetEventInput,
  type ExamTypeId,
} from '@/features/examPrep/examTaxonomy';
import { t } from '@/i18n/strings';
import { useDdayEventsStore } from '@/stores/ddayEvents';
import { useSettingsStore } from '@/stores/settings';
import { fg } from '@/theme/tokens';
import { Eyebrow } from '@/ui/atoms/Eyebrow';

function pad2(s: string): string {
  return s.padStart(2, '0');
}

export default function ExamTargetScreen() {
  const router = useRouter();
  const lang = useSettingsStore((s) => s.lang);
  const add = useDdayEventsStore((s) => s.add);

  const [examId, setExamId] = useState<ExamTypeId>(EXAM_TYPES[0]!.id);
  const [year, setYear] = useState('');
  const [month, setMonth] = useState('');
  const [day, setDay] = useState('');

  const composedYmd = `${year.padStart(4, '0')}-${pad2(month)}-${pad2(day)}`;
  const dateReady = year.length === 4 && month.length >= 1 && day.length >= 1;
  const dateValid = dateReady && isValidYmd(composedYmd);

  const onSet = () => {
    if (!dateValid) return;
    const input = examTargetEventInput(examId, composedYmd);
    if (!input) return;
    const ok = add(input.label, input.dateYmd, input.category);
    if (ok) router.back();
  };

  const dateField = (
    value: string,
    setter: (v: string) => void,
    placeholder: string,
    maxLen: number,
    label: string,
  ) => (
    <TextInput
      value={value}
      onChangeText={(v) => setter(v.replace(/[^0-9]/g, '').slice(0, maxLen))}
      placeholder={placeholder}
      placeholderTextColor={fg.tertiary}
      keyboardType="number-pad"
      accessibilityLabel={label}
      className="flex-1 rounded-xl border border-bg-tertiary bg-bg-secondary px-3 py-2.5 text-center text-sm text-fg-primary dark:border-bg-d-tertiary dark:bg-bg-d-tertiary dark:text-fg-d-primary"
    />
  );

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
            {t(lang, 'examtarget.title')}
          </Text>
        </View>

        <ScrollView
          contentContainerClassName="px-5 pb-32"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View className="rounded-2xl border border-bg-tertiary bg-bg-primary px-5 py-5 dark:border-bg-d-tertiary dark:bg-bg-d-secondary">
            <Eyebrow>{t(lang, 'examtarget.eyebrow')}</Eyebrow>

            {/* 시험종류 칩 */}
            <Text className="mt-1 mb-2 text-sm font-bold text-fg-primary dark:text-fg-d-primary">
              {t(lang, 'examtarget.typeLabel')}
            </Text>
            <View className="flex-row" style={{ gap: 8 }}>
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
                        ? 'border-brand-500 bg-brand-500'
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

            {/* 날짜 */}
            <Text className="mt-4 mb-2 text-sm font-bold text-fg-primary dark:text-fg-d-primary">
              {t(lang, 'examtarget.dateLabel')}
            </Text>
            <View className="flex-row items-center" style={{ gap: 8 }}>
              {dateField(year, setYear, '2026', 4, t(lang, 'examtarget.yearA11y'))}
              {dateField(month, setMonth, '12', 2, t(lang, 'examtarget.monthA11y'))}
              {dateField(day, setDay, '01', 2, t(lang, 'examtarget.dayA11y'))}
            </View>

            <Pressable
              onPress={onSet}
              disabled={!dateValid}
              accessibilityRole="button"
              accessibilityState={{ disabled: !dateValid }}
              accessibilityLabel={t(lang, 'examtarget.title')}
              className={`mt-5 items-center rounded-xl px-4 py-3 ${
                dateValid ? 'bg-brand-500' : 'bg-bg-tertiary dark:bg-bg-d-tertiary'
              }`}
            >
              <Text
                className={`text-sm font-bold ${
                  dateValid
                    ? 'text-white'
                    : 'text-fg-tertiary dark:text-fg-d-tertiary'
                }`}
              >
                {t(lang, 'examtarget.title')}
              </Text>
            </Pressable>

            <Text className="mt-2 text-2xs font-medium text-fg-tertiary dark:text-fg-d-tertiary">
              {t(lang, 'examtarget.hint')}
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
