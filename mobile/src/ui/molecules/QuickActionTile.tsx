/**
 * QuickActionTile — colored-icon tile for home screen 2×2 grid.
 *
 * Per GuideOne Design System (Round 116):
 *   - White card with border (1px bg-tertiary), radius-2xl (16px)
 *   - Colored icon ROUNDED SQUARE (40×40, radius 12) inside the white tile
 *   - Icon background colors are encoded by purpose:
 *     · brand teal (#E6F4F4 bg / #0F7575 fg) — search/diagnostics
 *     · sky blue (#E0F2FE / #0369A1) — guidelines/library
 *     · amber (#FEF3C7 / #B45309) — insurance/dosing
 *     · violet (#EDE9FE / #7C3AED) — community/people
 *     · emerald (#D1FAE5 / #047857) — learning/study
 *   - Label: 13px / 800 / fg-primary
 *   - Press: scale 0.97 spring + Haptics.Light
 *
 * Replaces the old emoji-based 4-tile grid which lacked visual consistency.
 *
 * Source: design-system/HomeScreen.jsx quick-action grid
 */

import * as Haptics from 'expo-haptics';
import type { LucideIcon } from 'lucide-react-native';
import { useRef } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';

import { bg, fg } from '@/theme/tokens';

export type QuickActionVariant = 'brand' | 'sky' | 'amber' | 'violet' | 'emerald' | 'rose';

const VARIANT_COLORS: Record<QuickActionVariant, { bg: string; fg: string }> = {
  brand:   { bg: '#E6F4F4', fg: '#0F7575' }, // brand-50 / brand-500
  sky:     { bg: '#E0F2FE', fg: '#0369A1' },
  amber:   { bg: '#FEF3C7', fg: '#B45309' },
  violet:  { bg: '#EDE9FE', fg: '#7C3AED' },
  emerald: { bg: '#D1FAE5', fg: '#047857' }, // accent-100 / accent-700
  rose:    { bg: '#FFE4E6', fg: '#BE123C' },
};

export interface QuickActionTileProps {
  icon: LucideIcon;
  label: string;
  /** Optional sub-label (≤8 chars) — e.g. "27+ scores" */
  sub?: string;
  variant?: QuickActionVariant;
  onPress: () => void;
  /** Test ID for E2E */
  testID?: string;
}

export function QuickActionTile({
  icon: Icon,
  label,
  sub,
  variant = 'brand',
  onPress,
  testID,
}: QuickActionTileProps) {
  const scale = useRef(new Animated.Value(1)).current;
  const colors = VARIANT_COLORS[variant];

  const handleIn = () => {
    Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 60, bounciness: 0 }).start();
  };
  const handleOut = () => {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 40, bounciness: 4 }).start();
  };
  const handlePress = async () => {
    try { await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch {}
    onPress();
  };

  return (
    <Animated.View style={{ transform: [{ scale }], flex: 1 }}>
      <Pressable
        onPressIn={handleIn}
        onPressOut={handleOut}
        onPress={handlePress}
        accessibilityRole="button"
        accessibilityLabel={sub ? `${label}, ${sub}` : label}
        testID={testID}
        style={({ pressed }) => ({
          // 눌림 시 배경을 secondary 로 wash — scale 스프링 + 햅틱과 함께 layered press 응답.
          backgroundColor: pressed ? bg.secondary : bg.primary,
          borderColor: bg.tertiary,
          borderWidth: 1,
          borderRadius: 16,
          paddingVertical: 14,
          paddingHorizontal: 12,
          alignItems: 'center',
          // shadow-sm equivalent (토큰 색)
          shadowColor: fg.primary,
          shadowOpacity: 0.04,
          shadowRadius: 2,
          shadowOffset: { width: 0, height: 1 },
          elevation: 1,
        })}
      >
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: 12,
            backgroundColor: colors.bg,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 8,
          }}
        >
          <Icon size={20} color={colors.fg} strokeWidth={2.2} />
        </View>
        <Text
          style={{
            fontSize: 13,
            fontWeight: '800',
            color: fg.primary,
            letterSpacing: -0.1,
          }}
          numberOfLines={1}
        >
          {label}
        </Text>
        {sub ? (
          <Text
            style={{
              fontSize: 11,
              fontWeight: '500',
              color: fg.tertiary,
              marginTop: 2,
            }}
            numberOfLines={1}
          >
            {sub}
          </Text>
        ) : null}
      </Pressable>
    </Animated.View>
  );
}
