import { Redirect } from 'expo-router';

import { useOnboardingStore } from '@/stores/onboarding';

/**
 * Root gate — runs on every cold-start.
 *
 * If onboarding has NOT been completed, redirect to /onboarding (fullscreen modal, no back gesture).
 * If onboarding IS complete, redirect to the main tab navigator.
 *
 * This file intentionally renders nothing visible itself — it's a routing decision node.
 */
export default function Index() {
  const onboardedAt = useOnboardingStore((s) => s.onboardedAt);

  if (!onboardedAt) {
    return <Redirect href="/onboarding" />;
  }

  return <Redirect href="/(tabs)" />;
}
