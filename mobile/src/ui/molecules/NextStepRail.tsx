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
import { t } from '@/i18n/strings';
import { useSettingsStore } from '@/stores/settings';
import { Eyebrow } from '@/ui/atoms/Eyebrow';

/** 맥락 → You-are-here STRINGS key (명사형, F250 safe). Localized at render via t(). */
const CONTEXT_KEY: Record<ContextMode, string> = {
  oncall: 'nextstep.context.oncall',
  rounds: 'nextstep.context.rounds',
  opd: 'nextstep.context.opd',
  study: 'nextstep.context.study',
  research: 'nextstep.context.research',
};

export interface NextStepRailProps {
  segment: Segment | null;
  now: Date;
  manual?: Parameters<typeof resolveContext>[0]['manual'];
  testID?: string;
}

export function NextStepRail({ segment, now, manual, testID }: NextStepRailProps) {
  const router = useRouter();
  const lang = useSettingsStore((s) => s.lang);
  const { mode, steps } = useMemo<{ mode: ContextMode | null; steps: NextStep[] }>(() => {
    if (!segment) return { mode: null, steps: [] };
    const ctx = resolveContext({ segment, now, manual });
    return { mode: ctx.mode, steps: nextStepsFor(segment, ctx.mode) };
  }, [segment, now, manual]);

  if (!segment || !mode || steps.length === 0) return null;

  const contextLabel = t(lang, CONTEXT_KEY[mode]);

  return (
    <View testID={testID}>
      <Text
        className="text-fg-secondary dark:text-fg-d-secondary text-xs font-bold mb-1.5"
        accessibilityLabel={t(lang, 'nextstep.a11yContext').replace('{context}', contextLabel)}
      >
        {t(lang, 'nextstep.nowPrefix').replace('{context}', contextLabel)}
      </Text>
      <Eyebrow>{t(lang, 'nextstep.eyebrow')}</Eyebrow>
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
