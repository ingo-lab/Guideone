/**
 * Round 114 — Rounds Mode: RoundsEntryButton atom
 *
 * Home screen primary CTA for entering Rounds Mode.
 * Shows different states: inactive (no session), active (session running), loading.
 *
 * Height: 72dp — above 44dp HIG minimum.
 * A11Y: accessibilityRole="button", explicit labels.
 * F250 compliant — no action verbs in labels.
 */

import * as Haptics from 'expo-haptics';
import { ClipboardList } from 'lucide-react-native';
import { useRef } from 'react';
import { ActivityIndicator, Animated, Pressable, Text, View } from 'react-native';

import type { RoundsSession } from '@/features/rounds/types';
import { elapsedLabel } from '@/features/rounds/lifecycle';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface RoundsEntryButtonProps {
  activeSession: RoundsSession | null;
  onStartNew: () => void;
  onResume: (sessionId: string) => void;
  loading?: boolean;
  /** Optional label for yesterday's session count */
  yesterdayPatientCount?: number;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function RoundsEntryButton({
  activeSession,
  onStartNew,
  onResume,
  loading = false,
  yesterdayPatientCount,
}: RoundsEntryButtonProps) {
  const scale = useRef(new Animated.Value(1)).current;

  function handlePressIn() {
    Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 60, bounciness: 0 }).start();
  }

  function handlePressOut() {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 40, bounciness: 4 }).start();
  }

  async function handlePress() {
    try { await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); } catch {}
    if (activeSession) {
      onResume(activeSession.id);
    } else {
      onStartNew();
    }
  }

  if (loading) {
    return (
      <View
        style={{ height: 72 }}
        className="mx-4 mt-4 bg-emerald-100 dark:bg-emerald-900/30 rounded-2xl items-center justify-center"
      >
        <ActivityIndicator color="#10B981" />
      </View>
    );
  }

  const isActive = activeSession !== null;
  const elapsed = isActive ? elapsedLabel(activeSession) : '';
  const patientCount = isActive ? activeSession.patientIds.length : 0;

  const a11yLabel = isActive
    ? `이어가기 버튼, 현재 환자 ${patientCount}명, ${elapsed}`
    : yesterdayPatientCount != null && yesterdayPatientCount > 0
    ? `회진 시작 버튼, 어제 환자 ${yesterdayPatientCount}명`
    : '회진 시작 버튼';

  return (
    <Animated.View style={{ transform: [{ scale }] }} className="mx-4 mt-4">
      <Pressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        accessibilityRole="button"
        accessibilityLabel={a11yLabel}
        style={{ height: 72 }}
        className="bg-emerald-500 active:bg-emerald-600 rounded-2xl flex-row items-center px-5 shadow-md"
      >
        <ClipboardList size={26} color="white" strokeWidth={2} />
        <View className="ml-3 flex-1">
          {isActive ? (
            <>
              <View className="flex-row items-center">
                <View className="w-1.5 h-1.5 rounded-full bg-white mr-2 opacity-90" />
                <Text className="text-white font-extrabold text-lg tracking-tight">
                  회진 중 — 환자 {patientCount}명
                </Text>
              </View>
              <Text className="text-white/80 text-sm mt-0.5">
                {elapsed} · 탭하여 이어가기
              </Text>
            </>
          ) : (
            <>
              <Text className="text-white font-extrabold text-lg tracking-tight">
                회진 시작
              </Text>
              {yesterdayPatientCount != null && yesterdayPatientCount > 0 ? (
                <Text className="text-white/80 text-sm mt-0.5">
                  어제: 환자 {yesterdayPatientCount}명
                </Text>
              ) : (
                <Text className="text-white/80 text-sm mt-0.5">
                  오늘 회진을 시작하세요
                </Text>
              )}
            </>
          )}
        </View>
      </Pressable>
    </Animated.View>
  );
}
