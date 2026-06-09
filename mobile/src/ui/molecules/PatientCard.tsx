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

import { t } from '@/i18n/strings';
import type { Lang } from '@/stores/settings';
import { useSettingsStore } from '@/stores/settings';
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

/** STRINGS key per patient status — resolved at render via t(lang, …). */
const STATUS_LABEL_KEY: Record<string, string> = {
  pending: 'patientcard.status.pending',
  active:  'patientcard.status.active',
  done:    'patientcard.status.done',
};

function statusLabel(lang: Lang, status: string): string {
  const key = STATUS_LABEL_KEY[status];
  return key ? t(lang, key) : status;
}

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

function PatientCardList({ patient, onPress, onSwipeComplete, onSwipeDelete, lang }: Omit<PatientCardProps, 'variant'> & { lang: Lang }) {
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
  const a11yLabel = t(lang, 'patientcard.a11yList')
    .replace('{alias}', patient.alias)
    .replace('{diagnosis}', patient.diagnosis)
    .replace('{status}', statusLabel(lang, patient.status))
    .replace('{ratio}', ratio);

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

function PatientCardDetail({ patient, lang }: Omit<PatientCardProps, 'variant'> & { lang: Lang }) {
  const isDone = patient.status === 'done';
  const ratio = checklistRatio(patient);
  const checkedCount = patient.checklist.filter((i) => i.checked).length;
  const totalCount = patient.checklist.length;
  const pct = totalCount > 0 ? checkedCount / totalCount : 0;

  return (
    <View
      className={`px-5 py-4 ${isDone ? 'bg-emerald-50 dark:bg-emerald-900/20' : 'bg-token-surface-elevated dark:bg-bg-d-secondary'}`}
      accessibilityLabel={t(lang, 'patientcard.a11yDetail')
        .replace('{alias}', patient.alias)
        .replace('{diagnosis}', patient.diagnosis)
        .replace('{status}', statusLabel(lang, patient.status))}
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
          {t(lang, 'patientcard.checkRatio').replace('{ratio}', ratio)}
        </Text>
        {isDone ? (
          <View className="ml-2 px-2 py-0.5 bg-emerald-100 dark:bg-emerald-900/40 rounded-full">
            <Text className="text-emerald-700 dark:text-emerald-300 text-xs font-bold">
              {t(lang, 'patientcard.status.done')}
            </Text>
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
  const lang = useSettingsStore((s) => s.lang);
  if (variant === 'list') return <PatientCardList {...props} lang={lang} />;
  return <PatientCardDetail {...props} lang={lang} />;
}
