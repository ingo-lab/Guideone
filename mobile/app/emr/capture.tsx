import { Stack, useRouter } from 'expo-router';
import { BookOpen, Camera, ScanEye, ShieldCheck } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  extractEMR,
  saveAsMemo,
  useEmrCapture,
  type OCRResult,
} from '@/features/emr-vision';
import { useSettingsStore } from '@/stores/settings';

/**
 * EMR Vision — capture screen (Phase 0 stub).
 *
 * Wired behind useSettingsStore.emrVisionEnabled feature flag. The screen
 * exercises the full pipeline (capture → extract) so reviewers can see field
 * shapes without any real camera or API access.
 */
export default function EmrCaptureScreen() {
  const router = useRouter();
  const enabled = useSettingsStore((s) => s.emrVisionEnabled);
  const { capture, isCapturing, permission, error } = useEmrCapture();
  const [result, setResult] = useState<OCRResult | null>(null);
  const [extracting, setExtracting] = useState(false);

  if (!enabled) {
    return (
      <SafeAreaView edges={['top']} className="flex-1 bg-bg-primary">
        <Stack.Screen options={{ title: 'EMR Vision' }} />
        <View className="flex-1 items-center justify-center px-8">
          <ScanEye size={48} color="#8B95A1" strokeWidth={1.6} />
          <Text className="text-fg-primary text-lg font-extrabold mt-4 text-center">
            EMR Vision (베타)
          </Text>
          <Text className="text-fg-secondary text-sm mt-2 text-center leading-5">
            이 기능은 옵트인 베타입니다. 설정에서 활성화 후 다시 시도해 주세요.
          </Text>
          <Pressable
            onPress={() => router.back()}
            className="mt-6 bg-bg-secondary px-5 py-3 rounded-xl"
          >
            <Text className="text-fg-primary font-bold">뒤로</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  async function onShutter() {
    const img = await capture();
    if (!img) {
      if (error) Alert.alert('촬영 오류', error);
      return;
    }
    setExtracting(true);
    try {
      const r = await extractEMR(img);
      setResult(r);
    } finally {
      setExtracting(false);
    }
  }

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ title: 'EMR 촬영' }} />
      <SafeAreaView edges={['top']} className="flex-1">
        <ScrollView contentContainerClassName="pb-24">
          {/* Privacy banner */}
          <View className="m-5 p-4 bg-accent-50 border border-accent-100 rounded-2xl flex-row">
            <ShieldCheck size={20} color="#0B7285" strokeWidth={2} />
            <View className="ml-3 flex-1">
              <Text className="text-accent-700 text-xs font-extrabold tracking-wide uppercase">
                개인정보 보호
              </Text>
              <Text className="text-fg-primary text-sm mt-1 leading-5">
                사진은 디바이스에서 마스킹된 뒤에만 분석에 사용되며 저장 / 업로드되지 않습니다.
              </Text>
            </View>
          </View>

          {/* Mock viewfinder */}
          <View className="mx-5 aspect-[3/4] bg-fg-primary/90 rounded-3xl items-center justify-center overflow-hidden">
            <Camera size={56} color="#FFFFFF" strokeWidth={1.4} />
            <Text className="text-white text-xs mt-3 opacity-80">
              {permission === 'granted' ? '미리보기 (Phase 0 mock)' : '카메라 권한 필요'}
            </Text>
          </View>

          {/* Shutter */}
          <View className="px-5 mt-6">
            <Pressable
              onPress={onShutter}
              disabled={isCapturing || extracting}
              className="bg-accent-500 active:bg-accent-600 rounded-2xl py-4 items-center disabled:opacity-50"
            >
              <Text className="text-white text-base font-extrabold tracking-tight">
                {isCapturing ? '촬영 중…' : extracting ? '분석 중…' : '촬영'}
              </Text>
            </Pressable>
          </View>

          {/* Result */}
          {result ? (
            <View className="mx-5 mt-6 bg-white border border-bg-tertiary rounded-2xl p-4">
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase">
                추출 결과 · {result.source} · {result.durationMs}ms
              </Text>
              <Text className="text-fg-primary text-sm font-bold mt-3">
                마스킹된 텍스트
              </Text>
              <Text className="text-fg-secondary text-xs mt-1 leading-5">
                {result.maskedText}
              </Text>
              <Text className="text-fg-primary text-sm font-bold mt-4">
                필드 ({result.fields.length})
              </Text>
              <View className="mt-2">
                {result.fields.map((f, i) => (
                  <View key={i} className="flex-row py-1.5 border-b border-bg-tertiary">
                    <Text className="text-fg-tertiary text-xs uppercase w-20">{f.kind}</Text>
                    <Text className="text-fg-primary text-sm font-semibold w-20">{f.key}</Text>
                    <Text className="text-fg-primary text-sm flex-1">
                      {f.value}{f.unit ? ` ${f.unit}` : ''}
                      {f.flag ? ` (${f.flag})` : ''}
                    </Text>
                  </View>
                ))}
              </View>
              <Text className="text-fg-tertiary text-2xs mt-3">
                마스킹된 PHI: {result.redactedFields.length}건 ·
                {' '}{result.redactedFields.map((r) => r.kind).join(', ') || '없음'}
              </Text>

              {/* Match — bridge to /emr/match */}
              <Pressable
                onPress={() => {
                  const { body, specialtyHint, icd10Hints } = saveAsMemo(result);
                  const qs = new URLSearchParams();
                  qs.set('memo', body);
                  if (specialtyHint) qs.set('specialty', specialtyHint);
                  if (icd10Hints.length) qs.set('icd', icd10Hints.join(','));
                  router.push(`/emr/match?${qs.toString()}`);
                }}
                className="mt-4 bg-accent-500 active:bg-accent-600 rounded-xl py-3 flex-row items-center justify-center"
              >
                <BookOpen size={14} color="#FFFFFF" strokeWidth={2.4} />
                <Text className="text-white text-sm font-extrabold ml-2">
                  관련 가이드라인 찾기
                </Text>
              </Pressable>
              <Text className="text-fg-tertiary text-2xs mt-2 text-center">
                참고용 매칭 — 진료 판단은 의료진 책임
              </Text>
            </View>
          ) : null}

          <Text className="text-fg-tertiary text-2xs text-center mt-6 px-8 leading-4">
            교육 · 참고용 · 진료 판단은 의료진의 책임입니다
          </Text>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
