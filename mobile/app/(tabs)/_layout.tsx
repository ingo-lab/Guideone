import { Tabs } from 'expo-router';
import {
  BookOpen,
  ClipboardList,
  Compass,
  Home,
  Library,
  NotebookPen,
  Pill,
  Stethoscope,
  UserRound,
  Users,
} from 'lucide-react-native';
import React, { useCallback } from 'react';
import { Platform, useWindowDimensions } from 'react-native';

import { HapticTab } from '@/components/haptic-tab';
import { t } from '@/i18n/strings';
import { useAuthStore } from '@/stores/auth';
import { hideRoundsTab } from '@/data/tabVisibility';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useSettingsStore } from '@/stores/settings';

/**
 * Round 128 — S-2 fix. Removed inline LABELS_KO/LABELS_EN duplication.
 * Source of truth is `tab.*` in `mobile/src/i18n/strings.ts`. Keep titles
 * read live from `t(lang, 'tab.<name>')` so the language toggle in
 * /profile/language flips them without app reload.
 */
export default function TabLayout() {
  const segment = useAuthStore((s) => s.user?.segment ?? null);
  const isStudent = segment === 'student';
  const lang = useSettingsStore((s) => s.lang);
  const L = {
    home: t(lang, 'tab.home'),
    guidelines: t(lang, 'tab.guidelines'),
    cards: t(lang, 'tab.cards'),
    notes: t(lang, 'tab.notes'),
    insurance: t(lang, 'tab.insurance'),
    community: t(lang, 'tab.community'),
    explore: t(lang, 'tab.explore'),
    profile: t(lang, 'tab.profile'),
    learn: t(lang, 'tab.learn'),
    rounds: t(lang, 'tab.rounds'),
  };
  const colorScheme = useColorScheme();
  const themePref = useSettingsStore((s) => s.theme);
  const isDark =
    themePref === 'dark' ? true : themePref === 'light' ? false : colorScheme === 'dark';

  /**
   * UX02 — Long-press on Home tab opens the command palette.
   * Dispatches the same custom event that Cmd+K uses, so the root layout
   * handles it in one place.
   */
  const handleHomeLongPress = useCallback(() => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('guideone:open-command-palette'));
    }
  }, []);

  // Web tablet/wide: use a left rail instead of bottom bar.
  // Native iOS/Android: always keep bottom bar regardless of screen width.
  const { width } = useWindowDimensions();
  const isWebWide = Platform.OS === 'web' && width >= 768;

  // Dark mode tab bar colors
  const tabBg = isDark ? '#151B28' : '#FFFFFF';
  const tabBorder = isDark ? '#1F2735' : '#E5E8EB';
  const activeColor = isDark ? '#34D399' : '#059669'; // accent-300 in dark, accent-600 in light
  const inactiveColor = isDark ? '#7A8497' : '#8B95A1'; // fg-d-tertiary in dark

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: activeColor,
        tabBarInactiveTintColor: inactiveColor,
        headerShown: false,
        tabBarButton: HapticTab,
        // On web wide: render as a left sidebar rail
        tabBarPosition: isWebWide ? 'left' : 'bottom',
        tabBarStyle: isWebWide
          ? {
              backgroundColor: tabBg,
              borderRightColor: tabBorder,
              borderRightWidth: 1,
              elevation: 0,
              width: 220,
              paddingTop: 16,
              paddingBottom: 24,
              paddingHorizontal: 8,
              // Ensure full height on web
              height: '100%' as any,
            }
          : {
              backgroundColor: tabBg,
              borderTopColor: tabBorder,
              borderTopWidth: 1,
              elevation: 0,
              height: 64,
              paddingTop: 6,
              paddingBottom: 8,
            },
        tabBarLabelStyle: isWebWide
          ? { fontSize: 13, fontWeight: '700', marginLeft: 4 }
          : { fontSize: 11, fontWeight: '700' },
        tabBarItemStyle: isWebWide
          ? { flexDirection: 'row', justifyContent: 'flex-start', gap: 8, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 12 }
          : { gap: 2 },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: L.home,
          tabBarIcon: ({ color, focused }) => (
            <Home size={24} color={color} strokeWidth={focused ? 2.6 : 2} />
          ),
          // UX02 — Long-press on Home tab opens universal command palette
          tabBarButtonTestID: 'tab-home',
        }}
        listeners={{
          tabLongPress: handleHomeLongPress,
        }}
      />
      <Tabs.Screen
        name="guidelines"
        options={{
          title: L.guidelines,
          tabBarIcon: ({ color, focused }) => (
            <Library size={24} color={color} strokeWidth={focused ? 2.6 : 2} />
          ),
        }}
      />
      {/* Round 27: 카드 탭 → 메모 탭 swap. 카드는 발견 빠른 진입 + 검색에서. */}
      <Tabs.Screen
        name="notes"
        options={{
          title: L.notes,
          tabBarIcon: ({ color, focused }) => (
            <NotebookPen size={24} color={color} strokeWidth={focused ? 2.6 : 2} />
          ),
        }}
      />
      <Tabs.Screen
        name="cards"
        options={{
          title: L.cards,
          href: null,
          tabBarIcon: ({ color, focused }) => (
            <Stethoscope size={24} color={color} strokeWidth={focused ? 2.6 : 2} />
          ),
        }}
      />
      {/* 커뮤니티 — Round 26 IA 변경. 보험 탭 자리 차지. 보험은 발견 탭 +
          검색 + 카드 상세에서 진입 가능. */}
      <Tabs.Screen
        name="community"
        options={{
          title: L.community,
          tabBarIcon: ({ color, focused }) => (
            <Users size={24} color={color} strokeWidth={focused ? 2.6 : 2} />
          ),
        }}
      />
      {/* 보험 — 탭 바에서는 hide, 라우트는 살아있어 직접 URL 진입 가능. */}
      <Tabs.Screen
        name="insurance"
        options={{
          title: L.insurance,
          href: null,
          tabBarIcon: ({ color, focused }) => (
            <Pill size={24} color={color} strokeWidth={focused ? 2.6 : 2} />
          ),
        }}
      />
      {/* 발견 — Round 16 부활. 오늘의 시나리오 + 분과별 + 인기 계산기 + 신규. */}
      <Tabs.Screen
        name="explore"
        options={{
          title: L.explore,
          tabBarIcon: ({ color, focused }) => (
            <Compass size={24} color={color} strokeWidth={focused ? 2.6 : 2} />
          ),
        }}
      />

      {/* Round 160 — 회진 탭: segment-aware visibility.
          researcher / private (Track 1) 는 rounds: false → href: null → 탭바 숨김.
          미인증(null segment) 및 기타 임상 segment 는 탭 표시 → (tabs)/rounds.tsx → /rounds/start.
      */}
      <Tabs.Screen
        name="rounds"
        options={{
          title: L.rounds,
          href: hideRoundsTab(segment) ? null : '/(tabs)/rounds',
          tabBarIcon: ({ color, focused }) => (
            <ClipboardList size={24} color={color} strokeWidth={focused ? 2.6 : 2} />
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: L.profile,
          tabBarIcon: ({ color, focused }) => (
            <UserRound size={24} color={color} strokeWidth={focused ? 2.6 : 2} />
          ),
        }}
      />

      {/* Learn — Round 33: 발견 탭 안으로 이동. 탭바 hide, 발견에서 진입 */}
      <Tabs.Screen
        name="learn"
        options={{
          title: L.learn,
          href: null,
          tabBarIcon: ({ color, focused }) => (
            <BookOpen size={24} color={color} strokeWidth={focused ? 2.6 : 2} />
          ),
        }}
      />
    </Tabs>
  );
}
