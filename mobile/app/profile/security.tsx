// Server boundary: CLIENT (interactive — toggles, pickers, navigation)
/**
 * /profile/security — 보안 설정 허브 (7-Layer Toss Security).
 *
 * Layers covered:
 *   Layer 1 — Background screen masking toggle
 *   Layer 2 — 이 기기 정보 (Phase 0 device-only; NOT 기기 등록)
 *   Layer 3 — 활동 로그 링크
 *   Layer 4 — 생체 인증 toggle (Phase 1 예정)
 *   Layer 5 — PHI 마스킹 (항상 ON)
 *   Layer 6 — 보안 설정 변경 시 PIN 재인증 (자동)
 *   Layer 7 — AES-GCM 저장 암호화 (Phase 1 full)
 */

import { Stack, useRouter } from 'expo-router';
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  Clock,
  EyeOff,
  Fingerprint,
  Key,
  Lock,
  Shield,
  ShieldAlert,
  Smartphone,
} from 'lucide-react-native';
import { Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  type AppLockoutMin,
  type MemoLockoutMin,
  useSettingsStore,
} from '@/stores/settings';
import { useScreenShieldStore } from '@/lib/security/screenshield';

const MEMO_OPTIONS: MemoLockoutMin[] = [1, 3, 5, 10, 15];
const APP_OPTIONS: AppLockoutMin[] = [5, 15, 30, 60];

function minuteLabel(min: number): string {
  if (min < 60) return `${min}분`;
  return `${min / 60}시간`;
}

function SectionHeader({
  icon,
  label,
}: {
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <View className="flex-row items-center mb-2">
      {icon}
      <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
        {label}
      </Text>
    </View>
  );
}

function NavRow({
  label,
  subtitle,
  icon,
  onPress,
  badge,
}: {
  label: string;
  subtitle?: string;
  icon: React.ReactNode;
  onPress: () => void;
  badge?: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      className="bg-white border border-bg-tertiary rounded-2xl px-4 py-3.5 flex-row items-center active:bg-bg-secondary shadow-sm"
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <View className="w-9 h-9 rounded-xl bg-bg-secondary items-center justify-center mr-3">
        {icon}
      </View>
      <View className="flex-1 mr-2">
        <Text className="text-fg-primary text-sm font-bold">{label}</Text>
        {subtitle ? (
          <Text className="text-fg-tertiary text-xs mt-0.5 leading-4">{subtitle}</Text>
        ) : null}
      </View>
      {badge ? (
        <View className="bg-brand-100 px-2 py-0.5 rounded-full mr-2">
          <Text className="text-brand-700 text-2xs font-bold">{badge}</Text>
        </View>
      ) : null}
      <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
    </Pressable>
  );
}

export default function SecurityScreen() {
  const router = useRouter();

  const memoLockoutEnabled = useSettingsStore((s) => s.memoLockoutEnabled);
  const memoLockoutMin = useSettingsStore((s) => s.memoLockoutMin);
  const appLockoutMin = useSettingsStore((s) => s.appLockoutMin);
  const setMemoLockoutEnabled = useSettingsStore((s) => s.setMemoLockoutEnabled);
  const setMemoLockoutMin = useSettingsStore((s) => s.setMemoLockoutMin);
  const setAppLockoutMin = useSettingsStore((s) => s.setAppLockoutMin);

  const screenShieldEnabled = useScreenShieldStore((s) => s.enabled);
  const setScreenShieldEnabled = useScreenShieldStore((s) => s.setEnabled);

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
                7-Layer · Toss Security
              </Text>
            </View>
            <Text className="text-fg-primary text-2xl font-extrabold tracking-tight leading-8">
              보안 설정
            </Text>
            <Text className="text-fg-secondary text-sm mt-1.5 leading-5">
              기기 내 데이터 보호 설정입니다. 모든 항목은 선택 사항입니다.
            </Text>
          </View>

          {/* Layer 1 — Screen shield */}
          <View className="px-5 mb-6">
            <SectionHeader
              icon={<EyeOff size={12} color="#8B95A1" strokeWidth={2.4} />}
              label="Layer 1 · 화면 마스킹"
            />
            <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
              <View className="px-4 py-3.5 flex-row items-center">
                <View className="flex-1 mr-3">
                  <Text className="text-fg-primary text-sm font-bold">앱 스위처 화면 가리기</Text>
                  <Text className="text-fg-tertiary text-xs mt-0.5 leading-4">
                    백그라운드 시 스냅샷에서 화면을 숨깁니다 (기본 ON).
                    스크린리더 사용자는 비활성화 권장.
                  </Text>
                </View>
                <Switch
                  value={screenShieldEnabled}
                  onValueChange={setScreenShieldEnabled}
                  trackColor={{ true: '#10B981', false: '#E5E8EB' }}
                  thumbColor="#FFFFFF"
                  accessibilityLabel="화면 마스킹 토글"
                  accessibilityRole="switch"
                />
              </View>
            </View>
          </View>

          {/* Layer 2 — 이 기기 정보 (renamed from 기기 등록) */}
          <View className="px-5 mb-6">
            <SectionHeader
              icon={<Smartphone size={12} color="#8B95A1" strokeWidth={2.4} />}
              label="Layer 2 · 이 기기 정보"
            />
            <NavRow
              label="이 기기 정보"
              subtitle="현재 기기의 앱 데이터 현황 (기기 간 동기화는 Phase 1)"
              icon={<Smartphone size={18} color="#0F7575" strokeWidth={2} />}
              onPress={() => router.push('/security/devices' as never)}
            />
          </View>

          {/* Layer 3 — 활동 로그 */}
          <View className="px-5 mb-6">
            <SectionHeader
              icon={<Activity size={12} color="#8B95A1" strokeWidth={2.4} />}
              label="Layer 3 · 활동 로그"
            />
            <NavRow
              label="보안 활동 로그"
              subtitle="PIN·생체 인증 활동 (30일 보관, PHI 마스킹됨)"
              icon={<Activity size={18} color="#0F7575" strokeWidth={2} />}
              onPress={() => router.push('/security/activity' as never)}
            />
          </View>

          {/* Layer 4 — 생체 인증 stub */}
          <View className="px-5 mb-6">
            <SectionHeader
              icon={<Fingerprint size={12} color="#8B95A1" strokeWidth={2.4} />}
              label="Layer 4 · 생체 인증"
            />
            <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
              <View className="px-4 py-3.5 flex-row items-center opacity-50">
                <View className="flex-1 mr-3">
                  <Text className="text-fg-primary text-sm font-bold">지문 / Face ID</Text>
                  <Text className="text-fg-tertiary text-xs mt-0.5 leading-4">
                    Phase 1 (서버 연동 후) 활성화 예정
                  </Text>
                </View>
                <Switch
                  value={false}
                  disabled
                  trackColor={{ true: '#10B981', false: '#E5E8EB' }}
                  thumbColor="#FFFFFF"
                  accessibilityLabel="생체 인증 (비활성)"
                  accessibilityRole="switch"
                />
              </View>
            </View>
          </View>

          {/* Layer 2 — 메모 잠금 */}
          <View className="px-5 mb-6">
            <SectionHeader
              icon={<Lock size={12} color="#8B95A1" strokeWidth={2.4} />}
              label="메모 잠금"
            />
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
                      {isActive ? <View className="w-2 h-2 rounded-full bg-white" /> : null}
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

          {/* App lock duration */}
          <View className="px-5 mb-6">
            <SectionHeader
              icon={<ShieldAlert size={12} color="#8B95A1" strokeWidth={2.4} />}
              label="앱 전체 잠금"
            />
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
                      {isActive ? <View className="w-2 h-2 rounded-full bg-white" /> : null}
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

          {/* Layer 7 — 복구 코드 */}
          <View className="px-5 mb-6">
            <SectionHeader
              icon={<Key size={12} color="#8B95A1" strokeWidth={2.4} />}
              label="Layer 7 · 복구"
            />
            <NavRow
              label="복구 코드 설정"
              subtitle="PIN 분실 시 데이터 복구용 8자리 코드 생성"
              icon={<Key size={18} color="#0F7575" strokeWidth={2} />}
              onPress={() => router.push('/security/recovery' as never)}
              badge="권장"
            />
          </View>

          {/* Phase notice */}
          <View className="mx-5 bg-brand-50 border border-brand-100 rounded-2xl px-4 py-3">
            <View className="flex-row items-center mb-1">
              <Shield size={11} color="#0F7575" strokeWidth={2.2} />
              <Text className="text-brand-700 text-2xs font-extrabold ml-1.5">Phase 0 · 기기 전용</Text>
            </View>
            <Text className="text-brand-700 text-2xs leading-5">
              현재 모든 보안 데이터는 이 기기에만 저장됩니다.
              다른 기기 알림, 원격 잠금은 Phase 1 서버 동기화 이후 활성화됩니다.
            </Text>
          </View>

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
