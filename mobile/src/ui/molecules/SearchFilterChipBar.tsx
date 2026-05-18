/**
 * F012 — 검색 필터 칩 바 (학회 · 연도 · doc_type)
 *
 * 3-row strip below the search input.
 *   Row 1: 학회 (multi-select, horizontally scrollable)
 *   Row 2: 연도 범위 (single-select: 최근 2년 / 최근 5년 / 전체)
 *   Row 3: 문서 유형 (multi-select + 전체 chip)
 *
 * Each row is ~52 px tall. Full chip bar = ~164 px + labels.
 *
 * DS01 token colors — no hardcoded hex.
 * F250: 의료 행위 동사 없음.
 */

import { useCallback } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import {
  DOC_TYPE_FILTERS,
  SOCIETY_LIST,
  useSearchFiltersStore,
  type DocTypeFilter,
  type YearRange,
} from '@/stores/searchFilters';

// ---------------------------------------------------------------------------
// Year-range chip data
// ---------------------------------------------------------------------------

const YEAR_RANGES: { value: YearRange; label: string }[] = [
  { value: 'all', label: '전체' },
  { value: 'last5', label: '최근 5년' },
  { value: 'last2', label: '최근 2년' },
];

// ---------------------------------------------------------------------------
// Generic chip (small selectable pill, no animation overhead for filter rows)
// ---------------------------------------------------------------------------

interface FilterChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  accessibilityLabel?: string;
}

function FilterChip({ label, selected, onPress, accessibilityLabel }: FilterChipProps) {
  const containerCls = [
    'flex-row items-center px-3 py-1.5 rounded-full border mr-2',
    selected
      ? 'bg-brand-600 border-brand-600'
      : 'bg-white border-bg-tertiary',
  ].join(' ');

  const textCls = [
    'text-xs font-bold',
    selected ? 'text-white' : 'text-fg-secondary',
  ].join(' ');

  return (
    <Pressable
      onPress={onPress}
      className={`${containerCls} active:opacity-75`}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={accessibilityLabel ?? label}
    >
      <Text className={textCls}>{label}</Text>
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Row label
// ---------------------------------------------------------------------------

function RowLabel({ children }: { children: string }) {
  return (
    <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-1.5 px-5">
      {children}
    </Text>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export interface SearchFilterChipBarProps {
  /** Called when any filter changes — parent can use to refresh results. */
  onFilterChange?: () => void;
}

export function SearchFilterChipBar({ onFilterChange }: SearchFilterChipBarProps) {
  const selectedSocieties = useSearchFiltersStore((s) => s.selectedSocieties);
  const yearRange = useSearchFiltersStore((s) => s.yearRange);
  const selectedDocTypes = useSearchFiltersStore((s) => s.selectedDocTypes);
  const setSociety = useSearchFiltersStore((s) => s.setSociety);
  const setYearRange = useSearchFiltersStore((s) => s.setYearRange);
  const setDocType = useSearchFiltersStore((s) => s.setDocType);
  const clear = useSearchFiltersStore((s) => s.clear);
  const hasActiveFilters = useSearchFiltersStore((s) => s.hasActiveFilters);
  const activeCount = useSearchFiltersStore((s) => s.activeFilterCount);

  const handleSociety = useCallback(
    (code: string) => {
      const isSelected = selectedSocieties.includes(code);
      setSociety(code, !isSelected);
      onFilterChange?.();
    },
    [selectedSocieties, setSociety, onFilterChange],
  );

  const handleYearRange = useCallback(
    (range: YearRange) => {
      setYearRange(range);
      onFilterChange?.();
    },
    [setYearRange, onFilterChange],
  );

  const handleDocType = useCallback(
    (type: DocTypeFilter) => {
      if (type === '전체') {
        setDocType('전체', true);
      } else {
        const isSelected = selectedDocTypes.includes(type);
        setDocType(type, !isSelected);
      }
      onFilterChange?.();
    },
    [selectedDocTypes, setDocType, onFilterChange],
  );

  const handleClear = useCallback(() => {
    clear();
    onFilterChange?.();
  }, [clear, onFilterChange]);

  const isDocTypeSelected = (type: DocTypeFilter): boolean => {
    if (type === '전체') return selectedDocTypes.length === 0;
    return selectedDocTypes.includes(type);
  };

  const filterCount = activeCount();
  const isActive = hasActiveFilters();

  return (
    <View
      className="bg-bg-primary pb-2 border-b border-bg-tertiary"
      accessibilityRole="toolbar"
      accessibilityLabel="검색 필터"
    >
      {/* Active filter count + 전체 해제 row */}
      {isActive ? (
        <View className="flex-row items-center justify-between px-5 pt-2 pb-1">
          <Text className="text-brand-700 text-xs font-extrabold">
            필터 {filterCount}개 적용
          </Text>
          <Pressable
            onPress={handleClear}
            className="active:opacity-60"
            accessibilityRole="button"
            accessibilityLabel="전체 필터 해제"
          >
            <Text className="text-fg-tertiary text-xs font-bold underline">
              전체 해제
            </Text>
          </Pressable>
        </View>
      ) : (
        <View className="h-2" />
      )}

      {/* Row 1: 학회 */}
      <RowLabel>학회</RowLabel>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 8 }}
        accessibilityLabel="학회 필터"
      >
        {SOCIETY_LIST.map((society) => (
          <FilterChip
            key={society.code}
            label={society.nameKo}
            selected={selectedSocieties.includes(society.code)}
            onPress={() => handleSociety(society.code)}
            accessibilityLabel={`${society.nameKo} 학회 필터`}
          />
        ))}
      </ScrollView>

      {/* Row 2: 연도 범위 */}
      <RowLabel>연도</RowLabel>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 8 }}
        accessibilityLabel="연도 범위 필터"
      >
        {YEAR_RANGES.map((yr) => (
          <FilterChip
            key={yr.value}
            label={yr.label}
            selected={yearRange === yr.value}
            onPress={() => handleYearRange(yr.value)}
            accessibilityLabel={`연도 ${yr.label} 필터`}
          />
        ))}
      </ScrollView>

      {/* Row 3: 문서 유형 */}
      <RowLabel>유형</RowLabel>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 4 }}
        accessibilityLabel="문서 유형 필터"
      >
        {DOC_TYPE_FILTERS.map((type) => (
          <FilterChip
            key={type}
            label={type}
            selected={isDocTypeSelected(type)}
            onPress={() => handleDocType(type)}
            accessibilityLabel={`${type} 유형 필터`}
          />
        ))}
      </ScrollView>
    </View>
  );
}
