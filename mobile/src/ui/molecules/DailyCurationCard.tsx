/**
 * EN02 — DailyCurationCard (round-99)
 *
 * Headspace/Calm 패턴 일일 가이드라인 카드.
 * 약 200dp 높이의 컴팩트 카드.
 *
 * SaMD-safe copy rules:
 *   - "오늘의 5분" — 학습 활동 표현
 *   - "✓ 오늘 봤어요" — read activity, not clinical action
 *   - No 권고/시행/처방/투여 verbs
 *   - F350 max-quote-length: oneLineRecommendation ≤ 15 words
 *
 * F120 inline mini-disclaimer included in card footer.
 * The parent screen also renders DisclaimerFooter at page level.
 */

import { Linking, Pressable, Text, View } from 'react-native';

import { getTodaysCuration } from '@/features/curation/dailyGuideline';
import { t } from '@/i18n/strings';
import { useDailyCurationStore } from '@/stores/dailyCuration';
import { useSettingsStore } from '@/stores/settings';
import { useSrCardsStore } from '@/stores/srCards';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Returns ☀️ in morning/day, 🌙 in evening/night based on local hour. */
function timeEmoji(): string {
  const h = new Date().getHours();
  return h >= 18 || h < 6 ? '🌙' : '☀️';
}

/** Truncate oneLineRecommendation to 15 words (F350 guard). */
function truncateWords(text: string, maxWords = 15): string {
  const words = text.split(' ');
  if (words.length <= maxWords) return text;
  return words.slice(0, maxWords).join(' ') + '…';
}

// ---------------------------------------------------------------------------
// Toast helper (lightweight — avoids pulling in a full toast lib)
// ---------------------------------------------------------------------------

// We rely on Alert for the toast notification to avoid adding packages.
// The parent can optionally pass an onToast callback for custom UI.

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface DailyCurationCardProps {
  /** Optional callback when user acks — parent can show a custom toast. */
  onAck?: (guidelineId: string) => void;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function DailyCurationCard({ onAck }: DailyCurationCardProps) {
  const ack = useDailyCurationStore((s) => s.ack);
  const hasAcked = useDailyCurationStore((s) => s.hasAcked);
  const addCard = useSrCardsStore((s) => s.addCard);
  const lang = useSettingsStore((s) => s.lang);

  const selection = getTodaysCuration();
  const alreadyAcked = hasAcked(selection.date);

  function handleAck() {
    if (alreadyAcked) return; // idempotent
    // 1. Persist ack
    ack(selection.date);
    // 2. Auto-add SR card
    addCard({
      cardType: 'guideline',
      refId: selection.guidelineId,
      front: selection.chapterTitle,
      back: `${selection.oneLineRecommendation} — ${selection.externalUrl}`,
    });
    // 3. Notify parent (for toast)
    onAck?.(selection.guidelineId);
  }

  function handleViewFull() {
    Linking.openURL(selection.externalUrl);
  }

  const emoji = timeEmoji();
  const safeRecommendation = truncateWords(selection.oneLineRecommendation);

  return (
    <View
      className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm mb-4"
      accessibilityRole="none"
      accessibilityLabel={t(lang, 'dailycuration.a11yCard').replace(
        '{title}',
        selection.guidelineTitle,
      )}
    >
      {/* Top row: society + pill + time emoji */}
      <View className="flex-row items-center px-4 pt-4 pb-2">
        <Text className="text-fg-tertiary text-2xs font-bold flex-1" numberOfLines={1}>
          {selection.societyName}
        </Text>
        <View className="bg-accent-50 border border-accent-100 rounded-full px-2.5 py-1 flex-row items-center mx-2">
          <Text className="text-accent-700 text-2xs font-extrabold">
            {t(lang, 'dailycuration.pill')}
          </Text>
        </View>
        <Text className="text-base">{emoji}</Text>
      </View>

      {/* Guideline title */}
      <View className="px-4 pb-1">
        <Text
          className="text-fg-primary text-base font-extrabold leading-6"
          numberOfLines={2}
        >
          {selection.guidelineTitle}
        </Text>
      </View>

      {/* Chapter title */}
      <View className="px-4 pb-2">
        <Text className="text-fg-secondary text-xs" numberOfLines={1}>
          § {selection.chapterTitle}
        </Text>
      </View>

      {/* Quote / one-line recommendation */}
      <View className="mx-4 mb-3 bg-bg-secondary rounded-xl px-3 py-2.5">
        <Text
          className="text-fg-secondary text-xs leading-5 italic"
          numberOfLines={2}
        >
          "{safeRecommendation}"
        </Text>
      </View>

      {/* Read estimate */}
      <View className="px-4 pb-2 flex-row items-center">
        <Text className="text-fg-tertiary text-2xs">
          {'⏱'}{' '}
          {t(lang, 'dailycuration.readMin').replace(
            '{min}',
            String(selection.estimatedReadMin),
          )}
        </Text>
      </View>

      {/* Action row */}
      <View className="flex-row border-t border-bg-tertiary">
        <Pressable
          onPress={handleAck}
          disabled={alreadyAcked}
          className={`flex-1 py-3 items-center justify-center active:bg-bg-secondary ${
            alreadyAcked ? 'opacity-40' : ''
          }`}
          accessibilityRole="button"
          accessibilityLabel={
            alreadyAcked
              ? t(lang, 'dailycuration.a11yAcked')
              : t(lang, 'dailycuration.a11yAck')
          }
          accessibilityState={{ disabled: alreadyAcked }}
        >
          <Text
            className={`text-sm font-bold ${
              alreadyAcked ? 'text-fg-tertiary' : 'text-accent-600'
            }`}
          >
            {t(lang, 'dailycuration.ack')}
          </Text>
        </Pressable>

        <View className="w-px bg-bg-tertiary" />

        <Pressable
          onPress={handleViewFull}
          className="flex-1 py-3 items-center justify-center active:bg-bg-secondary"
          accessibilityRole="link"
          accessibilityLabel={t(lang, 'dailycuration.a11yViewFull').replace(
            '{title}',
            selection.guidelineTitle,
          )}
        >
          <Text className="text-fg-primary text-sm font-bold">
            {t(lang, 'dailycuration.viewFull')}
          </Text>
        </Pressable>
      </View>

      {/* F120 mini inline disclaimer */}
      <View className="bg-bg-secondary px-4 py-1.5">
        <Text className="text-fg-tertiary text-2xs text-center leading-4">
          {t(lang, 'dailycuration.disclaimer')}
        </Text>
      </View>
    </View>
  );
}
