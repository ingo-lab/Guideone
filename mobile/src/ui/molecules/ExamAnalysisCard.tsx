/**
 * ExamAnalysisCard — 준비도 분석 카드 molecule.
 *
 * 시간축(준비도·시험 전 위험) + 과목축(전체 회독·병목 과목)을 한 카드로. 병목 과목 칩을 누르면
 * 개념 도감으로 — "분석 → 다음 행동"이 한 번에 이어진다(educere 의 점수 통계 대비 차별점).
 *
 * 저작권 0: 회독 횟수 + 스케줄 메타만(카드/문항 본문 0). PHI 0. SaMD 비접촉(재배열 신호, 진단 X).
 * F250: 명사형. 토큰 only(hex X). accessibilityRole + label 완비.
 */
import { Pressable, Text, View } from 'react-native';

import { readinessPercent } from '@/features/examPrep/examPrepSummary';
import type { ExamTypeId } from '@/features/examPrep/examTaxonomy';
import { useExamAnalysis } from '@/hooks/useExamAnalysis';
import { t } from '@/i18n/strings';
import { useSettingsStore } from '@/stores/settings';
import { fg } from '@/theme/tokens';
import { Eyebrow } from '@/ui/atoms/Eyebrow';

const CARD_SHADOW = {
  shadowColor: fg.primary,
  shadowOpacity: 0.07,
  shadowRadius: 10,
  shadowOffset: { width: 0, height: 3 },
  elevation: 3,
} as const;

export interface ExamAnalysisCardProps {
  /** 분석 대상 시험 종류. */
  examId: ExamTypeId;
  /** 기준 시각 주입(테스트용). 기본 new Date(). */
  now?: Date;
  /** 병목 과목 칩 탭 → 개념 도감 등으로 라우팅. */
  onWeakSubject?: (subject: string) => void;
  testID?: string;
}

export function ExamAnalysisCard({
  examId,
  now,
  onWeakSubject,
  testID,
}: ExamAnalysisCardProps) {
  const lang = useSettingsStore((s) => s.lang);
  const analysis = useExamAnalysis(examId, now ?? new Date());
  const { hasExam, readiness, atRiskCount, fullPasses, weakSubjects } = analysis;
  const pct = readinessPercent(readiness);

  const readinessLabelClass =
    pct >= 70
      ? 'text-accent-700 dark:text-accent-300'
      : pct >= 40
        ? 'text-warning-700 dark:text-warning-400'
        : 'text-brand-600 dark:text-brand-300';

  return (
    <View testID={testID}>
      <View
        className="relative overflow-hidden rounded-2xl border border-bg-tertiary bg-bg-primary px-5 py-5 dark:border-bg-d-tertiary dark:bg-bg-d-secondary"
        style={CARD_SHADOW}
        accessibilityRole="summary"
        accessibilityLabel={t(lang, 'examanalysis.eyebrow')}
      >
        <Eyebrow>{t(lang, 'examanalysis.eyebrow')}</Eyebrow>

        {/* Hero row: 전체 회독 + (시험 설정 시) 준비도 */}
        <View className="flex-row items-center justify-between">
          <Text className="text-3xl font-extrabold text-fg-primary dark:text-fg-d-primary">
            {t(lang, 'examanalysis.fullPasses').replace('{n}', String(fullPasses))}
          </Text>
          {hasExam ? (
            <Text className={`text-xl font-bold ${readinessLabelClass}`}>
              {t(lang, 'examanalysis.readiness').replace('{pct}', String(pct))}
            </Text>
          ) : null}
        </View>

        {/* 시험 전 위험 카드 수 */}
        {hasExam && atRiskCount > 0 ? (
          <Text className="mt-1.5 text-sm font-semibold text-warning-700 dark:text-warning-400">
            {t(lang, 'examanalysis.atRisk').replace('{n}', String(atRiskCount))}
          </Text>
        ) : null}

        {/* 병목 과목 — 칩 → 개념 도감 */}
        <Text className="mt-4 text-xs font-bold uppercase tracking-wide text-fg-tertiary dark:text-fg-d-tertiary">
          {t(lang, 'examanalysis.weakHeading')}
        </Text>
        {weakSubjects.length === 0 ? (
          <Text className="mt-2 text-sm font-medium text-fg-secondary dark:text-fg-d-secondary">
            {t(lang, 'examanalysis.weakEmpty')}
          </Text>
        ) : (
          <View className="mt-2 flex-row flex-wrap" style={{ gap: 8 }}>
            {weakSubjects.map((w) => (
              <Pressable
                key={w.subject}
                onPress={() => onWeakSubject?.(w.subject)}
                hitSlop={6}
                accessibilityRole="button"
                accessibilityLabel={t(lang, 'examanalysis.weakA11y').replace(
                  '{subject}',
                  w.subject,
                )}
                className="rounded-full bg-warning-50 px-3 py-1.5 dark:bg-bg-d-tertiary"
              >
                <Text className="text-2xs font-bold text-warning-700 dark:text-warning-400">
                  {w.subject}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
      </View>
    </View>
  );
}
