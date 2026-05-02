import { Stack, useRouter } from 'expo-router';
import { Check, ChevronLeft, Type } from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useSettingsStore } from '@/stores/settings';

const PRESETS: { value: number; labelKo: string; sub: string }[] = [
  { value: 0.9, labelKo: '작게', sub: '0.9x — 화면당 더 많은 정보' },
  { value: 1.0, labelKo: '기본', sub: '1.0x — 표준' },
  { value: 1.15, labelKo: '크게', sub: '1.15x — 가독성 우선' },
  { value: 1.3, labelKo: '아주 크게', sub: '1.3x — 접근성 우선' },
];

export default function FontScaleScreen() {
  const router = useRouter();
  const fontScale = useSettingsStore((s) => s.fontScale);
  const setFontScale = useSettingsStore((s) => s.setFontScale);

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} className="flex-1">
        <ScrollView contentContainerClassName="pb-24" showsVerticalScrollIndicator={false}>
          <View className="flex-row items-center px-2 pt-1 pb-3">
            <Pressable onPress={() => router.back()} className="p-3 active:opacity-60">
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <Text className="text-fg-primary text-base font-extrabold ml-1">글자 크기</Text>
          </View>

          <View className="px-5 pb-3">
            <View className="flex-row items-center mb-3">
              <Type size={12} color="#0F7575" strokeWidth={2.4} />
              <Text className="text-brand-700 text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                Font Scale
              </Text>
            </View>
            <Text className="text-fg-primary text-2xl font-extrabold tracking-tight">
              본문 글자 크기
            </Text>
            <Text className="text-fg-secondary text-sm mt-1.5 leading-5">
              가이드라인 본문 / 카드 / 메모 글자 크기 배율. 노안에는 1.15x 이상.
            </Text>
          </View>

          {/* Preview */}
          <View className="mx-5 mt-3 bg-white border border-bg-tertiary rounded-2xl p-4">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
              미리보기
            </Text>
            <Text
              className="text-fg-primary leading-5"
              style={{ fontSize: 14 * fontScale }}
            >
              STEMI 환자에서 PCI 90분 이내 도착 시 primary PCI 우선. 그 외 fibrinolytic.
            </Text>
          </View>

          <View className="px-5 mt-5 gap-2">
            {PRESETS.map(({ value, labelKo, sub }) => {
              const active = Math.abs(fontScale - value) < 0.01;
              return (
                <Pressable
                  key={value}
                  onPress={() => setFontScale(value)}
                  className={`px-4 py-4 rounded-2xl flex-row items-center active:opacity-80 ${
                    active
                      ? 'bg-accent-50 border border-accent-300'
                      : 'bg-white border border-bg-tertiary'
                  }`}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                >
                  <View className="flex-1">
                    <Text
                      className={`font-extrabold ${
                        active ? 'text-accent-700' : 'text-fg-primary'
                      }`}
                      style={{ fontSize: 16 * value }}
                    >
                      {labelKo}
                    </Text>
                    <Text className="text-fg-tertiary text-2xs mt-0.5">{sub}</Text>
                  </View>
                  {active ? <Check size={18} color="#059669" strokeWidth={2.6} /> : null}
                </Pressable>
              );
            })}
          </View>

          <View className="mt-6 mx-5 bg-bg-secondary rounded-2xl px-4 py-3">
            <Text className="text-fg-tertiary text-2xs leading-5">
              Phase 0 — 일부 화면에 적용. Phase 1 에서 전 화면 dynamic-type 통합.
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
