/**
 * ShiftStateGlance (SS01) — 홈 상단 "내 근무가 곧 홈" 근무 상태 글랜스.
 *
 * 토스 잔액 글랜스 ≅ 당직표 글랜스: 매일 곁눈질하는 본인 근무 상태(근무·당직·오프)를
 * passive 로 보여주고 1탭 교정. 교정값이 ContextResolver override 로 흘러 앱 표면을 재라우팅.
 *
 * state=null(학생·연구자) → null 렌더(근무 개념 N/A).
 * 토큰 only(R116 anti-pattern 준수, hex X). F250: 명사형. PHI 0. SaMD 비접촉.
 */
import { Pressable, Text, View } from 'react-native';

import type {
  ShiftGlance,
  ShiftState,
  ShiftStateSource,
} from '@/features/shiftState/resolveShiftState';
import { t } from '@/i18n/strings';
import { useSettingsStore } from '@/stores/settings';
import { formatDday } from '@/features/dday/ddayCalc';
import type { NextDuty } from '@/features/shiftState/nextDuty';
import { fg } from '@/theme/tokens';

/** 글랜스 hero 카드 lift — 유틸 카드보다 강한 그림자(토큰 색). */
const GLANCE_SHADOW = {
  shadowColor: fg.primary,
  shadowOpacity: 0.07,
  shadowRadius: 10,
  shadowOffset: { width: 0, height: 3 },
  elevation: 3,
} as const;

export interface ShiftStateGlanceProps {
  glance: ShiftGlance;
  onCorrect: (state: ShiftState | null) => void;
  /** 다음 당직 D-count(forward-looking). 없으면 표시 안 함. */
  nextDuty?: NextDuty | null;
  testID?: string;
}

interface StateStyle {
  readonly card: string;
  readonly dot: string;
  readonly label: string;
  /** 좌측 4px accent bar 색 — 상태를 한눈에 구분하는 컬러 엣지(토스 카드 타입 큐). */
  readonly bar: string;
}

// oncall=warning(당직·주의 톤), working=accent(활동), off=중립. 디자인 토큰 only.
const STATE_STYLE: Record<ShiftState, StateStyle> = {
  oncall: {
    card: 'bg-warning-50 border-warning-200 dark:bg-bg-d-secondary dark:border-warning-700',
    dot: 'bg-warning-500',
    label: 'text-warning-800 dark:text-warning-300',
    bar: 'bg-warning-500',
  },
  working: {
    card: 'bg-accent-50 border-accent-200 dark:bg-bg-d-secondary dark:border-accent-700',
    dot: 'bg-accent-500',
    label: 'text-accent-800 dark:text-accent-300',
    bar: 'bg-accent-500',
  },
  off: {
    // 흰 카드 — 홈 hero-zone(톤 배경) 위에서 떠오르게(oncall/working 의 tint 와 동급 lift).
    card: 'bg-bg-primary border-bg-tertiary dark:bg-bg-d-secondary dark:border-bg-d-tertiary',
    dot: 'bg-fg-tertiary',
    label: 'text-fg-primary dark:text-fg-d-primary',
    bar: 'bg-fg-tertiary dark:bg-fg-d-tertiary',
  },
};

const CHIPS: readonly ShiftState[] = ['working', 'oncall', 'off'];

// source → 라벨 키. roster(당직 일정)는 권위적이라 별도 표기, nightshift/time 은 '자동 추정'.
const SOURCE_LABEL_KEY: Record<ShiftStateSource, string> = {
  manual: 'shiftglance.source.manual',
  roster: 'shiftglance.source.roster',
  nightshift: 'shiftglance.source.auto',
  time: 'shiftglance.source.auto',
};

export function ShiftStateGlance({ glance, onCorrect, nextDuty, testID }: ShiftStateGlanceProps) {
  const lang = useSettingsStore((s) => s.lang);

  // 학생·연구자 = 근무(당직) 개념 N/A → 글랜스 미표시.
  if (glance.state === null) return null;

  const style = STATE_STYLE[glance.state];
  const stateLabel = t(lang, `shiftglance.state.${glance.state}`);
  const sourceLabel = t(lang, SOURCE_LABEL_KEY[glance.source]);
  // 오늘 당직(D-DAY)이면 state 가 이미 '당직 중'을 표시 → 중복 'D-DAY' 숨김(미래만 표시).
  const nextDutyText =
    nextDuty != null && nextDuty.days > 0
      ? t(lang, 'shiftglance.nextduty').replace('{dday}', formatDday(nextDuty.days))
      : null;
  const a11yBanner = [
    t(lang, 'shiftglance.a11y.banner').replace('{state}', stateLabel).replace('{source}', sourceLabel),
    nextDutyText,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <View testID={testID}>
      {/* Hero 카드 — 홈의 focal point(토스 잔액 ≅ 당직표). 좌측 accent bar + lift 그림자. */}
      <View
        className={`relative overflow-hidden rounded-2xl border px-5 py-5 ${style.card}`}
        style={GLANCE_SHADOW}
        accessibilityRole="summary"
        accessibilityLabel={a11yBanner}
      >
        <View
          className={`absolute left-0 top-0 bottom-0 w-1 ${style.bar}`}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        />
        <View className="flex-row items-center">
          <View
            className={`w-2.5 h-2.5 rounded-full ${style.dot}`}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          />
          <Text className={`ml-2.5 text-2xl font-extrabold ${style.label}`}>{stateLabel}</Text>
          <Text className="ml-auto text-2xs font-semibold text-fg-secondary dark:text-fg-d-secondary">
            {sourceLabel}
          </Text>
        </View>
        {nextDutyText ? (
          <Text className="mt-1.5 text-sm font-bold text-warning-700 dark:text-warning-400">
            {nextDutyText}
          </Text>
        ) : null}
      </View>

      <View className="flex-row mt-2.5" style={{ gap: 8 }}>
        {CHIPS.map((chip) => {
          const active = glance.state === chip && glance.source === 'manual';
          const label = t(lang, `shiftglance.state.${chip}`);
          return (
            <Pressable
              key={chip}
              onPress={() => onCorrect(active ? null : chip)}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              accessibilityLabel={t(lang, 'shiftglance.a11y.chip').replace('{label}', label)}
              className={`px-3.5 py-1.5 rounded-full border ${
                active
                  ? 'bg-accent-500 border-accent-500'
                  : 'bg-white dark:bg-bg-d-secondary border-bg-tertiary dark:border-bg-d-tertiary'
              }`}
            >
              <Text
                className={`text-2xs font-bold ${
                  active ? 'text-white' : 'text-fg-secondary dark:text-fg-d-secondary'
                }`}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
