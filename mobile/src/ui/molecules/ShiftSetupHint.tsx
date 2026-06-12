/**
 * ShiftSetupHint (SS01) — 콜드스타트 코칭.
 *
 * 첫 실행(근무 상태가 시간 추측뿐 + 당직 일정 0)일 때 글랜스 아래 1줄 코치:
 * "근무를 알려주면 글랜스·도구가 자동으로 맞춰져요" + 당직 일정 추가 CTA + 닫기(×).
 * 한 번 dismiss 하거나 근무를 알려주면(source!=='time') 더는 안 뜸 — 표시 조건은 홈에서 판정.
 *
 * SaMD-safe(F250 명사형). PHI 0. 디자인 토큰 + 다크모드 only(raw hex 0).
 */
import { Pressable, Text, View } from 'react-native';

import { t } from '@/i18n/strings';
import { useSettingsStore } from '@/stores/settings';

export interface ShiftSetupHintProps {
  visible: boolean;
  /** "당직 일정 추가" 탭 → 일정 화면으로. */
  onAdd: () => void;
  /** 닫기(×) — 영구 dismiss. */
  onDismiss: () => void;
  testID?: string;
}

export function ShiftSetupHint({
  visible,
  onAdd,
  onDismiss,
  testID = 'home-shift-setup-hint',
}: ShiftSetupHintProps) {
  const lang = useSettingsStore((s) => s.lang);
  if (!visible) return null;

  return (
    <View
      testID={testID}
      className="flex-row items-center rounded-2xl border border-accent-200 bg-accent-50 px-3.5 py-3 dark:border-accent-700 dark:bg-bg-d-secondary"
    >
      <Text
        className="flex-1 text-2xs font-semibold text-accent-800 dark:text-accent-300"
        numberOfLines={2}
      >
        {t(lang, 'shiftsetup.text')}
      </Text>
      <Pressable
        onPress={onAdd}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={t(lang, 'shiftsetup.cta')}
        className="ml-2 rounded-full bg-accent-500 px-3 py-1.5"
      >
        <Text className="text-2xs font-bold text-white">{t(lang, 'shiftsetup.cta')}</Text>
      </Pressable>
      <Pressable
        onPress={onDismiss}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={t(lang, 'shiftsetup.a11y.dismiss')}
        className="ml-1 p-1"
      >
        <Text
          className="text-sm font-bold text-fg-tertiary dark:text-fg-d-tertiary"
          importantForAccessibility="no"
        >
          ✕
        </Text>
      </Pressable>
    </View>
  );
}
