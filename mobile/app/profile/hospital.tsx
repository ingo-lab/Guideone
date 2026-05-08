import * as Haptics from 'expo-haptics';
import { Stack, useRouter } from 'expo-router';
import { Check, ChevronLeft, X } from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HOSPITAL_CATEGORIES } from '@/data/communityNotes';
import { useAuthStore } from '@/stores/auth';
import {
  ALL_HOSPITAL_CONFIGS,
  type HospitalCode,
  useHospitalConfigStore,
} from '@/stores/hospitalConfig';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';

/**
 * HM02 — Hospital Picker Screen
 *
 * Two sections:
 *   1. Protocol config picker — select a hospital to apply protocol timer
 *      thresholds (STEMI D2B, sepsis bundle, etc.) across clinical cards.
 *   2. Community category picker — controls community note visibility
 *      (Round 27 feature, unchanged).
 *
 * Note: 병원별 timer 는 학회 발표·QI 보고서 기반 추정값.
 * 정확한 protocol 은 의국 공식 자료 우선.
 * Source URLs: https://www.kosc.or.kr/ · https://www.ksccm.org/
 */

const CONFIG_KEY_TARGETS: Record<
  HospitalCode,
  { d2b: string; sepsis: string }
> = {
  default: { d2b: 'D2B 90분', sepsis: '패혈증 3h' },
  amc:     { d2b: 'D2B 60분', sepsis: '패혈증 1h' },
  snuh:    { d2b: 'D2B 70분', sepsis: '패혈증 1h' },
  smc:     { d2b: 'D2B 60분', sepsis: '패혈증 1h' },
  severance: { d2b: 'D2B 75분', sepsis: '패혈증 1h' },
  cmcseoul: { d2b: 'D2B 90분', sepsis: '패혈증 1h' },
};

export default function HospitalPickerScreen() {
  const router = useRouter();

  // Community category (Round 27)
  const user = useAuthStore((s) => s.user);
  const setHospital = useAuthStore((s) => s.setHospital);
  const currentCategory = user?.hospital || '';

  // HM02: protocol config selection
  const selectedCode = useHospitalConfigStore((s) => s.selected);
  const selectConfig = useHospitalConfigStore((s) => s.select);

  function pickCategory(key: string) {
    setHospital(key === currentCategory ? undefined : key);
  }

  function clearCategory() {
    setHospital(undefined);
  }

  function pickConfig(code: HospitalCode) {
    selectConfig(code);
    Haptics.selectionAsync().catch(() => null);
  }

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} className="flex-1">
        <ScrollView contentContainerClassName="pb-28" showsVerticalScrollIndicator={false}>

          {/* ---- Header ---- */}
          <View className="flex-row items-center px-2 pt-1 pb-3">
            <Pressable onPress={() => router.back()} className="p-3 active:opacity-60">
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <Text className="text-fg-primary text-base font-extrabold ml-1">내 병원 설정</Text>
          </View>

          {/* ======================================================
              SECTION 1 — Protocol Timer Config (HM02)
              ====================================================== */}
          <View className="px-5 pb-4">
            <Text className="text-fg-primary text-2xl font-extrabold tracking-tight">
              내 병원 선택
            </Text>
            <Text className="text-fg-secondary text-sm mt-1.5 leading-5">
              임상 카드의 timer 기준값이 병원별 목표치로 표시됩니다.
            </Text>
            <Text className="text-fg-tertiary text-xs mt-1 leading-4">
              timer 는 발표·QI 보고서 추정값 — 의국 공식 자료 우선
            </Text>
          </View>

          <View className="px-5 gap-2">
            {ALL_HOSPITAL_CONFIGS.map((cfg) => {
              const active = selectedCode === cfg.code;
              const targets = CONFIG_KEY_TARGETS[cfg.code];
              return (
                <Pressable
                  key={cfg.code}
                  onPress={() => pickConfig(cfg.code as HospitalCode)}
                  className={`px-4 py-3.5 rounded-2xl flex-row items-center active:opacity-80 ${
                    active
                      ? 'bg-accent-50 border border-accent-300'
                      : 'bg-white border border-bg-tertiary'
                  }`}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={`${cfg.name_ko} 선택`}
                >
                  <View className="flex-1">
                    <Text
                      className={`text-base font-extrabold ${
                        active ? 'text-accent-700' : 'text-fg-primary'
                      }`}
                    >
                      {cfg.name_ko}
                    </Text>
                    <View className="flex-row gap-2 mt-1 flex-wrap">
                      <View className="bg-bg-secondary px-2 py-0.5 rounded-md">
                        <Text className="text-fg-tertiary text-2xs font-bold">
                          {targets.d2b}
                        </Text>
                      </View>
                      <View className="bg-bg-secondary px-2 py-0.5 rounded-md">
                        <Text className="text-fg-tertiary text-2xs font-bold">
                          {targets.sepsis}
                        </Text>
                      </View>
                    </View>
                  </View>
                  {active ? (
                    <Check size={16} color="#059669" strokeWidth={2.6} />
                  ) : null}
                </Pressable>
              );
            })}
          </View>

          {/* ======================================================
              SECTION 2 — Community Category (Round 27, unchanged)
              ====================================================== */}
          <View className="px-5 mt-8 pb-4">
            <View className="flex-row items-center justify-between">
              <Text className="text-fg-primary text-lg font-extrabold tracking-tight">
                커뮤니티 소속
              </Text>
              {currentCategory ? (
                <Pressable
                  onPress={clearCategory}
                  className="px-3 py-1.5 rounded-full bg-bg-secondary active:opacity-70 flex-row items-center"
                >
                  <X size={11} color="#4E5968" strokeWidth={2.4} />
                  <Text className="text-fg-secondary text-2xs font-bold ml-1">해제</Text>
                </Pressable>
              ) : null}
            </View>
            <Text className="text-fg-secondary text-sm mt-1.5 leading-5">
              병원명은 저장되지 않습니다 — 카테고리만. 커뮤니티에서 같은 카테고리 노하우가 우선 노출됩니다.
            </Text>
          </View>

          <View className="px-5 gap-2">
            {(Object.entries(HOSPITAL_CATEGORIES) as [string, { labelKo: string; emoji: string; desc: string }][]).map(
              ([key, meta]) => {
                const active = currentCategory === key;
                return (
                  <Pressable
                    key={key}
                    onPress={() => pickCategory(key)}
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

      {/* F120 — sticky disclaimer footer */}
      <DisclaimerFooter lang="ko" />
    </View>
  );
}
