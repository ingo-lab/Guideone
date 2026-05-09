/**
 * Round 114 — Rounds Mode: RoundsModeBadge atom
 *
 * Shows the active rounds session status in three display variants:
 *   banner — full-width emerald strip on home screen (56dp height)
 *   chip   — compact top-bar chip "회진 중 N명" (28dp)
 *   dot    — 8dp indicator dot for tab bar icon
 *
 * F250 compliant — no action verbs.
 * A11Y: accessibilityRole="button", accessibilityLabel in Korean.
 */

import * as Haptics from 'expo-haptics';
import { ClipboardList } from 'lucide-react-native';
import { useRef } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';

export interface RoundsModeBadgeProps {
  sessionId: string;
  patientCount: number;
  elapsedMinutes: number;
  onPress: () => void;
  variant: 'banner' | 'chip' | 'dot';
}

export function RoundsModeBadge({
  patientCount,
  elapsedMinutes,
  onPress,
  variant,
}: RoundsModeBadgeProps) {
  const scale = useRef(new Animated.Value(1)).current;

  function handlePressIn() {
    Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 60, bounciness: 0 }).start();
  }

  function handlePressOut() {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 40, bounciness: 4 }).start();
  }

  async function handlePress() {
    try { await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch {}
    onPress();
  }

  const elapsedLabel =
    elapsedMinutes < 1
      ? '방금 시작'
      : elapsedMinutes < 60
      ? `${elapsedMinutes}분 경과`
      : `${Math.floor(elapsedMinutes / 60)}시간 ${elapsedMinutes % 60}분 경과`;

  const a11yLabel = `회진 중 — 환자 ${patientCount}명, ${elapsedLabel}. 탭하여 회진 화면으로 이동`;

  if (variant === 'dot') {
    return (
      <View
        className="w-2 h-2 rounded-full bg-emerald-500"
        accessibilityLabel={a11yLabel}
        accessibilityRole="text"
      />
    );
  }

  if (variant === 'chip') {
    return (
      <Animated.View style={{ transform: [{ scale }] }}>
        <Pressable
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          onPress={handlePress}
          accessibilityRole="button"
          accessibilityLabel={a11yLabel}
          className="flex-row items-center bg-emerald-500 active:bg-emerald-600 px-3 py-1 rounded-full"
        >
          {/* Pulse dot */}
          <View className="w-1.5 h-1.5 rounded-full bg-white mr-1.5" />
          <Text className="text-white text-xs font-bold">
            회진 중 {patientCount}명
          </Text>
        </Pressable>
      </Animated.View>
    );
  }

  // banner variant (default)
  return (
    <Animated.View style={{ transform: [{ scale }] }} className="mx-4 mt-2">
      <Pressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        accessibilityRole="button"
        accessibilityLabel={a11yLabel}
        style={{ minHeight: 56 }}
        className="bg-emerald-500 active:bg-emerald-600 rounded-2xl flex-row items-center px-5 shadow-md"
      >
        <ClipboardList size={22} color="white" strokeWidth={2} />
        <View className="ml-3 flex-1">
          <Text className="text-white font-extrabold text-base tracking-tight">
            회진 중 — 환자 {patientCount}명
          </Text>
          <Text className="text-white/80 text-sm mt-0.5">
            {elapsedLabel} · 탭하여 이어가기
          </Text>
        </View>
        {/* Pulse dot */}
        <View className="w-2 h-2 rounded-full bg-white opacity-90" />
      </Pressable>
    </Animated.View>
  );
}
