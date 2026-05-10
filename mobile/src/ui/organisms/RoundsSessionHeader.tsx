/**
 * Round 114 — Rounds Mode: RoundsSessionHeader organism
 * Round 116 polish — brand-600 (#0B5C5C) fill per design system.
 *                    Mono font on numeric elapsed / patient count.
 *
 * Sticky header shown on all rounds screens (patient list, patient detail).
 * Shows: mode label, department, timer, patient count, end-session button.
 *
 * "종료" button shows confirm dialog before ending.
 * Timer updates every 30 s for display accuracy without battery impact.
 *
 * F250 compliant — "종료" is a session status action, not a clinical action.
 * A11Y: accessibilityRole, labels on all interactive elements.
 */

import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';

import { Fonts } from '@/constants/theme';
import { elapsedLabel } from '@/features/rounds/lifecycle';
import type { RoundsSession } from '@/features/rounds/types';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface RoundsSessionHeaderProps {
  session: RoundsSession;
  currentPatientIndex?: number;
  totalPatients?: number;
  onEndSession: () => void;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function RoundsSessionHeader({
  session,
  currentPatientIndex,
  totalPatients,
  onEndSession,
}: RoundsSessionHeaderProps) {
  const [now, setNow] = useState(Date.now());
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Tick every 30s for timer display
  useEffect(() => {
    intervalRef.current = setInterval(() => setNow(Date.now()), 30_000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const elapsed = elapsedLabel(session, now);
  const dept = session.departmentCode?.toUpperCase() ?? '회진';

  const patientLabel =
    currentPatientIndex != null && totalPatients != null
      ? `환자 ${currentPatientIndex + 1}/${totalPatients}`
      : totalPatients != null
      ? `환자 ${totalPatients}명`
      : '';

  function confirmEnd() {
    Alert.alert(
      '회진 종료',
      '지금 회진을 종료하시겠습니까?',
      [
        { text: '계속 회진', style: 'cancel' },
        {
          text: '종료',
          style: 'destructive',
          onPress: async () => {
            try { await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning); } catch {}
            onEndSession();
          },
        },
      ],
    );
  }

  return (
    <View
      style={{ backgroundColor: '#0B5C5C' }}
      className="flex-row items-center px-4 py-3"
      accessibilityLabel={`회진 중 — ${dept} · ${elapsed}`}
      accessibilityRole="header"
    >
      {/* Pulse dot */}
      <View className="w-2 h-2 rounded-full bg-white opacity-90 mr-3" />

      {/* Left: mode + dept + timer */}
      <View className="flex-1">
        <View className="flex-row items-center flex-wrap">
          <Text className="text-white font-extrabold text-sm tracking-tight mr-1">
            회진 중 · {dept} ·
          </Text>
          {/* Mono font for numeric elapsed time */}
          <Text
            className="text-white text-sm"
            style={{ fontFamily: Fonts.monoSemiBold }}
          >
            {elapsed}
          </Text>
        </View>
        {patientLabel ? (
          <Text
            className="text-white/80 text-xs mt-0.5"
            style={{ fontFamily: Fonts.monoSemiBold }}
          >
            {patientLabel}
          </Text>
        ) : null}
      </View>

      {/* Right: end button */}
      <Pressable
        onPress={confirmEnd}
        accessibilityRole="button"
        accessibilityLabel="회진 종료"
        className="px-3 py-1.5 active:opacity-70 rounded-lg"
        style={{ backgroundColor: 'rgba(255,255,255,0.18)' }}
      >
        <Text className="text-white font-bold text-sm">종료</Text>
      </Pressable>
    </View>
  );
}
