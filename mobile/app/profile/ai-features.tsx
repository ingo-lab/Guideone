// Server boundary: CLIENT (interactive — toggles, key check, cache controls)
/**
 * /profile/ai-features — Pattern E AI summary opt-in surface.
 *
 * - aiSummaryEnabled toggle (Settings store)
 * - link to /profile/anthropic-key for key registration
 * - cost estimate explanation (claude-haiku-4-5 — ~₩2 / 1회)
 * - "캐시 초기화" — clearAll on the aiSummary cache store
 *
 * Privacy & disclosure are linked to docs/SPEC_AI_SUMMARY.md.
 */

import { Stack, useRouter } from 'expo-router';
import {
  AlertTriangle,
  Brain,
  ChevronLeft,
  ChevronRight,
  KeyRound,
  RefreshCw,
  Sparkles,
  Trash2,
} from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getAnthropicKey, maskKey } from '@/lib/anthropicKey';
import { useAiSummaryStore } from '@/stores/aiSummary';
import { useSettingsStore } from '@/stores/settings';

export default function AiFeaturesScreen() {
  const router = useRouter();

  const aiSummaryEnabled = useSettingsStore((s) => s.aiSummaryEnabled);
  const setAiSummaryEnabled = useSettingsStore((s) => s.setAiSummaryEnabled);

  // RG01 — "추론 먼저" 학습 모드 (never-skilling 방어의 카운터파트).
  const reasoningLearningMode = useSettingsStore((s) => s.reasoningLearningMode);
  const setReasoningLearningMode = useSettingsStore((s) => s.setReasoningLearningMode);

  const cacheCount = useAiSummaryStore((s) => Object.keys(s.byGuidelineId).length);
  const clearAll = useAiSummaryStore((s) => s.clearAll);

  const [keyMask, setKeyMask] = useState<string | null>(null);
  const [keyLoading, setKeyLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const v = await getAnthropicKey();
      setKeyMask(v ? maskKey(v) : null);
      setKeyLoading(false);
    })();
  }, []);

  function onTogglePress() {
    if (aiSummaryEnabled) {
      setAiSummaryEnabled(false);
      return;
    }
    Alert.alert(
      'AI 요약 활성',
      '본문 텍스트를 Anthropic Claude API 로 전송하여 5-7개의 핵심 권고를 추출합니다.\n\n· 가이드라인 본문(공개 텍스트)만 전송됨, PHI 없음.\n· 사용자 직접 발급 키로 직접 과금 (≈₩2/회).\n· AI 응답은 오류 가능 — 반드시 원문을 확인하세요.',
      [
        { text: '취소', style: 'cancel' },
        { text: '활성', onPress: () => setAiSummaryEnabled(true) },
      ],
    );
  }

  function onClearCache() {
    Alert.alert('캐시 초기화', `저장된 AI 요약 ${cacheCount}건을 모두 삭제할까요?`, [
      { text: '취소', style: 'cancel' },
      { text: '삭제', style: 'destructive', onPress: () => clearAll() },
    ]);
  }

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
            <Text className="text-fg-primary text-base font-extrabold ml-1">AI 기능 (베타)</Text>
          </View>

          {/* Hero */}
          <View className="px-5 pb-6">
            <View className="flex-row items-center mb-3">
              <Sparkles size={12} color="#0B7285" strokeWidth={2.4} />
              <Text className="text-accent-700 text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                Pattern E · LLM Smart Summary
              </Text>
            </View>
            <Text className="text-fg-primary text-2xl font-extrabold tracking-tight leading-8">
              AI 요약
            </Text>
            <Text className="text-fg-secondary text-sm mt-1.5 leading-5">
              가이드라인 본문에서 핵심 권고 5-7개와 약물·의사결정 단계를 Claude
              Haiku 4.5 로 추출합니다. 본문 텍스트만 API 로 전송 (PHI 없음).
            </Text>
          </View>

          {/* Toggle row */}
          <View className="px-5">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2.5 px-1">
              활성 / 비활성
            </Text>
            <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden">
              <View className="px-4 py-3.5 flex-row items-center">
                <View className="w-9 h-9 rounded-full bg-accent-50 items-center justify-center mr-3">
                  <Sparkles size={16} color="#0B7285" strokeWidth={2} />
                </View>
                <View className="flex-1">
                  <Text className="text-fg-primary text-base font-semibold">AI 요약</Text>
                  <Text className="text-fg-tertiary text-2xs mt-0.5">
                    가이드라인 detail 화면에 노출
                  </Text>
                </View>
                <Switch
                  value={aiSummaryEnabled}
                  onValueChange={onTogglePress}
                  trackColor={{ false: '#E5E8EB', true: '#3DBEAA' }}
                  thumbColor="#FFFFFF"
                />
              </View>
            </View>
          </View>

          {/* RG01 — 추론 먼저 학습 모드 */}
          <View className="px-5 mt-6">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2.5 px-1">
              학습 모드
            </Text>
            <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden">
              <View className="px-4 py-3.5 flex-row items-center">
                <View className="w-9 h-9 rounded-full bg-accent-50 items-center justify-center mr-3">
                  <Brain size={16} color="#0B7285" strokeWidth={2} />
                </View>
                <View className="flex-1">
                  <Text className="text-fg-primary text-base font-semibold">추론 먼저</Text>
                  <Text className="text-fg-tertiary text-2xs mt-0.5">
                    오프·학습 중엔 도구 결과 전에 예측을 먼저. 당직·근무 중엔 자동 해제.
                  </Text>
                </View>
                <Switch
                  value={reasoningLearningMode}
                  onValueChange={setReasoningLearningMode}
                  trackColor={{ false: '#E5E8EB', true: '#3DBEAA' }}
                  thumbColor="#FFFFFF"
                />
              </View>
            </View>
            <Text className="text-fg-tertiary text-2xs mt-2 px-1 leading-4">
              AI가 임상 추론 역량을 대체하지 않도록(never-skilling 방어, Nat Med
              2026) 도구 사용을 인출 연습으로 바꿉니다.
            </Text>
          </View>

          {/* API key */}
          <View className="px-5 mt-6">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2.5 px-1">
              Anthropic API 키
            </Text>
            <Pressable
              onPress={() => router.push('/profile/anthropic-key')}
              className="bg-white border border-bg-tertiary rounded-2xl px-4 py-3.5 flex-row items-center active:bg-bg-secondary"
            >
              <View className="w-9 h-9 rounded-full bg-bg-secondary items-center justify-center mr-3">
                <KeyRound size={16} color="#4E5968" strokeWidth={2} />
              </View>
              <View className="flex-1">
                <Text className="text-fg-primary text-base font-semibold">Claude API 키</Text>
                <Text className="text-fg-tertiary text-2xs mt-0.5">
                  {keyLoading ? '확인 중…' : keyMask ?? '미등록'}
                </Text>
              </View>
              <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
            </Pressable>
            {!keyMask && !keyLoading ? (
              <Text className="text-warning text-2xs mt-2 px-1">
                키를 등록해야 AI 요약을 생성할 수 있습니다.
              </Text>
            ) : null}
          </View>

          {/* Cost notice */}
          <View className="mx-5 mt-6 p-4 bg-accent-50 border border-accent-100 rounded-2xl">
            <Text className="text-accent-700 text-2xs font-extrabold tracking-widest uppercase">
              비용 안내
            </Text>
            <Text className="text-fg-primary text-xs mt-1.5 leading-5">
              모델: <Text className="font-mono">claude-haiku-4-5</Text>{'\n'}
              · 입력 ${'$1'} / 1M tokens · 출력 ${'$5'} / 1M tokens{'\n'}
              · 1회 요약 ≈ 입력 4k + 출력 800 토큰 → ≈ ₩2 (₩1300/USD 기준){'\n'}
              · Anthropic 측에서 사용자 키로 직접 과금 — 앱 운영비 0
            </Text>
          </View>

          {/* Cache management */}
          <View className="px-5 mt-6">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2.5 px-1">
              캐시
            </Text>
            <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden">
              <View className="px-4 py-3.5 flex-row items-center border-b border-bg-tertiary">
                <View className="w-9 h-9 rounded-full bg-bg-secondary items-center justify-center mr-3">
                  <RefreshCw size={16} color="#4E5968" strokeWidth={2} />
                </View>
                <View className="flex-1">
                  <Text className="text-fg-primary text-base font-semibold">저장된 요약</Text>
                  <Text className="text-fg-tertiary text-2xs mt-0.5">
                    가이드라인별 캐시 — 재요청 시 비용 0
                  </Text>
                </View>
                <Text className="text-fg-secondary text-sm tabular-nums mr-1">
                  {cacheCount}건
                </Text>
              </View>
              <Pressable
                onPress={onClearCache}
                disabled={cacheCount === 0}
                accessibilityRole="button"
                accessibilityLabel="캐시 초기화"
                style={{ opacity: cacheCount === 0 ? 0.4 : 1 }}
                className="px-4 py-3.5 flex-row items-center active:bg-bg-secondary"
              >
                <View className="w-9 h-9 rounded-full bg-rose-50 items-center justify-center mr-3">
                  <Trash2 size={16} color="#DC2626" strokeWidth={2} />
                </View>
                <Text className="text-danger text-base font-semibold flex-1">
                  캐시 초기화
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Hallucination disclaimer */}
          <View className="mx-5 mt-6 p-4 bg-amber-50 border border-amber-200 rounded-2xl">
            <View className="flex-row items-start">
              <AlertTriangle size={16} color="#D97706" strokeWidth={2.4} />
              <View className="flex-1 ml-2">
                <Text className="text-amber-700 text-2xs font-extrabold tracking-widest uppercase">
                  주의사항 (Hallucination)
                </Text>
                <Text className="text-fg-primary text-xs mt-1.5 leading-5">
                  AI 가 본문에 없는 내용을 만들어낼 수 있습니다. 모든 권고는
                  인용 섹션이 표시되며, 임상 판단은 반드시 원문을 직접 확인 후
                  의료진 책임 하에 이루어져야 합니다.
                </Text>
              </View>
            </View>
          </View>

          <Text className="text-fg-tertiary text-2xs mt-6 px-8 text-center leading-4">
            교육 · 참고용 · 진료 판단은 의료진의 책임입니다
          </Text>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
