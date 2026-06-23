/**
 * GuidelineAccessCard — 가이드라인 회독 진도 카드 molecule.
 *
 * 자동 신호(북마크 열람 횟수+신선도)로 "자주 봤는데 오래 안 본"(stale=복습 우선) 가이드라인을
 * 짚는다. examPasses 회독(수동 스테퍼)과 달리 입력 0 — 실제 열람 패턴이 그대로 복습 우선순위로.
 *
 * 저작권 0: 제목(서지 메타)+열람 횟수/시각만, 본문 0. PHI 0 · SaMD 비접촉 · F250 · 토큰 only.
 */
import { Text, View } from 'react-native';

import { useGuidelineAccess } from '@/hooks/useGuidelineAccess';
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

/** 카드에 노출할 최대 행 수. */
const MAX_ROWS = 5;

export interface GuidelineAccessCardProps {
  /** 기준 시각 주입(테스트용). 기본 new Date(). */
  now?: Date;
  testID?: string;
}

export function GuidelineAccessCard({ now, testID }: GuidelineAccessCardProps) {
  const lang = useSettingsStore((s) => s.lang);
  const { totalGuidelines, totalAccesses, staleCount, rows } = useGuidelineAccess(
    now ?? new Date(),
  );

  return (
    <View testID={testID}>
      <View
        className="relative overflow-hidden rounded-2xl border border-bg-tertiary bg-bg-primary px-5 py-5 dark:border-bg-d-tertiary dark:bg-bg-d-secondary"
        style={CARD_SHADOW}
        accessibilityRole="summary"
        accessibilityLabel={t(lang, 'glaccess.eyebrow')}
      >
        <Eyebrow>{t(lang, 'glaccess.eyebrow')}</Eyebrow>

        {totalGuidelines === 0 ? (
          <Text className="mt-1 text-sm font-medium text-fg-secondary dark:text-fg-d-secondary">
            {t(lang, 'glaccess.empty')}
          </Text>
        ) : (
          <>
            {/* 요약 */}
            <View className="flex-row items-center justify-between">
              <Text className="text-base font-bold text-fg-primary dark:text-fg-d-primary">
                {t(lang, 'glaccess.summary')
                  .replace('{n}', String(totalGuidelines))
                  .replace('{total}', String(totalAccesses))}
              </Text>
              {staleCount > 0 ? (
                <Text className="text-xs font-bold text-warning-700 dark:text-warning-400">
                  {t(lang, 'glaccess.stale').replace('{n}', String(staleCount))}
                </Text>
              ) : null}
            </View>

            {/* 행 목록 — stale 우선, 빈도순 */}
            <View className="mt-3">
              {rows.slice(0, MAX_ROWS).map((r) => (
                <View
                  key={r.bookmarkId}
                  className="flex-row items-center justify-between py-1.5"
                >
                  <Text
                    numberOfLines={1}
                    className="flex-1 text-sm font-semibold text-fg-primary dark:text-fg-d-primary"
                  >
                    {r.title}
                  </Text>
                  {r.stale ? (
                    <View className="ml-2 rounded-full bg-warning-50 px-2 py-0.5 dark:bg-bg-d-tertiary">
                      <Text className="text-2xs font-bold text-warning-700 dark:text-warning-400">
                        {t(lang, 'glaccess.staleBadge')}
                      </Text>
                    </View>
                  ) : null}
                  <Text className="ml-2 text-2xs font-medium tabular-nums text-fg-tertiary dark:text-fg-d-tertiary">
                    {t(lang, 'glaccess.rowMeta')
                      .replace('{c}', String(r.accessCount))
                      .replace('{d}', String(r.daysSinceAccess))}
                  </Text>
                </View>
              ))}
            </View>
          </>
        )}
      </View>
    </View>
  );
}
