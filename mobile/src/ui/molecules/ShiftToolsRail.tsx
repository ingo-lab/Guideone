/**
 * ShiftToolsRail (SS01) — 근무 상태별 도구 레일.
 *
 * 근무 상태(근무·당직·오프)에 맞는 기존 도구를 홈에 노출 — wedge 의 연결성 payoff
 * ("당직 → 콜 기록·약물·인계·집중 리더"). roleToolsMap 기반 MyToolsWidget(역할)과 직교:
 * 이건 콜 사이클 위치(state) 기반. 데이터는 정적 map(스토어 읽기 0 → loop-safe).
 *
 * state=null(학생·연구자) → null 렌더. 네비게이션이 유일한 side effect.
 * SaMD-safe(F250): 명사형 라벨. 디자인 토큰 + 다크모드 only(raw hex 0). TS strict.
 */
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';

import type { ShiftState } from '@/features/shiftState/resolveShiftState';
import { toolsForShiftState } from '@/data/shiftStateTools';
import { t } from '@/i18n/strings';
import { useSettingsStore } from '@/stores/settings';
import { ICON_HIT_SLOP } from '@/theme/spacing';
import { Eyebrow } from '@/ui/atoms/Eyebrow';

export interface ShiftToolsRailProps {
  /** 현재 근무 상태. null = 근무 개념 N/A(학생·연구자) → 미표시. */
  state: ShiftState | 'postcall' | null;
  /** 섹션 eyebrow 노출. 다른 카드(당직 예보) 안에 임베드 시 false. */
  showEyebrow?: boolean;
  testID?: string;
}

export function ShiftToolsRail({
  state,
  showEyebrow = true,
  testID = 'home-shift-tools',
}: ShiftToolsRailProps) {
  const lang = useSettingsStore((s) => s.lang);
  const router = useRouter();

  if (state === null) return null;
  const tools = toolsForShiftState(state);
  if (tools.length === 0) return null;

  return (
    <View testID={testID}>
      {showEyebrow ? <Eyebrow>{t(lang, 'shifttools.eyebrow')}</Eyebrow> : null}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 8, paddingVertical: 2 }}
      >
        {tools.map((tool) => {
          const label = lang === 'en' ? tool.labelEn : tool.labelKo;
          return (
            <Pressable
              key={tool.href}
              onPress={() => router.push(tool.href as never)}
              hitSlop={ICON_HIT_SLOP}
              accessibilityRole="button"
              accessibilityLabel={t(lang, 'shifttools.a11y.tile').replace('{label}', label)}
              className="items-center bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-3.5 py-3 active:bg-bg-secondary dark:active:bg-bg-d-elevated"
              style={{ minWidth: 78 }}
            >
              {/* 장식용 이모지 — 라벨이 이미 읽히므로 별도 낭독 방지. */}
              <Text className="text-xl mb-1" importantForAccessibility="no">
                {tool.icon}
              </Text>
              <Text
                className="text-fg-primary dark:text-fg-d-primary text-2xs font-extrabold tracking-tight"
                numberOfLines={1}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}
