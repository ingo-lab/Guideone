/**
 * RS01 — ShareButton atom
 *
 * Reusable share trigger that opens the ShareSheet bottom sheet.
 * Can be placed on any content card in the app.
 *
 * Props:
 *   payload   — SharePayload describing the content to be shared
 *   size      — 'sm' (18px icon, for inline cards) | 'md' (22px, standalone)
 *   variant   — 'icon' (icon only) | 'pill' (icon + "공유" label)
 *   onShare   — optional analytics callback fired after sheet opens
 *   disabled  — suppresses interaction
 *
 * Behaviour:
 *   - Tap → opens ShareSheet (3 options: OS share / clipboard / QR)
 *   - Haptic feedback (impactAsync Light) on tap
 *   - Animated scale bounce (Reanimated) — same rhythm as BookmarkButton
 *   - accessibilityLabel always includes title + "공유"
 *
 * F250: no action verbs in UI text.
 * Design tokens: ICON_COLOR_IDLE maps to --color-text-disabled (#8B95A1).
 */

import * as Haptics from 'expo-haptics';
import { Share2 } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { Pressable, Text } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import type { SharePayload } from '@/lib/sharing';
import { ShareSheet } from '@/ui/molecules/ShareSheet';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface ShareButtonProps {
  payload: SharePayload;
  size?: 'sm' | 'md';
  variant?: 'icon' | 'pill';
  onShare?: () => void;
  disabled?: boolean;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const SIZE_PX = { sm: 18, md: 22 } as const;
const HIT_SLOP = { top: 8, bottom: 8, left: 8, right: 8 };

const ICON_COLOR_IDLE = '#8B95A1';
const ICON_COLOR_ACTIVE = '#0F7575';

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ShareButton({
  payload,
  size = 'md',
  variant = 'icon',
  onShare,
  disabled = false,
}: ShareButtonProps) {
  const px = SIZE_PX[size];
  const [sheetVisible, setSheetVisible] = useState(false);
  const [flash, setFlash] = useState(false);
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = useCallback(() => {
    if (disabled) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});

    // Scale bounce: 1 → 1.3 → 1 (same rhythm as BookmarkButton)
    scale.value = withSequence(
      withTiming(1.3, { duration: 70 }),
      withTiming(1, { duration: 80 }),
    );

    setFlash(true);
    setTimeout(() => setFlash(false), 1200);

    setSheetVisible(true);
    onShare?.();
  }, [disabled, scale, onShare]);

  const handleClose = useCallback(() => {
    setSheetVisible(false);
  }, []);

  const iconColor = flash ? ICON_COLOR_ACTIVE : ICON_COLOR_IDLE;

  const commonPressableProps = {
    onPress: handlePress,
    disabled,
    hitSlop: HIT_SLOP,
    accessibilityRole: 'button' as const,
    accessibilityLabel: `${payload.titleKo} 공유`,
    accessibilityHint: '카카오톡·링크 복사·QR 코드 선택',
  };

  return (
    <>
      {variant === 'pill' ? (
        <Pressable
          {...commonPressableProps}
          className={`flex-row items-center px-3 py-2 rounded-full ${
            disabled ? 'opacity-40' : 'active:opacity-70'
          }`}
        >
          <Animated.View style={animatedStyle}>
            <Share2 size={px} color={iconColor} strokeWidth={2} />
          </Animated.View>
          <Text
            className={`text-xs font-extrabold ml-1.5 ${
              flash ? 'text-brand-700' : 'text-fg-secondary'
            }`}
          >
            공유
          </Text>
        </Pressable>
      ) : (
        <Pressable
          {...commonPressableProps}
          className={`p-2.5 ${disabled ? 'opacity-40' : 'active:opacity-70'}`}
        >
          <Animated.View style={animatedStyle}>
            <Share2 size={px} color={iconColor} strokeWidth={2} />
          </Animated.View>
        </Pressable>
      )}

      <ShareSheet
        payload={payload}
        visible={sheetVisible}
        onClose={handleClose}
      />
    </>
  );
}
