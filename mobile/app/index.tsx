import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { useOnboardingStore } from '@/stores/onboarding';

/**
 * Root gate — runs on every cold-start.
 *
 * Waits for AsyncStorage rehydration before routing, otherwise onboarded
 * users flash the onboarding modal because `onboardedAt` is null on the
 * first synchronous render.
 *
 * Safety net: on web, AsyncStorage maps to localStorage (synchronous), and
 * the persist `onRehydrateStorage` callback timing can vary by env. If the
 * `_hasHydrated` flag hasn't flipped within 250 ms we force-resolve — the
 * persisted state is already in memory by then via zustand's sync read of
 * the JSON storage adapter.
 */
export default function Index() {
  const hasHydrated = useOnboardingStore((s) => s._hasHydrated);
  const setHasHydrated = useOnboardingStore((s) => s.setHasHydrated);
  const onboardedAt = useOnboardingStore((s) => s.onboardedAt);
  const [forceReady, setForceReady] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      // If the rehydrate callback never fired (web sync edge case), unstick.
      if (!useOnboardingStore.getState()._hasHydrated) {
        setHasHydrated(true);
      }
      setForceReady(true);
    }, 250);
    return () => clearTimeout(t);
  }, [setHasHydrated]);

  if (!hasHydrated && !forceReady) {
    return (
      <View className="flex-1 bg-bg-primary items-center justify-center">
        <ActivityIndicator color="#10B981" />
      </View>
    );
  }

  return <Redirect href={onboardedAt ? '/(tabs)' : '/onboarding'} />;
}
