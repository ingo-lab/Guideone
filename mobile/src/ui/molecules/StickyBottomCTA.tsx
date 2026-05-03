// Server boundary: CLIENT (interactive — useSafeAreaInsets)
/**
 * StickyBottomCTA — Toss/배민 pattern.
 *
 * Always-visible full-width primary CTA at the bottom of the screen.
 * Handles safe-area insets. Shows "교육·참고용" disclaimer below the button.
 *
 * Usage:
 *   <StickyBottomCTA
 *     label="공식 페이지 열기"
 *     icon={ExternalLink}
 *     onPress={handleOpen}
 *   />
 *
 * The parent ScrollView must have `contentContainerClassName="pb-36"` (or
 * similar) so content is not hidden behind the sticky bar.
 */

import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface StickyBottomCTAProps {
  label: string;
  /** Lucide icon component. */
  icon?: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  onPress: () => void;
  /** Disable the button (e.g. while loading). */
  disabled?: boolean;
  /** Override disclaimer text. Defaults to the standard F120 copy. */
  disclaimer?: string;
  /** Additional accessible label. */
  accessibilityLabel?: string;
}

export function StickyBottomCTA({
  label,
  icon: Icon,
  onPress,
  disabled = false,
  disclaimer = '교육·참고용 · 진료 판단은 의료진의 책임입니다',
  accessibilityLabel,
}: StickyBottomCTAProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={{ paddingBottom: Math.max(insets.bottom, 16) }}
      className="absolute bottom-0 left-0 right-0 bg-white/97 border-t border-bg-tertiary px-5 pt-3"
    >
      <Pressable
        onPress={onPress}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityState={{ disabled }}
        style={{ minHeight: 52 }}
        className={`rounded-2xl flex-row items-center justify-center gap-2.5 ${
          disabled
            ? 'bg-bg-tertiary opacity-60'
            : 'bg-accent-500 active:opacity-90 shadow-sm'
        }`}
      >
        {Icon ? <Icon size={18} color="#FFFFFF" strokeWidth={2.4} /> : null}
        <Text className="text-white text-base font-extrabold">{label}</Text>
      </Pressable>

      <Text className="text-fg-tertiary text-2xs text-center mt-2 leading-4">
        {disclaimer}
      </Text>
    </View>
  );
}
