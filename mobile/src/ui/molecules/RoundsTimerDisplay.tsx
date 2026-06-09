/**
 * Round 183 — Feature 3: RoundsTimerDisplay molecule
 *
 * Floating compact timer for the rounds index screen.
 * Positioned top-right of the patient list.
 *
 * Compact state: elapsed MM:SS + pace color dot.
 * Expanded state (tap to open): target info + pause/resume button.
 * Auto-collapses after 3s of inactivity in expanded state.
 *
 * Pace colors:
 *   green  — on-pace (ratio >= 1.0)
 *   amber  — slightly behind (0.7–1.0)
 *   red    — behind pace (< 0.7)
 *
 * F250: all display strings are informational.
 * A11Y: accessibilityRole="button" with descriptive labels.
 */

import { useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Fonts } from '@/../constants/theme';
import { t } from '@/i18n/strings';
import {
  formatElapsedMs,
  type PaceStatus,
  useRoundsTimerStore,
} from '@/stores/roundsTimer';
import { useSettingsStore } from '@/stores/settings';

// ---------------------------------------------------------------------------
// Pace color map
// ---------------------------------------------------------------------------

const PACE_COLORS: Record<PaceStatus, { dot: string; bg: string; text: string }> = {
  green: { dot: '#10B981', bg: '#ECFDF5', text: '#065F46' },
  amber: { dot: '#F59E0B', bg: '#FFFBEB', text: '#92400E' },
  red:   { dot: '#EF4444', bg: '#FEF2F2', text: '#991B1B' },
  idle:  { dot: '#9CA3AF', bg: '#F9FAFB', text: '#6B7280' },
};

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface RoundsTimerDisplayProps {
  /** Number of patients marked done — used for pace calculation */
  patientsCompleted: number;
  /** Total patients in session — used for target display */
  totalPatients: number;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function RoundsTimerDisplay({ patientsCompleted, totalPatients }: RoundsTimerDisplayProps) {
  const lang = useSettingsStore((s) => s.lang);
  const getElapsedMs = useRoundsTimerStore((s) => s.getElapsedMs);
  const getPaceStatus = useRoundsTimerStore((s) => s.getPaceStatus);
  const isPaused = useRoundsTimerStore((s) => s.isPaused);
  const sessionId = useRoundsTimerStore((s) => s.sessionId);
  const targetMinPerPatient = useRoundsTimerStore((s) => s.targetMinPerPatient);
  const pause = useRoundsTimerStore((s) => s.pause);
  const resume = useRoundsTimerStore((s) => s.resume);

  const [expanded, setExpanded] = useState(false);
  const [displayMs, setDisplayMs] = useState(0);
  const collapseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Tick the clock every second
  useEffect(() => {
    const interval = setInterval(() => {
      setDisplayMs(getElapsedMs());
    }, 1000);
    setDisplayMs(getElapsedMs());
    return () => clearInterval(interval);
  }, [getElapsedMs]);

  // Auto-collapse after 3s
  useEffect(() => {
    if (expanded) {
      collapseTimer.current = setTimeout(() => setExpanded(false), 3000);
    } else {
      if (collapseTimer.current) clearTimeout(collapseTimer.current);
    }
    return () => {
      if (collapseTimer.current) clearTimeout(collapseTimer.current);
    };
  }, [expanded]);

  if (!sessionId) return null;

  const paceStatus = getPaceStatus(patientsCompleted);
  const { dot, bg, text } = PACE_COLORS[paceStatus];
  const elapsed = formatElapsedMs(displayMs);
  const progressPct = totalPatients > 0
    ? Math.min(100, (patientsCompleted / totalPatients) * 100)
    : 0;

  function handleToggleExpand() {
    setExpanded((prev) => !prev);
  }

  function handlePauseResume() {
    if (isPaused) {
      resume();
    } else {
      pause();
    }
    // Reset collapse timer on interaction
    if (collapseTimer.current) clearTimeout(collapseTimer.current);
    collapseTimer.current = setTimeout(() => setExpanded(false), 3000);
  }

  return (
    <View
      style={{
        position: 'absolute',
        top: 12,
        right: 16,
        zIndex: 100,
      }}
      pointerEvents="box-none"
    >
      {/* Compact pill — always visible */}
      <Pressable
        onPress={handleToggleExpand}
        accessibilityRole="button"
        accessibilityLabel={t(lang, 'roundstimer.a11y.pill')
          .replace('{elapsed}', elapsed)
          .replace('{paused}', isPaused ? t(lang, 'roundstimer.a11y.pausedSuffix') : '')}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 6,
          paddingHorizontal: 10,
          paddingVertical: 6,
          borderRadius: 9999,
          backgroundColor: bg,
          shadowColor: '#000',
          shadowOpacity: 0.1,
          shadowRadius: 4,
          shadowOffset: { width: 0, height: 2 },
          elevation: 3,
        }}
      >
        {/* Pace dot */}
        <View
          style={{
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: isPaused ? '#9CA3AF' : dot,
          }}
        />
        {/* Elapsed time */}
        <Text
          style={{
            fontFamily: Fonts.monoSemiBold,
            fontSize: 13,
            color: text,
            fontVariant: ['tabular-nums'],
          } as never}
        >
          {elapsed}
        </Text>
        {isPaused ? (
          <Text
            style={{
              fontFamily: Fonts.sansMedium,
              fontSize: 10,
              color: '#9CA3AF',
            }}
          >
            {t(lang, 'roundstimer.label.paused')}
          </Text>
        ) : null}
      </Pressable>

      {/* Expanded panel */}
      {expanded ? (
        <View
          style={{
            marginTop: 6,
            backgroundColor: '#FFFFFF',
            borderRadius: 14,
            padding: 14,
            shadowColor: '#000',
            shadowOpacity: 0.12,
            shadowRadius: 8,
            shadowOffset: { width: 0, height: 4 },
            elevation: 6,
            minWidth: 180,
          }}
        >
          <Text
            style={{
              fontFamily: Fonts.sansMedium,
              fontSize: 11,
              color: '#6B7280',
              marginBottom: 8,
            }}
          >
            {t(lang, 'roundstimer.target')
              .replace('{min}', String(targetMinPerPatient))
              .replace('{total}', String(totalPatients))}
          </Text>

          {/* Pace progress bar */}
          <View
            style={{
              height: 4,
              borderRadius: 9999,
              backgroundColor: '#F3F4F6',
              marginBottom: 12,
              overflow: 'hidden',
            }}
          >
            <View
              style={{
                height: 4,
                borderRadius: 9999,
                backgroundColor: dot,
                width: `${progressPct}%`,
              }}
            />
          </View>

          {/* Pause/resume button */}
          <Pressable
            onPress={handlePauseResume}
            accessibilityRole="button"
            accessibilityLabel={t(lang, isPaused ? 'roundstimer.a11y.resume' : 'roundstimer.a11y.pause')}
            style={{
              paddingVertical: 8,
              borderRadius: 8,
              backgroundColor: '#F3F4F6',
              alignItems: 'center',
            }}
          >
            <Text
              style={{
                fontFamily: Fonts.sansSemiBold,
                fontSize: 13,
                color: '#374151',
              }}
            >
              {t(lang, isPaused ? 'roundstimer.btn.resume' : 'roundstimer.btn.pause')}
            </Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}
