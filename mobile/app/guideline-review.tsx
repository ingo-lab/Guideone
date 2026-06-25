/**
 * /guideline-review — 가이드라인 복습 화면 (가이드라인 학습 루프).
 *
 * examPrep 오답노트(/wrong-notes) UI 를 가이드라인에 미러링: 본인 메모를 단 가이드라인 북마크를
 * 한 탭으로 FSRS 복습 카드로 승격 → 찾은 가이드라인을 잊지 않게(시험 정조준과 동일 엔진).
 *
 * 저작권 0: 제목(서지 메타)+본인 메모뿐, 가이드라인 본문 0. PHI 0 · SaMD 비접촉 · F250 · 토큰 only.
 */
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft } from 'lucide-react-native';

import { useGuidelineReview } from '@/hooks/useGuidelineReview';
import { useGuidelineWeakAreas } from '@/hooks/useGuidelineWeakAreas';
import { t } from '@/i18n/strings';
import { useSettingsStore } from '@/stores/settings';
import { fg } from '@/theme/tokens';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { GuidelineAccessCard } from '@/ui/molecules/GuidelineAccessCard';

export default function GuidelineReviewScreen() {
  const router = useRouter();
  const lang = useSettingsStore((s) => s.lang);
  const { memoBookmarks, reviewCards, pushToReview, pushAllToReview } =
    useGuidelineReview();
  const weakAreas = useGuidelineWeakAreas();

  const pendingCount = memoBookmarks.filter((m) => !m.inReview).length;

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
            {t(lang, 'glreview.title')}
          </Text>
        </View>

        <ScrollView
          contentContainerClassName="px-5 pb-32"
          showsVerticalScrollIndicator={false}
        >
          {/* Intro */}
          <View className="rounded-2xl border border-bg-tertiary bg-bg-primary px-5 py-5 dark:border-bg-d-tertiary dark:bg-bg-d-secondary">
            <Eyebrow>{t(lang, 'glreview.eyebrow')}</Eyebrow>
            <Text className="mt-1 text-sm font-medium text-fg-secondary dark:text-fg-d-secondary">
              {t(lang, 'glreview.hint')}
            </Text>

            {pendingCount > 0 ? (
              <Pressable
                onPress={pushAllToReview}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={t(lang, 'glreview.pushAll')}
                className="mt-4 items-center rounded-xl bg-brand-500 px-4 py-3"
              >
                <Text className="text-sm font-bold text-white">
                  {t(lang, 'glreview.pushAll')}
                </Text>
              </Pressable>
            ) : null}
          </View>

          {/* 가이드라인 회독 진도 — 자동 열람 신호 */}
          <View className="mt-4">
            <GuidelineAccessCard testID="guideline-access-card" />
          </View>

          {/* 약점 분석 — 복습했지만 회상률 낮은(외웠다 잊음) */}
          {weakAreas.length > 0 ? (
            <View
              className="mt-4 rounded-2xl border border-warning-200 bg-warning-50 px-5 py-4 dark:border-bg-d-tertiary dark:bg-bg-d-secondary"
              testID="guideline-weak-areas"
            >
              <Text className="text-xs font-bold uppercase tracking-wide text-warning-700 dark:text-warning-400">
                {t(lang, 'glweak.heading')}
              </Text>
              <View className="mt-2">
                {weakAreas.map((w) => (
                  <View
                    key={w.id}
                    className="flex-row items-center justify-between py-1.5"
                  >
                    <Text
                      numberOfLines={1}
                      className="flex-1 text-sm font-semibold text-fg-primary dark:text-fg-d-primary"
                    >
                      {w.title}
                    </Text>
                    <Text className="ml-2 text-2xs font-bold tabular-nums text-warning-700 dark:text-warning-400">
                      {t(lang, 'glweak.recall').replace(
                        '{pct}',
                        String(Math.round(w.recall * 100)),
                      )}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          {/* 메모 단 가이드라인 */}
          <Text className="mb-2 mt-6 text-xs font-bold uppercase tracking-wide text-fg-tertiary dark:text-fg-d-tertiary">
            {t(lang, 'glreview.candidatesHeading')}
          </Text>

          {memoBookmarks.length === 0 ? (
            <Text className="text-sm font-medium text-fg-secondary dark:text-fg-d-secondary">
              {t(lang, 'glreview.empty')}
            </Text>
          ) : (
            <View className="rounded-2xl border border-bg-tertiary bg-bg-primary dark:border-bg-d-tertiary dark:bg-bg-d-secondary">
              {memoBookmarks.map((m, idx) => (
                <View
                  key={m.bookmarkId}
                  className={`px-4 py-3 ${
                    idx > 0
                      ? 'border-t border-bg-tertiary dark:border-bg-d-tertiary'
                      : ''
                  }`}
                >
                  <View className="flex-row items-center justify-between">
                    <Text
                      numberOfLines={1}
                      className="flex-1 text-sm font-semibold text-fg-primary dark:text-fg-d-primary"
                    >
                      {m.title}
                    </Text>
                    {m.inReview ? (
                      <View className="ml-2 rounded-full bg-accent-50 px-2 py-0.5 dark:bg-bg-d-tertiary">
                        <Text className="text-2xs font-bold text-accent-700 dark:text-accent-300">
                          {t(lang, 'glreview.inReview')}
                        </Text>
                      </View>
                    ) : (
                      <Pressable
                        onPress={() => pushToReview(m.bookmarkId)}
                        hitSlop={6}
                        accessibilityRole="button"
                        accessibilityLabel={t(lang, 'glreview.pushA11y').replace(
                          '{title}',
                          m.title,
                        )}
                        className="ml-2 rounded-full bg-brand-50 px-3 py-1 dark:bg-bg-d-tertiary"
                      >
                        <Text className="text-2xs font-bold text-brand-700 dark:text-brand-300">
                          {t(lang, 'glreview.push')}
                        </Text>
                      </Pressable>
                    )}
                  </View>
                  <Text
                    numberOfLines={2}
                    className="mt-1 text-2xs font-medium text-fg-secondary dark:text-fg-d-secondary"
                  >
                    {m.memo}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {/* 등록된 복습 카드 */}
          <Text className="mb-2 mt-6 text-xs font-bold uppercase tracking-wide text-fg-tertiary dark:text-fg-d-tertiary">
            {t(lang, 'glreview.reviewHeading')}
          </Text>

          {reviewCards.length === 0 ? (
            <Text className="text-sm font-medium text-fg-secondary dark:text-fg-d-secondary">
              {t(lang, 'glreview.reviewEmpty')}
            </Text>
          ) : (
            <View className="rounded-2xl border border-bg-tertiary bg-bg-primary dark:border-bg-d-tertiary dark:bg-bg-d-secondary">
              {reviewCards.map((c, idx) => (
                <View
                  key={c.id}
                  className={`px-4 py-3 ${
                    idx > 0
                      ? 'border-t border-bg-tertiary dark:border-bg-d-tertiary'
                      : ''
                  }`}
                >
                  <Text
                    numberOfLines={1}
                    className="text-sm font-semibold text-fg-primary dark:text-fg-d-primary"
                  >
                    {c.front}
                  </Text>
                  <Text
                    numberOfLines={2}
                    className="mt-1 text-2xs font-medium text-fg-secondary dark:text-fg-d-secondary"
                  >
                    {c.back}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
