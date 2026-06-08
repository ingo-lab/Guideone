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

import { t } from '@/i18n/strings';
import {
  DOC_TYPE_FILTERS,
  SOCIETY_LIST,
  useSearchFiltersStore,
  type DocTypeFilter,
  type YearRange,
} from '@/stores/searchFilters';
import type { Lang } from '@/stores/settings';
import { useSettingsStore } from '@/stores/settings';

// ---------------------------------------------------------------------------
// Year-range chip data — store value is the source of truth; display label
// is resolved by lang via searchfilter.year.*.
// ---------------------------------------------------------------------------

const YEAR_RANGE_VALUES: YearRange[] = ['all', 'last5', 'last2'];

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

/** Doc-type display label (chrome) by lang. The store value stays Korean. */
function docTypeLabel(lang: Lang, type: DocTypeFilter): string {
  return t(lang, `searchfilter.doctype.${type}`);
}

/** Year-range display label (chrome) by lang. */
function yearRangeLabel(lang: Lang, value: YearRange): string {
  return t(lang, `searchfilter.year.${value}`);
}

export function SearchFilterChipBar({ onFilterChange }: SearchFilterChipBarProps) {
  const lang = useSettingsStore((s) => s.lang);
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
      accessibilityLabel={t(lang, 'searchfilter.a11yBar')}
    >
      {/* Active filter count + 전체 해제 row */}
      {isActive ? (
        <View className="flex-row items-center justify-between px-5 pt-2 pb-1">
          <Text className="text-brand-700 text-xs font-extrabold">
            {t(lang, 'searchfilter.applied').replace('{count}', String(filterCount))}
          </Text>
          <Pressable
            onPress={handleClear}
            className="active:opacity-60"
            accessibilityRole="button"
            accessibilityLabel={t(lang, 'searchfilter.a11yClearAll')}
          >
            <Text className="text-fg-tertiary text-xs font-bold underline">
              {t(lang, 'searchfilter.clearAll')}
            </Text>
          </Pressable>
        </View>
      ) : (
        <View className="h-2" />
      )}

      {/* Row 1: 학회 */}
      <RowLabel>{t(lang, 'searchfilter.rowSociety')}</RowLabel>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 8 }}
        accessibilityLabel={t(lang, 'searchfilter.a11ySocietyRow')}
      >
        {SOCIETY_LIST.map((society) => (
          <FilterChip
            key={society.code}
            label={society.nameKo}
            selected={selectedSocieties.includes(society.code)}
            onPress={() => handleSociety(society.code)}
            accessibilityLabel={t(lang, 'searchfilter.a11ySocietyChip').replace('{name}', society.nameKo)}
          />
        ))}
      </ScrollView>

      {/* Row 2: 연도 범위 */}
      <RowLabel>{t(lang, 'searchfilter.rowYear')}</RowLabel>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 8 }}
        accessibilityLabel={t(lang, 'searchfilter.a11yYearRow')}
      >
        {YEAR_RANGE_VALUES.map((value) => {
          const label = yearRangeLabel(lang, value);
          return (
            <FilterChip
              key={value}
              label={label}
              selected={yearRange === value}
              onPress={() => handleYearRange(value)}
              accessibilityLabel={t(lang, 'searchfilter.a11yYearChip').replace('{label}', label)}
            />
          );
        })}
      </ScrollView>

      {/* Row 3: 문서 유형 */}
      <RowLabel>{t(lang, 'searchfilter.rowType')}</RowLabel>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 4 }}
        accessibilityLabel={t(lang, 'searchfilter.a11yTypeRow')}
      >
        {DOC_TYPE_FILTERS.map((type) => {
          const label = docTypeLabel(lang, type);
          return (
            <FilterChip
              key={type}
              label={label}
              selected={isDocTypeSelected(type)}
              onPress={() => handleDocType(type)}
              accessibilityLabel={t(lang, 'searchfilter.a11yTypeChip').replace('{label}', label)}
            />
          );
        })}
      </ScrollView>
    </View>
  );
}
