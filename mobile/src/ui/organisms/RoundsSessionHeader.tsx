/**
 * Round 121 — Rounds Mode: RoundsSessionHeader organism (full redesign)
 *
 * Matches design handoff: RoundsScreen.jsx (178 lines).
 * Brand-700 (#084848) full-bleed header with:
 *   - Top row: back-chevron pill | "회진 모드" eyebrow | "종료" pill
 *   - Middle: large ward title (800 22px) + privacy subtitle
 *   - Bottom: 4px progress bar + "{done}/{total} · {pct}%" tabular-nums
 *
 * Safe-area padding is handled by the caller (SafeAreaView edges={['top']}).
 * The header itself uses paddingHorizontal + paddingVertical only.
 *
 * Timer removed from this component — replaced by progress bar.
 * Elapsed is still derived for a11y label.
 *
 * F250 compliant — "종료" is a session status action, not a clinical action.
 * A11Y: accessibilityRole="header", labels on all interactive elements.
 */

import { ChevronLeft } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { Alert, Platform, Pressable, Text, View } from 'react-native';

import { Fonts } from '@/constants/theme';
import { elapsedLabel } from '@/features/rounds/lifecycle';
import type { RoundsSession } from '@/features/rounds/types';
import { t } from '@/i18n/strings';
import { useSettingsStore } from '@/stores/settings';

// ---------------------------------------------------------------------------
// Design tokens
// ---------------------------------------------------------------------------

/** brand-700 — primary trust surface */
const BRAND_700 = '#084848';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface RoundsSessionHeaderProps {
  session: RoundsSession;
  /** Total patients in the session for the progress bar. */
  totalPatients: number;
  /** Count of patients considered "done" — drives the progress bar. */
  donePatients: number;
  /** Called when the user confirms session end. */
  onEndSession: () => void;
  /** Called when back chevron is pressed. Defaults to router.back() behavior
   *  — caller should supply router.back or navigate-up logic. */
  onBack?: () => void;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function RoundsSessionHeader({
  session,
  totalPatients,
  donePatients,
  onEndSession,
  onBack,
}: RoundsSessionHeaderProps) {
  const lang = useSettingsStore((s) => s.lang);
  const [now, setNow] = useState(Date.now());
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Tick every 30s for elapsed a11y label only
  useEffect(() => {
    intervalRef.current = setInterval(() => setNow(Date.now()), 30_000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const elapsed = elapsedLabel(session, now);

  // Progress bar values
  const total = totalPatients;
  const done  = Math.min(donePatients, total);
  const pct   = total > 0 ? Math.round((done / total) * 100) : 0;
  const progressFraction = total > 0 ? done / total : 0;

  // Ward label from departmentCode (DATA), fallback to generic chrome label
  const ward = session.departmentCode
    ? t(lang, 'roundsheader.wardSuffix').replace('{dept}', session.departmentCode.toUpperCase())
    : t(lang, 'roundsheader.wardGeneric');

  const titleLabel = t(lang, 'roundsheader.title').replace('{ward}', ward);

  /**
   * Round 155 — 종료 버튼 web fallback.
   *
   * 사용자 보고: "종료 버튼도 안 먹느다".
   * 원인: React Native Web 의 Alert.alert 는 multi-button 미지원. destructive
   *       콜백이 영영 호출되지 않아 onEndSession() 미발화 → 종료가 안 됨.
   * R150 의 confirmDelete / handleRemoveFollowup fix 와 동일 패턴.
   */
  function confirmEnd() {
    if (Platform.OS === 'web') {
      // eslint-disable-next-line no-alert
      const ok = typeof window !== 'undefined' && window.confirm(t(lang, 'roundsheader.confirmBody'));
      if (ok) onEndSession();
      return;
    }
    Alert.alert(
      t(lang, 'roundsheader.confirmTitle'),
      t(lang, 'roundsheader.confirmBody'),
      [
        { text: t(lang, 'roundsheader.confirmCancel'), style: 'cancel' },
        {
          text: t(lang, 'roundsheader.confirmEnd'),
          style: 'destructive',
          onPress: async () => {
            try {
              await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            } catch {}
            onEndSession();
          },
        },
      ],
    );
  }

  return (
    <View
      style={{ backgroundColor: BRAND_700, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 18 }}
      accessibilityLabel={t(lang, 'roundsheader.a11yHeader')
        .replace('{ward}', ward)
        .replace('{elapsed}', elapsed)
        .replace('{done}', String(done))
        .replace('{total}', String(total))}
      accessibilityRole="header"
    >
      {/* Top row: back | eyebrow | spacer | 종료 */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        {/* Back chevron pill */}
        <Pressable
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel={t(lang, 'roundsheader.a11yBack')}
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            backgroundColor: 'rgba(255,255,255,0.15)',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <ChevronLeft size={22} color="#fff" strokeWidth={2.2} />
        </Pressable>

        {/* Eyebrow */}
        <Text
          style={{
            fontFamily: Fonts.displayExtraBold,
            fontSize: 11,
            letterSpacing: 2.0,
            textTransform: 'uppercase',
            color: 'rgba(255,255,255,0.7)',
          }}
          accessibilityElementsHidden
        >
          {t(lang, 'roundsheader.eyebrow')}
        </Text>

        {/* Spacer */}
        <View style={{ flex: 1 }} />

        {/* 종료 pill */}
        <Pressable
          onPress={confirmEnd}
          accessibilityRole="button"
          accessibilityLabel={t(lang, 'roundsheader.a11yEnd')}
          style={{
            paddingHorizontal: 12,
            height: 36,
            borderRadius: 10,
            backgroundColor: 'rgba(255,255,255,0.15)',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text
            style={{
              fontFamily: Fonts.displayBold,
              fontSize: 12,
              color: '#fff',
            }}
          >
            {t(lang, 'roundsheader.endShort')}
          </Text>
        </Pressable>
      </View>

      {/* Title row */}
      <Text
        style={{
          fontFamily: Fonts.displayExtraBold,
          fontSize: 22,
          letterSpacing: -0.55,
          color: '#fff',
          marginTop: 14,
        }}
        numberOfLines={1}
        accessibilityRole="text"
      >
        {titleLabel}
      </Text>

      {/* Privacy subtitle */}
      <Text
        style={{
          fontFamily: Fonts.sansMedium,
          fontSize: 12,
          color: 'rgba(255,255,255,0.8)',
          marginTop: 4,
        }}
        accessibilityElementsHidden
      >
        {t(lang, 'roundsheader.privacySubtitle')}
      </Text>

      {/* Progress bar row */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          marginTop: 14,
        }}
        accessibilityLabel={t(lang, 'roundsheader.a11yProgress')
          .replace('{done}', String(done))
          .replace('{total}', String(total))
          .replace('{pct}', String(pct))}
      >
        {/* Track */}
        <View
          style={{
            flex: 1,
            height: 4,
            borderRadius: 9999,
            backgroundColor: 'rgba(255,255,255,0.18)',
            overflow: 'hidden',
          }}
        >
          {/* Fill */}
          <View
            style={{
              width: `${progressFraction * 100}%`,
              height: '100%',
              backgroundColor: '#fff',
            }}
          />
        </View>

        {/* Count label */}
        <Text
          style={{
            fontFamily: Fonts.monoSemiBold,
            fontSize: 13,
            color: '#fff',
            fontVariant: ['tabular-nums'],
          }}
        >
          {done}/{total} · {pct}%
        </Text>
      </View>
    </View>
  );
}
