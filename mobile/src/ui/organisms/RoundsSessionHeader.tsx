/**
 * Round 114 — Rounds Mode: RoundsSessionHeader organism
 *
 * Sticky header shown on all rounds screens (patient list, patient detail).
 * Shows: mode label, department, timer, patient count, end-session button.
 *
 * "종료" button shows confirm dialog before ending.
 * Timer updates every minute via setInterval.
 *
 * F250 compliant — "종료" is a session status action, not a clinical action.
 * A11Y: accessibilityRole, labels on all interactive elements.
 */

import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';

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
      className="flex-row items-center px-4 py-3 bg-emerald-500 dark:bg-emerald-700"
      accessibilityLabel={`회진 중 — ${dept} · ${elapsed}`}
      accessibilityRole="header"
    >
      {/* Left: mode + dept + timer */}
      <View className="flex-1">
        <Text className="text-white font-extrabold text-sm tracking-tight">
          회진 중 · {dept} · {elapsed}
        </Text>
        {patientLabel ? (
          <Text className="text-white/80 text-xs mt-0.5">
            {patientLabel}
          </Text>
        ) : null}
      </View>

      {/* Right: end button */}
      <Pressable
        onPress={confirmEnd}
        accessibilityRole="button"
        accessibilityLabel="회진 종료"
        className="px-3 py-1.5 bg-white/20 active:bg-white/30 rounded-lg"
      >
        <Text className="text-white font-bold text-sm">종료</Text>
      </Pressable>
    </View>
  );
}
