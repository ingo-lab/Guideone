import { Tabs } from 'expo-router';
import {
  BookOpen,
  Compass,
  Home,
  Library,
  Pill,
  Stethoscope,
  UserRound,
} from 'lucide-react-native';
import React from 'react';

import { HapticTab } from '@/components/haptic-tab';
import { useAuthStore } from '@/stores/auth';
import { useSettingsStore } from '@/stores/settings';

const LABELS_KO = {
  home: '홈',
  guidelines: '가이드라인',
  cards: '카드',
  insurance: '보험',
  explore: '발견',
  profile: '내 정보',
  learn: '학습',
};
const LABELS_EN = {
  home: 'Home',
  guidelines: 'Guidelines',
  cards: 'Cards',
  insurance: 'Insurance',
  explore: 'Discover',
  profile: 'Profile',
  learn: 'Learn',
};

export default function TabLayout() {
  const segment = useAuthStore((s) => s.user?.segment ?? null);
  const isStudent = segment === 'student';
  const lang = useSettingsStore((s) => s.lang);
  const L = lang === 'en' ? LABELS_EN : LABELS_KO;

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#059669', // accent-600
        tabBarInactiveTintColor: '#8B95A1', // fg-tertiary
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#E5E8EB',
          borderTopWidth: 1,
          elevation: 0,
          height: 64,
          paddingTop: 6,
          paddingBottom: 8,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
        tabBarItemStyle: { gap: 2 },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: L.home,
          tabBarIcon: ({ color, focused }) => (
            <Home size={24} color={color} strokeWidth={focused ? 2.6 : 2} />
          ),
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
      <Tabs.Screen
        name="cards"
        options={{
          title: L.cards,
          tabBarIcon: ({ color, focused }) => (
            <Stethoscope size={24} color={color} strokeWidth={focused ? 2.6 : 2} />
          ),
        }}
      />
      {/* 보험 — 학생 segment 에서는 학습 탭 자리 양보 (UQ-3 6탭 한도). 학생도
          /insurance 직접 URL 또는 검색·카드 상세에서 진입은 가능. */}
      <Tabs.Screen
        name="insurance"
        options={{
          title: L.insurance,
          href: isStudent ? null : undefined,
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

      <Tabs.Screen
        name="profile"
        options={{
          title: L.profile,
          tabBarIcon: ({ color, focused }) => (
            <UserRound size={24} color={color} strokeWidth={focused ? 2.6 : 2} />
          ),
        }}
      />

      {/* Learn tab — student segment only. Hidden by default; route file
          guards direct URL access. (F-030 / UQ-2) */}
      <Tabs.Screen
        name="learn"
        options={{
          title: L.learn,
          href: isStudent ? undefined : null,
          tabBarIcon: ({ color, focused }) => (
            <BookOpen size={24} color={color} strokeWidth={focused ? 2.6 : 2} />
          ),
        }}
      />
    </Tabs>
  );
}
