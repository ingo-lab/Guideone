import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, Text, View } from 'react-native';

import { useOnboardingStore } from '@/stores/onboarding';

/**
 * Root gate — first thing users see while the JS bundle finishes parsing.
 *
 * Two behaviors stacked:
 *
 * 1. **Sync localStorage read on web** — `window.localStorage` is synchronous
 *    even though zustand's `AsyncStorage` adapter awaits it. Reading directly
 *    on the very first render gives us `onboardedAt` with no waiting, so the
 *    Redirect resolves immediately when the user is already onboarded.
 *
 * 2. **Branded splash for the JS-parse window** — When the user is brand new
 *    (no localStorage entry), we briefly render a GuideOne splash before the
 *    redirect. Same visual is what Expo's static-rendered HTML serves while
 *    the bundle downloads + parses, so the user sees the brand mark instead
 *    of a bare spinner during those few seconds.
 *
 * Native (iOS / Android) keeps the async hydration path with the 250 ms safety
 * timeout — there's no localStorage there, so we wait on persist properly.
 */

function readOnboardedAtSync(): string | null {
  if (Platform.OS !== 'web') return null;
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem('go.onboarding');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.state?.onboardedAt ?? null;
  } catch {
    return null;
  }
}

function Splash() {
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
          한국 임상 가이드라인 · 점수 · 보험
        </Text>
        <View className="mt-8 flex-row items-center">
          <View className="w-1.5 h-1.5 rounded-full bg-accent-500 mr-1.5 animate-pulse" />
          <Text className="text-fg-tertiary text-xs">잠시만 기다려주세요…</Text>
        </View>
      </View>
      <View className="absolute bottom-12 px-8">
        <Text className="text-fg-tertiary text-2xs text-center leading-4">
          교육·참고용 · 진료 판단은 의료진의 책임입니다
        </Text>
      </View>
    </View>
  );
}

export default function Index() {
  // Native path: async persist hydration with safety timeout
  const isWeb = Platform.OS === 'web';
  const hasHydrated = useOnboardingStore((s) => s._hasHydrated);
  const setHasHydrated = useOnboardingStore((s) => s.setHasHydrated);
  const onboardedAt = useOnboardingStore((s) => s.onboardedAt);
  const [forceReady, setForceReady] = useState(false);

  useEffect(() => {
    if (isWeb) return; // sync path — no timeout needed
    const t = setTimeout(() => {
      if (!useOnboardingStore.getState()._hasHydrated) {
        setHasHydrated(true);
      }
      setForceReady(true);
    }, 250);
    return () => clearTimeout(t);
  }, [isWeb, setHasHydrated]);

  if (isWeb) {
    // Sync read of localStorage — instant decision on every web visit.
    // SSR'd HTML for `/` renders <Splash/> by default; once JS hydrates and
    // localStorage is readable, Redirect fires synchronously with the real value.
    const syncOnboardedAt = readOnboardedAtSync();
    if (typeof window === 'undefined') {
      return <Splash />;
    }
    return <Redirect href={syncOnboardedAt ? '/(tabs)' : '/onboarding'} />;
  }

  // Native: wait for hydration (or force after 250 ms)
  if (!hasHydrated && !forceReady) {
    return <Splash />;
  }
  return <Redirect href={onboardedAt ? '/(tabs)' : '/onboarding'} />;
}
