/**
 * GuestBanner — Client component.
 *
 * Rendered at the top of every main tab screen when the user is in guest mode
 * (entered via "먼저 둘러보기" on the onboarding disclaimer screen).
 *
 * - Height ≈ 40 px, amber-50 background, slate-600 text.
 * - "가입하기" button calls exitGuestMode() then navigates to /onboarding so
 *   the user can complete the consent flow.
 * - Returns null when the user is not a guest (fully onboarded or not yet
 *   started), so it is always safe to mount on any screen.
 *
 * Usage:
 *   <GuestBanner />   ← place above the main content area in each tab screen
 *
 * Example:
 *   <View className="flex-1 bg-bg-primary">
 *     <GuestBanner />
 *     <SafeAreaView ...>...</SafeAreaView>
 *   </View>
 */

import { useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { useOnboardingStore } from '@/stores/onboarding';

export function GuestBanner() {
  const router = useRouter();
  const isGuest = useOnboardingStore((s) => s.isGuest);
  const exitGuestMode = useOnboardingStore((s) => s.exitGuestMode);

  if (!isGuest) return null;

  function handleSignUp() {
    // Exit guest mode first so the re-onboarding guard in onboarding.tsx
    // does not immediately bounce the user back to (tabs).
    exitGuestMode();
    router.push('/onboarding');
  }

  return (
    <View
      className="flex-row items-center justify-between bg-amber-50 dark:bg-amber-950 border-b border-amber-200 dark:border-amber-800 px-4"
      style={{ height: 40 }}
      accessibilityRole="alert"
      accessibilityLabel="게스트 모드 안내"
    >
      <Text
        className="text-slate-600 dark:text-amber-200 text-xs flex-1 leading-4"
        numberOfLines={1}
      >
        게스트 모드입니다. 전체 기능을 사용하려면 가입하세요.
      </Text>

      <Pressable
        onPress={handleSignUp}
        className="ml-3 bg-amber-400 dark:bg-amber-600 active:bg-amber-500 dark:active:bg-amber-700 px-3 py-1 rounded-full"
        accessibilityRole="button"
        accessibilityLabel="가입하기 — 온보딩 화면으로 이동"
      >
        <Text className="text-white text-xs font-bold">가입하기</Text>
      </Pressable>
    </View>
  );
}
