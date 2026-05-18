/**
 * TimeoutOverlay — R188 Tier 1 #5
 *
 * Shown when a loading operation exceeds 5 s (or custom threshold).
 * Provides "다시 시도" and "취소" actions.
 *
 * Design:
 *   - Semi-transparent overlay (bg-black/40) over the loading area
 *   - Card with message + two buttons
 *
 * Usage:
 *   <TimeoutOverlay
 *     visible={timedOut}
 *     onRetry={() => { reset(); refetch(); }}
 *     onCancel={() => reset()}
 *   />
 *
 * F250 compliant — no action verbs in labels; uses 정보 표현.
 */

import { Pressable, Text, View } from 'react-native';
import { StateButton } from '@/ui/atoms/StateButton';

export interface TimeoutOverlayProps {
  /** Whether the overlay is visible. */
  visible: boolean;
  /** Called when user taps "다시 시도". */
  onRetry: () => void;
  /** Called when user taps "취소". */
  onCancel: () => void;
  /** Optional custom message. */
  message?: string;
}

export function TimeoutOverlay({
  visible,
  onRetry,
  onCancel,
  message = '시간이 초과됐어요.\n네트워크 상태를 확인하고 다시 시도해 주세요.',
}: TimeoutOverlayProps) {
  if (!visible) return null;

  return (
    <View
      className="absolute inset-0 bg-black/40 items-center justify-center z-50"
      accessibilityViewIsModal
      accessibilityLiveRegion="assertive"
    >
      <View className="bg-bg-primary rounded-2xl mx-8 p-5 shadow-xl">
        <Text
          className="text-fg-primary text-base font-extrabold text-center mb-2"
          allowFontScaling
        >
          응답 없음
        </Text>
        <Text
          className="text-fg-secondary text-sm text-center leading-5 mb-5"
          allowFontScaling
        >
          {message}
        </Text>
        <View className="flex-row gap-3 justify-center">
          <Pressable
            onPress={onCancel}
            className="flex-1 items-center justify-center py-2.5 rounded-lg bg-bg-secondary border border-bg-tertiary"
            accessibilityRole="button"
            accessibilityLabel="취소"
          >
            <Text className="text-fg-secondary text-sm font-bold" allowFontScaling>
              취소
            </Text>
          </Pressable>
          <View className="flex-1">
            <StateButton
              variant="primary"
              size="md"
              fullWidth
              onPress={onRetry}
              accessibilityLabel="다시 시도"
            >
              다시 시도
            </StateButton>
          </View>
        </View>
      </View>
    </View>
  );
}
