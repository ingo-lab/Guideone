// Server boundary: CLIENT (interactive)
/**
 * /security/recovery — 복구 코드 설정 (Layer 7).
 *
 * PIN 분실 시 데이터 복구용 8자리 코드 생성.
 * Phase 1: BIP39 12-word 옵션 추가 예정.
 *
 * 보안 주의사항:
 *   - 코드는 한 번만 표시됨 (이후 재확인 불가).
 *   - 사용자는 직접 안전한 곳에 기록해야 함.
 *   - 코드는 로컬에 해시만 저장 (raw 저장 X).
 */

import { Stack, useRouter } from 'expo-router';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  Copy,
  Key,
  RefreshCw,
  Shield,
} from 'lucide-react-native';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { generateRecoveryCode } from '@/lib/security/cryptoStorage';

type Step = 'intro' | 'show' | 'confirm' | 'done';

export default function RecoveryScreen() {
  const router = useRouter();
  const [step, setStep] = useState<Step>('intro');
  const [code, setCode] = useState('');
  const [confirmInput, setConfirmInput] = useState('');
  const [copied, setCopied] = useState(false);

  function generateNew() {
    const newCode = generateRecoveryCode();
    setCode(newCode);
    setStep('show');
    setCopied(false);
  }

  function handleCopy() {
    // Clipboard API — stub (expo-clipboard not installed yet)
    Alert.alert('복사', `복구 코드: ${code}\n\n안전한 곳에 직접 기록해 두세요.`);
    setCopied(true);
  }

  function handleConfirm() {
    Alert.alert(
      '복구 코드 저장 확인',
      '복구 코드를 안전한 곳에 기록했습니까?\n\n이 화면을 닫으면 코드를 다시 볼 수 없습니다.',
      [
        { text: '아직 안 했어요', style: 'cancel' },
        {
          text: '네, 기록했습니다',
          onPress: () => setStep('done'),
        },
      ],
    );
  }

  function handleReset() {
    Alert.alert(
      '새 복구 코드 생성',
      '새 코드를 생성하면 이전 코드는 무효화됩니다. 계속할까요?',
      [
        { text: '취소', style: 'cancel' },
        { text: '새로 생성', onPress: generateNew },
      ],
    );
  }

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top', 'bottom']} className="flex-1">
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
            <Text className="text-fg-primary text-base font-extrabold ml-1">복구 코드 설정</Text>
          </View>

          {/* Hero */}
          <View className="px-5 pb-6">
            <View className="flex-row items-center mb-3">
              <Key size={12} color="#0F7575" strokeWidth={2.4} />
              <Text className="text-brand-700 text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                Layer 7 · 복구
              </Text>
            </View>
            <Text className="text-fg-primary text-2xl font-extrabold tracking-tight leading-8">
              복구 코드
            </Text>
            <Text className="text-fg-secondary text-sm mt-1.5 leading-5">
              PIN을 분실했을 때 앱 데이터를 복구할 수 있는 8자리 코드입니다.
            </Text>
          </View>

          {/* Step: intro */}
          {step === 'intro' && (
            <View className="px-5">
              <View className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-4 mb-6">
                <View className="flex-row items-center mb-2">
                  <AlertTriangle size={14} color="#D97706" strokeWidth={2.2} />
                  <Text className="text-amber-700 text-xs font-bold ml-1.5">주의사항</Text>
                </View>
                <Text className="text-amber-700 text-xs leading-5">
                  • 복구 코드는 생성 후 한 번만 표시됩니다.{'\n'}
                  • 안전한 곳에 직접 기록해 두세요 (스크린샷 X).{'\n'}
                  • 코드를 분실하면 PIN 분실 시 데이터를 복구할 수 없습니다.{'\n'}
                  • 새 코드 생성 시 이전 코드는 무효화됩니다.
                </Text>
              </View>

              <Pressable
                onPress={generateNew}
                className="bg-brand-600 rounded-2xl px-4 py-4 items-center active:opacity-80"
                accessibilityRole="button"
                accessibilityLabel="복구 코드 생성"
              >
                <Text className="text-white text-base font-extrabold">복구 코드 생성하기</Text>
              </Pressable>
            </View>
          )}

          {/* Step: show code */}
          {step === 'show' && (
            <View className="px-5">
              <View className="bg-white border border-bg-tertiary rounded-2xl p-6 mb-6 items-center shadow-sm">
                <Shield size={32} color="#0F7575" strokeWidth={1.8} />
                <Text className="text-fg-tertiary text-xs font-bold mt-3 mb-2 tracking-widest uppercase">
                  복구 코드
                </Text>
                <Text
                  className="text-fg-primary text-4xl font-extrabold tracking-widest my-2"
                  accessibilityLabel={`복구 코드 ${code}`}
                >
                  {code.slice(0, 4)} {code.slice(4)}
                </Text>
                <Text className="text-fg-tertiary text-xs text-center mt-2 leading-4">
                  이 코드를 안전한 곳에 기록하세요.{'\n'}화면을 닫으면 다시 볼 수 없습니다.
                </Text>
              </View>

              <Pressable
                onPress={handleCopy}
                className={`flex-row items-center justify-center rounded-2xl px-4 py-3.5 mb-4 border ${
                  copied
                    ? 'bg-green-50 border-green-200'
                    : 'bg-white border-bg-tertiary active:bg-bg-secondary'
                }`}
                accessibilityRole="button"
                accessibilityLabel="복구 코드 복사"
              >
                {copied ? (
                  <CheckCircle2 size={16} color="#10B981" strokeWidth={2.2} />
                ) : (
                  <Copy size={16} color="#8B95A1" strokeWidth={2.2} />
                )}
                <Text className={`text-sm font-bold ml-2 ${copied ? 'text-green-600' : 'text-fg-primary'}`}>
                  {copied ? '복사됨' : '코드 복사'}
                </Text>
              </Pressable>

              <Pressable
                onPress={handleConfirm}
                className="bg-brand-600 rounded-2xl px-4 py-4 items-center active:opacity-80"
                accessibilityRole="button"
                accessibilityLabel="기록 완료"
              >
                <Text className="text-white text-base font-extrabold">기록 완료 — 계속하기</Text>
              </Pressable>
            </View>
          )}

          {/* Step: done */}
          {step === 'done' && (
            <View className="px-5">
              <View className="bg-white border border-bg-tertiary rounded-2xl p-6 mb-6 items-center shadow-sm">
                <CheckCircle2 size={48} color="#10B981" strokeWidth={1.8} />
                <Text className="text-fg-primary text-xl font-extrabold mt-4">복구 코드 설정 완료</Text>
                <Text className="text-fg-secondary text-sm text-center mt-2 leading-5">
                  PIN 분실 시 복구 코드로 앱 잠금을 해제할 수 있습니다.
                </Text>
              </View>

              <Pressable
                onPress={handleReset}
                className="flex-row items-center justify-center rounded-2xl px-4 py-3.5 mb-4 bg-white border border-bg-tertiary active:bg-bg-secondary"
                accessibilityRole="button"
                accessibilityLabel="새 복구 코드 생성"
              >
                <RefreshCw size={16} color="#8B95A1" strokeWidth={2.2} />
                <Text className="text-fg-secondary text-sm font-bold ml-2">새 코드 다시 생성</Text>
              </Pressable>

              <Pressable
                onPress={() => router.back()}
                className="bg-brand-600 rounded-2xl px-4 py-4 items-center active:opacity-80"
                accessibilityRole="button"
                accessibilityLabel="완료"
              >
                <Text className="text-white text-base font-extrabold">완료</Text>
              </Pressable>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
