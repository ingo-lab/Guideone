import '../global.css';

import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { installShortcutListener } from '@/lib/keyboardShortcuts';
import { useLockoutTimer } from '@/lib/lockout';
import { runRoundsCleanup, useRoundsStore } from '@/features/rounds/store';
import { useOnboardingStore } from '@/stores/onboarding';
import { usePinStore } from '@/stores/pin';
import { useSettingsStore } from '@/stores/settings';
import { useSrCardsStore } from '@/stores/srCards';
import { useTutorialStore } from '@/stores/tutorial';
import { useAuthStore } from '@/stores/auth';
import { CommandPalette } from '@/ui/molecules/CommandPalette';
import { NetworkBanner } from '@/ui/molecules/NetworkBanner';
import { ShortcutToast } from '@/ui/molecules/ShortcutToast';
import { ShortcutsModal } from '@/ui/molecules/ShortcutsModal';
import { AppErrorBoundary } from '@/ui/organisms/AppErrorBoundary';
import { TutorialOverlay } from '@/ui/organisms/TutorialOverlay';
import { ToastProvider } from '@/ui/atoms/Toast';

/*
 * DS01 — GuideOne Design System font stack.
 *
 * Four families loaded from assets/fonts/ via expo-font (no npm package needed):
 *   Display  : Plus Jakarta Sans  (500/600/700/800)  — Latin headings
 *   Body     : Inter              (400/500/600/700)  — UI body text
 *   Numeric  : IBM Plex Mono      (400/500/600/700)  — scores, doses, tabular
 *   Korean   : Pretendard Variable (45–920 axis)     — all Hangul glyphs
 *
 * Pretendard fills Korean glyphs that Plus Jakarta / Inter lack via the
 * fontFamily fallback chain declared in tailwind.config.ts.
 *
 * All files live at mobile/assets/fonts/ and are resolved at build time by Metro.
 */
const FONT_ASSETS: Record<string, number> = {
  // Plus Jakarta Sans — display / headings
  'PlusJakartaSans-Medium':     require('../assets/fonts/PlusJakartaSans-Medium.ttf'),
  'PlusJakartaSans-SemiBold':   require('../assets/fonts/PlusJakartaSans-SemiBold.ttf'),
  'PlusJakartaSans-Bold':       require('../assets/fonts/PlusJakartaSans-Bold.ttf'),
  'PlusJakartaSans-ExtraBold':  require('../assets/fonts/PlusJakartaSans-ExtraBold.ttf'),
  // Inter — body / UI
  'Inter-Regular':              require('../assets/fonts/Inter-Regular.ttf'),
  'Inter-Medium':               require('../assets/fonts/Inter-Medium.ttf'),
  'Inter-SemiBold':             require('../assets/fonts/Inter-SemiBold.ttf'),
  'Inter-Bold':                 require('../assets/fonts/Inter-Bold.ttf'),
  // IBM Plex Mono — numeric / scores / tabular
  'IBMPlexMono-Regular':        require('../assets/fonts/IBMPlexMono-Regular.ttf'),
  'IBMPlexMono-Medium':         require('../assets/fonts/IBMPlexMono-Medium.ttf'),
  'IBMPlexMono-SemiBold':       require('../assets/fonts/IBMPlexMono-SemiBold.ttf'),
  'IBMPlexMono-Bold':           require('../assets/fonts/IBMPlexMono-Bold.ttf'),
  // Pretendard Variable — Korean glyphs (variable weight axis 45–920)
  'PretendardVariable':         require('../assets/fonts/PretendardVariable.ttf'),
};

export const unstable_settings = {
  anchor: '(tabs)',
};

/**
 * TutorialGate — auto-starts the 5-step tutorial once after onboarding completes.
 *
 * Fires when:
 *   - Onboarding is done (onboardedAt is set OR user is guest)
 *   - AND tutorial has NOT been seen yet (hasSeenInitial = false)
 *   - AND tutorial is not already active (currentStep = null)
 *   - AND a segment is set (segment is meaningful)
 *
 * Uses a 600ms delay so the home screen render completes before the overlay
 * appears, preventing a jarring flash.
 */
function TutorialGate() {
  const onboardedAt = useOnboardingStore((s) => s.onboardedAt);
  const isGuest = useOnboardingStore((s) => s.isGuest);
  const hasSeenInitial = useTutorialStore((s) => s.hasSeenInitial);
  const currentStep = useTutorialStore((s) => s.currentStep);
  const startTutorial = useTutorialStore((s) => s.startTutorial);
  const segment = useAuthStore((s) => s.user?.segment);

  useEffect(() => {
    const isReady = (onboardedAt !== null || isGuest) && segment;
    if (!isReady || hasSeenInitial || currentStep !== null) return;

    const tid = setTimeout(() => {
      startTutorial();
    }, 600);
    return () => clearTimeout(tid);
  }, [onboardedAt, isGuest, hasSeenInitial, currentStep, startTutorial, segment]);

  return null;
}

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

  // UX01 — G-key shortcut toast visibility (web-only; no-op on native)
  const [shortcutToastVisible, setShortcutToastVisible] = useState(false);

  // UX02 — Command palette open state
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);

  useEffect(() => {
    const uninstall = installShortcutListener({
      onActivation: () => setShortcutToastVisible(true),
      onComplete: () => setShortcutToastVisible(false),
      onTimeout: () => setShortcutToastVisible(false),
    });
    return uninstall;
  }, []);

  // UX02 — Listen for custom event dispatched by:
  //   - Cmd+K / Ctrl+K / '/' in keyboardShortcuts.ts
  //   - Long-press on Home tab in (tabs)/_layout.tsx
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleOpen = () => setCommandPaletteOpen(true);
    window.addEventListener('guideone:open-command-palette', handleOpen);
    return () => window.removeEventListener('guideone:open-command-palette', handleOpen);
  }, []);

  // EN01 — Streak integrity check + weekly freeze token grant on every app open.
  // Runs once at mount (cold start or foreground resume covered by layout remount).
  useEffect(() => {
    const store = useSrCardsStore.getState();
    store.weeklyTokenGrant();
    store.checkStreakIntegrity();
  }, []);

  // PIPA §23 — Fix #1 (Round 115): 30-day hard purge + 90-min idle expire.
  // Must wait for Zustand persist hydration before calling purge — otherwise
  // the store is empty and 0 sessions are purged (P1-8 hydration race fix).
  // onFinishHydration fires once per persist store mount; safe to call cleanup
  // immediately if already hydrated (hasHydrated() === true path).
  useEffect(() => {
    if (useRoundsStore.persist.hasHydrated()) {
      runRoundsCleanup();
    } else {
      const unsub = useRoundsStore.persist.onFinishHydration(() => {
        runRoundsCleanup();
        unsub();
      });
    }
  }, []);

  // DS01 — Load full GuideOne font stack (Plus Jakarta Sans, Inter, IBM Plex Mono,
  // Pretendard Variable). All four families are required; fontsLoaded flips true
  // once every file has been decoded by the RN font registry.
  const [fontsLoaded] = useFonts(FONT_ASSETS);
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

  // DS01 — Block render until all 4 font families are registered.
  // The window is typically <150ms on device (all files are local assets).
  // SplashScreen.preventAutoHideAsync() is already called by expo-router's
  // entry point; we return null here so the splash stays visible rather than
  // showing a brief flash of system-font text.
  if (!fontsLoaded) {
    return null;
  }

  return (
    // MASTER_HARDENING_PLAN E2a — 최상위 오류 경계. provider 밖에 두어
    // ThemeProvider/QueryClient 초기화 실패까지 잡는다(fallback 은 plain RN).
    <AppErrorBoundary label="root">
    <QueryClientProvider client={queryClient}>
      <ThemeProvider value={isDark ? DarkTheme : DefaultTheme}>
        {/*
         * NativeWind v4 dark mode — `darkMode: 'class'` in tailwind.config.ts.
         * Wrapping the entire tree in a View with className="dark" activates all
         * `dark:` variants in every descendant. The View is flex-1 so it does not
         * alter layout.
         */}
        <ToastProvider>
        <View className={isDark ? 'dark flex-1' : 'flex-1'}>
        {/* F240: Offline indicator banner — mounted at root so every screen benefits */}
        <NetworkBanner />
        {/* Lockout timer — must be inside providers for router access */}
        <LockoutGate />
        {/* Tutorial auto-start gate — fires once after onboarding completes */}
        <TutorialGate />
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
          {/* R211 — Supabase password flows (gated; demo unaffected). */}
          <Stack.Screen
            name="reset-password"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="change-password"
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
          {/* CA01 — Drug dosing reference */}
          <Stack.Screen
            name="calc/dosing"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          {/* UC01 — Clinical unit converter (mg/dL ↔ mmol/L) */}
          <Stack.Screen
            name="calc/unit-convert"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          {/* EBM 연구 통계 계산기 — 진단검사 2×2 / 치료효과 (NNT·민감도 등) */}
          <Stack.Screen
            name="calc/ebm-stats"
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
          {/* AB01 — 의학 약어 사전 (차트 약어 OFFLINE 사전) */}
          <Stack.Screen
            name="abbreviations"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          {/* MN01 — 의학 니모닉(암기법) 모음 (교육용 암기 보조 OFFLINE) */}
          <Stack.Screen
            name="mnemonics"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="data-export"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="logbook"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          {/* 복습 큐 — 로그북 사용 기록 → 간격 반복 학습 후보 */}
          <Stack.Screen
            name="review-queue"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          {/* 집중 리더 — 기존 체크리스트를 한 단계씩 크게 보여주는 hands-free 읽기 보조 */}
          <Stack.Screen
            name="checklist-reader"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          {/* 당직 콜 지진계 — 받은 콜 self-log */}
          <Stack.Screen
            name="call-log"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          {/* 수련 D-day 카운터 — 시험·학회·로테이션·당직·휴가 개인 일정 카운트다운 */}
          <Stack.Screen
            name="dday"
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
          {/* Round 149: profile/protocols nested stack — was missing here, so
              expo-router rendered a default header showing the literal route
              segment "profile/protocols" above the screen's own header.
              User report: "사진처럼 위에 profile/protocols 은 뜨는 거 없애주고
              이상하다" */}
          <Stack.Screen
            name="profile/protocols"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          {/* Round 160 — FAQ screen (profile → "자주 묻는 질문" 진입) */}
          <Stack.Screen
            name="faq"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          {/* Round 166a — 분과 학회 가이드 변경 feed */}
          <Stack.Screen
            name="discover/changes"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          {/* R168 — 학습 카드 detail viewer */}
          <Stack.Screen
            name="study-card/[id]"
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
          {/* EDU01 — FSRS spaced repetition queue (nested under learn/_layout.tsx) */}
          <Stack.Screen
            name="learn"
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
          {/* HO04 — Receive inbox (전원·타과 이전 received packets) */}
          <Stack.Screen
            name="handoff/receive/index"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="handoff/receive/[id]"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          {/* FU02 — Follow-up queue (full-screen, no tab bar) */}
          <Stack.Screen
            name="notes/followups"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          {/* F500 — Discharge Summary Organizer (R188) */}
          <Stack.Screen
            name="notes/discharge-summary"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          {/* Round 106 — Notes Templates (회진/문진/동의서/노트) */}
          <Stack.Screen
            name="notes/templates/index"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          <Stack.Screen
            name="notes/templates/[templateId]"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
          {/*
            Round 120 fix: nested rounds/_layout.tsx already registers all
            rounds/* screens. The duplicate Stack.Screen entries here were
            conflicting with the nested stack and breaking router.replace()
            calls from rounds/start.tsx → rounds/index. Use a single rounds
            entry that delegates to the nested layout.
          */}
          <Stack.Screen
            name="rounds"
            options={{ headerShown: false, animation: 'slide_from_right' }}
          />
        </Stack>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        {/* UX01 — G-key navigation: toast + help modal (web-only; null on native) */}
        <ShortcutToast visible={shortcutToastVisible} />
        <ShortcutsModal />
        {/* UX02 — Universal command palette (Cmd+K / long-press Home tab) */}
        <CommandPalette
          open={commandPaletteOpen}
          onClose={() => setCommandPaletteOpen(false)}
        />
        {/* Tutorial coach-mark overlay — floats above all screens */}
        <TutorialOverlay />
        </View>
        </ToastProvider>
      </ThemeProvider>
    </QueryClientProvider>
    </AppErrorBoundary>
  );
}
