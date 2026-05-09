import { Stack, useRouter } from 'expo-router';
import { Check, ChevronLeft, X } from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  DEPARTMENT_PRESETS,
  ALL_DEPARTMENT_CODES,
} from '@/data/departmentPresets';
import { useAuthStore } from '@/stores/auth';

/**
 * 관심 분과 선택 — Round 27 (specialty) + HM03 (department preset) + Round 108 (role modes).
 *
 * 인턴/실습/레지던트가 자기 과를 등록하면 가이드라인 / 카드 / 커뮤니티
 * 화면 상단에 그 과 콘텐츠가 우선 노출됨. 빈 값 = 우선순위 없음.
 *
 * HM03 + Round 108: 11개 분과/역할 프리셋 (3열 × 4행, flex-wrap 자동 배치).
 * 선택 즉시 홈 '빠른 진입' 타일 + 알림 프로필이 해당 분과/역할로 변경됨.
 *
 * 역할 그룹:
 *   임상: ER · IM · Sx · Peds · Anesth · Psych · FM
 *   수련: Intern · Student (본과생)
 *   연구: Researcher (연구자)
 *   교직: Attending (교수님 / 펠로우)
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
  const setDepartment = useAuthStore((s) => s.setDepartment);

  const currentSpecialty = user?.specialty || '';
  const currentDepartment = user?.department ?? null;

  function pickSpecialty(key: string) {
    setSpecialty(key === currentSpecialty ? undefined : key);
  }

  function clearSpecialty() {
    setSpecialty(undefined);
  }

  function pickDepartment(code: string) {
    const dept = code as typeof ALL_DEPARTMENT_CODES[number];
    if (currentDepartment === dept) {
      setDepartment(null);
    } else {
      setDepartment(dept);
    }
  }

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} className="flex-1">
        <ScrollView contentContainerClassName="pb-24" showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View className="flex-row items-center px-2 pt-1 pb-3">
            <Pressable
              onPress={() => router.back()}
              className="p-3 active:opacity-60"
              accessibilityRole="button"
              accessibilityLabel="뒤로"
            >
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <Text className="text-fg-primary text-base font-extrabold ml-1">
              분과 설정 / Specialty
            </Text>
            <View className="flex-1" />
            {currentSpecialty ? (
              <Pressable
                onPress={clearSpecialty}
                className="px-3 py-1.5 mr-1 rounded-full bg-bg-secondary active:opacity-70 flex-row items-center"
                accessibilityRole="button"
                accessibilityLabel="관심 분과 해제"
              >
                <X size={11} color="#4E5968" strokeWidth={2.4} />
                <Text className="text-fg-secondary text-2xs font-bold ml-1">해제</Text>
              </Pressable>
            ) : null}
          </View>

          {/* ------------------------------------------------------------------ */}
          {/* Section 1 — HM03 + R108 Department / Role Mode Preset (11-item)   */}
          {/* ------------------------------------------------------------------ */}
          <View className="px-5 pb-3">
            <Text className="text-fg-primary text-2xl font-extrabold tracking-tight">
              당직·로테이션 / 역할 모드
            </Text>
            <Text className="text-fg-secondary text-sm mt-1 leading-5">
              Department &amp; Role Mode · 홈 빠른 진입 타일과 알림 프로필이 즉시 바뀝니다.
            </Text>
          </View>

          {/* 3-column × 4-row department/role grid (11 items, flex-wrap) */}
          <View className="px-5">
            <View className="flex-row flex-wrap" style={{ gap: 10 }}>
              {ALL_DEPARTMENT_CODES.map((code) => {
                const preset = DEPARTMENT_PRESETS[code];
                const active = currentDepartment === code;
                return (
                  <Pressable
                    key={code}
                    onPress={() => pickDepartment(code)}
                    style={{ width: '31%' }}
                    className={`py-3.5 px-2 rounded-2xl items-center active:opacity-80 ${
                      active
                        ? 'bg-accent-50 border border-accent-300'
                        : 'bg-white border border-bg-tertiary'
                    }`}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: active }}
                    accessibilityLabel={`${preset.name_ko} 분과 선택`}
                  >
                    <Text className="text-2xl mb-1">{preset.emoji}</Text>
                    <Text
                      className={`text-xs font-extrabold text-center ${
                        active ? 'text-accent-700' : 'text-fg-primary'
                      }`}
                      numberOfLines={2}
                    >
                      {preset.name_ko}
                    </Text>
                    {active ? (
                      <View className="absolute top-2 right-2">
                        <Check size={12} color="#059669" strokeWidth={2.6} />
                      </View>
                    ) : null}
                  </Pressable>
                );
              })}
            </View>
          </View>

          {currentDepartment ? (
            <View className="mt-3 mx-5 bg-accent-50 border border-accent-100 rounded-2xl px-4 py-3">
              <Text className="text-accent-700 text-xs font-bold">
                {DEPARTMENT_PRESETS[currentDepartment].emoji}{' '}
                {DEPARTMENT_PRESETS[currentDepartment].name_ko} 모드 적용됨 —
                홈 화면 빠른 진입이 분과에 맞게 변경되었어요.
              </Text>
            </View>
          ) : null}

          {/* ------------------------------------------------------------------ */}
          {/* Section 2 — 관심 분과 (specialty, original Round 27 content)        */}
          {/* ------------------------------------------------------------------ */}
          <View className="px-5 pt-8 pb-4">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-1">
              관심 분야 / Interest Area
            </Text>
            <Text className="text-fg-primary text-xl font-extrabold tracking-tight">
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
                const active = currentSpecialty === s.key;
                return (
                  <Pressable
                    key={s.key}
                    onPress={() => pickSpecialty(s.key)}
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

      {/* F120 Disclaimer footer (F350 rule) */}
      <View className="absolute bottom-0 left-0 right-0 bg-white/95 border-t border-bg-tertiary px-5 pt-2.5 pb-3">
        <Text className="text-fg-tertiary text-2xs text-center leading-4">
          교육·참고용 · 진료 판단은 의료진의 책임입니다
        </Text>
      </View>
    </View>
  );
}
