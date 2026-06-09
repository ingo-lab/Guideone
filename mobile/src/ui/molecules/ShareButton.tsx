/**
 * KR02 — ShareButton
 *
 * A reusable share trigger for GuideOne content items.
 *
 * Props:
 *   shareOpts  – passed verbatim to shareCard()
 *   size       – 'sm' (18px icon) | 'md' (22px, default)
 *   variant    – 'icon' (icon only) | 'inline' (icon + "공유" text)
 *
 * Behaviour:
 *   - Press → shareCard(opts) via built-in RN Share API
 *   - Haptic feedback on press (impactAsync Light)
 *   - Animated scale bounce (Reanimated) — same pattern as BookmarkButton
 *   - accessibilityLabel always includes "공유" (KR02 a11y requirement)
 *   - No new packages — only react-native Share + expo-haptics
 *
 * KR02 copy guards:
 *   - Share message includes disclaimer footer (enforced in share.ts)
 *   - No action verbs in UI text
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

import { t } from '@/i18n/strings';
import { shareCard } from '@/lib/share';
import type { ShareCardOptions } from '@/lib/share';
import { useSettingsStore } from '@/stores/settings';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface ShareButtonProps {
  shareOpts: ShareCardOptions;
  size?: 'sm' | 'md';
  /** 'icon' = icon only (default); 'inline' = icon + "공유" text */
  variant?: 'icon' | 'inline';
  disabled?: boolean;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const SIZE_PX = { sm: 18, md: 22 } as const;
const HIT_SLOP = { top: 8, bottom: 8, left: 8, right: 8 };

/**
 * DS01 token color for the share icon.
 * IDLE     → --color-text-disabled ≈ #8B95A1
 * ACTIVE   → teal accent matching brand, shown briefly after share
 */
const ICON_COLOR_IDLE = '#8B95A1';
const ICON_COLOR_ACTIVE = '#0F7575';

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ShareButton({
  shareOpts,
  size = 'md',
  variant = 'icon',
  disabled = false,
}: ShareButtonProps) {
  const lang = useSettingsStore((s) => s.lang);
  const px = SIZE_PX[size];
  const [flash, setFlash] = useState(false);
  const scale = useSharedValue(1);

  const a11yLabel = t(lang, 'sharebutton.a11y.label').replace(
    '{title}',
    shareOpts.title,
  );
  const a11yHint = t(lang, 'sharebutton.a11y.hint');

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = useCallback(async () => {
    if (disabled) return;

    // Haptic before async op
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});

    // Scale bounce: 1 → 1.3 → 1 (same rhythm as BookmarkButton)
    scale.value = withSequence(
      withTiming(1.3, { duration: 70 }),
      withTiming(1, { duration: 80 }),
    );

    const result = await shareCard(shareOpts);
    if (result.success) {
      setFlash(true);
      setTimeout(() => setFlash(false), 1200);
    }
  }, [disabled, shareOpts, scale]);

  const iconColor = flash ? ICON_COLOR_ACTIVE : ICON_COLOR_IDLE;

  if (variant === 'inline') {
    return (
      <Pressable
        onPress={handlePress}
        disabled={disabled}
        hitSlop={HIT_SLOP}
        accessibilityRole="button"
        accessibilityLabel={a11yLabel}
        accessibilityHint={a11yHint}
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
          {flash ? t(lang, 'sharebutton.labelDone') : t(lang, 'sharebutton.label')}
        </Text>
      </Pressable>
    );
  }

  // Default: icon-only variant
  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      hitSlop={HIT_SLOP}
      accessibilityRole="button"
      accessibilityLabel={a11yLabel}
      accessibilityHint={a11yHint}
      className={`p-2.5 ${disabled ? 'opacity-40' : 'active:opacity-70'}`}
    >
      <Animated.View style={animatedStyle}>
        <Share2 size={px} color={iconColor} strokeWidth={2} />
      </Animated.View>
    </Pressable>
  );
}
