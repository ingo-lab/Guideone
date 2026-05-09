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

import { useSrCardsStore } from '@/stores/srCards';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function motivationalMessage(current: number): string {
  if (current === 0) return '오늘 첫 카드 1개부터 시작해요';
  if (current < 7) {
    const remaining = 7 - current;
    return `꾸준히 쌓는 중! 7일까지 ${remaining}일`;
  }
  if (current < 30) {
    const remaining = 30 - current;
    return `학습 streak 일주일 넘었어요! 한 달 도전 ${remaining}일`;
  }
  return `${current}일 — 진짜 대단해요`;
}

function flameHeader(current: number): string {
  if (current >= 30) return '🔥🔥🔥';
  if (current >= 7) return '🔥🔥';
  if (current > 0) return '🔥';
  return '—';
}

function freezeLabel(tokens: number): string {
  if (tokens === 0) return '없음';
  if (tokens === 1) return '❄️ 1개';
  return '❄️❄️ 2개';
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
function dateLabel(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return `${d.getMonth() + 1}월 ${d.getDate()}일`;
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
        'Freeze 사용',
        `${dateLabel(dateStr)} freeze 토큰 사용 완료.\n학습 streak 이 유지됩니다.`,
        [{ text: '확인' }],
      );
    } else {
      Alert.alert('Freeze 사용 불가', '해당 날짜에는 freeze 를 사용할 수 없습니다.', [
        { text: '확인' },
      ]);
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
        accessibilityLabel="모달 닫기"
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
                오늘의 학습 streak
              </Text>

              {/* Big flame + number */}
              <View className="items-center mb-6">
                <Text className="text-6xl mb-2">{flameHeader(info.current)}</Text>
                <View className="flex-row items-end">
                  <Text className="text-fg-primary text-6xl font-extrabold tabular-nums leading-none">
                    {info.current}
                  </Text>
                  <Text className="text-fg-secondary text-2xl font-bold mb-1 ml-1">일</Text>
                </View>
                <Text className="text-fg-secondary text-sm text-center mt-3 leading-5">
                  {motivationalMessage(info.current)}
                </Text>
              </View>

              {/* Stats row */}
              <View className="bg-bg-secondary rounded-2xl p-4 flex-row mb-6">
                <View className="flex-1 items-center">
                  <Text className="text-fg-primary text-xl font-extrabold tabular-nums">
                    {info.longest}일
                  </Text>
                  <Text className="text-fg-tertiary text-xs mt-1">최장 학습 streak</Text>
                </View>
                <View className="w-px bg-bg-tertiary" />
                <View className="flex-1 items-center">
                  <Text className="text-fg-primary text-xl font-extrabold">
                    {freezeLabel(info.freezeTokens)}
                  </Text>
                  <Text className="text-fg-tertiary text-xs mt-1">보유 freeze</Text>
                </View>
              </View>

              {/* Freeze usage section */}
              {info.freezeTokens > 0 ? (
                <View className="mb-6">
                  <Text className="text-fg-primary text-sm font-extrabold mb-1">
                    Freeze 사용
                  </Text>
                  <Text className="text-fg-tertiary text-xs mb-3 leading-4">
                    최근 3일 중 하루를 선택해 freeze 토큰을 사용하면 학습 streak 이 유지됩니다.
                  </Text>
                  {missedDates.map((dateStr) => (
                    <Pressable
                      key={dateStr}
                      onPress={() => handleFreezeApply(dateStr)}
                      disabled={applying}
                      className="bg-white border border-bg-tertiary rounded-xl px-4 py-3 mb-2 flex-row items-center active:bg-bg-secondary"
                      accessibilityRole="button"
                      accessibilityLabel={`${dateLabel(dateStr)} freeze 사용`}
                    >
                      <Text className="text-base mr-2">❄️</Text>
                      <Text className="text-fg-primary text-sm font-bold flex-1">
                        {dateLabel(dateStr)} freeze 사용
                      </Text>
                      <Text className="text-fg-tertiary text-xs">토큰 1개</Text>
                    </Pressable>
                  ))}
                </View>
              ) : (
                <View className="mb-6 bg-bg-secondary rounded-xl px-4 py-3">
                  <Text className="text-fg-tertiary text-xs leading-4">
                    freeze 토큰이 없어요. 매주 일요일 자동으로 +1 지급됩니다 (최대 2개).
                  </Text>
                </View>
              )}

              {/* Info note */}
              <View className="bg-accent-50 border border-accent-100 rounded-xl px-4 py-3">
                <Text className="text-accent-700 text-xs leading-4">
                  매일 SR 카드를 1개 이상 review 하면 학습 streak 이 쌓입니다.
                  freeze 토큰은 매주 일요일 +1 지급 (최대 2개).
                </Text>
              </View>

              {/* Close button */}
              <Pressable
                onPress={onClose}
                className="mt-5 bg-fg-primary active:opacity-80 rounded-2xl py-4 items-center"
                accessibilityRole="button"
                accessibilityLabel="닫기"
              >
                <Text className="text-white text-base font-extrabold">닫기</Text>
              </Pressable>
            </ScrollView>
          </SafeAreaView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
