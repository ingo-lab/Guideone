import { Stack, useRouter } from 'expo-router';
import { Check, ChevronLeft, X } from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HOSPITAL_CATEGORIES } from '@/data/communityNotes';
import { useAuthStore } from '@/stores/auth';

/**
 * 소속 병원 카테고리 — Round 27.
 *
 * 커뮤니티 화면에서 본인 카테고리 노트를 우선 노출. 정확한 병원명 X
 * (병원 별 식별 X) — Big5 / 대학 / 종합 / 권역응급 / 전문 5 카테고리만.
 */

export default function HospitalPickerScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const setHospital = useAuthStore((s) => s.setHospital);
  const current = user?.hospital || '';

  function pick(key: string) {
    setHospital(key === current ? undefined : key);
  }

  function clear() {
    setHospital(undefined);
  }

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} className="flex-1">
        <ScrollView contentContainerClassName="pb-24" showsVerticalScrollIndicator={false}>
          <View className="flex-row items-center px-2 pt-1 pb-3">
            <Pressable onPress={() => router.back()} className="p-3 active:opacity-60">
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <Text className="text-fg-primary text-base font-extrabold ml-1">소속 병원</Text>
            <View className="flex-1" />
            {current ? (
              <Pressable
                onPress={clear}
                className="px-3 py-1.5 mr-1 rounded-full bg-bg-secondary active:opacity-70 flex-row items-center"
              >
                <X size={11} color="#4E5968" strokeWidth={2.4} />
                <Text className="text-fg-secondary text-2xs font-bold ml-1">해제</Text>
              </Pressable>
            ) : null}
          </View>

          <View className="px-5 pb-4">
            <Text className="text-fg-primary text-2xl font-extrabold tracking-tight">
              어떤 병원에 계세요?
            </Text>
            <Text className="text-fg-secondary text-sm mt-1.5 leading-5">
              병원명은 저장되지 않습니다 — 카테고리만. 커뮤니티에서 같은 카테고리
              노하우가 우선 노출됩니다.
            </Text>
          </View>

          <View className="px-5 gap-2">
            {(Object.entries(HOSPITAL_CATEGORIES) as [string, { labelKo: string; emoji: string; desc: string }][]).map(
              ([key, meta]) => {
                const active = current === key;
                return (
                  <Pressable
                    key={key}
                    onPress={() => pick(key)}
                    className={`px-4 py-3.5 rounded-2xl flex-row items-center active:opacity-80 ${
                      active
                        ? 'bg-accent-50 border border-accent-300'
                        : 'bg-white border border-bg-tertiary'
                    }`}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: active }}
                  >
                    <Text className="text-2xl mr-3">{meta.emoji}</Text>
                    <View className="flex-1">
                      <Text
                        className={`text-base font-extrabold ${
                          active ? 'text-accent-700' : 'text-fg-primary'
                        }`}
                      >
                        {meta.labelKo}
                      </Text>
                      <Text className="text-fg-tertiary text-2xs mt-0.5">{meta.desc}</Text>
                    </View>
                    {active ? (
                      <Check size={16} color="#059669" strokeWidth={2.6} />
                    ) : null}
                  </Pressable>
                );
              },
            )}
          </View>
        </ScrollView>
      </SafeAreaView>

      <View className="absolute bottom-0 left-0 right-0 bg-white/95 border-t border-bg-tertiary px-5 pt-2.5 pb-3">
        <Text className="text-fg-tertiary text-2xs text-center leading-4">
          교육·참고용 · 진료 판단은 의료진의 책임입니다
        </Text>
      </View>
    </View>
  );
}
