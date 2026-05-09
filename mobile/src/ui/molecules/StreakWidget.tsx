/**
 * EN01 — StreakWidget
 *
 * Compact Duolingo-style row showing the user's learning streak and
 * freeze token count. Tap to open StreakDetailModal.
 *
 * SaMD-safe: copy uses 학습 streak / 카드 review 일수 verbiage only.
 * No clinical metrics, no recommendation verbs.
 */

import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { useSrCardsStore } from '@/stores/srCards';
import { StreakDetailModal } from './StreakDetailModal';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function flameEmoji(current: number): string {
  if (current >= 30) return '🔥🔥🔥';
  if (current >= 7) return '🔥🔥';
  return '🔥';
}

function freezeIcons(tokens: number): string {
  if (tokens <= 0) return '';
  if (tokens === 1) return '❄️';
  return '❄️❄️';
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface StreakWidgetProps {
  /** compact = smaller row for home tab (when streak > 0) */
  compact?: boolean;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function StreakWidget({ compact = false }: StreakWidgetProps) {
  const streakInfo = useSrCardsStore((s) => s.streakInfo);
  const info = streakInfo();

  const [modalVisible, setModalVisible] = useState(false);

  const flame = flameEmoji(info.current);
  const freeze = freezeIcons(info.freezeTokens);

  // Streak background modifier for 30+ days
  const bg30Plus =
    info.current >= 30
      ? 'bg-amber-50 border-amber-200'
      : 'bg-white border-bg-tertiary';

  if (compact) {
    // Compact variant: single-line pill for home tab
    if (info.current === 0) return null;

    return (
      <>
        <Pressable
          onPress={() => setModalVisible(true)}
          className="flex-row items-center bg-white border border-bg-tertiary rounded-full px-3 py-1.5 active:opacity-80"
          accessibilityRole="button"
          accessibilityLabel={`학습 streak ${info.current}일. 탭하면 자세히 보기`}
        >
          <Text className="text-sm mr-1">{flame}</Text>
          <Text className="text-fg-primary text-xs font-extrabold tabular-nums">
            {info.current}일
          </Text>
          {freeze ? (
            <Text className="text-xs ml-1.5">{freeze}</Text>
          ) : null}
        </Pressable>

        <StreakDetailModal
          visible={modalVisible}
          onClose={() => setModalVisible(false)}
        />
      </>
    );
  }

  // Full variant: 64dp height card row for Learn tab
  return (
    <>
      <Pressable
        onPress={() => setModalVisible(true)}
        className={`mx-5 my-3 border rounded-2xl px-4 h-16 flex-row items-center active:opacity-80 ${bg30Plus}`}
        accessibilityRole="button"
        accessibilityLabel={
          info.current === 0
            ? '학습 streak 없음. 탭하면 자세히 보기'
            : `학습 streak ${info.current}일. 탭하면 자세히 보기`
        }
      >
        {/* Flame + count */}
        <Text className="text-2xl mr-2">{info.current === 0 ? '🔥' : flame}</Text>
        <View className="flex-1">
          {info.current === 0 ? (
            <Text className="text-fg-primary text-sm font-extrabold">
              0일 — 다시 시작!
            </Text>
          ) : (
            <Text className="text-fg-primary text-sm font-extrabold">
              {info.current}일 학습 streak
            </Text>
          )}
          <Text className="text-fg-tertiary text-xs mt-0.5">
            {info.current === 0
              ? '오늘 카드 1개부터 시작해요'
              : `최장 ${info.longest}일`}
          </Text>
        </View>

        {/* Freeze tokens */}
        {freeze ? (
          <View className="items-center">
            <Text className="text-base">{freeze}</Text>
            <Text className="text-fg-tertiary text-2xs">freeze</Text>
          </View>
        ) : null}
      </Pressable>

      <StreakDetailModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
      />
    </>
  );
}
