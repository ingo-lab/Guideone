/**
 * ExamPrepHubCard — "시험 정조준" 허브 카드 molecule.
 *
 * Toss 잔액 글랜스 ≅ 시험 준비 글랜스: 목표시험 D-day + 준비도 + 오늘의 정조준 1장.
 * educere-dashboard 패턴 참조, GuideOne-native 비주얼.
 *
 * 저작권 0: 사용자 본인 학습 메타데이터만(준비도·카드수·D-day). 카드 본문 0 byte. PHI 0. F250.
 * 토큰 only(R116 anti-pattern 준수, hex X). accessibilityRole + label 완비.
 */
import { Pressable, Text, View } from 'react-native';

import { formatDday } from '@/features/dday/ddayCalc';
import { readinessPercent } from '@/features/examPrep/examPrepSummary';
import { useExamPrepSummary } from '@/hooks/useExamPrepSummary';
import { t } from '@/i18n/strings';
import { useSettingsStore } from '@/stores/settings';
import { fg } from '@/theme/tokens';
import { Eyebrow } from '@/ui/atoms/Eyebrow';

// ---------------------------------------------------------------------------
// Lift shadow — mirrors ShiftStateGlance GLANCE_SHADOW convention.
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

export interface ExamPrepHubCardProps {
  /** 기준 시각 주입(테스트용). 기본 new Date(). */
  now?: Date;
  /** 목표시험 미설정 상태 CTA 콜백. */
  onSetExam?: () => void;
  /** 오늘의 정조준 복습 CTA 콜백. */
  onReview?: () => void;
  testID?: string;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ExamPrepHubCard({
  now,
  onSetExam,
  onReview,
  testID,
}: ExamPrepHubCardProps) {
  const lang = useSettingsStore((s) => s.lang);
  const summary = useExamPrepSummary(now ?? new Date());

  const { hasExam, dDay, readiness, atRiskCount, todayCount } = summary;
  const pct = readinessPercent(readiness);

  // ---------------------------------------------------------------------------
  // 미설정 상태 — 목표시험 없음
  // ---------------------------------------------------------------------------

  if (!hasExam) {
    return (
      <View testID={testID}>
        <View
          className="relative overflow-hidden rounded-2xl border border-bg-tertiary bg-bg-primary px-5 py-5 dark:border-bg-d-tertiary dark:bg-bg-d-secondary"
          style={CARD_SHADOW}
          accessibilityRole="summary"
          accessibilityLabel={t(lang, 'examprep.setExam')}
        >
          {/* 좌측 accent bar (중립 — 미설정 상태) */}
          <View
            className="absolute bottom-0 left-0 top-0 w-1 bg-fg-tertiary dark:bg-fg-d-tertiary"
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          />

          <Eyebrow>{t(lang, 'examprep.eyebrow')}</Eyebrow>

          <Text className="text-base font-semibold text-fg-secondary dark:text-fg-d-secondary">
            {t(lang, 'examprep.setExam')}
          </Text>

          <Pressable
            onPress={onSetExam}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={t(lang, 'examprep.setExamCta')}
            className="mt-4 items-center rounded-xl bg-brand-500 px-4 py-3"
          >
            <Text className="text-sm font-bold text-white">
              {t(lang, 'examprep.setExamCta')}
            </Text>
          </Pressable>
        </View>
      </View>
    );
  }

  // ---------------------------------------------------------------------------
  // 시험 설정됨 — D-day + 준비도 + 오늘의 정조준
  // ---------------------------------------------------------------------------

  const ddayLabel = dDay !== null ? formatDday(dDay) : '';

  // 준비도에 따른 accent 색상 (낮으면 brand, 중간 warning, 높으면 accent)
  const readinessBarClass =
    pct >= 70
      ? 'bg-accent-500'
      : pct >= 40
        ? 'bg-warning-500'
        : 'bg-brand-500';

  const readinessLabelClass =
    pct >= 70
      ? 'text-accent-700 dark:text-accent-300'
      : pct >= 40
        ? 'text-warning-700 dark:text-warning-400'
        : 'text-brand-600 dark:text-brand-300';

  // 접근성 라벨
  const a11yLabel = t(lang, 'examprep.a11y')
    .replace('{dday}', ddayLabel)
    .replace('{pct}', String(pct))
    .replace('{n}', String(todayCount));

  return (
    <View testID={testID}>
      <View
        className="relative overflow-hidden rounded-2xl border border-bg-tertiary bg-bg-primary px-5 py-5 dark:border-bg-d-tertiary dark:bg-bg-d-secondary"
        style={CARD_SHADOW}
        accessibilityRole="summary"
        accessibilityLabel={a11yLabel}
      >
        {/* 좌측 accent bar — 준비도 반영 색 */}
        <View
          className={`absolute bottom-0 left-0 top-0 w-1 ${readinessBarClass}`}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        />

        <Eyebrow>{t(lang, 'examprep.eyebrow')}</Eyebrow>

        {/* Hero row: D-day + 준비도 */}
        <View className="flex-row items-center justify-between">
          {/* D-day */}
          <Text className="text-3xl font-extrabold text-fg-primary dark:text-fg-d-primary">
            {ddayLabel}
          </Text>

          {/* 준비도 */}
          <Text className={`text-xl font-bold ${readinessLabelClass}`}>
            {t(lang, 'examprep.readiness').replace('{pct}', String(pct))}
          </Text>
        </View>

        {/* 위험 카드 수 */}
        {atRiskCount > 0 ? (
          <Text className="mt-1.5 text-sm font-semibold text-warning-700 dark:text-warning-400">
            {t(lang, 'examprep.atRisk').replace('{n}', String(atRiskCount))}
          </Text>
        ) : null}

        {/* CTA */}
        {todayCount > 0 ? (
          <Pressable
            onPress={onReview}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={t(lang, 'examprep.todayOne')}
            className="mt-4 items-center rounded-xl bg-brand-500 px-4 py-3"
          >
            <Text className="text-sm font-bold text-white">
              {t(lang, 'examprep.todayOne')}
            </Text>
          </Pressable>
        ) : (
          <View className="mt-4 items-center rounded-xl border border-accent-200 bg-accent-50 px-4 py-3 dark:border-accent-700 dark:bg-bg-d-secondary">
            <Text className="text-sm font-semibold text-accent-700 dark:text-accent-300">
              {t(lang, 'examprep.todayDone')}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}
