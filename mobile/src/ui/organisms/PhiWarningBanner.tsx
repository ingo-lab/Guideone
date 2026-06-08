/**
 * Round 114 — Rounds Mode: PhiWarningBanner organism
 *
 * Displayed when a PHI input attempt is detected (real-time).
 * Also shown as a static "first use" reminder in memo screens.
 *
 * Variants:
 *   static  — always visible reminder (first-use onboarding)
 *   warning — appears on PHI detection (dismissible after 5 sec)
 *
 * F250 compliant. A11Y: accessibilityRole="alert" for warning variant.
 */

import { ShieldAlert, Info, X } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';

import { t } from '@/i18n/strings';
import { useSettingsStore } from '@/stores/settings';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface PhiWarningBannerProps {
  variant: 'static' | 'warning';
  /** The reason text returned by phiRejectionReason() */
  reason?: string;
  onDismiss?: () => void;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function PhiWarningBanner({
  variant,
  reason,
  onDismiss,
}: PhiWarningBannerProps) {
  const lang = useSettingsStore((s) => s.lang);
  const opacity = useRef(new Animated.Value(0)).current;
  const [visible, setVisible] = useState(variant === 'static');

  useEffect(() => {
    if (variant === 'warning') {
      setVisible(true);
      Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }).start();
      // Auto-dismiss after 5 seconds
      const timer = setTimeout(() => {
        Animated.timing(opacity, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => {
          setVisible(false);
          onDismiss?.();
        });
      }, 5000);
      return () => clearTimeout(timer);
    } else {
      opacity.setValue(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant]);

  function handleDismiss() {
    Animated.timing(opacity, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => {
      setVisible(false);
      onDismiss?.();
    });
  }

  if (!visible) return null;


  if (variant === 'static') {
    return (
      <View
        className="mx-4 mb-3 px-4 py-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800"
        accessibilityRole="text"
        accessibilityLabel={t(lang, 'phibanner.staticA11y')}
      >
        <View className="flex-row items-start">
          <Info size={16} color="#2563EB" strokeWidth={2} style={{ marginTop: 2 }} />
          <View className="ml-2 flex-1">
            <Text className="text-sm font-semibold text-blue-800 dark:text-blue-300 mb-1">
              {t(lang, 'phibanner.staticTitle')}
            </Text>
            <Text className="text-xs text-blue-700 dark:text-blue-400 leading-5">
              {t(lang, 'phibanner.staticBody')}
            </Text>
          </View>
        </View>
      </View>
    );
  }

  // Warning variant
  return (
    <Animated.View
      style={{ opacity }}
      className="mx-4 mb-3 px-4 py-3 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800"
      accessibilityRole="alert"
      accessibilityLabel={t(lang, 'phibanner.warningA11y').replace(
        '{reason}',
        reason ?? t(lang, 'phibanner.defaultReason'),
      )}
      accessibilityLiveRegion="assertive"
    >
      <View className="flex-row items-start">
        <ShieldAlert size={16} color="#DC2626" strokeWidth={2} style={{ marginTop: 2 }} />
        <View className="ml-2 flex-1">
          <Text className="text-sm font-semibold text-red-700 dark:text-red-300 mb-0.5">
            {t(lang, 'phibanner.warningTitle')}
          </Text>
          <Text className="text-xs text-red-600 dark:text-red-400 leading-5">
            {reason ?? t(lang, 'phibanner.defaultReason')}{'\n'}
            {t(lang, 'phibanner.warningBody2')}
          </Text>
        </View>
        {onDismiss ? (
          <Pressable
            onPress={handleDismiss}
            accessibilityRole="button"
            accessibilityLabel={t(lang, 'phibanner.dismiss')}
            className="p-1 -mt-1 -mr-1 active:opacity-60"
          >
            <X size={16} color="#9CA3AF" strokeWidth={2} />
          </Pressable>
        ) : null}
      </View>
    </Animated.View>
  );
}
