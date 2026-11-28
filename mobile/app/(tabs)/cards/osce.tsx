/**
 * MS03 — OSCE/CPX 준비 스크린 (Clinical Skills Station Prep)
 *
 * 본과 3·4학년 OSCE·CPX 준비용 — 스테이션별 병력청취·의사소통·신체진찰·술기 체크리스트.
 *
 * 완전 오프라인 — bundled seed data 사용. 백엔드 호출 없음.
 * F250: 모든 임상 내용 정보형/명사형. 액션 동사 (처방/투여/시행/권고/처치) 없음.
 * F120: DisclaimerFooter 하단 고정.
 */

import {
  AlertTriangle,
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  ClipboardList,
  Clock,
  Heart,
  Lightbulb,
  RotateCcw,
  Search,
  Square,
  X,
} from 'lucide-react-native';
import React, { useCallback, useMemo, useState } from 'react';
import {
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
import {
  OSCE_STATIONS,
  STATION_TYPE_ORDER,
  STATION_TYPE_META,
  CHECKLIST_WEIGHT_META,
  getStationsByType,
  searchStations,
  type ChecklistItem,
  type OsceStation,
  type StationType,
} from '@/data/osceStations';
import { useOsceProgressStore } from '@/stores/osceProgress';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

type TypeFilter = 'all' | StationType;

const TYPE_FILTERS: { key: TypeFilter; labelKo: string }[] = [
  { key: 'all', labelKo: '전체' },
  ...STATION_TYPE_ORDER.map((s) => ({
    key: s as TypeFilter,
    labelKo: STATION_TYPE_META[s].labelKo,
  })),
];

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

interface FilterPillProps {
  label: string;
  isActive: boolean;
  onPress: () => void;
}

function FilterPill({ label, isActive, onPress }: FilterPillProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: isActive }}
      accessibilityLabel={`${label} 필터`}
      className={`px-3 py-1.5 rounded-full mr-2 ${
        isActive
          ? 'bg-accent-500'
          : 'bg-bg-secondary dark:bg-bg-d-tertiary border border-bg-tertiary dark:border-bg-d-tertiary'
      } active:opacity-80`}
    >
      <Text
        className={`text-xs font-semibold ${
          isActive ? 'text-white' : 'text-fg-secondary dark:text-fg-d-secondary'
        }`}
      >
        {label}
      </Text>
    </Pressable>
  );
}

interface ProgressBarProps {
  checked: number;
  total: number;
}

function ProgressBar({ checked, total }: ProgressBarProps) {
  const pct = total > 0 ? Math.round((checked / total) * 100) : 0;
  return (
    <View className="mt-2">
      <View className="flex-row items-center justify-between mb-1">
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs">
          {checked}/{total} 항목
        </Text>
        <Text className="text-accent-600 text-2xs font-bold">{pct}%</Text>
      </View>
      <View className="h-1.5 bg-bg-secondary dark:bg-bg-d-tertiary rounded-full overflow-hidden">
        <View className="h-full bg-accent-500 rounded-full" style={{ width: `${pct}%` }} />
      </View>
    </View>
  );
}

/** weight 배지 — critical 은 토큰 강조색으로 시각적 구분. */
function WeightBadge({ weight }: { weight: ChecklistItem['weight'] }) {
  const labelKo = CHECKLIST_WEIGHT_META[weight].labelKo;
  if (weight === 'critical') {
    return (
      <View className="bg-danger-50 dark:bg-danger-900/20 px-1.5 py-0.5 rounded">
        <Text className="text-danger-700 dark:text-danger-300 text-2xs font-extrabold">{labelKo}</Text>
      </View>
    );
  }
  if (weight === 'bonus') {
    return (
      <View className="bg-accent-50 dark:bg-accent-900/20 px-1.5 py-0.5 rounded">
        <Text className="text-accent-700 dark:text-accent-300 text-2xs font-bold">{labelKo}</Text>
      </View>
    );
  }
  return (
    <View className="bg-bg-secondary dark:bg-bg-d-tertiary px-1.5 py-0.5 rounded">
      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold">{labelKo}</Text>
    </View>
  );
}

interface ChecklistRowProps {
  item: ChecklistItem;
  isChecked: boolean;
  onToggle: () => void;
}

function ChecklistRow({ item, isChecked, onToggle }: ChecklistRowProps) {
  return (
    <Pressable
      onPress={onToggle}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: isChecked }}
      accessibilityLabel={`${CHECKLIST_WEIGHT_META[item.weight].labelKo} 항목, ${item.textKo}`}
      className={`flex-row items-start py-2.5 px-4 active:bg-bg-secondary dark:active:bg-bg-d-elevated ${
        isChecked ? 'opacity-60' : ''
      }`}
    >
      <View className="mr-3 mt-0.5">
        {isChecked ? (
          <CheckSquare size={18} color="#10B981" strokeWidth={2} />
        ) : (
          <Square size={18} color="#8B95A1" strokeWidth={2} />
        )}
      </View>
      <View className="flex-1">
        <View className="flex-row items-start gap-2">
          <Text
            className={`flex-1 text-sm leading-5 ${
              isChecked
                ? 'line-through text-fg-tertiary dark:text-fg-d-tertiary'
                : 'text-fg-primary dark:text-fg-d-primary'
            }`}
          >
            {item.textKo}
          </Text>
          <View className="mt-0.5">
            <WeightBadge weight={item.weight} />
          </View>
        </View>
      </View>
    </Pressable>
  );
}

interface BulletListProps {
  items: string[];
  stationId: string;
  prefix: string;
}

function BulletList({ items, stationId, prefix }: BulletListProps) {
  return (
    <View>
      {items.map((line, idx) => (
        <View
          key={`${stationId}-${prefix}-${idx}`}
          className={`flex-row items-start ${idx > 0 ? 'mt-1.5' : ''}`}
        >
          <View className="w-1.5 h-1.5 rounded-full bg-fg-tertiary dark:bg-fg-d-tertiary mr-2 mt-1.5" />
          <Text className="flex-1 text-fg-secondary dark:text-fg-d-secondary text-xs leading-5">
            {line}
          </Text>
        </View>
      ))}
    </View>
  );
}

interface StationCardProps {
  station: OsceStation;
}

function StationCard({ station }: StationCardProps) {
  const [expanded, setExpanded] = useState(false);

  const toggleItem = useOsceProgressStore((s) => s.toggleItem);
  const isItemChecked = useOsceProgressStore((s) => s.isItemChecked);
  const getScore = useOsceProgressStore((s) => s.getScore);
  const resetStation = useOsceProgressStore((s) => s.resetStation);
  const addFavorite = useOsceProgressStore((s) => s.addFavorite);
  const removeFavorite = useOsceProgressStore((s) => s.removeFavorite);
  const isFavorite = useOsceProgressStore((s) => s.isFavorite);
  // Subscribe to checkedItems so score/progress re-renders on toggle.
  const checkedItems = useOsceProgressStore((s) => s.checkedItems);

  const score = useMemo(
    () => getScore(station.id, station),
    [getScore, station, checkedItems],
  );
  const favorite = isFavorite(station.id);

  const handleToggleFavorite = useCallback(() => {
    if (favorite) {
      removeFavorite(station.id);
    } else {
      addFavorite(station.id);
    }
  }, [favorite, station.id, addFavorite, removeFavorite]);

  const handleReset = useCallback(() => {
    resetStation(station.id);
  }, [station.id, resetStation]);

  return (
    <View className="mb-3 bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm">
      {/* Header */}
      <Pressable
        onPress={() => setExpanded((v) => !v)}
        accessibilityRole="button"
        accessibilityLabel={`${station.titleKo} ${expanded ? '닫기' : '열기'}`}
        className="px-4 py-4 active:bg-bg-secondary dark:active:bg-bg-d-elevated"
      >
        <View className="flex-row items-start justify-between">
          <View className="flex-1 mr-3">
            <View className="flex-row items-center gap-2 mb-2 flex-wrap">
              <View className="bg-accent-50 dark:bg-accent-900/20 px-2 py-0.5 rounded-md">
                <Text className="text-accent-700 dark:text-accent-300 text-2xs font-bold">
                  {STATION_TYPE_META[station.type].labelKo}
                </Text>
              </View>
              <View className="flex-row items-center ml-auto">
                <Clock size={11} color="#8B95A1" strokeWidth={2} />
                <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs ml-1">
                  {station.timeLimitMin}분
                </Text>
              </View>
            </View>

            <Text className="text-fg-primary dark:text-fg-d-primary text-base font-bold leading-5">
              {station.titleKo}
            </Text>

            <ProgressBar checked={score.checked} total={score.total} />
          </View>

          {expanded ? (
            <ChevronUp size={18} color="#8B95A1" strokeWidth={2} />
          ) : (
            <ChevronDown size={18} color="#8B95A1" strokeWidth={2} />
          )}
        </View>
      </Pressable>

      {expanded ? (
        <View>
          {/* Scenario */}
          <View className="border-t border-bg-tertiary dark:border-bg-d-tertiary px-4 pt-3 pb-1">
            <Eyebrow>시나리오 (가상)</Eyebrow>
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs leading-5 -mt-1">
              {station.scenarioKo}
            </Text>
          </View>

          {/* Checklist */}
          <View className="border-t border-bg-tertiary dark:border-bg-d-tertiary pt-2 pb-1">
            <View className="px-4 pb-1">
              <Eyebrow>체크리스트</Eyebrow>
            </View>
            {station.checklist.map((item, idx) => (
              <View key={item.id}>
                <ChecklistRow
                  item={item}
                  isChecked={isItemChecked(station.id, item.id)}
                  onToggle={() => toggleItem(station.id, item.id)}
                />
                {idx < station.checklist.length - 1 ? (
                  <View className="border-b border-bg-tertiary dark:border-bg-d-tertiary mx-4" />
                ) : null}
              </View>
            ))}
          </View>

          {/* Score summary */}
          <View className="border-t border-bg-tertiary dark:border-bg-d-tertiary px-4 pt-3 pb-1">
            <View className="bg-bg-secondary dark:bg-bg-d-tertiary rounded-xl px-3 py-2.5 flex-row items-center justify-between">
              <Text className="text-fg-primary dark:text-fg-d-primary text-xs font-bold">
                {score.total}개 중 {score.checked}개
              </Text>
              {score.criticalMissed > 0 ? (
                <View className="flex-row items-center">
                  <AlertTriangle size={12} color="#DC2626" strokeWidth={2} />
                  <Text className="text-danger-700 dark:text-danger-300 text-2xs font-bold ml-1">
                    필수 {score.criticalMissed}개 미체크
                  </Text>
                </View>
              ) : (
                <Text className="text-accent-600 text-2xs font-bold">필수 항목 완료</Text>
              )}
            </View>
          </View>

          {/* Key points */}
          <View className="border-t border-bg-tertiary dark:border-bg-d-tertiary px-4 pt-3 pb-1">
            <View className="flex-row items-center mb-2">
              <Lightbulb size={13} color="#8B95A1" strokeWidth={2} />
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                핵심 포인트
              </Text>
            </View>
            <BulletList items={station.keyPointsKo} stationId={station.id} prefix="kp" />
          </View>

          {/* Common pitfalls */}
          <View className="border-t border-bg-tertiary dark:border-bg-d-tertiary px-4 pt-3 pb-1">
            <View className="flex-row items-center mb-2">
              <AlertTriangle size={13} color="#DC2626" strokeWidth={2} />
              <Text className="text-danger-700 dark:text-danger-400 text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                흔한 감점 요인
              </Text>
            </View>
            <View className="bg-danger-50 dark:bg-danger-900/20 rounded-xl px-3 py-2.5">
              {station.commonPitfallsKo.map((pitfall, idx) => (
                <View
                  key={`${station.id}-pf-${idx}`}
                  className={`flex-row items-start ${idx > 0 ? 'mt-1.5' : ''}`}
                >
                  <View className="w-1.5 h-1.5 rounded-full bg-danger-500 mr-2 mt-1.5" />
                  <Text className="flex-1 text-danger-700 dark:text-danger-300 text-xs leading-5">
                    {pitfall}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Action bar */}
          <View className="border-t border-bg-tertiary dark:border-bg-d-tertiary px-4 py-3 mt-2 flex-row items-center justify-between">
            <Pressable
              onPress={handleReset}
              accessibilityRole="button"
              accessibilityLabel="체크리스트 초기화"
              className="flex-row items-center bg-bg-secondary dark:bg-bg-d-tertiary px-3 py-2 rounded-xl active:opacity-70"
            >
              <RotateCcw size={14} color="#8B95A1" strokeWidth={2} />
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs font-semibold ml-1.5">
                초기화
              </Text>
            </Pressable>

            <Pressable
              onPress={handleToggleFavorite}
              accessibilityRole="button"
              accessibilityLabel={favorite ? '즐겨찾기 해제' : '즐겨찾기 추가'}
              className={`flex-row items-center px-3 py-2 rounded-xl active:opacity-70 ${
                favorite
                  ? 'bg-danger-50 dark:bg-danger-900/20'
                  : 'bg-bg-secondary dark:bg-bg-d-tertiary'
              }`}
            >
              <Heart
                size={14}
                color={favorite ? '#EF4444' : '#8B95A1'}
                fill={favorite ? '#EF4444' : 'none'}
                strokeWidth={2}
              />
              <Text
                className={`text-xs font-semibold ml-1.5 ${
                  favorite ? 'text-danger-500' : 'text-fg-secondary dark:text-fg-d-secondary'
                }`}
              >
                {favorite ? '즐겨찾기' : '즐겨찾기 추가'}
              </Text>
            </Pressable>
          </View>
        </View>
      ) : null}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------

export default function OsceScreen() {
  const router = useRouter();
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const byType = getStationsByType(typeFilter);
    const q = query.trim();
    if (!q) return byType;
    const searched = searchStations(q);
    const searchedIds = new Set(searched.map((s) => s.id));
    return byType.filter((s) => searchedIds.has(s.id));
  }, [typeFilter, query]);

  const clearSearch = useCallback(() => setQuery(''), []);

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <SafeAreaView edges={['top']} className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
        <ScrollView
          contentContainerClassName="pb-28"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Top bar */}
          <View className="flex-row items-center px-4 pt-3 pb-1">
            <Pressable
              onPress={() => router.back()}
              accessibilityRole="button"
              accessibilityLabel="뒤로 가기"
              className="w-9 h-9 rounded-full bg-bg-secondary dark:bg-bg-d-tertiary items-center justify-center mr-3 active:opacity-70"
            >
              <ChevronLeft size={20} color="#4E5968" strokeWidth={2.2} />
            </Pressable>
            <View className="flex-1">
              <Text className="text-fg-primary dark:text-fg-d-primary text-lg font-extrabold leading-6">
                OSCE/CPX 준비
              </Text>
            </View>
            <View className="bg-accent-50 px-2.5 py-1 rounded-full">
              <Text className="text-accent-700 text-2xs font-extrabold">
                {OSCE_STATIONS.length}개 스테이션
              </Text>
            </View>
          </View>

          {/* Hero */}
          <View className="px-5 pt-2 pb-3">
            <View className="flex-row items-center gap-2 mb-1">
              <ClipboardList size={16} color="#10B981" strokeWidth={2} />
              <Eyebrow>임상 술기 스테이션 참고 자료</Eyebrow>
            </View>
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm leading-5">
              병력청취·의사소통·신체진찰·술기 스테이션별 체크리스트 참고 자료입니다.
            </Text>
          </View>

          {/* Search bar */}
          <View className="px-5 pb-1">
            <View className="flex-row items-center bg-bg-secondary dark:bg-bg-d-tertiary rounded-xl px-3 py-2.5">
              <Search size={16} color="#8B95A1" strokeWidth={2} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="스테이션 또는 항목 검색..."
                placeholderTextColor={fg.tertiary}
                className="flex-1 text-sm text-fg-primary dark:text-fg-d-primary ml-2"
                style={{ paddingVertical: 0 }}
                accessibilityLabel="OSCE 스테이션 검색"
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
          </View>

          {/* Type filter pills */}
          <View className="px-5 pt-3 pb-3">
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
              스테이션 유형
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-1 px-1">
              <View className="flex-row pb-1">
                {TYPE_FILTERS.map((f) => (
                  <FilterPill
                    key={f.key}
                    label={f.labelKo}
                    isActive={typeFilter === f.key}
                    onPress={() => setTypeFilter(f.key)}
                  />
                ))}
              </View>
            </ScrollView>
          </View>

          {/* Empty state */}
          {filtered.length === 0 ? (
            <View className="items-center pt-12 px-8">
              <ClipboardList size={32} color="#8B95A1" strokeWidth={1.5} />
              <Text className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold mt-4">
                해당 조건의 스테이션 없음
              </Text>
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-2 text-center leading-5">
                다른 유형 또는 검색어를 선택해보세요.
              </Text>
            </View>
          ) : null}

          {/* Station cards */}
          <View className="px-5">
            {filtered.map((station) => (
              <StationCard key={station.id} station={station} />
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* Sticky disclaimer */}
      <DisclaimerFooter lang="ko" />
    </View>
  );
}
