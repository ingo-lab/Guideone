/**
 * DutyWake (R286) — "당직 항적(Post-Call Descent)".
 *
 * idea-collider(SS01 당직 사이클 × 감압 잠수 부상) 산출. 잠수가 하강이 아니라 *부상*에서
 * 위험하듯, 당직의 위험은 *끝난 다음 날*의 잔여 부하다. 어제(D+1) 당직이었으면 홈에
 * 잔여 closure(콜·인계·복습·D-day)만 포인터로 노출 — 새 작업 0, 휴식 톤. R285 pre-call 의 대칭(하강).
 *
 * visible=false → null. ShiftToolsRail(state='postcall', showEyebrow=false) 재사용.
 * SaMD 비접촉 · PHI 0 · F250 명사형 · 디자인 토큰 only.
 */
import { Text, View } from 'react-native';

import { t } from '@/i18n/strings';
import { useSettingsStore } from '@/stores/settings';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { ShiftToolsRail } from '@/ui/molecules/ShiftToolsRail';

export interface DutyWakeProps {
  /** 어제(D+1)가 당직이었을 때만 true. */
  visible: boolean;
  testID?: string;
}

export function DutyWake({ visible, testID = 'home-dutywake' }: DutyWakeProps) {
  const lang = useSettingsStore((s) => s.lang);
  if (!visible) return null;

  return (
    <View testID={testID}>
      <Eyebrow>{t(lang, 'dutywake.eyebrow')}</Eyebrow>
      <View className="rounded-2xl border border-bg-tertiary bg-bg-secondary px-3.5 py-3 dark:border-bg-d-tertiary dark:bg-bg-d-secondary">
        <Text className="text-xs font-extrabold text-fg-primary dark:text-fg-d-primary">
          {t(lang, 'dutywake.title')}
        </Text>
        <Text className="mt-0.5 text-2xs font-semibold text-fg-secondary dark:text-fg-d-secondary">
          {t(lang, 'dutywake.sub')}
        </Text>
        <View className="mt-2">
          {/* 잔여 closure pre-stage — ShiftToolsRail 재사용(eyebrow 숨김). */}
          <ShiftToolsRail state="postcall" showEyebrow={false} testID="dutywake-tools" />
        </View>
      </View>
    </View>
  );
}
