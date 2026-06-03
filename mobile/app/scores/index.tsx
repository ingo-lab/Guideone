import { Link, Stack, useRouter } from 'expo-router';
import {
  Activity,
  Baby,
  ChevronLeft,
  ChevronRight,
  Clock,
  Droplets,
  HeartPulse,
  ShieldAlert,
  Stethoscope,
  Wind,
} from 'lucide-react-native';
import { memo } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ALL_SCORE_DEFS } from '@/features/score/registry';
import type { ScoreDef } from '@/features/score/types';
import { useSafeBack } from '@/lib/useSafeBack';
import { useScoreHistoryStore } from '@/stores/scoreHistory';
import { ICON_HIT_SLOP } from '@/theme/spacing';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import type { QuickActionVariant } from '@/ui/molecules/QuickActionTile';

interface ScoreEntry {
  code: string;
  nameKo: string;
  desc: string;
  category: string;
  status: 'live' | 'soon';
}

// Live entries from registry
const LIVE_ENTRIES: ScoreEntry[] = ALL_SCORE_DEFS.map((d) => ({
  code: d.code,
  nameKo: d.nameKo,
  desc: d.description,
  category: d.categoryKo,
  status: 'live',
}));

// Hand-curated upcoming list (one row per planned score)
const SOON_ENTRIES: ScoreEntry[] = [];

const ALL = [...LIVE_ENTRIES, ...SOON_ENTRIES];

// Group by category preserving order
const SCORES: Record<string, ScoreEntry[]> = (() => {
  const groups: Record<string, ScoreEntry[]> = {};
  for (const e of ALL) {
    if (!groups[e.category]) groups[e.category] = [];
    groups[e.category].push(e);
  }
  return groups;
})();

const CATEGORY_ICON: Record<string, React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>> = {
  심혈관: HeartPulse,
  '호흡·중환자': Wind,
  신경: Activity,
  간: Droplets,
  외상: ShieldAlert,
  임신: Baby,
};

// DS color variants per specialty — maps category label → QuickActionVariant colors
const VARIANT_COLORS: Record<QuickActionVariant, { bg: string; fg: string }> = {
  brand:   { bg: '#E6F4F4', fg: '#0F7575' },
  sky:     { bg: '#E0F2FE', fg: '#0369A1' },
  amber:   { bg: '#FEF3C7', fg: '#B45309' },
  violet:  { bg: '#EDE9FE', fg: '#7C3AED' },
  emerald: { bg: '#D1FAE5', fg: '#047857' },
  rose:    { bg: '#FFE4E6', fg: '#BE123C' },
};

const CATEGORY_VARIANT: Record<string, QuickActionVariant> = {
  심혈관: 'brand',
  '호흡·중환자': 'rose',
  신경: 'sky',
  간: 'amber',
  외상: 'violet',
  임신: 'emerald',
  신장: 'sky',
  DVT: 'violet',
  PE: 'violet',
};

export default function ScoresIndexScreen() {
  const router = useRouter();
  const onBack = useSafeBack();
  const liveCount = LIVE_ENTRIES.length;
  const historyCount = useScoreHistoryStore((s) => s.records.length);

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <Stack.Screen options={{ headerShown: false, animation: 'slide_from_right' }} />
      <SafeAreaView edges={['top']} className="bg-bg-primary dark:bg-bg-d-primary flex-1">
        <ScrollView contentContainerClassName="pb-24" showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View className="flex-row items-center px-2 pt-1 pb-2">
            <Pressable
              onPress={onBack}
              className="p-3 active:opacity-60"
              accessibilityRole="button"
              accessibilityLabel="뒤로"
            >
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <View className="flex-1" />
            <Pressable
              onPress={() => router.push('/scores/history' as never)}
              hitSlop={ICON_HIT_SLOP}
              accessibilityRole="button"
              accessibilityLabel={`계산 기록${historyCount > 0 ? `, ${historyCount}개` : ''}`}
              className="flex-row items-center px-3 py-2 rounded-full mr-2 bg-bg-secondary dark:bg-bg-d-secondary active:opacity-70"
            >
              <Clock size={14} color="#4E5968" strokeWidth={2.2} />
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs font-bold ml-1">기록</Text>
              {historyCount > 0 ? (
                <View className="bg-accent-500 rounded-full w-4 h-4 items-center justify-center ml-1.5">
                  <Text className="text-white text-2xs font-extrabold">
                    {historyCount > 99 ? '99+' : String(historyCount)}
                  </Text>
                </View>
              ) : null}
            </Pressable>
          </View>

          {/* Hero */}
          <View className="px-5 pt-2">
            <View className="bg-accent-50 self-start px-2.5 py-1 rounded-full mb-3">
              <Text className="text-accent-700 text-2xs font-extrabold tracking-widest uppercase">
                점수 계산기
              </Text>
            </View>
            <Text className="text-fg-primary dark:text-fg-d-primary text-3xl font-extrabold tracking-tight leading-9">
              임상 점수를{'\n'}손가락 두 번에.
            </Text>
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-base mt-3 leading-6">
              {ALL.length}개 점수 · {liveCount}개 활성. Wells (DVT) · qSOFA · CURB-65 부터.
            </Text>
          </View>

          {/* Categories */}
          {Object.entries(SCORES).map(([cat, items]) => {
            const Icon = CATEGORY_ICON[cat] ?? Stethoscope;
            const variant: QuickActionVariant = CATEGORY_VARIANT[cat] ?? 'brand';
            const colors = VARIANT_COLORS[variant];
            return (
              <View key={cat} className="mt-7 px-5">
                <View className="flex-row items-center mb-3">
                  <View
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: 6,
                      backgroundColor: colors.bg,
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginRight: 8,
                    }}
                  >
                    <Icon size={12} color={colors.fg} strokeWidth={2.2} />
                  </View>
                  <Eyebrow color={colors.fg}>{cat}</Eyebrow>
                </View>
                <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm">
                  {items.map((s, i) => (
                    <ScoreRow
                      key={s.code}
                      score={s}
                      isLast={i === items.length - 1}
                      variant={variant}
                    />
                  ))}
                </View>
              </View>
            );
          })}

          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-6 px-6 text-center leading-5">
            나머지 점수들은 시험 후 추가됩니다.
          </Text>
        </ScrollView>
      </SafeAreaView>

      <View className="absolute bottom-0 left-0 right-0 bg-white/95 dark:bg-bg-d-secondary/95 border-t border-bg-tertiary dark:border-bg-d-tertiary px-5 pt-2.5 pb-3">
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs text-center leading-4">
          교육·참고용 · 진료 판단은 의료진의 책임입니다
        </Text>
      </View>
    </View>
  );
}

const ScoreRow = memo(function ScoreRow({
  score,
  isLast,
  variant = 'brand',
}: {
  score: ScoreEntry;
  isLast: boolean;
  variant?: QuickActionVariant;
}) {
  const live = score.status === 'live';
  const colors = VARIANT_COLORS[variant];
  const inner = (
    <Pressable
      className={`px-4 py-3.5 flex-row items-center active:bg-bg-secondary dark:active:bg-bg-d-elevated ${
        !isLast ? 'border-b border-bg-tertiary dark:border-bg-d-tertiary' : ''
      }`}
    >
      {/* 32×32 colored icon square */}
      <View
        style={{
          width: 32,
          height: 32,
          borderRadius: 8,
          backgroundColor: live ? colors.bg : '#F0F2F5',
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: 12,
          flexShrink: 0,
          opacity: live ? 1 : 0.5,
        }}
      >
        <HeartPulse size={15} color={live ? colors.fg : '#8B95A1'} strokeWidth={2.2} />
      </View>
      <View className="flex-1 mr-2">
        <Text
          className={`text-base font-semibold ${live ? 'text-fg-primary dark:text-fg-d-primary' : 'text-fg-secondary dark:text-fg-d-secondary'}`}
        >
          {score.nameKo}
        </Text>
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-0.5">{score.desc}</Text>
      </View>
      {live ? (
        <View className="bg-accent-50 px-2 py-0.5 rounded-md mr-2">
          <Text className="text-accent-700 text-2xs font-extrabold">활성</Text>
        </View>
      ) : (
        <View className="bg-bg-secondary dark:bg-bg-d-tertiary px-2 py-0.5 rounded-md mr-2">
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold">곧 추가</Text>
        </View>
      )}
      <ChevronRight size={16} color={live ? '#059669' : '#8B95A1'} strokeWidth={2.2} />
    </Pressable>
  );

  if (live) {
    return (
      <Link href={{ pathname: '/scores/[code]', params: { code: score.code } }} asChild>
        {inner}
      </Link>
    );
  }
  return inner;
});
