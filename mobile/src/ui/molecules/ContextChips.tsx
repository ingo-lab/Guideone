/**
 * ContextChips — Wayfinder "맥락 칩" selector (B). 사용자가 현재 임상 맥락을
 * 직접 고르면 NextStepRail 의 자동 추론을 override 한다.
 *
 * value=null → '자동' 활성 (NextStepRail 이 시간·역할로 추론).
 * value=ContextMode → 해당 칩 활성 (manual override).
 *
 * F250-safe: 명사형 라벨만 (당직/회진/외래/공부/연구). 액션 동사 X. PHI 0.
 */
import { Pressable, ScrollView, Text } from 'react-native';
import type { ContextMode } from '@/lib/clinicalContext';
import { t } from '@/i18n/strings';
import { useSettingsStore } from '@/stores/settings';

export interface ContextChipsProps {
  value: ContextMode | null;
  onChange: (mode: ContextMode | null) => void;
  testID?: string;
}

interface ChipDef {
  /** null = 자동(추론) */
  mode: ContextMode | null;
  /** STRINGS key for the fixed UI label (localized chrome, not data) */
  labelKey: string;
}

const CHIPS: readonly ChipDef[] = [
  { mode: null, labelKey: 'contextchips.auto' },
  { mode: 'oncall', labelKey: 'contextchips.oncall' },
  { mode: 'rounds', labelKey: 'contextchips.rounds' },
  { mode: 'opd', labelKey: 'contextchips.opd' },
  { mode: 'study', labelKey: 'contextchips.study' },
  { mode: 'research', labelKey: 'contextchips.research' },
];

export function ContextChips({ value, onChange, testID }: ContextChipsProps) {
  const lang = useSettingsStore((s) => s.lang);
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 8, paddingVertical: 2 }}
      testID={testID}
    >
      {CHIPS.map((chip) => {
        const active = value === chip.mode;
        const label = t(lang, chip.labelKey);
        return (
          <Pressable
            key={chip.labelKey}
            onPress={() => onChange(chip.mode)}
            accessibilityRole="button"
            accessibilityLabel={t(lang, 'contextchips.a11y.chip').replace('{label}', label)}
            accessibilityState={{ selected: active }}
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
    </ScrollView>
  );
}
