import { Stack, useRouter } from 'expo-router';
import { Check, ChevronLeft, Monitor, Moon, Sun } from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useSettingsStore, type Theme } from '@/stores/settings';

const OPTIONS: { value: Theme; labelKo: string; sub: string; Icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }> }[] = [
  { value: 'light', labelKo: '라이트', sub: '밝은 화면 — 외래/낮 사용', Icon: Sun },
  { value: 'dark', labelKo: '다크', sub: '어두운 화면 — 당직/야간 사용', Icon: Moon },
  { value: 'system', labelKo: '시스템', sub: 'OS 설정 따라감', Icon: Monitor },
];

export default function ThemeScreen() {
  const router = useRouter();
  const theme = useSettingsStore((s) => s.theme);
  const setTheme = useSettingsStore((s) => s.setTheme);

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} className="flex-1">
        <ScrollView contentContainerClassName="pb-24" showsVerticalScrollIndicator={false}>
          <View className="flex-row items-center px-2 pt-1 pb-3">
            <Pressable onPress={() => router.back()} className="p-3 active:opacity-60">
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <Text className="text-fg-primary text-base font-extrabold ml-1">테마</Text>
          </View>

          <View className="px-5 pb-3">
            <Text className="text-fg-primary text-2xl font-extrabold tracking-tight">
              화면 테마
            </Text>
            <Text className="text-fg-secondary text-sm mt-1.5 leading-5">
              당직 / 야간 사용 시 다크 테마가 눈에 편합니다. 시스템 설정 따라가도 OK.
            </Text>
          </View>

          <View className="px-5 mt-3 gap-2">
            {OPTIONS.map(({ value, labelKo, sub, Icon }) => {
              const active = theme === value;
              return (
                <Pressable
                  key={value}
                  onPress={() => setTheme(value)}
                  className={`px-4 py-4 rounded-2xl flex-row items-center active:opacity-80 ${
                    active
                      ? 'bg-accent-50 border border-accent-300'
                      : 'bg-white border border-bg-tertiary'
                  }`}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                >
                  <View
                    className={`w-10 h-10 rounded-full items-center justify-center mr-3 ${
                      active ? 'bg-white' : 'bg-bg-secondary'
                    }`}
                  >
                    <Icon size={18} color={active ? '#059669' : '#4E5968'} strokeWidth={2.2} />
                  </View>
                  <View className="flex-1">
                    <Text
                      className={`text-base font-extrabold ${
                        active ? 'text-accent-700' : 'text-fg-primary'
                      }`}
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
              Phase 0 — 다크 테마는 일부 화면만 적용. Phase 1 에서 전 화면 dark token 정리.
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
