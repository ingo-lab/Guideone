import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, Text, View } from 'react-native';

import { t } from '@/i18n/strings';
import { useOnboardingStore } from '@/stores/onboarding';
import { useSettingsStore } from '@/stores/settings';

/**
 * Root gate — first thing users see while the JS bundle finishes parsing.
 *
 * **Web path** (the one that's been giving us trouble):
 *   1. Both SSR and the very first client render return <Splash/> so React
 *      hydrates without a markup mismatch.
 *   2. After mount, useEffect fires, reads `window.localStorage` synchronously,
 *      and calls `router.replace()` imperatively. Imperative replace is more
 *      reliable than the declarative `<Redirect/>` here because expo-router's
 *      navigation state is guaranteed to be ready by the time useEffect runs.
 *   3. We don't subscribe to the zustand onboarding store on web (we read
 *      localStorage directly) — avoids extra re-renders that could keep the
 *      Splash mounted while we're trying to navigate away.
 *
 * **Native path**: persist hydration with a 250 ms safety timeout (since
 * there's no localStorage and AsyncStorage's `onRehydrateStorage` callback
 * timing varies by platform).
 */

function readOnboardingStateSync(): { onboardedAt: string | null; isGuest: boolean } {
  if (Platform.OS !== 'web') return { onboardedAt: null, isGuest: false };
  if (typeof window === 'undefined' || !window.localStorage) return { onboardedAt: null, isGuest: false };
  try {
    const raw = window.localStorage.getItem('go.onboarding');
    if (!raw) return { onboardedAt: null, isGuest: false };
    const parsed = JSON.parse(raw);
    return {
      onboardedAt: parsed?.state?.onboardedAt ?? null,
      isGuest: parsed?.state?.isGuest ?? false,
    };
  } catch {
    return { onboardedAt: null, isGuest: false };
  }
}

function Splash() {
  // Read lang directly; safe before stores hydrate (zustand returns the
  // initial value 'ko' synchronously). EN users see the EN splash on second
  // boot; first boot defaults to KO which is acceptable.
  const lang = useSettingsStore((s) => s.lang);
  return (
    <View className="flex-1 bg-bg-primary items-center justify-center px-8">
      <View className="items-center">
        <View className="w-20 h-20 rounded-3xl bg-brand-500 items-center justify-center mb-6 shadow-sm">
          <Text className="text-white text-4xl font-extrabold tracking-tight">G</Text>
        </View>
        <Text className="text-fg-primary text-2xl font-extrabold tracking-tight">
          GuideOne
        </Text>
        <Text className="text-fg-secondary text-sm mt-2 text-center">
          {t(lang, 'splash.tagline')}
        </Text>
        <View className="mt-8 flex-row items-center">
          <View className="w-1.5 h-1.5 rounded-full bg-accent-500 mr-1.5" />
          <Text className="text-fg-tertiary text-xs">{t(lang, 'splash.waiting')}</Text>
        </View>
      </View>
      <View className="absolute bottom-12 px-8">
        <Text className="text-fg-tertiary text-2xs text-center leading-4">
          {t(lang, 'disclaimer.short')}
        </Text>
      </View>
    </View>
  );
}

function NativeIndex() {
  const router = useRouter();
  const hasHydrated = useOnboardingStore((s) => s._hasHydrated);
  const setHasHydrated = useOnboardingStore((s) => s.setHasHydrated);
  const onboardedAt = useOnboardingStore((s) => s.onboardedAt);
  const isGuest = useOnboardingStore((s) => s.isGuest);
  const [forceReady, setForceReady] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      if (!useOnboardingStore.getState()._hasHydrated) {
        setHasHydrated(true);
      }
      setForceReady(true);
    }, 250);
    return () => clearTimeout(t);
  }, [setHasHydrated]);

  useEffect(() => {
    if (hasHydrated || forceReady) {
      // Allow access if fully onboarded OR in guest mode
      router.replace(onboardedAt || isGuest ? '/(tabs)' : '/onboarding');
    }
  }, [hasHydrated, forceReady, onboardedAt, isGuest, router]);

  return <Splash />;
}

function WebIndex() {
  const router = useRouter();

  useEffect(() => {
    // Run on next tick to guarantee the navigation state is fully mounted.
    const t = setTimeout(() => {
      const { onboardedAt, isGuest } = readOnboardingStateSync();
      // Allow access if fully onboarded OR in guest mode
      const target = onboardedAt || isGuest ? '/(tabs)' : '/onboarding';
      // Round 38: static export — group routes ('(tabs)') 가 router.replace
      // 로 안 잡히는 경우가 있어 web 에선 hard nav 로 fallback. 다른 화면들의
      // 내부 nav 는 expo-router 가 잘 처리.
      try {
        router.replace(target);
      } catch {}
      setTimeout(() => {
        if (window.location.pathname === '/' && typeof window !== 'undefined') {
          window.location.replace(onboardedAt || isGuest ? '/(tabs)/' : '/onboarding');
        }
      }, 80);
    }, 0);
    return () => clearTimeout(t);
  }, [router]);

  return <Splash />;
}

export default function Index() {
  if (Platform.OS === 'web') {
    return <WebIndex />;
  }
  return <NativeIndex />;
}
