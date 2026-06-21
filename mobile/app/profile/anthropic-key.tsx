import { Stack, useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { ExternalLink, KeyRound, ShieldCheck, Trash2 } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { fg } from '@/theme/tokens';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  clearAnthropicKey,
  getAnthropicKey,
  maskKey,
  setAnthropicKey,
} from '@/lib/anthropicKey';

/**
 * Anthropic API 키 — 사용자 직접 발급한 sk-ant-… 키를 디바이스 보안 저장소에 저장.
 *
 * 키는 절대 외부 전송 / 로깅 X. Anthropic API 호출 시점에만 메모리로 읽혀
 * api.anthropic.com 직접 호출에 사용됩니다.
 */
export default function AnthropicKeyScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      const v = await getAnthropicKey();
      setSaved(v);
      setLoading(false);
    })();
  }, []);

  async function onSave() {
    const key = draft.trim();
    if (!key.startsWith('sk-ant-')) {
      Alert.alert('형식 오류', 'Anthropic API 키는 sk-ant- 로 시작합니다.');
      return;
    }
    setBusy(true);
    try {
      await setAnthropicKey(key);
      setSaved(key);
      setDraft('');
      Alert.alert('저장됨', '키가 디바이스 보안 저장소에 저장되었습니다.');
    } catch (e) {
      Alert.alert('저장 실패', '디바이스 저장소에 접근할 수 없습니다.');
    } finally {
      setBusy(false);
    }
  }

  async function onClear() {
    Alert.alert('키 삭제', '저장된 API 키를 삭제할까요?', [
      { text: '취소', style: 'cancel' },
      {
        text: '삭제',
        style: 'destructive',
        onPress: async () => {
          setBusy(true);
          try {
            await clearAnthropicKey();
            setSaved(null);
          } finally {
            setBusy(false);
          }
        },
      },
    ]);
  }

  function openConsole() {
    WebBrowser.openBrowserAsync('https://console.anthropic.com/settings/keys');
  }

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ title: 'Claude API 키' }} />
      <SafeAreaView edges={['top']} className="flex-1">
        <ScrollView contentContainerClassName="pb-24">
          {/* Header */}
          <View className="px-5 pt-4">
            <View className="flex-row items-center">
              <View className="w-10 h-10 rounded-full bg-accent-50 items-center justify-center mr-3">
                <KeyRound size={18} color="#0B7285" strokeWidth={2} />
              </View>
              <View className="flex-1">
                <Text className="text-fg-primary text-lg font-extrabold">
                  Anthropic API 키
                </Text>
                <Text className="text-fg-secondary text-xs mt-0.5">
                  EMR Vision 분석에 사용 — 사용자 직접 발급 키
                </Text>
              </View>
            </View>
          </View>

          {/* Privacy banner */}
          <View className="m-5 p-4 bg-accent-50 border border-accent-100 rounded-2xl flex-row">
            <ShieldCheck size={20} color="#0B7285" strokeWidth={2} />
            <View className="ml-3 flex-1">
              <Text className="text-accent-700 text-2xs font-extrabold tracking-widest uppercase">
                보안 안내
              </Text>
              <Text className="text-fg-primary text-xs mt-1 leading-5">
                직접 발급한 키만 사용하세요. 키는 이 디바이스의 보안 저장소
                (Keychain / Keystore, 웹은 AsyncStorage) 에만 저장되며 외부로
                전송되지 않습니다. Anthropic API 호출 시에만 메모리로 읽혀
                api.anthropic.com 으로 직접 전달됩니다.
              </Text>
            </View>
          </View>

          {/* Current key state */}
          <View className="mx-5 bg-white border border-bg-tertiary rounded-2xl p-4">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase">
              현재 저장된 키
            </Text>
            {loading ? (
              <ActivityIndicator className="mt-3" />
            ) : saved ? (
              <View className="mt-3 flex-row items-center justify-between">
                <Text className="text-fg-primary text-base font-mono">
                  {maskKey(saved)}
                </Text>
                <Pressable
                  onPress={onClear}
                  disabled={busy}
                  className="bg-danger/10 px-3 py-2 rounded-xl flex-row items-center disabled:opacity-50"
                >
                  <Trash2 size={14} color="#DC2626" strokeWidth={2.2} />
                  <Text className="text-danger text-xs font-bold ml-1.5">삭제</Text>
                </Pressable>
              </View>
            ) : (
              <Text className="text-fg-secondary text-sm mt-3">
                저장된 키가 없습니다.
              </Text>
            )}
          </View>

          {/* Input */}
          <View className="mx-5 mt-4 bg-white border border-bg-tertiary rounded-2xl p-4">
            <Text className="text-fg-primary text-sm font-bold">
              {saved ? '키 변경' : '키 등록'}
            </Text>
            <TextInput
              value={draft}
              onChangeText={setDraft}
              placeholder="sk-ant-…"
              placeholderTextColor={fg.tertiary}
              autoCapitalize="none"
              autoCorrect={false}
              secureTextEntry
              className="mt-3 border border-bg-tertiary rounded-xl px-3 py-3 text-fg-primary"
            />
            <Pressable
              onPress={onSave}
              disabled={busy || draft.trim().length === 0}
              accessibilityRole="button"
              accessibilityState={{ disabled: busy || draft.trim().length === 0 }}
              style={{ opacity: busy || draft.trim().length === 0 ? 0.4 : 1 }}
              className="mt-3 bg-accent-500 active:bg-accent-600 rounded-xl py-3 items-center"
            >
              <Text className="text-white text-sm font-extrabold">
                {busy ? '저장 중…' : '저장'}
              </Text>
            </Pressable>
          </View>

          {/* Cost notice */}
          <View className="mx-5 mt-4 p-4 bg-bg-secondary rounded-2xl">
            <Text className="text-fg-primary text-xs font-bold">
              비용 안내
            </Text>
            <Text className="text-fg-secondary text-2xs mt-1.5 leading-5">
              모델: claude-haiku-4-5 (vision). 1회 분석 ≈ ₩1.5
              (Anthropic 측에서 사용자 키로 직접 과금). 일 100회 사용 시
              월 약 ₩4,500.
            </Text>
          </View>

          {/* External link */}
          <Pressable
            onPress={openConsole}
            className="mx-5 mt-4 p-4 bg-white border border-bg-tertiary rounded-2xl flex-row items-center"
          >
            <ExternalLink size={16} color="#0B7285" strokeWidth={2.2} />
            <Text className="ml-2 text-accent-700 text-sm font-bold flex-1">
              Anthropic Console 에서 키 발급
            </Text>
          </Pressable>

          <Text className="text-fg-tertiary text-2xs mt-6 px-8 text-center leading-4">
            교육 · 참고용 · 진료 판단은 의료진의 책임입니다
          </Text>

          <Pressable
            onPress={() => router.back()}
            className="mt-4 mx-5 bg-bg-secondary rounded-xl py-3 items-center"
          >
            <Text className="text-fg-primary text-sm font-bold">뒤로</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
