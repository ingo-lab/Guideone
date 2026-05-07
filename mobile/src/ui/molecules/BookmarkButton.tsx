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
 * Active state: filled gold star (#F59E0B)
 * Inactive:     outlined gray star (#8B95A1)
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

interface BookmarkButtonProps {
  targetType: BookmarkTargetType;
  targetId: string;
  titleSnapshot?: string;
  categorySnapshot?: string;
  size?: 'sm' | 'md';
}

const SIZE_PX = { sm: 18, md: 22 } as const;
const HIT_SLOP = { top: 8, bottom: 8, left: 8, right: 8 };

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

  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = useCallback(() => {
    // Haptic
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {
      // Ignore haptic errors on web/simulator
    });

    // Scale tick animation: 1 → 1.35 → 1 (80ms total)
    scale.value = withSequence(
      withTiming(1.35, { duration: 70 }),
      withTiming(1, { duration: 80 }),
    );

    toggleV2({ targetType, targetId, titleSnapshot, categorySnapshot });
  }, [targetType, targetId, titleSnapshot, categorySnapshot, toggleV2, scale]);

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
          color={isActive ? '#F59E0B' : '#8B95A1'}
          fill={isActive ? '#F59E0B' : 'transparent'}
          strokeWidth={isActive ? 0 : 2}
        />
      </Animated.View>
    </Pressable>
  );
}
