import { Stack, useRouter } from 'expo-router';
import { Apple, ChevronLeft, MessageCircle } from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { t } from '@/i18n/strings';
import { useAuthStore } from '@/stores/auth';
import { useSettingsStore } from '@/stores/settings';

export default function AuthScreen() {
  const router = useRouter();
  const signInMock = useAuthStore((s) => s.signInMock);
  const lang = useSettingsStore((s) => s.lang);

  function mockSignIn() {
    signInMock({
      email: 'darren@cnu.ac.kr',
      segment: 'student',
      university: 'CNU',
      displayName: 'Darren',
    });
    router.back();
  }

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <Stack.Screen
        options={{
          headerShown: false,
          presentation: 'modal',
          animation: 'slide_from_bottom',
        }}
      />
      <SafeAreaView edges={['top']} className="bg-bg-primary dark:bg-bg-d-primary flex-1">
        <ScrollView contentContainerClassName="pb-12" showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View className="flex-row items-center px-2 pt-1 pb-3">
            <Pressable onPress={() => router.back()} className="p-3 active:opacity-60">
              <ChevronLeft size={24} className="text-fg-primary dark:text-fg-d-primary" strokeWidth={2.4} />
            </Pressable>
          </View>

          {/* DEMO banner */}
          <View className="mx-5 bg-warning/10 border border-warning/30 rounded-2xl px-4 py-3">
            <Text className="text-warning text-2xs font-extrabold tracking-widest uppercase">
              {t(lang, 'auth.demoBadge')}
            </Text>
            <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-semibold mt-1 leading-5">
              {t(lang, 'auth.demoBody')}
            </Text>
          </View>

          {/* Hero */}
          <View className="px-5 pt-8">
            <Text className="text-fg-primary dark:text-fg-d-primary text-3xl font-extrabold tracking-tight leading-9">
              {t(lang, 'auth.heroTitle')}
            </Text>
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-base mt-3 leading-6">
              {t(lang, 'auth.heroSubtitle')}
            </Text>
          </View>

          {/* Social buttons */}
          <View className="px-5 pt-10 gap-3">
            <Pressable
              onPress={mockSignIn}
              className="bg-[#FEE500] rounded-2xl px-5 py-4 flex-row items-center justify-center active:opacity-80"
            >
              <MessageCircle size={20} color="#191F28" strokeWidth={2.4} fill="#191F28" />
              <Text className="text-fg-primary text-base font-extrabold ml-2">
                {t(lang, 'auth.kakao')}
              </Text>
            </Pressable>

            <Pressable
              onPress={mockSignIn}
              className="bg-fg-primary dark:bg-white rounded-2xl px-5 py-4 flex-row items-center justify-center active:opacity-80"
            >
              <Apple size={20} color="#FFFFFF" className="dark:text-fg-primary" strokeWidth={2} fill="#FFFFFF" />
              <Text className="text-white dark:text-fg-primary text-base font-extrabold ml-2">
                {t(lang, 'auth.apple')}
              </Text>
            </Pressable>

            <View className="flex-row items-center my-3">
              <View className="flex-1 h-px bg-bg-tertiary dark:bg-bg-d-tertiary" />
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mx-3">{t(lang, 'auth.or')}</Text>
              <View className="flex-1 h-px bg-bg-tertiary dark:bg-bg-d-tertiary" />
            </View>

            <Pressable
              onPress={mockSignIn}
              className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-5 py-4 flex-row items-center justify-center active:bg-bg-secondary dark:active:bg-bg-d-elevated shadow-sm"
            >
              <Text className="text-fg-primary dark:text-fg-d-primary text-base font-bold">
                {t(lang, 'auth.email')}
              </Text>
            </Pressable>
          </View>

          {/* Fine print */}
          <View className="px-5 pt-8">
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs leading-4 text-center">
              {t(lang, 'auth.finePrint')}
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
