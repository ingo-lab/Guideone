import { Tabs } from 'expo-router';
import {
  BookOpen,
  Briefcase,
  ClipboardList,
  Compass,
  GraduationCap,
  Home,
  Library,
  Microscope,
  NotebookPen,
  Pill,
  Stethoscope,
  UserRound,
  Users,
} from 'lucide-react-native';
import React, { useCallback, useMemo } from 'react';
import { Platform, useWindowDimensions } from 'react-native';

import { HapticTab } from '@/components/haptic-tab';
import { t } from '@/i18n/strings';
import { useAuthStore } from '@/stores/auth';
import { hideRoundsTab } from '@/data/tabVisibility';
import {
  DEFAULT_TAB_MANIFEST,
  getRoleFeatureGate,
  type TabName,
} from '@/data/roleFeatureGates';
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
  const lang = useSettingsStore((s) => s.lang);

  // R173 — Per-segment tab manifest. Tabs not in manifest → href:null (hidden).
  // Labels overridable via TabSpec.titleKey.
  const manifestMap = useMemo(() => {
    const manifest = segment
      ? (getRoleFeatureGate(segment).tabManifest ?? DEFAULT_TAB_MANIFEST)
      : DEFAULT_TAB_MANIFEST;
    const m = new Map<TabName, string | undefined>();
    for (const spec of manifest) m.set(spec.name, spec.titleKey);
    return m;
  }, [segment]);

  const tabTitle = useCallback(
    (name: TabName, defaultKey: string): string => {
      const override = manifestMap.get(name);
      return t(lang, override ?? defaultKey);
    },
    [manifestMap, lang],
  );

  // expo-router has strict route literal typing on href; cast to any since
  // route paths are validated at runtime by file presence.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const tabHref = useCallback(
    (name: TabName, defaultHref: string): any =>
      manifestMap.has(name) ? defaultHref : null,
    [manifestMap],
  );

  // Static labels for hidden-by-default tabs (cards/insurance/learn — not in manifest)
  const L = {
    insurance: t(lang, 'tab.insurance'),
    learn: t(lang, 'tab.learn'),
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
          title: tabTitle('home', 'tab.home'),
          href: tabHref('home', '/(tabs)'),
          tabBarIcon: ({ color, focused }) => (
            <Home size={24} color={color} strokeWidth={focused ? 2.6 : 2} />
          ),
          tabBarButtonTestID: 'tab-home',
        }}
        listeners={{
          tabLongPress: handleHomeLongPress,
        }}
      />
      <Tabs.Screen
        name="guidelines"
        options={{
          title: tabTitle('guidelines', 'tab.guidelines'),
          href: tabHref('guidelines', '/(tabs)/guidelines'),
          tabBarIcon: ({ color, focused }) => (
            <Library size={24} color={color} strokeWidth={focused ? 2.6 : 2} />
          ),
        }}
      />
      {/* Round 27: 카드 탭 → 메모 탭 swap. R173 — 학생 segment 는 label '학습'. */}
      <Tabs.Screen
        name="notes"
        options={{
          title: tabTitle('notes', 'tab.notes'),
          href: tabHref('notes', '/(tabs)/notes'),
          tabBarIcon: ({ color, focused }) => (
            <NotebookPen size={24} color={color} strokeWidth={focused ? 2.6 : 2} />
          ),
        }}
      />
      <Tabs.Screen
        name="cards"
        options={{
          title: tabTitle('cards', 'tab.cards'),
          href: tabHref('cards', '/(tabs)/cards'),
          tabBarIcon: ({ color, focused }) => (
            <Stethoscope size={24} color={color} strokeWidth={focused ? 2.6 : 2} />
          ),
        }}
      />
      <Tabs.Screen
        name="community"
        options={{
          title: tabTitle('community', 'tab.community'),
          href: tabHref('community', '/(tabs)/community'),
          tabBarIcon: ({ color, focused }) => (
            <Users size={24} color={color} strokeWidth={focused ? 2.6 : 2} />
          ),
        }}
      />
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
      <Tabs.Screen
        name="explore"
        options={{
          title: tabTitle('explore', 'tab.explore'),
          href: tabHref('explore', '/(tabs)/explore'),
          tabBarIcon: ({ color, focused }) => (
            <Compass size={24} color={color} strokeWidth={focused ? 2.6 : 2} />
          ),
        }}
      />

      {/* R173 — 회진 탭: tabManifest 결정. researcher/private/student 는
          manifest 에 'rounds' 없음 → href:null. hideRoundsTab() backwards-compat
          유지 (test 호환성). */}
      <Tabs.Screen
        name="rounds"
        options={{
          title: tabTitle('rounds', 'tab.rounds'),
          href: hideRoundsTab(segment) ? null : tabHref('rounds', '/(tabs)/rounds'),
          tabBarIcon: ({ color, focused }) => (
            <ClipboardList size={24} color={color} strokeWidth={focused ? 2.6 : 2} />
          ),
        }}
      />

      {/* R173 — 연구 탭: researcher / fellow / attending tabManifest 에서 visible */}
      <Tabs.Screen
        name="research"
        options={{
          title: tabTitle('research', 'tab.research'),
          href: tabHref('research', '/(tabs)/research'),
          tabBarIcon: ({ color, focused }) => (
            <Microscope size={24} color={color} strokeWidth={focused ? 2.6 : 2} />
          ),
        }}
      />

      {/* R173 — 교육 탭: attending segment 만 visible */}
      <Tabs.Screen
        name="teach"
        options={{
          title: tabTitle('teach', 'tab.teach'),
          href: tabHref('teach', '/(tabs)/teach'),
          tabBarIcon: ({ color, focused }) => (
            <GraduationCap size={24} color={color} strokeWidth={focused ? 2.6 : 2} />
          ),
        }}
      />

      {/* R173 — 외래 탭: private (개원의) segment 만 visible */}
      <Tabs.Screen
        name="opd"
        options={{
          title: tabTitle('opd', 'tab.opd'),
          href: tabHref('opd', '/(tabs)/opd'),
          tabBarIcon: ({ color, focused }) => (
            <Briefcase size={24} color={color} strokeWidth={focused ? 2.6 : 2} />
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: tabTitle('profile', 'tab.profile'),
          href: tabHref('profile', '/(tabs)/profile'),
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
