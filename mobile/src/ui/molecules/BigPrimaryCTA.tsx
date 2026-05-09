/**
 * KR01 — BigPrimaryCTA
 *
 * Toss/배민style single full-width primary CTA rendered below the greeting on
 * the home screen. Implements the Korean super-app pattern: one screen, one
 * decision, one obvious tap target.
 *
 * Visual spec:
 *   - Height: 64dp (well above 44dp Apple HIG minimum touch target)
 *   - Width: full width minus 32dp total horizontal margin (mx-4)
 *   - Background color: variant-driven (urgent=red, primary=teal, study=violet)
 *   - Typography: 18sp bold title + 13sp subtitle
 *   - Right side: arrow icon with spring press animation
 *   - Haptic: impactAsync(Medium) on press
 *   - Press animation: scale 0.97 with spring (native driver)
 *
 * Exports:
 *   BigPrimaryCTA — the component
 *   bigCTATitleStyle / bigCTASubtitleStyle — for test assertions
 */

import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { useRef } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';

import {
  ctaActiveBgClass,
  ctaBgClass,
  type PrimaryCTA,
} from '@/data/primaryCTAs';

// ---------------------------------------------------------------------------
// Public style constants (used by tests to verify contract)
// ---------------------------------------------------------------------------

export const BIG_CTA_TITLE_SIZE = 18; // sp — Apple HIG primary text
export const BIG_CTA_SUBTITLE_SIZE = 13; // sp — Apple HIG caption
export const BIG_CTA_HEIGHT = 64; // dp — 44dp minimum + comfort margin

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface BigPrimaryCTAProps {
  cta: PrimaryCTA;
  /** Optional override — defaults to router.push(cta.href). */
  onPress?: () => void;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function BigPrimaryCTA({ cta, onPress }: BigPrimaryCTAProps) {
  const router = useRouter();
  const scale = useRef(new Animated.Value(1)).current;

  function handlePressIn() {
    Animated.spring(scale, {
      toValue: 0.97,
      useNativeDriver: true,
      speed: 60,
      bounciness: 0,
    }).start();
  }

  function handlePressOut() {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 40,
      bounciness: 4,
    }).start();
  }

  async function handlePress() {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {
      // Haptics not available in test / web — silently ignore.
    }
    if (onPress) {
      onPress();
    } else {
      router.push(cta.href as never);
    }
  }

  const bgClass = ctaBgClass(cta.variant);
  const activeBgClass = ctaActiveBgClass(cta.variant);

  return (
    <Animated.View style={{ transform: [{ scale }] }} className="mx-4 mt-4">
      <Pressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        accessibilityRole="button"
        accessibilityLabel={
          cta.subtitle
            ? `${cta.title}, ${cta.subtitle}`
            : cta.title
        }
        style={{ height: BIG_CTA_HEIGHT }}
        className={`${bgClass} ${activeBgClass} rounded-2xl flex-row items-center px-5 shadow-md`}
      >
        {/* Left: icon + text */}
        <View className="flex-row items-center flex-1">
          <Text
            style={{ fontSize: 26 }}
            accessibilityElementsHidden
            importantForAccessibility="no"
          >
            {cta.icon}
          </Text>
          <View className="ml-3">
            <Text
              style={{ fontSize: BIG_CTA_TITLE_SIZE }}
              className="text-white font-extrabold tracking-tight"
              numberOfLines={1}
            >
              {cta.title}
            </Text>
            {cta.subtitle ? (
              <Text
                style={{ fontSize: BIG_CTA_SUBTITLE_SIZE }}
                className="text-white/80 font-medium mt-0.5"
                numberOfLines={1}
              >
                {cta.subtitle}
              </Text>
            ) : null}
          </View>
        </View>

        {/* Right: arrow */}
        <ChevronRight size={22} color="rgba(255,255,255,0.9)" strokeWidth={2.6} />
      </Pressable>
    </Animated.View>
  );
}
