/**
 * ShiftSetupHint (SS01) — 콜드스타트 코칭.
 *
 * 첫 실행(근무 상태가 시간 추측뿐 + 당직 일정 0)일 때 글랜스 아래 코치:
 * "근무를 알려주면 글랜스·도구가 자동으로 맞춰져요".
 *
 * R291: onPaste 가 주어지면 "근무표 붙여넣기"를 1차(primary) CTA 로, "당직 일정 추가"를
 * 2차(secondary)로 표시 — 한 번에 당직표를 넣어 마찰을 줄인다(PG02 도달률). onPaste 가
 * 없으면 기존 단일 CTA(onAdd) 레이아웃(하위호환). 닫기(×)는 영구 dismiss. 표시 조건은 홈에서 판정.
 *
 * SaMD-safe(F250 명사형). PHI 0. 디자인 토큰 + 다크모드 only(raw hex 0).
 */
import { Pressable, Text, View } from 'react-native';

import { t } from '@/i18n/strings';
import { useSettingsStore } from '@/stores/settings';

export interface ShiftSetupHintProps {
  visible: boolean;
  /** "당직 일정 추가" 탭 → 일정 화면으로(onPaste 있으면 2차 CTA). */
  onAdd: () => void;
  /** "근무표 붙여넣기" 탭 → 붙여넣기 시트(1차 CTA). 주어지면 primary 로 표시. */
  onPaste?: () => void;
  /** 닫기(×) — 영구 dismiss. */
  onDismiss: () => void;
  testID?: string;
}

export function ShiftSetupHint({
  visible,
  onAdd,
  onPaste,
  onDismiss,
  testID = 'home-shift-setup-hint',
}: ShiftSetupHintProps) {
  const lang = useSettingsStore((s) => s.lang);
  if (!visible) return null;

  const dismissBtn = (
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
  );

  // 하위호환: onPaste 미제공 → 기존 단일 CTA(onAdd) 한 줄 레이아웃.
  if (!onPaste) {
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
        {dismissBtn}
      </View>
    );
  }

  // R291: 2행 카드 — 메시지+닫기 / [붙여넣기(primary) · 일정 추가(secondary)].
  return (
    <View
      testID={testID}
      className="rounded-2xl border border-accent-200 bg-accent-50 px-3.5 py-3 dark:border-accent-700 dark:bg-bg-d-secondary"
    >
      <View className="flex-row items-start">
        <Text
          className="flex-1 text-2xs font-semibold text-accent-800 dark:text-accent-300"
          numberOfLines={2}
        >
          {t(lang, 'shiftsetup.text')}
        </Text>
        {dismissBtn}
      </View>
      <View className="mt-2.5 flex-row items-center">
        <Pressable
          onPress={onPaste}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={t(lang, 'shiftsetup.paste')}
          className="rounded-full bg-accent-500 px-3.5 py-1.5"
        >
          <Text className="text-2xs font-bold text-white">{t(lang, 'shiftsetup.paste')}</Text>
        </Pressable>
        <Pressable
          onPress={onAdd}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={t(lang, 'shiftsetup.cta')}
          className="ml-2 px-2.5 py-1.5"
        >
          <Text className="text-2xs font-semibold text-accent-700 dark:text-accent-300">
            {t(lang, 'shiftsetup.cta')}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
