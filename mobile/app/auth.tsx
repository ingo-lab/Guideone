import { Stack, useRouter } from 'expo-router';
import { Apple, ChevronLeft, MessageCircle } from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuthStore } from '@/stores/auth';

export default function AuthScreen() {
  const router = useRouter();
  const signInMock = useAuthStore((s) => s.signInMock);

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
              DEMO 모드
            </Text>
            <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-semibold mt-1 leading-5">
              실제 인증은 시험 후 Supabase 연결 시 활성. 지금은 데모 사용자가 즉시 로그인됩니다.
            </Text>
          </View>

          {/* Hero */}
          <View className="px-5 pt-8">
            <Text className="text-fg-primary dark:text-fg-d-primary text-3xl font-extrabold tracking-tight leading-9">
              GuideOne 에{'\n'}오신 것을 환영해요
            </Text>
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-base mt-3 leading-6">
              가이드라인·약·점수를 한 곳에서. 본과생부터 전공의까지.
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
                카카오로 시작
              </Text>
            </Pressable>

            <Pressable
              onPress={mockSignIn}
              className="bg-fg-primary dark:bg-white rounded-2xl px-5 py-4 flex-row items-center justify-center active:opacity-80"
            >
              <Apple size={20} color="#FFFFFF" className="dark:text-fg-primary" strokeWidth={2} fill="#FFFFFF" />
              <Text className="text-white dark:text-fg-primary text-base font-extrabold ml-2">
                Apple 로 시작
              </Text>
            </Pressable>

            <View className="flex-row items-center my-3">
              <View className="flex-1 h-px bg-bg-tertiary dark:bg-bg-d-tertiary" />
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mx-3">또는</Text>
              <View className="flex-1 h-px bg-bg-tertiary dark:bg-bg-d-tertiary" />
            </View>

            <Pressable
              onPress={mockSignIn}
              className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-5 py-4 flex-row items-center justify-center active:bg-bg-secondary dark:active:bg-bg-d-elevated shadow-sm"
            >
              <Text className="text-fg-primary dark:text-fg-d-primary text-base font-bold">
                이메일로 시작
              </Text>
            </Pressable>
          </View>

          {/* Fine print */}
          <View className="px-5 pt-8">
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs leading-4 text-center">
              가입은 Privacy Policy + Terms + 의료 면책 동의로 간주됩니다.
              {'\n'}14세 미만은 가입할 수 없어요 (PIPA).
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
