/**
 * F340 — BookmarkButton
 *
 * A reusable star-shaped bookmark toggle.
 *
 * Props:
 *   targetType  – one of: 'card' | 'score' | 'calc' | 'insurance' | 'guideline' | 'note' | 'checklist'
 *   targetId    – the content item's own ID
 *   titleSnapshot    – optional; cached for offline list rendering
 *   categorySnapshot – optional; cached for offline list rendering
 *   size        – 'sm' (18px) | 'md' (22px, default)
 *
 * DS01 migration:
 *   Active state:  filled token-warning star (maps to --color-warning ≈ amber)
 *   Inactive:      outlined token-text-disabled star (maps to --color-text-disabled ≈ gray)
 *   Hex literals (#F59E0B, #8B95A1) kept for lucide color prop (not Tailwind),
 *   but now documented as token-warning and token-text-disabled respectively.
 *
 * On press:
 *   1. Haptic feedback (impactAsync Light)
 *   2. Animated scale bounce via react-native-reanimated
 *   3. toggleV2() on the bookmarks store
 */

import * as Haptics from 'expo-haptics';
import { Star } from 'lucide-react-native';
import { useCallback } from 'react';
import { Pressable } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import type { BookmarkTargetType } from '@/stores/bookmarks';
import { useBookmarksStore } from '@/stores/bookmarks';
import { useToast } from '@/ui/atoms/Toast';

interface BookmarkButtonProps {
  targetType: BookmarkTargetType;
  targetId: string;
  titleSnapshot?: string;
  categorySnapshot?: string;
  size?: 'sm' | 'md';
}

const SIZE_PX = { sm: 18, md: 22 } as const;
const HIT_SLOP = { top: 8, bottom: 8, left: 8, right: 8 };

/**
 * DS01 token colors for lucide icon (string color prop, not Tailwind class).
 * ACTIVE   → --color-warning  ≈ oklch(0.75 0.15 70) ≈ #F59E0B amber
 * INACTIVE → --color-text-disabled ≈ oklch(0.75 0.01 250) ≈ #8B95A1 gray
 * These hex values are the closest sRGB approximation to the OKLCH tokens.
 */
const STAR_COLOR_ACTIVE = '#F59E0B';    // token: --color-warning
const STAR_COLOR_INACTIVE = '#8B95A1'; // token: --color-text-disabled

export function BookmarkButton({
  targetType,
  targetId,
  titleSnapshot,
  categorySnapshot,
  size = 'md',
}: BookmarkButtonProps) {
  const px = SIZE_PX[size];

  const isActive = useBookmarksStore((s) => s.isBookmarkedV2(targetType, targetId));
  const toggleV2 = useBookmarksStore((s) => s.toggleV2);
  const { show: showToast } = useToast();

  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = useCallback(() => {
    // Haptic — R188 Tier-1 #2
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {
      // Ignore haptic errors on web/simulator
    });

    // Scale tick animation: 1 → 1.35 → 1 (80ms total)
    scale.value = withSequence(
      withTiming(1.35, { duration: 70 }),
      withTiming(1, { duration: 80 }),
    );

    // Toggle first, then toast with new state (isActive is the OLD state here)
    toggleV2({ targetType, targetId, titleSnapshot, categorySnapshot });
    showToast(isActive ? '즐겨찾기에서 빠졌어요' : '즐겨찾기에 저장됐어요');
  }, [targetType, targetId, titleSnapshot, categorySnapshot, toggleV2, scale, isActive, showToast]);

  return (
    <Pressable
      onPress={handlePress}
      hitSlop={HIT_SLOP}
      accessibilityRole="button"
      accessibilityLabel={isActive ? '즐겨찾기 제거' : '즐겨찾기 추가'}
      accessibilityState={{ selected: isActive }}
      className="p-2.5 active:opacity-70"
    >
      <Animated.View style={animatedStyle}>
        <Star
          size={px}
          color={isActive ? STAR_COLOR_ACTIVE : STAR_COLOR_INACTIVE}
          fill={isActive ? STAR_COLOR_ACTIVE : 'transparent'}
          strokeWidth={isActive ? 0 : 2}
        />
      </Animated.View>
    </Pressable>
  );
}
