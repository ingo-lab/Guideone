/**
 * StudyProgressWidget — student `daily_learning` home slot.
 *
 * Shows two SR (spaced-repetition) signals from useSrCardsStore:
 *   1. 오늘의 카드 — due-today count (cards with state 'new' or nextReview <= now)
 *   2. 연속 학습 — current study streak (streak.current)
 *
 * Tap → /learn/sr (the SR study surface used by app/(tabs)/learn.tsx).
 * Empty state when there are no cards at all (totalCards === 0).
 *
 * Loop-safe: selectors return primitives (count/streak), so no new reference is
 * created per render — avoids the infinite-render trap of selecting object
 * results like stats() / streakInfo() directly.
 *
 * SaMD-safe (F250): 학습 활동만 — 임상 metric 없음. 명사형 only.
 * Presentational + self-contained. Not yet wired into the home screen.
 *
 * R-NNN — home-widget foundation (per-role modes).
 */

import { useRouter } from 'expo-router';
import { CalendarCheck, ChevronRight, Flame } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import { t } from '@/i18n/strings';
import { useSettingsStore } from '@/stores/settings';
import { useSrCardsStore } from '@/stores/srCards';

const SR_ROUTE = '/learn/sr';

export interface StudyProgressWidgetProps {
  testID?: string;
}

export function StudyProgressWidget({ testID }: StudyProgressWidgetProps) {
  const lang = useSettingsStore((s) => s.lang);
  const router = useRouter();

  // Primitive selectors — derive from the raw maps so each returns a stable
  // primitive (loop-safe). dueCount: new cards OR nextReview <= now.
  const totalCards = useSrCardsStore((s) => Object.keys(s.cards).length);
  const dueCount = useSrCardsStore((s) => {
    const now = Date.now();
    let n = 0;
    for (const c of Object.values(s.cards)) {
      if (c.state === 'new' || c.nextReview <= now) n += 1;
    }
    return n;
  });
  const streak = useSrCardsStore((s) => s.streak.current);

  const isEmpty = totalCards === 0;

  function goStudy() {
    router.push(SR_ROUTE as never);
  }

  return (
    <Pressable
      onPress={goStudy}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={
        isEmpty
          ? t(lang, 'studyprogress.a11y.empty')
          : t(lang, 'studyprogress.a11y.summary')
              .replace('{due}', String(dueCount))
              .replace('{streak}', String(streak))
      }
      className="mx-5 mb-5 bg-bg-primary dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm active:opacity-90"
    >
      {/* Header */}
      <View className="flex-row items-center px-4 pt-4 pb-2">
        <CalendarCheck size={15} color="#3B82F6" strokeWidth={2.4} />
        <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-extrabold ml-2">
          {t(lang, 'studyprogress.header')}
        </Text>
        <View className="flex-1" />
        <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
      </View>

      {isEmpty ? (
        <View className="px-4 pb-4 pt-1">
          <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm">
            {t(lang, 'studyprogress.empty.title')}
          </Text>
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-1">
            {t(lang, 'studyprogress.empty.sub')}
          </Text>
        </View>
      ) : (
        <View className="flex-row px-4 pb-4 pt-1">
          {/* 오늘의 카드 */}
          <View className="flex-1 flex-row items-center">
            <CalendarCheck size={16} color="#3B82F6" strokeWidth={2.2} />
            <View className="ml-2">
              <Text className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold">
                {t(lang, 'studyprogress.unit.cards').replace('{count}', String(dueCount))}
              </Text>
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-semibold">
                {t(lang, 'studyprogress.stat.due')}
              </Text>
            </View>
          </View>

          <View className="w-px bg-bg-tertiary dark:bg-bg-d-tertiary mx-2" />

          {/* 연속 학습 */}
          <View className="flex-1 flex-row items-center">
            <Flame size={16} color="#F59E0B" strokeWidth={2.2} />
            <View className="ml-2">
              <Text className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold">
                {t(lang, 'studyprogress.unit.days').replace('{count}', String(streak))}
              </Text>
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-semibold">
                {t(lang, 'studyprogress.stat.streak')}
              </Text>
            </View>
          </View>
        </View>
      )}
    </Pressable>
  );
}
