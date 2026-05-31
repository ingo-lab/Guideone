/**
 * MetricStrip — 한눈 요약 메트릭 카드 row (E, Apple Health式).
 * 순수 프레젠테이션. 값은 호출자가 주입(PHI 0 — 로컬 지표/데모만). 최대 3개.
 */
import { Text, View } from 'react-native';
import { tokens } from '@/theme/tokens';

export type MetricTone = 'brand' | 'accent' | 'warn' | 'info';

export interface Metric {
  label: string;
  value: string;
  tone?: MetricTone;
}

const TONE_COLOR: Record<MetricTone, string> = {
  brand: tokens.brand[500],
  accent: tokens.accent[500],
  warn: tokens.semantic.warning,
  info: tokens.rec.levelA,
};

export interface MetricStripProps {
  items: Metric[];
  testID?: string;
}

export function MetricStrip({ items, testID }: MetricStripProps) {
  if (items.length === 0) return null;
  const shown = items.slice(0, 3);
  return (
    <View className="flex-row gap-2" testID={testID}>
      {shown.map((m, i) => (
        <View
          key={`${m.label}-${i}`}
          className="flex-1 bg-bg-primary dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-xl px-2 py-3 items-center"
        >
          <Text
            className="font-mono font-bold text-base"
            style={{ color: TONE_COLOR[m.tone ?? 'brand'] }}
          >
            {m.value}
          </Text>
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-semibold mt-1">
            {m.label}
          </Text>
        </View>
      ))}
    </View>
  );
}
