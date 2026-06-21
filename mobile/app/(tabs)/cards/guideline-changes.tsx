/**
 * DR10 — 가이드라인 변경 비교 스크린
 *
 * 한 가이드라인의 두 버전(예: 2018 → 2022) 사이 "어떤 주제가 / 어떤 성격으로
 * 바뀌었는지"를 구조적으로 보여준다. 권위 있는 세부 내용은 "원문 보기" deep link
 * 뒤에 존재한다 (본문 텍스트 미보유 — Rule C).
 *
 * F250: 모든 임상 문구는 중립 구조 서술. 액션 동사(처방/투여/권고/시행/처치) 없음.
 * F120: DisclaimerFooter 하단 고정.
 *
 * 스타일: NativeWind className + DS01 디자인 토큰만 사용 (raw hex className X).
 *   아이콘 color= prop 만 hex 사용 (sibling 카드 컨벤션 일치).
 */

import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  ExternalLink,
  GitCompare,
  Search,
  Star,
  X,
} from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { fg } from '@/theme/tokens';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { useSettingsStore } from '@/stores/settings';
import { useGuidelineChangesStore } from '@/stores/guidelineVersionDiffs';
import {
  GUIDELINE_DIFFS,
  type ChangeType,
  type GuidelineChangeItem,
  type GuidelineVersionDiff,
} from '@/data/guidelineVersionDiffs';

// ---------------------------------------------------------------------------
// Change type metadata — token-based colors (no raw hex in className)
// ---------------------------------------------------------------------------

type ChangeTypeFilter = ChangeType | 'all';

const CHANGE_TYPE_META: Record<
  ChangeType,
  { labelKo: string; chipBg: string; chipText: string; dot: string }
> = {
  added: {
    labelKo: '신규',
    chipBg: 'bg-accent-50',
    chipText: 'text-accent-700',
    dot: 'bg-accent-500',
  },
  revised: {
    labelKo: '개정',
    chipBg: 'bg-rec-levelA/10',
    chipText: 'text-rec-levelA',
    dot: 'bg-rec-levelA',
  },
  removed: {
    labelKo: '삭제',
    chipBg: 'bg-bg-secondary',
    chipText: 'text-fg-tertiary',
    dot: 'bg-fg-tertiary',
  },
  reorganized: {
    labelKo: '재구성',
    chipBg: 'bg-bg-secondary',
    chipText: 'text-fg-secondary',
    dot: 'bg-fg-secondary',
  },
};

const CHANGE_TYPE_FILTER_ORDER: ChangeTypeFilter[] = [
  'all',
  'added',
  'revised',
  'removed',
  'reorganized',
];

function changeTypeFilterLabel(t: ChangeTypeFilter): string {
  return t === 'all' ? '전체' : CHANGE_TYPE_META[t].labelKo;
}

// ---------------------------------------------------------------------------
// Specialty pill labels (derived from data)
// ---------------------------------------------------------------------------

const SPECIALTY_LABEL: Record<string, string> = {
  im: '내과',
  neuro: '신경과',
  er: '응급의학',
  sx: '외과',
  peds: '소아과',
  anesth: '마취과',
  psych: '정신건강의학',
  fm: '산부인과',
};

function specialtyLabel(code: string): string {
  return SPECIALTY_LABEL[code] ?? code;
}

// ---------------------------------------------------------------------------
// Date formatting
// ---------------------------------------------------------------------------

function formatDateKo(isoDate: string): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return isoDate;
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월`;
}

// ---------------------------------------------------------------------------
// Change type chip
// ---------------------------------------------------------------------------

function ChangeTypeChip({ type }: { type: ChangeType }) {
  const meta = CHANGE_TYPE_META[type];
  return (
    <View
      className={`${meta.chipBg} px-2 py-0.5 rounded-md flex-row items-center`}
      accessibilityLabel={`변경 성격: ${meta.labelKo}`}
    >
      <View className={`w-1.5 h-1.5 rounded-full ${meta.dot} mr-1.5`} />
      <Text className={`${meta.chipText} text-2xs font-extrabold tracking-wide`}>
        {meta.labelKo}
      </Text>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Change row
// ---------------------------------------------------------------------------

function ChangeRow({ item, isLast }: { item: GuidelineChangeItem; isLast: boolean }) {
  const handleSource = useCallback(() => {
    Linking.openURL(item.sourceUrl).catch(() => {
      // Non-fatal: device may not handle the URL
    });
  }, [item.sourceUrl]);

  return (
    <View
      className={`px-3.5 py-3 ${
        !isLast ? 'border-b border-bg-tertiary dark:border-bg-d-tertiary' : ''
      }`}
    >
      <View className="flex-row items-center gap-2 mb-1.5 flex-wrap">
        <ChangeTypeChip type={item.changeType} />
        {item.sectionKo ? (
          <View className="bg-bg-secondary dark:bg-bg-d-tertiary px-2 py-0.5 rounded-md">
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold">
              {item.sectionKo}
            </Text>
          </View>
        ) : null}
      </View>

      <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold leading-5">
        {item.topicKo}
      </Text>
      <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs mt-1 leading-5">
        {item.summaryKo}
      </Text>

      <Pressable
        onPress={handleSource}
        accessibilityRole="link"
        accessibilityLabel={`${item.topicKo} 원문 보기`}
        className="flex-row items-center gap-1 mt-2 self-start active:opacity-60"
      >
        <Text className="text-accent-600 text-xs font-bold">원문 보기</Text>
        <ExternalLink size={12} color="#059669" strokeWidth={2.2} />
      </Pressable>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Diff card
// ---------------------------------------------------------------------------

interface DiffCardProps {
  diff: GuidelineVersionDiff;
  viewed: boolean;
  favorite: boolean;
  onOpen: (id: string) => void;
  onToggleFavorite: (id: string) => void;
}

function DiffCard({ diff, viewed, favorite, onOpen, onToggleFavorite }: DiffCardProps) {
  const [expanded, setExpanded] = useState(false);

  const handleToggle = useCallback(() => {
    setExpanded((prev) => !prev);
    if (!viewed) onOpen(diff.id);
  }, [viewed, onOpen, diff.id]);

  return (
    <View
      className={`bg-bg-primary dark:bg-bg-d-secondary rounded-2xl mb-2.5 overflow-hidden border shadow-sm ${
        viewed
          ? 'border-bg-tertiary dark:border-bg-d-tertiary'
          : 'border-accent-200 dark:border-accent-800'
      }`}
    >
      <Pressable
        onPress={handleToggle}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityLabel={`${diff.guidelineTitleKo}, ${diff.societyKo}, ${diff.oldVersion.year}년에서 ${diff.newVersion.year}년 변경, 변경 ${diff.changes.length}건, ${viewed ? '열람됨' : '미열람'}`}
        className="px-4 py-3.5 active:bg-bg-secondary dark:active:bg-bg-d-elevated"
      >
        {/* Top row: society badge + new dot + favorite */}
        <View className="flex-row items-center gap-2 mb-2 flex-wrap">
          <View className="bg-bg-secondary dark:bg-bg-d-tertiary px-2 py-0.5 rounded-md flex-row items-center gap-1">
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-2xs font-extrabold">
              {diff.societyAbbr}
            </Text>
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs">
              {diff.societyKo}
            </Text>
          </View>
          <View className="bg-bg-secondary dark:bg-bg-d-tertiary px-2 py-0.5 rounded-md">
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold">
              {specialtyLabel(diff.specialty)}
            </Text>
          </View>
          {!viewed ? (
            <View
              className="bg-accent-500 rounded-full px-2 py-0.5"
              accessibilityLabel="새 변경"
            >
              <Text className="text-fg-inverse text-2xs font-extrabold">새 변경</Text>
            </View>
          ) : null}

          <View className="flex-1" />

          <Pressable
            onPress={() => onToggleFavorite(diff.id)}
            accessibilityRole="button"
            accessibilityLabel={favorite ? '즐겨찾기 해제' : '즐겨찾기 추가'}
            accessibilityState={{ selected: favorite }}
            hitSlop={8}
            className="active:opacity-60"
          >
            <Star
              size={18}
              color={favorite ? '#F59E0B' : '#8B95A1'}
              fill={favorite ? '#F59E0B' : 'transparent'}
              strokeWidth={2}
            />
          </Pressable>
        </View>

        {/* Title */}
        <Text className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold leading-6">
          {diff.guidelineTitleKo}
        </Text>

        {/* Version transition row */}
        <View className="flex-row items-center gap-2 mt-2">
          <View className="bg-bg-secondary dark:bg-bg-d-tertiary px-2.5 py-1 rounded-lg">
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs font-bold tabular-nums">
              {diff.oldVersion.year}
            </Text>
          </View>
          <ArrowRight size={16} color="#10B981" strokeWidth={2.5} />
          <View className="bg-accent-50 dark:bg-accent-900/20 px-2.5 py-1 rounded-lg">
            <Text className="text-accent-700 text-xs font-extrabold tabular-nums">
              {diff.newVersion.year}
            </Text>
          </View>
          <View className="flex-1" />
          {expanded ? (
            <ChevronUp size={16} color="#8B95A1" strokeWidth={2.2} />
          ) : (
            <ChevronDown size={16} color="#8B95A1" strokeWidth={2.2} />
          )}
        </View>

        {/* Meta row: updatedAt + change count */}
        <View className="flex-row items-center gap-2 mt-2 flex-wrap">
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-semibold">
            {formatDateKo(diff.updatedAt)} 발표
          </Text>
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs">·</Text>
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-semibold">
            변경 {diff.changes.length}건
          </Text>
        </View>
      </Pressable>

      {/* Expanded body */}
      {expanded ? (
        <View className="border-t border-bg-tertiary dark:border-bg-d-tertiary">
          {/* Overview */}
          <View className="px-4 py-3 bg-bg-secondary/40 dark:bg-bg-d-tertiary/40">
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs leading-5">
              {diff.overviewKo}
            </Text>
          </View>

          {/* Change list */}
          <View>
            {diff.changes.map((item, i) => (
              <ChangeRow
                key={item.id}
                item={item}
                isLast={i === diff.changes.length - 1}
              />
            ))}
          </View>
        </View>
      ) : null}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Specialty / type pill (shared shape)
// ---------------------------------------------------------------------------

function FilterPill({
  label,
  isActive,
  onPress,
}: {
  label: string;
  isActive: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: isActive }}
      accessibilityLabel={`${label} 필터`}
      className={`px-3.5 py-1.5 rounded-full border ${
        isActive
          ? 'bg-accent-500 border-accent-500'
          : 'bg-bg-primary dark:bg-bg-d-secondary border-bg-tertiary dark:border-bg-d-tertiary'
      }`}
    >
      <Text
        className={`text-xs font-bold ${
          isActive ? 'text-fg-inverse' : 'text-fg-secondary dark:text-fg-d-secondary'
        }`}
      >
        {label}
      </Text>
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------

export default function GuidelineChangesScreen() {
  const router = useRouter();
  const lang = useSettingsStore((s) => s.lang);

  const { markViewed, isViewed, addFavorite, removeFavorite, isFavorite } =
    useGuidelineChangesStore();

  const [specialtyFilter, setSpecialtyFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<ChangeTypeFilter>('all');
  const [query, setQuery] = useState('');

  // Specialty pill options derived from data
  const specialtyOptions = useMemo(() => {
    const set = new Set<string>();
    for (const d of GUIDELINE_DIFFS) set.add(d.specialty);
    return ['all', ...Array.from(set)];
  }, []);

  const filtered = useMemo(() => {
    let result = GUIDELINE_DIFFS;

    if (specialtyFilter !== 'all') {
      result = result.filter((d) => d.specialty === specialtyFilter);
    }

    if (typeFilter !== 'all') {
      result = result.filter((d) => d.changes.some((c) => c.changeType === typeFilter));
    }

    const q = query.trim().toLowerCase();
    if (q) {
      result = result.filter((d) => {
        const haystack =
          `${d.guidelineTitleKo} ${d.societyKo} ${d.societyAbbr}`.toLowerCase();
        return haystack.includes(q);
      });
    }

    return result;
  }, [specialtyFilter, typeFilter, query]);

  const handleOpen = useCallback(
    (id: string) => {
      markViewed(id);
    },
    [markViewed],
  );

  const handleToggleFavorite = useCallback(
    (id: string) => {
      if (isFavorite(id)) {
        removeFavorite(id);
      } else {
        addFavorite(id);
      }
    },
    [isFavorite, removeFavorite, addFavorite],
  );

  const clearSearch = useCallback(() => setQuery(''), []);

  return (
    <View className="flex-1 bg-bg-secondary dark:bg-bg-d-primary">
      <SafeAreaView edges={['top']} className="flex-1 bg-bg-secondary dark:bg-bg-d-primary">
        <ScrollView
          contentContainerClassName="pb-28"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View className="bg-bg-primary dark:bg-bg-d-secondary px-5 pt-4 pb-5 border-b border-bg-tertiary dark:border-bg-d-tertiary">
            <Pressable
              onPress={() => router.back()}
              accessibilityRole="button"
              accessibilityLabel="이전 화면으로 이동"
              className="flex-row items-center gap-1 mb-3.5 self-start active:opacity-60"
            >
              <ChevronLeft size={18} color="#059669" strokeWidth={2.5} />
              <Text className="text-accent-600 text-sm font-semibold">뒤로</Text>
            </Pressable>

            <View className="flex-row items-center gap-2 mb-1">
              <GitCompare size={18} color="#10B981" strokeWidth={2.2} />
              <Eyebrow>가이드라인 변경 비교</Eyebrow>
            </View>

            <Text className="text-fg-primary dark:text-fg-d-primary text-2xl font-extrabold leading-8 tracking-tight">
              버전 간 핵심 변경사항
            </Text>
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-1.5 leading-5">
              두 버전 사이 바뀐 주제와 성격을 정리합니다. 세부 내용은 학회 원문 링크에서 확인하세요.
            </Text>
          </View>

          {/* Search bar */}
          <View className="mx-5 mt-4 flex-row items-center bg-bg-primary dark:bg-bg-d-secondary rounded-xl border border-bg-tertiary dark:border-bg-d-tertiary px-3 py-2 gap-2">
            <Search size={16} color="#8B95A1" strokeWidth={2} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="가이드라인·학회 검색..."
              placeholderTextColor={fg.tertiary}
              className="flex-1 text-sm text-fg-primary dark:text-fg-d-primary py-0"
              accessibilityLabel="가이드라인 또는 학회 검색"
              returnKeyType="search"
            />
            {query.length > 0 ? (
              <Pressable
                onPress={clearSearch}
                accessibilityRole="button"
                accessibilityLabel="검색 초기화"
                hitSlop={8}
              >
                <X size={14} color="#8B95A1" strokeWidth={2} />
              </Pressable>
            ) : null}
          </View>

          {/* Specialty filter pills */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="px-5 pt-3 gap-2"
          >
            {specialtyOptions.map((code) => (
              <FilterPill
                key={code}
                label={code === 'all' ? '전체 분과' : specialtyLabel(code)}
                isActive={specialtyFilter === code}
                onPress={() => setSpecialtyFilter(code)}
              />
            ))}
          </ScrollView>

          {/* Change type filter pills */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="px-5 pt-2 gap-2"
          >
            {CHANGE_TYPE_FILTER_ORDER.map((t) => (
              <FilterPill
                key={t}
                label={changeTypeFilterLabel(t)}
                isActive={typeFilter === t}
                onPress={() => setTypeFilter(t)}
              />
            ))}
          </ScrollView>

          {/* Results count */}
          <View className="px-5 pt-3 pb-1">
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-semibold">
              {filtered.length}개 가이드라인
            </Text>
          </View>

          {/* Diff cards */}
          <View className="px-4 pt-1">
            {filtered.length === 0 ? (
              <View className="items-center pt-12 px-8">
                <GitCompare size={32} color="#C4CDD5" strokeWidth={1.5} />
                <Text className="text-fg-primary dark:text-fg-d-primary text-base font-bold mt-4">
                  변경 비교 없음
                </Text>
                <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-sm mt-2 text-center leading-5">
                  다른 분과·변경 성격·검색어를 선택해보세요.
                </Text>
              </View>
            ) : (
              filtered.map((diff) => (
                <DiffCard
                  key={diff.id}
                  diff={diff}
                  viewed={isViewed(diff.id)}
                  favorite={isFavorite(diff.id)}
                  onOpen={handleOpen}
                  onToggleFavorite={handleToggleFavorite}
                />
              ))
            )}
          </View>
        </ScrollView>
      </SafeAreaView>

      <DisclaimerFooter lang={lang === 'en' ? 'en' : 'ko'} />
    </View>
  );
}
