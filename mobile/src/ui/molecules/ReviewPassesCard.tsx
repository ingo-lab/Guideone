/**
 * ReviewPassesCard — 회독(pass-count) 진도 molecule.
 *
 * 과목별 회독 횟수 스테퍼 UI. "전체 회독 = 가장 적게 본 과목의 회독수(minPasses)" 통찰을
 * 헤더에 prominent 하게 표시 — 약점 과목이 전체 회독 floor 를 결정한다.
 *
 * 저작권 0: 공개 과목명(메타) + 사용자 본인 회독 횟수만. 시험/문항 본문 0. PHI 0. SaMD 비접촉.
 * 토큰 only(R116 anti-pattern 준수, hex X). F250: 명사형, 액션 동사 없음.
 * 셀렉터 루프 안전: byKey/incrementPass/decrementPass 를 각각 분리 선택 (새 객체 X).
 * parent screen 이 스크롤 — 이 컴포넌트는 ScrollView 추가 X (plain View).
 */
import { Pressable, Text, View } from 'react-native';

import { aggregateExamProgress } from '@/features/examPrep/examProgress';
import {
  examSubjects,
  getExamType,
  progressKey,
  type ExamTypeId,
} from '@/features/examPrep/examTaxonomy';
import { t } from '@/i18n/strings';
import { useExamPassesStore } from '@/stores/examPasses';
import { useSettingsStore } from '@/stores/settings';
import { fg } from '@/theme/tokens';
import { Eyebrow } from '@/ui/atoms/Eyebrow';

// ---------------------------------------------------------------------------
// Shadow — mirrors ExamPrepHubCard/ShiftStateGlance convention
// ---------------------------------------------------------------------------

const CARD_SHADOW = {
  shadowColor: fg.primary,
  shadowOpacity: 0.07,
  shadowRadius: 10,
  shadowOffset: { width: 0, height: 3 },
  elevation: 3,
} as const;

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface ReviewPassesCardProps {
  examId: ExamTypeId;
  testID?: string;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ReviewPassesCard({ examId, testID }: ReviewPassesCardProps) {
  // Stable selectors — select map and actions SEPARATELY to avoid infinite loop
  // (selecting a new object literal every render triggers Zustand re-subscribe).
  const byKey = useExamPassesStore((s) => s.byKey);
  const inc = useExamPassesStore((s) => s.incrementPass);
  const dec = useExamPassesStore((s) => s.decrementPass);
  const lang = useSettingsStore((s) => s.lang);

  const examType = getExamType(examId);
  const subjects = examSubjects(examId);
  const { totalSubjects, startedSubjects, minPasses, percentStarted } =
    aggregateExamProgress(byKey, examId);

  // Accessibility label for the header summary
  const headerA11y = [
    t(lang, 'reviewpass.eyebrow'),
    examType?.shortKo ?? examId,
    t(lang, 'reviewpass.total').replace('{n}', String(minPasses)),
    t(lang, 'reviewpass.started')
      .replace('{done}', String(startedSubjects))
      .replace('{total}', String(totalSubjects))
      .replace('{pct}', String(percentStarted)),
  ].join(' · ');

  return (
    <View testID={testID}>
      <View
        className="relative overflow-hidden rounded-2xl border border-bg-tertiary bg-bg-primary px-5 py-5 dark:border-bg-d-tertiary dark:bg-bg-d-secondary"
        style={CARD_SHADOW}
        accessibilityRole="summary"
        accessibilityLabel={headerA11y}
      >
        {/* 좌측 accent bar */}
        <View
          className="absolute bottom-0 left-0 top-0 w-1 bg-accent-500"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        />

        {/* Header */}
        <Eyebrow>
          {t(lang, 'reviewpass.eyebrow')}
          {examType ? `  ${examType.shortKo}` : ''}
        </Eyebrow>

        {/* Hero: 전체 회독 */}
        <Text className="text-3xl font-extrabold text-fg-primary dark:text-fg-d-primary">
          {t(lang, 'reviewpass.total').replace('{n}', String(minPasses))}
        </Text>

        {/* Sub: 과목 시작 현황 */}
        <Text className="mt-1 text-sm font-medium text-fg-secondary dark:text-fg-d-secondary">
          {t(lang, 'reviewpass.started')
            .replace('{done}', String(startedSubjects))
            .replace('{total}', String(totalSubjects))
            .replace('{pct}', String(percentStarted))}
        </Text>

        {/* Divider */}
        <View className="my-4 h-px bg-bg-tertiary dark:bg-bg-d-tertiary" />

        {/* Subject list — parent screen scrolls; no nested ScrollView */}
        {subjects.map((subject) => {
          const passes = byKey[progressKey(examId, subject)]?.passes ?? 0;
          // Highlight subjects at the bottleneck (minPasses) with a warning tint
          // when minPasses > 0 — they are dragging the overall floor down.
          const isBottleneck = minPasses > 0 && passes === minPasses;

          return (
            <SubjectRow
              key={subject}
              subject={subject}
              passes={passes}
              isBottleneck={isBottleneck}
              lang={lang}
              onInc={() => inc(examId, subject)}
              onDec={() => dec(examId, subject)}
            />
          );
        })}
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// SubjectRow — extracted to keep ReviewPassesCard readable
// ---------------------------------------------------------------------------

interface SubjectRowProps {
  subject: string;
  passes: number;
  isBottleneck: boolean;
  lang: 'ko' | 'en';
  onInc: () => void;
  onDec: () => void;
}

function SubjectRow({
  subject,
  passes,
  isBottleneck,
  lang,
  onInc,
  onDec,
}: SubjectRowProps) {
  const canDec = passes > 0;

  return (
    <View
      className="mb-2 flex-row items-center"
      accessibilityRole="none"
      accessible={false}
    >
      {/* Subject name */}
      <Text
        className={`flex-1 text-sm font-medium ${
          isBottleneck
            ? 'text-warning-700 dark:text-warning-400'
            : 'text-fg-primary dark:text-fg-d-primary'
        }`}
        numberOfLines={1}
      >
        {subject}
      </Text>

      {/* Stepper */}
      <View className="flex-row items-center" style={{ gap: 8 }}>
        {/* Decrement */}
        <Pressable
          onPress={onDec}
          disabled={!canDec}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={t(lang, 'reviewpass.decA11y').replace('{subject}', subject)}
          accessibilityState={{ disabled: !canDec }}
          className={`h-8 w-8 items-center justify-center rounded-lg ${
            canDec
              ? 'bg-bg-secondary dark:bg-bg-d-tertiary'
              : 'bg-bg-tertiary dark:bg-bg-d-secondary opacity-40'
          }`}
        >
          <Text
            className={`text-base font-bold leading-none ${
              canDec
                ? 'text-fg-primary dark:text-fg-d-primary'
                : 'text-fg-tertiary dark:text-fg-d-tertiary'
            }`}
          >
            −
          </Text>
        </Pressable>

        {/* Count */}
        <Text
          className={`w-7 text-center text-sm font-bold tabular-nums ${
            passes > 0
              ? 'text-fg-primary dark:text-fg-d-primary'
              : 'text-fg-tertiary dark:text-fg-d-tertiary'
          }`}
        >
          {passes}
        </Text>

        {/* Increment */}
        <Pressable
          onPress={onInc}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={t(lang, 'reviewpass.incA11y').replace('{subject}', subject)}
          className="h-8 w-8 items-center justify-center rounded-lg bg-accent-500"
        >
          <Text className="text-base font-bold leading-none text-white">+</Text>
        </Pressable>
      </View>
    </View>
  );
}
