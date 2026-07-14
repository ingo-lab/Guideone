// Server boundary: CLIENT (interactive)
/**
 * /security/activity — 보안 활동 로그 (Layer 3).
 *
 * 30일 보관, PHI 마스킹됨, hydration 시 자동 prune.
 * 웹 IP 기록은 동의 토글 기본 OFF (정통법 §28-2).
 */

import { Stack, useRouter } from 'expo-router';
import { Activity, ChevronLeft, Shield, Trash2 } from 'lucide-react-native';
import { Alert, Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  type SecurityLogEntry,
  type SecurityEventKind,
  useSecurityLogStore,
} from '@/stores/securityLog';

function eventLabel(kind: SecurityEventKind): string {
  const map: Record<SecurityEventKind, string> = {
    pin_set: 'PIN 설정',
    pin_changed: 'PIN 변경',
    pin_failed: 'PIN 오류',
    pin_verified: 'PIN 확인',
    biometric_enrolled: '생체 인증 등록',
    biometric_changed: '생체 인증 변경',
    biometric_verified: '생체 인증 확인',
    app_locked: '앱 잠금',
    app_unlocked: '앱 잠금 해제',
    screen_shield_toggled: '화면 마스킹 변경',
    settings_changed: '보안 설정 변경',
    recovery_created: '복구 코드 생성',
    recovery_used: '복구 코드 사용',
    export_initiated: '데이터 내보내기',
    app_error: '앱 오류',
  };
  return map[kind] ?? kind;
}

function isSensitiveEvent(kind: SecurityEventKind): boolean {
  return ['pin_failed', 'pin_changed', 'recovery_used'].includes(kind);
}

function formatTime(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleString('ko-KR', {
      month: 'numeric',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

function LogItem({ entry }: { entry: SecurityLogEntry }) {
  const sensitive = isSensitiveEvent(entry.kind);
  return (
    <View className={`px-4 py-3.5 border-b border-bg-tertiary ${sensitive ? 'bg-rose-50' : ''}`}>
      <View className="flex-row items-center justify-between mb-0.5">
        <Text className={`text-sm font-bold ${sensitive ? 'text-rose-600' : 'text-fg-primary'}`}>
          {eventLabel(entry.kind)}
        </Text>
        <Text className="text-fg-tertiary text-xs">{formatTime(entry.at)}</Text>
      </View>
      {entry.detail ? (
        <Text className="text-fg-tertiary text-xs leading-4">{entry.detail}</Text>
      ) : null}
    </View>
  );
}

export default function ActivityScreen() {
  const router = useRouter();
  const entries = useSecurityLogStore((s) => s.entries);
  const ipConsentGranted = useSecurityLogStore((s) => s.ipConsentGranted);
  const setIpConsent = useSecurityLogStore((s) => s.setIpConsent);
  const clearLog = useSecurityLogStore((s) => s.clearLog);

  const sorted = [...entries].reverse(); // newest first

  function handleClear() {
    Alert.alert(
      '로그 삭제',
      '모든 보안 활동 로그를 삭제합니다. 이 작업은 되돌릴 수 없습니다.',
      [
        { text: '취소', style: 'cancel' },
        { text: '삭제', style: 'destructive', onPress: () => clearLog() },
      ],
    );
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
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <Text className="text-fg-primary text-base font-extrabold ml-1">보안 활동 로그</Text>
            <View className="flex-1" />
            <Pressable
              onPress={handleClear}
              className="p-3 active:opacity-60"
              accessibilityRole="button"
              accessibilityLabel="로그 삭제"
            >
              <Trash2 size={18} color="#8B95A1" strokeWidth={2} />
            </Pressable>
          </View>

          {/* Hero */}
          <View className="px-5 pb-6">
            <View className="flex-row items-center mb-3">
              <Activity size={12} color="#0F7575" strokeWidth={2.4} />
              <Text className="text-brand-700 text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                Layer 3 · 30일 보관
              </Text>
            </View>
            <Text className="text-fg-primary text-2xl font-extrabold tracking-tight leading-8">
              보안 활동 로그
            </Text>
            <Text className="text-fg-secondary text-sm mt-1.5 leading-5">
              PIN·생체 인증 활동 기록입니다. PHI가 포함된 경우 자동 마스킹됩니다.
            </Text>
          </View>

          {/* IP consent toggle (web) */}
          <View className="px-5 mb-4">
            <View className="bg-white border border-bg-tertiary rounded-2xl px-4 py-3.5 flex-row items-center">
              <View className="flex-1 mr-3">
                <Text className="text-fg-primary text-sm font-bold">웹 접속 IP 기록</Text>
                <Text className="text-fg-tertiary text-xs mt-0.5 leading-4">
                  웹 환경에서 접속 IP 주소를 로그에 포함합니다.
                  정통법 §28-2에 따라 기본 OFF입니다.
                </Text>
              </View>
              <Switch
                value={ipConsentGranted}
                onValueChange={setIpConsent}
                trackColor={{ true: '#10B981', false: '#E5E8EB' }}
                thumbColor="#FFFFFF"
                accessibilityLabel="웹 접속 IP 기록 동의"
                accessibilityRole="switch"
              />
            </View>
          </View>

          {/* Log entries */}
          <View className="px-5 mb-4">
            <View className="flex-row items-center mb-2">
              <Shield size={12} color="#8B95A1" strokeWidth={2.4} />
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                최근 활동
              </Text>
            </View>

            {sorted.length === 0 ? (
              <View className="bg-white border border-bg-tertiary rounded-2xl px-4 py-8 items-center">
                <Activity size={28} color="#C9CDD2" strokeWidth={1.8} />
                <Text className="text-fg-tertiary text-sm mt-3">기록된 활동이 없습니다</Text>
              </View>
            ) : (
              <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                {sorted.map((entry) => (
                  <LogItem key={entry.id} entry={entry} />
                ))}
              </View>
            )}
          </View>

          <View className="mx-5 bg-bg-secondary border border-bg-tertiary rounded-2xl px-4 py-3">
            <Text className="text-fg-tertiary text-xs leading-5">
              로그는 30일 후 자동 삭제됩니다. 앱 시작 시 오래된 기록이 정리됩니다.
              PHI가 감지된 경우 자동으로 [NAME], [PHONE] 등으로 치환됩니다.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
