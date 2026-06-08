/**
 * EN01 — StreakDetailModal
 *
 * Full-detail overlay shown when user taps the StreakWidget.
 * Shows current streak, longest streak, freeze token count,
 * and a contextual motivational message.
 *
 * Freeze usage: user can retroactively apply a token to a missed day
 * within the last 3 days.
 *
 * SaMD-safe: uses 학습 활동 verbiage only. No clinical metrics.
 */

import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { t } from '@/i18n/strings';
import type { Lang } from '@/stores/settings';
import { useSettingsStore } from '@/stores/settings';
import { useSrCardsStore } from '@/stores/srCards';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function motivationalMessage(lang: Lang, current: number): string {
  if (current === 0) return t(lang, 'streakmodal.motivate.start');
  if (current < 7) {
    const remaining = 7 - current;
    return t(lang, 'streakmodal.motivate.toWeek').replace('{remaining}', String(remaining));
  }
  if (current < 30) {
    const remaining = 30 - current;
    return t(lang, 'streakmodal.motivate.toMonth').replace('{remaining}', String(remaining));
  }
  return t(lang, 'streakmodal.motivate.over').replace('{current}', String(current));
}

function flameHeader(current: number): string {
  if (current >= 30) return '🔥🔥🔥';
  if (current >= 7) return '🔥🔥';
  if (current > 0) return '🔥';
  return '—';
}

function freezeLabel(lang: Lang, tokens: number): string {
  if (tokens === 0) return t(lang, 'streakmodal.freeze.none');
  if (tokens === 1) return t(lang, 'streakmodal.freeze.one');
  return t(lang, 'streakmodal.freeze.two');
}

/** YYYY-MM-DD for a date N days ago */
function daysAgoStr(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Human-readable label for a YYYY-MM-DD string */
function dateLabel(lang: Lang, dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return t(lang, 'streakmodal.dateLabel')
    .replace('{m}', String(d.getMonth() + 1))
    .replace('{d}', String(d.getDate()));
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface StreakDetailModalProps {
  visible: boolean;
  onClose: () => void;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function StreakDetailModal({ visible, onClose }: StreakDetailModalProps) {
  const lang = useSettingsStore((s) => s.lang);
  const streakInfo = useSrCardsStore((s) => s.streakInfo);
  const applyFreezeToken = useSrCardsStore((s) => s.useFreezeToken);

  const info = streakInfo();
  const [applying, setApplying] = useState(false);

  const missedDates = [
    daysAgoStr(1),
    daysAgoStr(2),
    daysAgoStr(3),
  ];

  function handleFreezeApply(dateStr: string) {
    if (info.freezeTokens <= 0) return;

    setApplying(true);
    const result = applyFreezeToken(dateStr);
    setApplying(false);

    if (result.success) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      Alert.alert(
        t(lang, 'streakmodal.alert.usedTitle'),
        t(lang, 'streakmodal.alert.usedBody').replace('{date}', dateLabel(lang, dateStr)),
        [{ text: t(lang, 'streakmodal.alert.confirm') }],
      );
    } else {
      Alert.alert(
        t(lang, 'streakmodal.alert.failTitle'),
        t(lang, 'streakmodal.alert.failBody'),
        [{ text: t(lang, 'streakmodal.alert.confirm') }],
      );
    }
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      {/* Backdrop */}
      <Pressable
        className="flex-1 bg-black/50 justify-end"
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel={t(lang, 'streakmodal.a11yBackdropClose')}
      >
        {/* Sheet — stop propagation so taps inside don't close */}
        <Pressable onPress={(e) => e.stopPropagation()}>
          <SafeAreaView edges={['bottom']} className="bg-white rounded-t-3xl">
            <ScrollView
              contentContainerClassName="px-5 pt-5 pb-8"
              showsVerticalScrollIndicator={false}
            >
              {/* Handle */}
              <View className="w-10 h-1 bg-bg-tertiary rounded-full self-center mb-4" />

              {/* Header */}
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-4">
                {t(lang, 'streakmodal.title')}
              </Text>

              {/* Big flame + number */}
              <View className="items-center mb-6">
                <Text className="text-6xl mb-2">{flameHeader(info.current)}</Text>
                <View className="flex-row items-end">
                  <Text className="text-fg-primary text-6xl font-extrabold tabular-nums leading-none">
                    {info.current}
                  </Text>
                  <Text className="text-fg-secondary text-2xl font-bold mb-1 ml-1">
                    {t(lang, 'streakmodal.dayUnit')}
                  </Text>
                </View>
                <Text className="text-fg-secondary text-sm text-center mt-3 leading-5">
                  {motivationalMessage(lang, info.current)}
                </Text>
              </View>

              {/* Stats row */}
              <View className="bg-bg-secondary rounded-2xl p-4 flex-row mb-6">
                <View className="flex-1 items-center">
                  <Text className="text-fg-primary text-xl font-extrabold tabular-nums">
                    {t(lang, 'streakmodal.stat.longestValue').replace('{n}', String(info.longest))}
                  </Text>
                  <Text className="text-fg-tertiary text-xs mt-1">
                    {t(lang, 'streakmodal.stat.longest')}
                  </Text>
                </View>
                <View className="w-px bg-bg-tertiary" />
                <View className="flex-1 items-center">
                  <Text className="text-fg-primary text-xl font-extrabold">
                    {freezeLabel(lang, info.freezeTokens)}
                  </Text>
                  <Text className="text-fg-tertiary text-xs mt-1">
                    {t(lang, 'streakmodal.stat.freezeHeld')}
                  </Text>
                </View>
              </View>

              {/* Freeze usage section */}
              {info.freezeTokens > 0 ? (
                <View className="mb-6">
                  <Text className="text-fg-primary text-sm font-extrabold mb-1">
                    {t(lang, 'streakmodal.freezeSection.title')}
                  </Text>
                  <Text className="text-fg-tertiary text-xs mb-3 leading-4">
                    {t(lang, 'streakmodal.freezeSection.desc')}
                  </Text>
                  {missedDates.map((dateStr) => {
                    const rowLabel = t(lang, 'streakmodal.freezeSection.rowLabel').replace(
                      '{date}',
                      dateLabel(lang, dateStr),
                    );
                    return (
                      <Pressable
                        key={dateStr}
                        onPress={() => handleFreezeApply(dateStr)}
                        disabled={applying}
                        className="bg-white border border-bg-tertiary rounded-xl px-4 py-3 mb-2 flex-row items-center active:bg-bg-secondary"
                        accessibilityRole="button"
                        accessibilityLabel={rowLabel}
                      >
                        <Text className="text-base mr-2">❄️</Text>
                        <Text className="text-fg-primary text-sm font-bold flex-1">
                          {rowLabel}
                        </Text>
                        <Text className="text-fg-tertiary text-xs">
                          {t(lang, 'streakmodal.freezeSection.tokenOne')}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              ) : (
                <View className="mb-6 bg-bg-secondary rounded-xl px-4 py-3">
                  <Text className="text-fg-tertiary text-xs leading-4">
                    {t(lang, 'streakmodal.freezeEmpty')}
                  </Text>
                </View>
              )}

              {/* Info note */}
              <View className="bg-accent-50 border border-accent-100 rounded-xl px-4 py-3">
                <Text className="text-accent-700 text-xs leading-4">
                  {t(lang, 'streakmodal.infoNote')}
                </Text>
              </View>

              {/* Close button */}
              <Pressable
                onPress={onClose}
                className="mt-5 bg-fg-primary active:opacity-80 rounded-2xl py-4 items-center"
                accessibilityRole="button"
                accessibilityLabel={t(lang, 'streakmodal.a11yClose')}
              >
                <Text className="text-white text-base font-extrabold">
                  {t(lang, 'streakmodal.close')}
                </Text>
              </Pressable>
            </ScrollView>
          </SafeAreaView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
