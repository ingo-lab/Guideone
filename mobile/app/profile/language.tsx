import { Stack, useRouter } from 'expo-router';
import { Check, ChevronLeft, Globe } from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { useSettingsStore, type Lang } from '@/stores/settings';

const OPTIONS: { value: Lang; labelKo: string; labelEn: string; sub: string }[] = [
  { value: 'ko', labelKo: '한국어', labelEn: 'Korean', sub: '기본 언어 — 한국 임상 콘텐츠' },
  { value: 'en', labelKo: 'English', labelEn: 'English', sub: 'UI labels in English (content stays Korean)' },
];

export default function LanguageScreen() {
  const router = useRouter();
  const lang = useSettingsStore((s) => s.lang);
  const setLang = useSettingsStore((s) => s.setLang);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const backIconColor = isDark ? '#F4F6FA' : '#191F28';

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} className="flex-1">
        <ScrollView contentContainerClassName="pb-24" showsVerticalScrollIndicator={false}>
          <View className="flex-row items-center px-2 pt-1 pb-3">
            <Pressable onPress={() => router.back()} className="p-3 active:opacity-60">
              <ChevronLeft size={24} color={backIconColor} strokeWidth={2.4} />
            </Pressable>
            <Text className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold ml-1">언어</Text>
          </View>

          <View className="px-5 pb-3">
            <View className="flex-row items-center mb-3">
              <Globe size={12} color="#0F7575" strokeWidth={2.4} />
              <Text className="text-brand-700 text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                Language
              </Text>
            </View>
            <Text className="text-fg-primary dark:text-fg-d-primary text-2xl font-extrabold tracking-tight">
              앱 언어 선택
            </Text>
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-1.5 leading-5">
              UI 라벨 / 메뉴 언어. 의학 콘텐츠 (가이드라인 본문, 카드) 는 학회 원문 언어 유지.
            </Text>
          </View>

          <View className="px-5 mt-3 gap-2">
            {OPTIONS.map((opt) => {
              const active = lang === opt.value;
              return (
                <Pressable
                  key={opt.value}
                  onPress={() => setLang(opt.value)}
                  className={`px-4 py-4 rounded-2xl flex-row items-center active:opacity-80 ${
                    active
                      ? 'bg-accent-50 border border-accent-300'
                      : 'bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary'
                  }`}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                >
                  <View className="flex-1">
                    <Text
                      className={`text-base font-extrabold ${
                        active ? 'text-accent-700' : 'text-fg-primary dark:text-fg-d-primary'
                      }`}
                    >
                      {opt.labelKo}
                      {opt.value === 'en' ? ` (${opt.labelEn})` : ''}
                    </Text>
                    <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-0.5">{opt.sub}</Text>
                  </View>
                  {active ? <Check size={18} color="#059669" strokeWidth={2.6} /> : null}
                </Pressable>
              );
            })}
          </View>

          <View className="mt-6 mx-5 bg-bg-secondary dark:bg-bg-d-secondary rounded-2xl px-4 py-3">
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs leading-5">
              UI 라벨만 영어로 바뀝니다. 가이드라인 본문 / 카드 / 의국 노하우 같은
              한국 임상 콘텐츠는 한글 그대로 유지됩니다.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>

      <View className="absolute bottom-0 left-0 right-0 bg-white/95 dark:bg-bg-d-secondary/95 border-t border-bg-tertiary dark:border-bg-d-tertiary px-5 pt-2.5 pb-3">
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs text-center leading-4">
          교육·참고용 · 진료 판단은 의료진의 책임입니다
        </Text>
      </View>
    </View>
  );
}
