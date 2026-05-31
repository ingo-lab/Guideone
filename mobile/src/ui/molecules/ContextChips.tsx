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

export interface ContextChipsProps {
  value: ContextMode | null;
  onChange: (mode: ContextMode | null) => void;
  testID?: string;
}

interface ChipDef {
  /** null = 자동(추론) */
  mode: ContextMode | null;
  label: string;
}

const CHIPS: readonly ChipDef[] = [
  { mode: null, label: '자동' },
  { mode: 'oncall', label: '당직' },
  { mode: 'rounds', label: '회진' },
  { mode: 'opd', label: '외래' },
  { mode: 'study', label: '공부' },
  { mode: 'research', label: '연구' },
];

export function ContextChips({ value, onChange, testID }: ContextChipsProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 8, paddingVertical: 2 }}
      testID={testID}
    >
      {CHIPS.map((chip) => {
        const active = value === chip.mode;
        return (
          <Pressable
            key={chip.label}
            onPress={() => onChange(chip.mode)}
            accessibilityRole="button"
            accessibilityLabel={`${chip.label} 맥락`}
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
              {chip.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
