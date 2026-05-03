import { Stack, useRouter } from 'expo-router';
import { Check, ChevronLeft, X } from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuthStore } from '@/stores/auth';

/**
 * 관심 분과 선택 — Round 27.
 *
 * 인턴/실습/레지던트가 자기 과를 등록하면 가이드라인 / 카드 / 커뮤니티
 * 화면 상단에 그 과 콘텐츠가 우선 노출됨. 빈 값 = 우선순위 없음.
 *
 * 가이드라인 catalog 의 specialty 키와 정확히 매칭되도록 코드값 사용.
 */

const SPECIALTIES: { key: string; labelKo: string; emoji: string }[] = [
  { key: 'cardiology', labelKo: '순환기', emoji: '❤️' },
  { key: 'pulmonology', labelKo: '호흡기', emoji: '🫁' },
  { key: 'gastroenterology', labelKo: '소화기', emoji: '🩺' },
  { key: 'nephrology', labelKo: '신장', emoji: '💧' },
  { key: 'endocrinology', labelKo: '내분비', emoji: '🧬' },
  { key: 'infectious_disease', labelKo: '감염', emoji: '🦠' },
  { key: 'hematology_oncology', labelKo: '혈액종양', emoji: '🎗️' },
  { key: 'rheumatology', labelKo: '류마티스', emoji: '🦴' },
  { key: 'neurology', labelKo: '신경', emoji: '🧠' },
  { key: 'psychiatry', labelKo: '정신건강', emoji: '💭' },
  { key: 'dermatology', labelKo: '피부', emoji: '🧴' },
  { key: 'ophthalmology', labelKo: '안과', emoji: '👁️' },
  { key: 'ent', labelKo: '이비인후', emoji: '👂' },
  { key: 'urology', labelKo: '비뇨', emoji: '🩹' },
  { key: 'obstetrics_gynecology', labelKo: '산부인과', emoji: '🤰' },
  { key: 'pediatrics', labelKo: '소아', emoji: '👶' },
  { key: 'general_surgery', labelKo: '일반외과', emoji: '🔪' },
  { key: 'orthopedics', labelKo: '정형외과', emoji: '🦴' },
  { key: 'cardiac_surgery', labelKo: '흉부외과', emoji: '❤️' },
  { key: 'neurosurgery', labelKo: '신경외과', emoji: '🧠' },
  { key: 'critical_care', labelKo: '중환자', emoji: '🚨' },
  { key: 'emergency', labelKo: '응급의학', emoji: '🚑' },
  { key: 'family_medicine', labelKo: '가정의학', emoji: '🏠' },
  { key: 'preventive_medicine', labelKo: '예방의학', emoji: '🛡️' },
];

export default function SpecialtyPickerScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const setSpecialty = useAuthStore((s) => s.setSpecialty);

  const current = user?.specialty || '';

  function pick(key: string) {
    setSpecialty(key === current ? undefined : key);
  }

  function clear() {
    setSpecialty(undefined);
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
            <Text className="text-fg-primary text-base font-extrabold ml-1">관심 분과</Text>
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
              어떤 분과를 도시나요?
            </Text>
            <Text className="text-fg-secondary text-sm mt-1.5 leading-5">
              인턴 / 실습 중이면 도는 과를, 레지던트면 본인 과를 선택. 가이드라인 list
              상단에 우선 노출됩니다.
            </Text>
          </View>

          <View className="px-5">
            <View className="flex-row flex-wrap gap-2">
              {SPECIALTIES.map((s) => {
                const active = current === s.key;
                return (
                  <Pressable
                    key={s.key}
                    onPress={() => pick(s.key)}
                    className={`px-3.5 py-2.5 rounded-2xl flex-row items-center active:opacity-80 ${
                      active
                        ? 'bg-accent-50 border border-accent-300'
                        : 'bg-white border border-bg-tertiary'
                    }`}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: active }}
                  >
                    <Text className="text-base mr-1.5">{s.emoji}</Text>
                    <Text
                      className={`text-xs font-extrabold ${
                        active ? 'text-accent-700' : 'text-fg-secondary'
                      }`}
                    >
                      {s.labelKo}
                    </Text>
                    {active ? (
                      <Check size={11} color="#059669" strokeWidth={2.6} className="ml-1.5" />
                    ) : null}
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View className="mt-6 mx-5 bg-bg-secondary border border-bg-tertiary rounded-2xl px-4 py-3">
            <Text className="text-fg-tertiary text-2xs leading-5">
              여러 과를 도는 인턴이라면 자주 바꿔도 OK — 언제든 다시 와서 선택할 수 있어요.
            </Text>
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
