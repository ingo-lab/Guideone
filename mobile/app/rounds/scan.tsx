/**
 * Round 215 — Rounds chart-scan → alias-only patient.
 *
 * Route: /rounds/scan
 *
 * Flow:
 *   1. Feature gate (emrVisionEnabled). When off → fallback screen (mirrors
 *      app/emr/capture.tsx). Manual add on the start screen still works.
 *   2. Pick a chart image (reuse useEmrCapture — same approach as capture.tsx).
 *   3. Run anonymizeAndExtract → derive a SUGGESTED { alias, diagnosis, room }
 *      via deriveScanSuggestion (non-PHI tokens only — never a name).
 *   4. Show the suggestion in editable TextInputs. Run isPhiSafeAlias live.
 *   5. On confirm → router.replace('/rounds/start', encodeScanParams(...)) so
 *      the start screen appends it to pendingPatients exactly like manual add.
 *
 * Privacy:
 *   - Image bytes are dropped by the extract pipeline after OCR.
 *   - Only { alias, diagnosis, room } leave this screen — no PHI.
 *   - Alias must pass isPhiSafeAlias before confirm is enabled.
 *
 * F250: no action verbs in any UI string ("차트 스캔으로 추가", "스캔 결과",
 *       "별칭", "진단명").
 *
 * @client-component
 */

'use client';

import { Stack, useRouter } from 'expo-router';
import { CheckCircle, ScanEye, ShieldCheck } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { anonymizeAndExtract, useEmrCapture } from '@/features/emr-vision';
import { isPhiSafeAlias, phiRejectionReason } from '@/features/rounds/aliasGuard';
import {
  deriveScanSuggestion,
  encodeScanParams,
} from '@/features/rounds/scanSuggestion';
import { useSettingsStore } from '@/stores/settings';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { PhiWarningBanner } from '@/ui/organisms/PhiWarningBanner';

// ---------------------------------------------------------------------------
// Flow state
// ---------------------------------------------------------------------------

type FlowStep =
  | 'capture' // pick a chart image
  | 'extracting' // OCR + anonymize in progress
  | 'review'; // editable suggestion + confirm

// ---------------------------------------------------------------------------
// Screen
// ---------------------------------------------------------------------------

export default function RoundsScanScreen() {
  const router = useRouter();
  const lang = useSettingsStore((s) => s.lang);
  const enabled = useSettingsStore((s) => s.emrVisionEnabled);
  const { capture, isCapturing, error: captureError } = useEmrCapture();

  const [step, setStep] = useState<FlowStep>('capture');
  const [aliasInput, setAliasInput] = useState('');
  const [diagnosisInput, setDiagnosisInput] = useState('');
  const [roomInput, setRoomInput] = useState('');
  const [phiWarning, setPhiWarning] = useState<string | null>(null);
  const [extractError, setExtractError] = useState<string | null>(null);

  const aliasSafe =
    aliasInput.trim().length > 0 && isPhiSafeAlias(aliasInput.trim());

  // ---------------------------------------------------------------------------
  // Handlers
  // ---------------------------------------------------------------------------

  function handleAliasChange(text: string) {
    setAliasInput(text);
    if (text.trim().length > 0 && !isPhiSafeAlias(text.trim())) {
      setPhiWarning(phiRejectionReason(text.trim()));
    } else {
      setPhiWarning(null);
    }
  }

  const onPickImage = useCallback(async () => {
    setExtractError(null);
    const img = await capture();
    if (!img) {
      if (captureError) Alert.alert('이미지 선택 오류', captureError);
      return;
    }
    setStep('extracting');
    try {
      const memo = await anonymizeAndExtract(img);
      const suggestion = deriveScanSuggestion(memo);
      setAliasInput(suggestion.alias);
      setDiagnosisInput(suggestion.diagnosis);
      setRoomInput(suggestion.room);
      setPhiWarning(
        isPhiSafeAlias(suggestion.alias)
          ? null
          : phiRejectionReason(suggestion.alias),
      );
      setStep('review');
    } catch (e) {
      const msg = e instanceof Error ? e.message : '분석 중 오류가 발생했어요.';
      setExtractError(msg);
      setStep('capture');
    }
  }, [capture, captureError]);

  const onConfirm = useCallback(() => {
    const alias = aliasInput.trim();
    if (!alias || !isPhiSafeAlias(alias)) {
      setPhiWarning(phiRejectionReason(alias || ' '));
      return;
    }
    const diagnosis = diagnosisInput.trim();
    if (diagnosis && !isPhiSafeAlias(diagnosis)) {
      setPhiWarning(phiRejectionReason(diagnosis));
      return;
    }
    router.replace({
      pathname: '/rounds/start',
      params: encodeScanParams({
        alias,
        diagnosis: diagnosis || '진단 미설정',
        room: roomInput.replace(/[^0-9]/g, ''),
      }),
    });
  }, [aliasInput, diagnosisInput, roomInput, router]);

  // ---------------------------------------------------------------------------
  // Feature gate (mirrors app/emr/capture.tsx)
  // ---------------------------------------------------------------------------

  if (!enabled) {
    return (
      <SafeAreaView
        edges={['top']}
        className="flex-1 bg-bg-primary dark:bg-bg-d-primary"
      >
        <Stack.Screen options={{ title: '차트 스캔', headerShown: false }} />
        <View className="flex-1 items-center justify-center px-8">
          <ScanEye size={48} color="#8B95A1" strokeWidth={1.6} />
          <Text className="text-fg-primary dark:text-fg-d-primary text-lg font-extrabold mt-4 text-center">
            차트 스캔 (베타)
          </Text>
          <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-2 text-center leading-5">
            설정에서 활성화 후 다시 시도해 주세요. 환자는 직접 입력으로도 추가할
            수 있어요.
          </Text>
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="뒤로"
            className="mt-6 bg-bg-secondary dark:bg-bg-d-secondary px-5 py-3 rounded-xl active:opacity-70"
          >
            <Text className="text-fg-primary dark:text-fg-d-primary font-bold">
              뒤로
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      className="flex-1 bg-bg-primary dark:bg-bg-d-primary"
    >
      <Stack.Screen options={{ headerShown: false }} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        {/* Nav bar */}
        <View className="flex-row items-center px-4 py-3">
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="취소"
            className="p-2 -ml-2 active:opacity-60"
          >
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-base">
              취소
            </Text>
          </Pressable>
          <Text className="flex-1 text-center text-base font-bold text-fg-primary dark:text-fg-d-primary">
            차트 스캔으로 추가
          </Text>
          <View className="w-12" />
        </View>

        <ScrollView
          contentContainerClassName="pb-32"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Privacy reminder */}
          <View className="mx-4 mt-1 mb-3 p-3 bg-accent-50 dark:bg-accent-900/20 border border-accent-100 dark:border-accent-800 rounded-2xl flex-row">
            <ShieldCheck size={16} color="#0B7285" strokeWidth={2} />
            <Text className="text-accent-700 dark:text-accent-300 text-xs font-semibold ml-2 flex-1 leading-5">
              사진은 디바이스에서 익명 처리 후 즉시 폐기돼요. 이름·번호는 저장되지
              않아요.
            </Text>
          </View>

          <PhiWarningBanner variant="static" />

          {phiWarning ? (
            <PhiWarningBanner
              variant="warning"
              reason={phiWarning}
              onDismiss={() => setPhiWarning(null)}
            />
          ) : null}

          {step === 'capture' ? (
            <View className="mx-4">
              {/* Placeholder viewfinder */}
              <View className="aspect-[3/4] bg-fg-primary/90 dark:bg-black/60 rounded-3xl items-center justify-center overflow-hidden">
                <ScanEye size={56} color="#FFFFFF" strokeWidth={1.4} />
                <Text className="text-white text-xs mt-3 opacity-80">
                  차트 이미지 선택 (Phase 0)
                </Text>
              </View>

              {extractError ? (
                <View className="mt-3 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 rounded-xl p-3">
                  <Text className="text-rose-900 dark:text-rose-300 text-xs">
                    {extractError}
                  </Text>
                </View>
              ) : null}

              <Pressable
                onPress={onPickImage}
                disabled={isCapturing}
                accessibilityRole="button"
                accessibilityLabel="차트 이미지 선택"
                className="mt-5 bg-accent-500 active:bg-accent-600 disabled:opacity-50 rounded-2xl py-4 items-center"
              >
                <Text className="text-white text-base font-extrabold tracking-tight">
                  {isCapturing ? '불러오는 중…' : '차트 이미지 선택'}
                </Text>
              </Pressable>
            </View>
          ) : null}

          {step === 'extracting' ? (
            <View className="items-center justify-center px-8 py-16">
              <ScanEye size={48} color="#0B7285" strokeWidth={1.4} />
              <Text className="text-fg-primary dark:text-fg-d-primary text-base font-bold mt-5 text-center">
                익명 처리 중…
              </Text>
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-2 text-center">
                이미지는 처리 즉시 폐기돼요
              </Text>
            </View>
          ) : null}

          {step === 'review' ? (
            <View className="mx-4 bg-token-surface-elevated dark:bg-bg-d-secondary rounded-2xl px-4 py-4 border border-token-border dark:border-bg-d-tertiary">
              <Eyebrow>스캔 결과 (수정 가능)</Eyebrow>

              <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs mt-1 mb-3 leading-5">
                자동 생성된 별칭은 이름이 아닌 진단 태그 기반이에요. 필요하면 직접
                수정한 뒤 목록에 추가하세요.
              </Text>

              {/* Alias */}
              <View className="mb-3">
                <Text className="text-xs text-fg-tertiary dark:text-fg-d-tertiary mb-1">
                  별칭 (이름 입력 금지)
                </Text>
                <TextInput
                  value={aliasInput}
                  onChangeText={handleAliasChange}
                  placeholder="예: 침대7 #폐렴"
                  placeholderTextColor="#9CA3AF"
                  accessibilityLabel="환자 별칭 — 침대번호와 진단 태그만 입력하세요"
                  className="bg-bg-primary dark:bg-bg-d-primary border border-token-border dark:border-bg-d-tertiary rounded-xl px-4 py-3 text-base text-fg-primary dark:text-fg-d-primary"
                />
              </View>

              {/* Diagnosis */}
              <View className="mb-3">
                <Text className="text-xs text-fg-tertiary dark:text-fg-d-tertiary mb-1">
                  진단명
                </Text>
                <TextInput
                  value={diagnosisInput}
                  onChangeText={setDiagnosisInput}
                  placeholder="예: 폐렴, 심부전"
                  placeholderTextColor="#9CA3AF"
                  accessibilityLabel="진단명 입력"
                  className="bg-bg-primary dark:bg-bg-d-primary border border-token-border dark:border-bg-d-tertiary rounded-xl px-4 py-3 text-base text-fg-primary dark:text-fg-d-primary"
                />
              </View>

              {/* Room */}
              <View className="mb-4">
                <Text className="text-xs text-fg-tertiary dark:text-fg-d-tertiary mb-1">
                  호실 (선택, 비우면 자동)
                </Text>
                <View className="flex-row items-center bg-bg-primary dark:bg-bg-d-primary border border-token-border dark:border-bg-d-tertiary rounded-xl px-4 py-3">
                  <TextInput
                    value={roomInput}
                    onChangeText={(v) => setRoomInput(v.replace(/[^0-9]/g, ''))}
                    keyboardType="number-pad"
                    placeholder="예: 712"
                    placeholderTextColor="#9CA3AF"
                    maxLength={4}
                    accessibilityLabel="환자 호실 (선택)"
                    className="flex-1 text-base text-fg-primary dark:text-fg-d-primary"
                  />
                  <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm ml-2">
                    호
                  </Text>
                </View>
              </View>

              {/* Confirm */}
              <Pressable
                onPress={onConfirm}
                disabled={!aliasSafe}
                accessibilityRole="button"
                accessibilityLabel="스캔 결과를 목록에 추가"
                className="flex-row items-center justify-center py-3 bg-accent-500 active:bg-accent-600 disabled:opacity-40 rounded-xl"
              >
                <CheckCircle size={18} color="#FFFFFF" strokeWidth={2.4} />
                <Text className="ml-1.5 text-sm font-extrabold text-white">
                  목록에 추가
                </Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  setStep('capture');
                  setExtractError(null);
                  setPhiWarning(null);
                }}
                accessibilityRole="button"
                accessibilityLabel="다시 선택"
                className="items-center py-3 mt-1"
              >
                <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-sm">
                  다시 선택
                </Text>
              </Pressable>
            </View>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>

      <DisclaimerFooter lang={lang} />
    </SafeAreaView>
  );
}
