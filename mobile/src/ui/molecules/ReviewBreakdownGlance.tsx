/**
 * ReviewBreakdownGlance — 오늘 복습 큐 출처별 분해 글랜스 molecule.
 *
 * 일반 SRS 는 "due 23장" 한 숫자. 여기선 시험 정조준·오답·가이드라인·임상점수가 한 큐에
 * 섞이므로 출처별로 쪼개 "오늘 복습의 구성"을 보여준다 — 어느 학습 루프가 쌓였는지 한눈에.
 *
 * 저작권 0(메타 카운트). PHI 0 · SaMD 비접촉 · F250 · 토큰 only.
 */
import { Pressable, Text, View } from 'react-native';

import { useReviewBreakdown } from '@/hooks/useReviewBreakdown';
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

export interface ReviewBreakdownGlanceProps {
  /** 기준 시각 주입(테스트용). 기본 new Date(). */
  now?: Date;
  /** '복습 시작' CTA — 통합 복습 화면으로. */
  onStart?: () => void;
  testID?: string;
}

export function ReviewBreakdownGlance({
  now,
  onStart,
  testID,
}: ReviewBreakdownGlanceProps) {
  const lang = useSettingsStore((s) => s.lang);
  const { total, counts } = useReviewBreakdown(now ?? new Date());

  return (
    <View testID={testID}>
      <View
        className="relative overflow-hidden rounded-2xl border border-bg-tertiary bg-bg-primary px-5 py-5 dark:border-bg-d-tertiary dark:bg-bg-d-secondary"
        style={CARD_SHADOW}
        accessibilityRole="summary"
        accessibilityLabel={t(lang, 'reviewbreakdown.eyebrow')}
      >
        <Eyebrow>{t(lang, 'reviewbreakdown.eyebrow')}</Eyebrow>

        {total === 0 ? (
          <Text className="mt-1 text-sm font-medium text-fg-secondary dark:text-fg-d-secondary">
            {t(lang, 'reviewbreakdown.empty')}
          </Text>
        ) : (
          <>
            <Text className="mt-0.5 text-2xl font-extrabold text-fg-primary dark:text-fg-d-primary">
              {t(lang, 'reviewbreakdown.total').replace('{n}', String(total))}
            </Text>

            {/* 출처별 칩 */}
            <View className="mt-3 flex-row flex-wrap" style={{ gap: 8 }}>
              {counts.map((c) => (
                <View
                  key={c.source}
                  className="flex-row items-center rounded-full bg-bg-secondary px-3 py-1 dark:bg-bg-d-tertiary"
                >
                  <Text className="text-2xs font-bold text-fg-secondary dark:text-fg-d-secondary">
                    {t(lang, `srcshort.${c.source}`)}
                  </Text>
                  <Text className="ml-1.5 text-2xs font-extrabold tabular-nums text-brand-600 dark:text-brand-300">
                    {c.count}
                  </Text>
                </View>
              ))}
            </View>

            <Pressable
              onPress={onStart}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={t(lang, 'reviewbreakdown.cta')}
              className="mt-4 items-center rounded-xl bg-brand-500 px-4 py-3"
            >
              <Text className="text-sm font-bold text-white">
                {t(lang, 'reviewbreakdown.cta')}
              </Text>
            </Pressable>
          </>
        )}
      </View>
    </View>
  );
}
