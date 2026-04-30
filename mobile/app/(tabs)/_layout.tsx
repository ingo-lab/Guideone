import { Tabs } from 'expo-router';
import {
  BookOpen,
  Home,
  Library,
  Pill,
  Stethoscope,
  UserRound,
} from 'lucide-react-native';
import React from 'react';

import { HapticTab } from '@/components/haptic-tab';
import { useAuthStore } from '@/stores/auth';

export default function TabLayout() {
  const segment = useAuthStore((s) => s.user?.segment ?? null);
  const isStudent = segment === 'student';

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
          title: '홈',
          tabBarIcon: ({ color, focused }) => (
            <Home size={24} color={color} strokeWidth={focused ? 2.6 : 2} />
          ),
        }}
      />
      <Tabs.Screen
        name="guidelines"
        options={{
          title: '가이드라인',
          tabBarIcon: ({ color, focused }) => (
            <Library size={24} color={color} strokeWidth={focused ? 2.6 : 2} />
          ),
        }}
      />
      <Tabs.Screen
        name="cards"
        options={{
          title: '카드',
          tabBarIcon: ({ color, focused }) => (
            <Stethoscope size={24} color={color} strokeWidth={focused ? 2.6 : 2} />
          ),
        }}
      />
      <Tabs.Screen
        name="insurance"
        options={{
          title: '보험',
          tabBarIcon: ({ color, focused }) => (
            <Pill size={24} color={color} strokeWidth={focused ? 2.6 : 2} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: '내 정보',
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
          title: '학습',
          href: isStudent ? undefined : null,
          tabBarIcon: ({ color, focused }) => (
            <BookOpen size={24} color={color} strokeWidth={focused ? 2.6 : 2} />
          ),
        }}
      />

      {/* Hidden: explore tab is being phased out. Keep file in tree to
          avoid build break, hide from tab bar with href: null. */}
      <Tabs.Screen
        name="explore"
        options={{
          title: '둘러보기',
          href: null,
        }}
      />
    </Tabs>
  );
}
