/**
 * Round 114 — Rounds Mode: VoiceMemo molecule (Phase 0 placeholder)
 *
 * Phase 0: Shows microphone button. Tap shows "Phase 1 예정" toast.
 * Phase 1: Tap → record → Whisper-ko transcription → PHI scan → save.
 *
 * TODO Round 115 — voice memo full implementation (Whisper-ko + PHI scan).
 *
 * F250 compliant.
 * A11Y: accessibilityRole="button", clear label.
 */

import { Mic } from 'lucide-react-native';
import { Pressable, Text, View, Platform, ToastAndroid, Alert } from 'react-native';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface VoiceMemoProps {
  patientId: string;
  onTranscriptReady?: (text: string) => void;
  /** Phase 0: always true (disabled). Phase 1: false when online. */
  disabled?: boolean;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function VoiceMemo({
  onTranscriptReady: _onTranscriptReady,
  disabled = true,
}: VoiceMemoProps) {
  function handlePress() {
    if (Platform.OS === 'android') {
      ToastAndroid.show('음성 입력은 다음 버전에서 지원됩니다', ToastAndroid.SHORT);
    } else {
      Alert.alert(
        '음성 입력',
        '음성 입력은 다음 버전에서 지원됩니다.\n현재는 텍스트로 입력해 주세요.',
        [{ text: '확인' }],
      );
    }
  }

  return (
    <Pressable
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel="음성 메모 — 다음 버전에서 지원 예정"
      accessibilityState={{ disabled: true }}
      className="flex-row items-center px-3 py-2 rounded-xl bg-bg-secondary dark:bg-bg-d-secondary opacity-50 active:opacity-40"
    >
      <Mic size={18} color="#9CA3AF" strokeWidth={2} />
      <Text className="ml-1.5 text-sm text-fg-tertiary dark:text-fg-d-tertiary font-medium">
        음성
      </Text>
      <View className="ml-1.5 px-1.5 py-0.5 bg-fg-tertiary/20 dark:bg-fg-d-tertiary/20 rounded">
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold">
          Phase 1
        </Text>
      </View>
    </Pressable>
  );
}
