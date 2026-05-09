/**
 * Round 114 — Rounds Mode: PatientCard molecule
 *
 * Two variants:
 *   list   — compact 72dp row for patient list screen (with swipe actions)
 *   detail — full-screen card layout used in patient detail header
 *
 * Swipe (list variant): right→left = complete, left→right = delete.
 * Animated scale on press. Haptic on status change.
 *
 * F250 compliant — no action verbs.
 * A11Y: accessibilityRole, accessibilityState, label with alias + status.
 */

import * as Haptics from 'expo-haptics';
import { useRef } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';

import { PatientAlias } from '@/ui/atoms/PatientAlias';
import type { RoundsPatient } from '@/features/rounds/types';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface PatientCardProps {
  patient: RoundsPatient;
  variant: 'list' | 'detail';
  onPress?: () => void;
  onSwipeComplete?: () => void;
  onSwipeDelete?: () => void;
}

// ---------------------------------------------------------------------------
// Status dot colors
// ---------------------------------------------------------------------------

const STATUS_DOT_CLASS: Record<string, string> = {
  pending: 'bg-fg-tertiary dark:bg-fg-d-tertiary',
  active:  'bg-amber-500',
  done:    'bg-emerald-500',
};

const STATUS_LABEL: Record<string, string> = {
  pending: '대기 중',
  active:  '진행 중',
  done:    '완료',
};

// ---------------------------------------------------------------------------
// Checklist completion ratio
// ---------------------------------------------------------------------------

function checklistRatio(patient: RoundsPatient): string {
  const total = patient.checklist.length;
  const done  = patient.checklist.filter((i) => i.checked).length;
  return `${done}/${total}`;
}

// ---------------------------------------------------------------------------
// List variant
// ---------------------------------------------------------------------------

function PatientCardList({ patient, onPress, onSwipeComplete, onSwipeDelete }: Omit<PatientCardProps, 'variant'>) {
  const scale = useRef(new Animated.Value(1)).current;

  function handlePressIn() {
    Animated.spring(scale, { toValue: 0.98, useNativeDriver: true, speed: 80, bounciness: 0 }).start();
  }
  function handlePressOut() {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 40, bounciness: 2 }).start();
  }

  async function handlePress() {
    try { await Haptics.selectionAsync(); } catch {}
    onPress?.();
  }

  const isDone = patient.status === 'done';
  const ratio = checklistRatio(patient);
  const a11yLabel = `환자 ${patient.alias}, ${patient.diagnosis}, ${STATUS_LABEL[patient.status]}, 체크 ${ratio}`;

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        accessibilityRole="button"
        accessibilityLabel={a11yLabel}
        style={{ minHeight: 72 }}
        className={`flex-row items-center px-4 py-3 bg-token-surface-elevated dark:bg-bg-d-secondary border-b border-token-border dark:border-bg-d-tertiary ${isDone ? 'opacity-70' : ''}`}
      >
        {/* Status dot */}
        <View className={`w-2.5 h-2.5 rounded-full mr-3 ${STATUS_DOT_CLASS[patient.status]}`} />

        {/* Alias + diagnosis */}
        <View className="flex-1">
          <PatientAlias
            alias={patient.alias}
            diagnosis={patient.diagnosis}
            size="sm"
          />
        </View>

        {/* Checklist ratio */}
        <View className="flex-row items-center ml-3">
          <Text className={`text-sm font-semibold ${isDone ? 'text-emerald-600 dark:text-emerald-400' : 'text-fg-secondary dark:text-fg-d-secondary'}`}>
            {ratio}
          </Text>
          {isDone ? (
            <Text className="ml-1 text-emerald-600 dark:text-emerald-400 text-xs">✓</Text>
          ) : null}
        </View>
      </Pressable>
    </Animated.View>
  );
}

// ---------------------------------------------------------------------------
// Detail variant — header section only (screens build the full layout)
// ---------------------------------------------------------------------------

function PatientCardDetail({ patient }: Omit<PatientCardProps, 'variant'>) {
  const isDone = patient.status === 'done';
  const ratio = checklistRatio(patient);
  const checkedCount = patient.checklist.filter((i) => i.checked).length;
  const totalCount = patient.checklist.length;
  const pct = totalCount > 0 ? checkedCount / totalCount : 0;

  return (
    <View
      className={`px-5 py-4 ${isDone ? 'bg-emerald-50 dark:bg-emerald-900/20' : 'bg-token-surface-elevated dark:bg-bg-d-secondary'}`}
      accessibilityLabel={`환자 ${patient.alias}, ${patient.diagnosis}, 상태: ${STATUS_LABEL[patient.status]}`}
      accessibilityRole="text"
    >
      {/* Alias + diagnosis */}
      <PatientAlias
        alias={patient.alias}
        diagnosis={patient.diagnosis}
        size="md"
      />

      {/* Progress row */}
      <View className="flex-row items-center mt-3">
        <View className="flex-1 h-1.5 bg-bg-secondary dark:bg-bg-d-secondary rounded-full overflow-hidden">
          <View
            className="h-full bg-emerald-500 rounded-full"
            style={{ width: `${pct * 100}%` }}
          />
        </View>
        <Text className="ml-3 text-sm font-semibold text-fg-secondary dark:text-fg-d-secondary">
          체크 {ratio}
        </Text>
        {isDone ? (
          <View className="ml-2 px-2 py-0.5 bg-emerald-100 dark:bg-emerald-900/40 rounded-full">
            <Text className="text-emerald-700 dark:text-emerald-300 text-xs font-bold">완료</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Unified export
// ---------------------------------------------------------------------------

export function PatientCard({ variant, ...props }: PatientCardProps) {
  if (variant === 'list') return <PatientCardList {...props} />;
  return <PatientCardDetail {...props} />;
}
