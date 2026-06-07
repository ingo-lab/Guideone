import { Link, Stack, useRouter } from 'expo-router';
import {
  Activity,
  Baby,
  ChevronLeft,
  ChevronRight,
  Clock,
  Droplets,
  HeartPulse,
  History,
  ShieldAlert,
  Stethoscope,
  Wind,
} from 'lucide-react-native';
import { memo, useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { filterScores } from '@/features/calc/filterTools';
import { categoryForCode } from '@/features/logbook/categoryForCode';
import { ALL_SCORE_DEFS, getScore } from '@/features/score/registry';
import type { ScoreDef } from '@/features/score/types';
import { useSafeBack } from '@/lib/useSafeBack';
import { useLogbookStore } from '@/stores/logbook';
import { useRecentCalcsStore } from '@/stores/recentCalcs';
import { useScoreHistoryStore } from '@/stores/scoreHistory';
import { ICON_HIT_SLOP } from '@/theme/spacing';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { InlineSearchBar } from '@/ui/molecules/InlineSearchBar';
import type { QuickActionVariant } from '@/ui/molecules/QuickActionTile';

interface ScoreEntry {
  code: string;
  nameKo: string;
  desc: string;
  category: string;
  status: 'live' | 'soon';
}

function toEntry(d: ScoreDef): ScoreEntry {
  return {
    code: d.code,
    nameKo: d.nameKo,
    desc: d.description,
    category: d.categoryKo,
    status: 'live',
  };
}

// Live entries from registry
const LIVE_ENTRIES: ScoreEntry[] = ALL_SCORE_DEFS.map(toEntry);

// Hand-curated upcoming list (one row per planned score)
const SOON_ENTRIES: ScoreEntry[] = [];

const ALL = [...LIVE_ENTRIES, ...SOON_ENTRIES];

/** Group a flat list of entries by category, preserving insertion order. */
function groupByCategory(entries: ScoreEntry[]): Record<string, ScoreEntry[]> {
  const groups: Record<string, ScoreEntry[]> = {};
  for (const e of entries) {
    if (!groups[e.category]) groups[e.category] = [];
    groups[e.category].push(e);
  }
  return groups;
}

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

  const [query, setQuery] = useState('');

  // 루프 안전: `recent` 배열은 set 시점에만 새 참조 → useSyncExternalStore 안정적.
  // `record` 는 안정 메서드 참조. Object.values()/list() 같은 불안정 셀렉터 미사용.
  const recentCodes = useRecentCalcsStore((s) => s.recent);
  const recordRecent = useRecentCalcsStore((s) => s.record);
  const recordLog = useLogbookStore((s) => s.record);

  // 도구 열림 1건 = 최근 사용 + 자동 수련 로그북 동시 기록(passive). PHI 없음.
  const recordOpen = useCallback(
    (code: string) => {
      recordRecent(code);
      recordLog(code, categoryForCode(code));
    },
    [recordRecent, recordLog],
  );

  // 검색어로 필터된 live 점수 → 카테고리 그룹.
  const filteredGroups = useMemo(() => {
    const matched = filterScores(ALL_SCORE_DEFS, query).map(toEntry);
    const withSoon = query.trim() ? matched : [...matched, ...SOON_ENTRIES];
    return groupByCategory(withSoon);
  }, [query]);

  // 최근 사용 점수 (registry 에 존재하는 code 만, 검색 중이 아닐 때만 표시).
  const recentEntries = useMemo<ScoreEntry[]>(() => {
    if (query.trim()) return [];
    return recentCodes
      .map((code) => getScore(code))
      .filter((d): d is ScoreDef => Boolean(d))
      .map(toEntry);
  }, [recentCodes, query]);

  const groupEntries = Object.entries(filteredGroups);
  const hasResults = groupEntries.length > 0;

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

          {/* Search — 바쁜 임상 상황에서 점수를 빠르게 찾기 (Round 213) */}
          <View className="px-5 mt-4">
            <InlineSearchBar
              value={query}
              onChange={setQuery}
              placeholder="이름 / 약어 / 분과 (Wells, qSOFA, CURB-65, 심혈관…)"
              accessibilityLabel="임상 점수 검색"
            />
          </View>

          {/* 최근 사용 — 검색 중이 아닐 때만 (Round 213) */}
          {recentEntries.length > 0 ? (
            <View className="mt-6 px-5">
              <View className="flex-row items-center mb-3">
                <View
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: 6,
                    backgroundColor: '#E6F4F4',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: 8,
                  }}
                >
                  <History size={12} color="#0F7575" strokeWidth={2.2} />
                </View>
                <Eyebrow color="#0F7575">최근 사용</Eyebrow>
              </View>
              <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm">
                {recentEntries.map((s, i) => (
                  <ScoreRow
                    key={`recent-${s.code}`}
                    score={s}
                    isLast={i === recentEntries.length - 1}
                    variant="brand"
                    onOpen={recordOpen}
                  />
                ))}
              </View>
            </View>
          ) : null}

          {/* Categories (검색어로 필터됨) */}
          {groupEntries.map(([cat, items]) => {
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
                      onOpen={recordOpen}
                    />
                  ))}
                </View>
              </View>
            );
          })}

          {!hasResults ? (
            <View className="mx-5 mt-8 bg-bg-secondary dark:bg-bg-d-secondary rounded-2xl p-8 items-center">
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-sm">검색 결과 없음</Text>
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-2 text-center">
                다른 키워드로 시도해보세요. 영문 약어 (Wells, qSOFA) 도 매칭.
              </Text>
            </View>
          ) : (
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-6 px-6 text-center leading-5">
              나머지 점수들은 시험 후 추가됩니다.
            </Text>
          )}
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
  onOpen,
}: {
  score: ScoreEntry;
  isLast: boolean;
  variant?: QuickActionVariant;
  /** 행을 열 때 호출 — 최근 사용 기록용. code 만 전달(PHI 없음). */
  onOpen?: (code: string) => void;
}) {
  const live = score.status === 'live';
  const colors = VARIANT_COLORS[variant];
  const inner = (
    <Pressable
      onPress={live && onOpen ? () => onOpen(score.code) : undefined}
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
