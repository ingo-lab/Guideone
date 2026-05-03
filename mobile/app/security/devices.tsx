// Server boundary: CLIENT (interactive)
/**
 * /security/devices — 이 기기 정보 (Layer 2).
 *
 * [BLOCKER 4 FIX] "기기 등록" → "이 기기 정보" 로 rename.
 * Phase 0: 기기 간 동기화 없음. 다른 기기 알림 기능 배제.
 * Phase 1 서버 sync 후 원격 관리 기능 활성 예정.
 */

import { Stack, useRouter } from 'expo-router';
import { ChevronLeft, HardDrive, Info, Shield, Smartphone } from 'lucide-react-native';
import { Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import Constants from 'expo-constants';

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="px-4 py-3.5 flex-row items-center border-b border-bg-tertiary last:border-b-0">
      <Text className="text-fg-secondary text-xs font-semibold flex-1">{label}</Text>
      <Text className="text-fg-primary text-xs font-bold">{value}</Text>
    </View>
  );
}

export default function DevicesScreen() {
  const router = useRouter();

  const appVersion = Constants.expoConfig?.version ?? '—';
  const sdkVersion = Constants.expoConfig?.sdkVersion ?? '—';
  const platform = Platform.OS === 'ios' ? 'iOS' : Platform.OS === 'android' ? 'Android' : 'Web';
  const osVersion = String(Platform.Version ?? '—');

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
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <Text className="text-fg-primary text-base font-extrabold ml-1">이 기기 정보</Text>
          </View>

          {/* Hero */}
          <View className="px-5 pb-6">
            <View className="flex-row items-center mb-3">
              <Smartphone size={12} color="#0F7575" strokeWidth={2.4} />
              <Text className="text-brand-700 text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                Layer 2 · 기기 정보
              </Text>
            </View>
            <Text className="text-fg-primary text-2xl font-extrabold tracking-tight leading-8">
              이 기기 정보
            </Text>
            <Text className="text-fg-secondary text-sm mt-1.5 leading-5">
              현재 기기에 저장된 GuideOne 앱 데이터 현황입니다.
            </Text>
          </View>

          {/* App info card */}
          <View className="px-5 mb-6">
            <View className="flex-row items-center mb-2">
              <HardDrive size={12} color="#8B95A1" strokeWidth={2.4} />
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                앱 정보
              </Text>
            </View>
            <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
              <InfoRow label="앱 버전" value={appVersion} />
              <InfoRow label="Expo SDK" value={sdkVersion} />
              <InfoRow label="플랫폼" value={platform} />
              <InfoRow label="OS 버전" value={osVersion} />
            </View>
          </View>

          {/* Data locality card */}
          <View className="px-5 mb-6">
            <View className="flex-row items-center mb-2">
              <Shield size={12} color="#8B95A1" strokeWidth={2.4} />
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                데이터 위치
              </Text>
            </View>
            <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
              <InfoRow label="저장 위치" value="이 기기 전용" />
              <InfoRow label="원격 동기화" value="미활성 (Phase 1 예정)" />
              <InfoRow label="다른 기기 알림" value="미지원 (Phase 1 예정)" />
              <InfoRow label="원격 잠금" value="미지원 (Phase 1 예정)" />
            </View>
          </View>

          {/* Phase 1 notice */}
          <View className="mx-5 bg-bg-secondary border border-bg-tertiary rounded-2xl px-4 py-3.5">
            <View className="flex-row items-start gap-2.5">
              <Info size={14} color="#8B95A1" strokeWidth={2} className="mt-0.5" />
              <View className="flex-1">
                <Text className="text-fg-secondary text-xs font-bold mb-1">Phase 1 예정</Text>
                <Text className="text-fg-tertiary text-xs leading-5">
                  서버 동기화(Phase 1) 이후에 여러 기기 관리, 분실 기기 원격 잠금,
                  다른 기기에서 로그인 알림 기능이 활성화됩니다.
                  현재는 이 기기에서만 데이터가 관리됩니다.
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
