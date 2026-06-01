/**
 * NextStepRail — "다음 한 걸음" (Wayfinder, B). Plan 1 엔진 wiring.
 * resolveContext(segment, now) → You-are-here 헤더 + nextStepsFor → NextStep 카드.
 * 탭하면 라우트 push. 맥락(mode)은 한 곳(resolveContext)에서만 계산 — 헤더·스텝 동일 진실원.
 */
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';
import type { Segment } from '@/stores/auth';
import { resolveContext, type ContextMode } from '@/lib/clinicalContext';
import { nextStepsFor } from '@/lib/nextSteps';
import type { NextStep } from '@/data/nextStepMatrix';
import { Eyebrow } from '@/ui/atoms/Eyebrow';

/** 맥락 → You-are-here 라벨 (명사형, F250 safe). */
const CONTEXT_LABELS: Record<ContextMode, string> = {
  oncall: '당직',
  rounds: '회진',
  opd: '외래',
  study: '공부',
  research: '연구',
};

export interface NextStepRailProps {
  segment: Segment | null;
  now: Date;
  manual?: Parameters<typeof resolveContext>[0]['manual'];
  testID?: string;
}

export function NextStepRail({ segment, now, manual, testID }: NextStepRailProps) {
  const router = useRouter();
  const { mode, steps } = useMemo<{ mode: ContextMode | null; steps: NextStep[] }>(() => {
    if (!segment) return { mode: null, steps: [] };
    const ctx = resolveContext({ segment, now, manual });
    return { mode: ctx.mode, steps: nextStepsFor(segment, ctx.mode) };
  }, [segment, now, manual]);

  if (!segment || !mode || steps.length === 0) return null;

  return (
    <View testID={testID}>
      <Text
        className="text-fg-secondary dark:text-fg-d-secondary text-xs font-bold mb-1.5"
        accessibilityLabel={`지금 맥락 ${CONTEXT_LABELS[mode]}`}
      >
        📍 지금 · {CONTEXT_LABELS[mode]}
      </Text>
      <Eyebrow>다음 한 걸음</Eyebrow>
      <View className="gap-2">
        {steps.map((s) => (
          <Pressable
            key={s.key}
            onPress={() => router.push(s.key as never)}
            accessibilityRole="button"
            className="flex-row items-center justify-between bg-bg-primary dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-xl px-4 py-3"
          >
            <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold">
              {s.label}
            </Text>
            {s.hint ? (
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs">{s.hint}</Text>
            ) : null}
          </Pressable>
        ))}
      </View>
    </View>
  );
}
