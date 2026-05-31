/**
 * NextStepRail — "다음 한 걸음" (Wayfinder, B). Plan 1 엔진 wiring.
 * resolveContext(segment, now) → nextStepsFor → NextStep 카드. 탭하면 라우트 push.
 */
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';
import type { Segment } from '@/stores/auth';
import { resolveContext } from '@/lib/clinicalContext';
import { nextStepsFor } from '@/lib/nextSteps';
import { Eyebrow } from '@/ui/atoms/Eyebrow';

export interface NextStepRailProps {
  segment: Segment | null;
  now: Date;
  manual?: Parameters<typeof resolveContext>[0]['manual'];
  testID?: string;
}

export function NextStepRail({ segment, now, manual, testID }: NextStepRailProps) {
  const router = useRouter();
  const steps = useMemo(() => {
    if (!segment) return [];
    const ctx = resolveContext({ segment, now, manual });
    return nextStepsFor(segment, ctx.mode);
  }, [segment, now, manual]);

  if (!segment || steps.length === 0) return null;

  return (
    <View testID={testID}>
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
