/**
 * Round 114 — Rounds Mode: RoundsEntryButton atom
 * Round 116 — redesigned per GuideOne Design System (Claude Design handoff).
 *
 * Visual change:
 *   - INACTIVE: white card + 1px bg-tertiary border, brand-50 icon square
 *   - ACTIVE:   brand-600 fill (NOT accent emerald — semantic distinction)
 *               with elevated brand-tinted shadow
 *
 * The previous emerald-500 fill conflicted with the design system rule that
 * brand teal = trust/source attribution and accent emerald = action-available.
 * Rounds Mode is a "session in progress" state → brand teal is correct.
 *
 * Height: 76dp (≥ 44dp HIG min). Radius 18 (--radius-xl).
 * A11Y: accessibilityRole="button", explicit labels.
 * F250 compliant — no action verbs in labels.
 *
 * Source: design-system/HomeScreen.jsx Rounds Mode entry
 */

import * as Haptics from 'expo-haptics';
import { ChevronRight, ClipboardList } from 'lucide-react-native';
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
        style={{
          height: 76,
          marginHorizontal: 20,
          marginTop: 0,
          backgroundColor: '#E6F4F4', // brand-50
          borderRadius: 18,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ActivityIndicator color="#0B5C5C" />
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

  // Active = brand-600 (#0B5C5C) filled, white text + brand-tinted shadow.
  // Inactive = white card with 1px border + subtle shadow.
  const bgColor = isActive ? '#0B5C5C' : '#FFFFFF';
  const borderColor = isActive ? 'transparent' : '#E5E8EB';
  const titleColor = isActive ? '#FFFFFF' : '#191F28';
  const subColor = isActive ? 'rgba(255,255,255,0.78)' : '#4E5968';
  const iconBg = isActive ? 'rgba(255,255,255,0.20)' : '#E6F4F4'; // brand-50
  const iconFg = isActive ? '#FFFFFF' : '#084848'; // brand-700
  const chevronColor = isActive ? 'rgba(255,255,255,0.7)' : '#8B95A1';

  return (
    <Animated.View
      style={{
        transform: [{ scale }],
        marginHorizontal: 20,
        // Brand-tinted shadow when active for clinical "session live" emphasis
        shadowColor: isActive ? '#0F7575' : '#0F1928',
        shadowOpacity: isActive ? 0.25 : 0.05,
        shadowRadius: isActive ? 20 : 3,
        shadowOffset: { width: 0, height: isActive ? 8 : 1 },
        elevation: isActive ? 8 : 1,
      }}
    >
      <Pressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        accessibilityRole="button"
        accessibilityLabel={a11yLabel}
        style={{
          height: 76,
          paddingHorizontal: 18,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          backgroundColor: bgColor,
          borderRadius: 18,
          borderWidth: isActive ? 0 : 1,
          borderColor,
        }}
      >
        <View
          style={{
            width: 42,
            height: 42,
            borderRadius: 12,
            backgroundColor: iconBg,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <ClipboardList size={22} color={iconFg} strokeWidth={2.2} />
        </View>

        <View style={{ flex: 1, minWidth: 0 }}>
          {isActive ? (
            <>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: '#FFFFFF',
                    opacity: 0.9,
                    marginRight: 8,
                  }}
                />
                <Text
                  style={{
                    color: titleColor,
                    fontWeight: '800',
                    fontSize: 15,
                    letterSpacing: -0.15,
                  }}
                  numberOfLines={1}
                >
                  회진 중 · 환자 {patientCount}명
                </Text>
              </View>
              <Text
                style={{
                  color: subColor,
                  fontSize: 12,
                  fontWeight: '500',
                  marginTop: 2,
                }}
                numberOfLines={1}
              >
                {elapsed} · 탭하여 이어가기
              </Text>
            </>
          ) : (
            <>
              <Text
                style={{
                  color: titleColor,
                  fontWeight: '800',
                  fontSize: 15,
                  letterSpacing: -0.15,
                }}
              >
                회진 모드 시작
              </Text>
              <Text
                style={{
                  color: subColor,
                  fontSize: 12,
                  fontWeight: '500',
                  marginTop: 2,
                }}
                numberOfLines={1}
              >
                {yesterdayPatientCount && yesterdayPatientCount > 0
                  ? `환자별 카드·점수·메모 · 어제 ${yesterdayPatientCount}명`
                  : '환자별 카드 · 점수 · 메모 한곳에'}
              </Text>
            </>
          )}
        </View>

        <ChevronRight size={18} color={chevronColor} strokeWidth={2.4} />
      </Pressable>
    </Animated.View>
  );
}
