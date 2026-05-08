import '../global.css';

import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import { View } from 'react-native';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import '@/i18n';
import { useLockoutTimer } from '@/lib/lockout';
import { usePinStore } from '@/stores/pin';
import { useSettingsStore } from '@/stores/settings';
import { NetworkBanner } from '@/ui/molecules/NetworkBanner';

export const unstable_settings = {
  anchor: '(tabs)',
};

/**
 * LockoutGate — mounts useLockoutTimer at the root so it ticks app-wide.
 * When the app-lock timer fires AND a PIN is configured, navigates to /lock.
 * No-op when no PIN is set (users who skip PIN setup are unaffected).
 */
function LockoutGate() {
  const router = useRouter();
  const hasPin = usePinStore((s) => s.hasPin);
  const appLockoutMin = useSettingsStore((s) => s.appLockoutMin);
  const memoLockoutMin = useSettingsStore((s) => s.memoLockoutMin);

  const onAppLock = useCallback(() => {
    if (hasPin()) {
      router.push('/lock' as never);
    }
  }, [hasPin, router]);

  useLockoutTimer({
    memoMinutes: memoLockoutMin,
    appMinutes: appLockoutMin,
    onAppLock,
  });

  return null;
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const themePref = useSettingsStore((s) => s.theme);
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 1,
            staleTime: 30_000,
            gcTime: 5 * 60_000,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  // 'system' → follow OS, otherwise hard pick
  const isDark =
    themePref === 'dark'
      ? true
      : themePref === 'light'
      ? false
      : colorScheme === 'dark';

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider value={isDark ? DarkTheme : DefaultTheme}>
        {/*
         * NativeWind v4 dark mode — `darkMode: 'class'` in tailwind.config.ts.
         * Wrapping the entire tree in a View with className="dark" activates all
         * `dark:` variants in every descendant. The View is flex-1 so it does not
         * alter layout.
         */}
        <View className={isDark ? 'dark flex-1' : 'flex-1'}>
        {/* F240: Offline indicator banner — mounted at root so every screen benefits */}
        <NetworkBanner />
        {/* Lockout timer — must be inside providers for router access */}
        <LockoutGate />
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          {/* Lock screen — fullScreenModal so no back gesture */}
          <Stack.Screen
            name="lock"
            options={{
              headerShown: false,
              presentation: 'fullScreenModal',
              animation: 'fade',
              gestureEnabled: false,
            }}
          />
          {/* PIN setup wizard */}
          <Stack.Screen
            name="profile/pin-setup"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="index"
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="onboarding"
            options={{
              headerShown: false,
              presentation: 'fullScreenModal',
              animation: 'fade_from_bottom',
              gestureEnabled: false,
            }}
          />
          <Stack.Screen
            name="auth"
            options={{ headerShown: false, presentation: 'modal', animation: 'slide_from_bottom' }}
          />
          <Stack.Screen
            name="legal/[type]"
            options={{ headerShown: false, presentation: 'modal', animation: 'slide_from_bottom' }}
          />
          <Stack.Screen
            name="search"
            options={{ headerShown: false, presentation: 'modal', animation: 'slide_from_bottom' }}
          />
          <Stack.Screen
            name="calc/index"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="calc/[code]"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="scores/index"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="scores/[code]"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="bookmarks"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="data-export"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="updates"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          {/* Profile sub-screens */}
          <Stack.Screen
            name="profile/subscriptions"
            options={{
              headerShown: false,
              presentation: 'modal',
              animation: 'slide_from_bottom',
            }}
          />
          <Stack.Screen
            name="profile/anthropic-key"
            options={{
              headerShown: false,
              presentation: 'modal',
              animation: 'slide_from_bottom',
            }}
          />
          <Stack.Screen
            name="profile/specialty"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="profile/hospital"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="profile/language"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="profile/theme"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="profile/font-scale"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          {/* EMR Vision */}
          <Stack.Screen
            name="emr/capture"
            options={{
              headerShown: false,
              presentation: 'modal',
              animation: 'slide_from_bottom',
            }}
          />
          <Stack.Screen
            name="emr/match"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          {/* 의국 노하우 상세 */}
          <Stack.Screen
            name="community/note/[id]"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
          {/* Pattern B — guideline comparison */}
          <Stack.Screen
            name="compare"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          {/* Pattern F — Algorithm flowchart visualizer (LLM-generated) */}
          <Stack.Screen
            name="algorithm/[id]"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          {/* EDU01 — FSRS spaced repetition queue */}
          <Stack.Screen
            name="learn/sr"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          {/* HO01 — 진료의뢰서 PDF Wizard (별지 제4호) */}
          <Stack.Screen
            name="handoff/index"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="handoff/pdf-wizard"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
        </Stack>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        </View>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
