import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

import { useOnboardingStore } from '@/stores/onboarding';

/**
 * Root gate — runs on every cold-start.
 *
 * Waits for AsyncStorage rehydration before routing, otherwise onboarded
 * users flash the onboarding modal because `onboardedAt` is null on the
 * first synchronous render.
 *
 * After hydration:
 *   - onboardedAt null → /onboarding (fullscreen modal, no back gesture)
 *   - else            → /(tabs) main navigator
 */
export default function Index() {
  const hasHydrated = useOnboardingStore((s) => s._hasHydrated);
  const onboardedAt = useOnboardingStore((s) => s.onboardedAt);

  if (!hasHydrated) {
    return (
      <View className="flex-1 bg-bg-primary items-center justify-center">
        <ActivityIndicator color="#10B981" />
      </View>
    );
  }

  return <Redirect href={onboardedAt ? '/(tabs)' : '/onboarding'} />;
}
