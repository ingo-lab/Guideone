/**
 * PreCallForecast (R285) — "당직 예보" 선제 브리핑.
 *
 * idea-collider(SS01 당직 워크플로 × 점균 Physarum 예측적 준비) 산출. 다음 당직이 내일(D-1)이면
 * 당직 *도착 전에* 야간 키트(콜·약물·인계·집중리더)를 홈에 pre-stage — reactive glance 가
 * 처음으로 미래 상태를 현재에 준비(anticipatory). 점균이 냉기 충격 전에 미리 대비하듯.
 *
 * visible=false → null. ShiftToolsRail(state='oncall', showEyebrow=false) 재사용.
 * SaMD 비접촉(준비물 네비) · PHI 0 · F250 명사형 · 디자인 토큰 only.
 */
import { Text, View } from 'react-native';

import { t } from '@/i18n/strings';
import { useSettingsStore } from '@/stores/settings';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { ShiftToolsRail } from '@/ui/molecules/ShiftToolsRail';

export interface PreCallForecastProps {
  /** 다음 당직이 내일(D-1)일 때만 true. */
  visible: boolean;
  testID?: string;
}

export function PreCallForecast({ visible, testID = 'home-precall' }: PreCallForecastProps) {
  const lang = useSettingsStore((s) => s.lang);
  if (!visible) return null;

  return (
    <View testID={testID}>
      <Eyebrow>{t(lang, 'precall.eyebrow')}</Eyebrow>
      <View className="rounded-2xl border border-warning-200 bg-warning-50 px-3.5 py-3 dark:border-warning-700 dark:bg-bg-d-secondary">
        <Text className="text-xs font-extrabold text-warning-800 dark:text-warning-300">
          {t(lang, 'precall.title')}
        </Text>
        <Text className="mt-0.5 text-2xs font-semibold text-warning-700 dark:text-warning-400">
          {t(lang, 'precall.sub')}
        </Text>
        <View className="mt-2">
          {/* 야간 키트 pre-stage — ShiftToolsRail 재사용(eyebrow 숨김). */}
          <ShiftToolsRail state="oncall" showEyebrow={false} testID="precall-tools" />
        </View>
      </View>
    </View>
  );
}
