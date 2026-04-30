import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, Text, View } from 'react-native';

import { useOnboardingStore } from '@/stores/onboarding';

/**
 * Root gate — first thing users see while the JS bundle finishes parsing.
 *
 * The shape of this file is dictated by React hydration rules:
 *
 *   - SSR (Expo's static rendering on the server, no `window`) and the very
 *     first client render MUST produce identical HTML, otherwise React
 *     bails on hydration and the redirect that should fire afterwards
 *     never gets queued.
 *
 *   - That's why we render <Splash/> from BOTH passes. Only after a
 *     `useEffect` fires (which is client-only) do we know we're past
 *     hydration and safe to swap to <Redirect/>.
 *
 *   - On web, once mounted, we read `window.localStorage` synchronously
 *     and redirect immediately — bypassing zustand persist's async
 *     hydration entirely. On native there's no localStorage so we fall
 *     back to the persist `_hasHydrated` flag (with a 250 ms safety
 *     timeout in case the rehydrate callback never fires).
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
          <View className="w-1.5 h-1.5 rounded-full bg-accent-500 mr-1.5" />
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
  const isWeb = Platform.OS === 'web';
  const hasHydrated = useOnboardingStore((s) => s._hasHydrated);
  const setHasHydrated = useOnboardingStore((s) => s.setHasHydrated);
  const onboardedAt = useOnboardingStore((s) => s.onboardedAt);

  // Identical first render on SSR + client (avoids React hydration mismatch).
  // After mount, the client knows it's safe to make a redirect decision.
  const [mounted, setMounted] = useState(false);
  const [forceReady, setForceReady] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (isWeb) return; // sync path — no timeout needed
    const t = setTimeout(() => {
      if (!useOnboardingStore.getState()._hasHydrated) {
        setHasHydrated(true);
      }
      setForceReady(true);
    }, 250);
    return () => clearTimeout(t);
  }, [isWeb, setHasHydrated]);

  // SSR pass and first client render — show Splash so React can hydrate cleanly.
  if (!mounted) {
    return <Splash />;
  }

  // After mount: decide where to go.
  if (isWeb) {
    const syncOnboardedAt = readOnboardedAtSync();
    return <Redirect href={syncOnboardedAt ? '/(tabs)' : '/onboarding'} />;
  }

  // Native: wait for persist hydration (or 250 ms force).
  if (!hasHydrated && !forceReady) {
    return <Splash />;
  }
  return <Redirect href={onboardedAt ? '/(tabs)' : '/onboarding'} />;
}
