// Server boundary: CLIENT (interactive — toggles, pickers)
/**
 * /profile/security — F2 자동 lockout 설정 (Toss security pattern).
 *
 * - 메모 잠금 토글 (on/off) + 시간 선택 (1/3/5/10/15 분)
 * - 앱 전체 잠금 시간 선택 (5/15/30/60 분)
 * - Phase 1에서 PIN + 생체인증 (F1) 연결 예정
 */

import { Stack, useRouter } from 'expo-router';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Lock,
  Shield,
  ShieldAlert,
} from 'lucide-react-native';
import { Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  type AppLockoutMin,
  type MemoLockoutMin,
  useSettingsStore,
} from '@/stores/settings';

const MEMO_OPTIONS: MemoLockoutMin[] = [1, 3, 5, 10, 15];
const APP_OPTIONS: AppLockoutMin[] = [5, 15, 30, 60];

function minuteLabel(min: number): string {
  if (min < 60) return `${min}분`;
  return `${min / 60}시간`;
}

export default function SecurityScreen() {
  const router = useRouter();

  const memoLockoutEnabled = useSettingsStore((s) => s.memoLockoutEnabled);
  const memoLockoutMin = useSettingsStore((s) => s.memoLockoutMin);
  const appLockoutMin = useSettingsStore((s) => s.appLockoutMin);
  const setMemoLockoutEnabled = useSettingsStore((s) => s.setMemoLockoutEnabled);
  const setMemoLockoutMin = useSettingsStore((s) => s.setMemoLockoutMin);
  const setAppLockoutMin = useSettingsStore((s) => s.setAppLockoutMin);

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} className="bg-bg-primary flex-1">
        <ScrollView contentContainerClassName="pb-24" showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View className="flex-row items-center px-2 pt-1 pb-3">
            <Pressable
              onPress={() => router.back()}
              className="p-3 active:opacity-60"
              accessibilityRole="button"
              accessibilityLabel="뒤로"
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <Text className="text-fg-primary text-base font-extrabold ml-1">보안 설정</Text>
          </View>

          {/* Hero */}
          <View className="px-5 pb-6">
            <View className="flex-row items-center mb-3">
              <Shield size={12} color="#0F7575" strokeWidth={2.4} />
              <Text className="text-brand-700 text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                F2 · 자동 잠금
              </Text>
            </View>
            <Text className="text-fg-primary text-2xl font-extrabold tracking-tight leading-8">
              자동 잠금 설정
            </Text>
            <Text className="text-fg-secondary text-sm mt-1.5 leading-5">
              메모 화면 또는 전체 앱을 일정 시간 미사용 시 자동으로 잠급니다.
            </Text>
          </View>

          {/* Section: 메모 잠금 */}
          <View className="px-5 mb-6">
            <View className="flex-row items-center mb-2">
              <Lock size={12} color="#8B95A1" strokeWidth={2.4} />
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                메모 잠금
              </Text>
            </View>

            {/* Toggle */}
            <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
              <View className="px-4 py-3.5 flex-row items-center border-b border-bg-tertiary">
                <View className="flex-1 mr-3">
                  <Text className="text-fg-primary text-sm font-bold">메모 자동 잠금</Text>
                  <Text className="text-fg-tertiary text-xs mt-0.5 leading-4">
                    비활성 후 메모 내용 흐리기 + "다시 보려면 탭" 표시
                  </Text>
                </View>
                <Switch
                  value={memoLockoutEnabled}
                  onValueChange={setMemoLockoutEnabled}
                  trackColor={{ true: '#10B981', false: '#E5E8EB' }}
                  thumbColor="#FFFFFF"
                  accessibilityLabel="메모 자동 잠금 토글"
                  accessibilityRole="switch"
                />
              </View>

              {/* Duration picker */}
              {MEMO_OPTIONS.map((opt, i) => {
                const isActive = memoLockoutMin === opt;
                const isLast = i === MEMO_OPTIONS.length - 1;
                return (
                  <Pressable
                    key={opt}
                    onPress={() => setMemoLockoutMin(opt)}
                    disabled={!memoLockoutEnabled}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: isActive }}
                    accessibilityLabel={`메모 잠금 ${minuteLabel(opt)}`}
                    className={`px-4 py-3.5 flex-row items-center active:bg-bg-secondary ${
                      !isLast ? 'border-b border-bg-tertiary' : ''
                    } ${!memoLockoutEnabled ? 'opacity-40' : ''}`}
                  >
                    <View
                      className={`w-5 h-5 rounded-full border-2 items-center justify-center mr-3 ${
                        isActive ? 'border-accent-500 bg-accent-500' : 'border-bg-tertiary'
                      }`}
                    >
                      {isActive ? (
                        <View className="w-2 h-2 rounded-full bg-white" />
                      ) : null}
                    </View>
                    <Text className="text-fg-primary text-sm font-semibold flex-1">
                      {minuteLabel(opt)}
                      {opt === 5 ? '  (기본값)' : ''}
                    </Text>
                    <View className="flex-row items-center">
                      <Clock size={12} color="#8B95A1" strokeWidth={2} />
                      <Text className="text-fg-tertiary text-xs ml-1 tabular-nums">{opt}분</Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Section: 앱 전체 잠금 */}
          <View className="px-5 mb-6">
            <View className="flex-row items-center mb-2">
              <ShieldAlert size={12} color="#8B95A1" strokeWidth={2.4} />
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                앱 전체 잠금
              </Text>
            </View>

            <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
              {APP_OPTIONS.map((opt, i) => {
                const isActive = appLockoutMin === opt;
                const isLast = i === APP_OPTIONS.length - 1;
                return (
                  <Pressable
                    key={opt}
                    onPress={() => setAppLockoutMin(opt)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: isActive }}
                    accessibilityLabel={`앱 잠금 ${minuteLabel(opt)}`}
                    className={`px-4 py-3.5 flex-row items-center active:bg-bg-secondary ${
                      !isLast ? 'border-b border-bg-tertiary' : ''
                    }`}
                  >
                    <View
                      className={`w-5 h-5 rounded-full border-2 items-center justify-center mr-3 ${
                        isActive ? 'border-accent-500 bg-accent-500' : 'border-bg-tertiary'
                      }`}
                    >
                      {isActive ? (
                        <View className="w-2 h-2 rounded-full bg-white" />
                      ) : null}
                    </View>
                    <Text className="text-fg-primary text-sm font-semibold flex-1">
                      {minuteLabel(opt)}
                      {opt === 30 ? '  (기본값)' : ''}
                    </Text>
                    <View className="flex-row items-center">
                      <Clock size={12} color="#8B95A1" strokeWidth={2} />
                      <Text className="text-fg-tertiary text-xs ml-1 tabular-nums">{opt}분</Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Phase notice */}
          <View className="mx-5 bg-brand-50 border border-brand-100 rounded-2xl px-4 py-3">
            <View className="flex-row items-center mb-1">
              <Shield size={11} color="#0F7575" strokeWidth={2.2} />
              <Text className="text-brand-700 text-2xs font-extrabold ml-1.5">Phase 1 예정</Text>
            </View>
            <Text className="text-brand-700 text-2xs leading-5">
              PIN 4자리 + 생체인증 (F1) 연동 후 잠금 해제 방식을 선택할 수 있습니다.
              현재는 화면 마스킹 + PIN 입력 stub 상태입니다.
            </Text>
          </View>

          {/* Go to profile link */}
          <Pressable
            onPress={() => router.back()}
            className="mx-5 mt-4 bg-white border border-bg-tertiary rounded-2xl px-4 py-3.5 flex-row items-center active:bg-bg-secondary"
            accessibilityRole="button"
          >
            <Text className="text-fg-primary text-sm font-bold flex-1">프로필로 돌아가기</Text>
            <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
          </Pressable>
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
