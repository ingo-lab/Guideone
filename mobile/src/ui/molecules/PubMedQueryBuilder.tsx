/**
 * R173b — PubMed 검색 chip-button query builder.
 *
 * UX:
 *   - 좌측 palette: 분과·study type·year·free-text chip buttons
 *   - 클릭 → 선택된 query 에 push
 *   - 선택된 query: 순서 reorder 가능 (web = HTML5 native drag,
 *     native + web 모두 ▲▼ buttons fallback)
 *   - 하단 "PubMed 검색" → URL assemble → 외부 brower
 *
 * PubMed URL pattern:
 *   https://pubmed.ncbi.nlm.nih.gov/?term=<term1>+AND+<term2>+AND+...
 *
 * F250: chip labels 명사형 only. 동사 (처방·투여·권고·시행·진단) X.
 */

import { ArrowDown, ArrowUp, Plus, Search, X } from 'lucide-react-native';
import React, { useCallback, useMemo, useState } from 'react';
import {
  Linking,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';

import { t } from '@/i18n/strings';
import { useSettingsStore } from '@/stores/settings';
import type { Lang } from '@/stores/settings';
import { Eyebrow } from '@/ui/atoms/Eyebrow';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type ChipKind = 'specialty' | 'studyType' | 'year' | 'keyword';

export interface QueryChip {
  /** Unique id within the selected query list (kind + suffix for dup). */
  id: string;
  kind: ChipKind;
  /** Korean display label. */
  labelKo: string;
  /** PubMed MeSH / search term — joined as AND in final URL. */
  pubmedTerm: string;
}

// ---------------------------------------------------------------------------
// Palette catalog
// ---------------------------------------------------------------------------

const SPECIALTY_CHIPS: readonly Omit<QueryChip, 'id'>[] = [
  { kind: 'specialty', labelKo: '심장학', pubmedTerm: 'cardiology' },
  { kind: 'specialty', labelKo: '호흡기학', pubmedTerm: 'pulmonology' },
  { kind: 'specialty', labelKo: '신장학', pubmedTerm: 'nephrology' },
  { kind: 'specialty', labelKo: '소화기학', pubmedTerm: 'gastroenterology' },
  { kind: 'specialty', labelKo: '신경학', pubmedTerm: 'neurology' },
  { kind: 'specialty', labelKo: '감염학', pubmedTerm: 'infectious diseases' },
  { kind: 'specialty', labelKo: '내분비학', pubmedTerm: 'endocrinology' },
  { kind: 'specialty', labelKo: '혈액학', pubmedTerm: 'hematology' },
  { kind: 'specialty', labelKo: '종양학', pubmedTerm: 'oncology' },
  { kind: 'specialty', labelKo: '응급의학', pubmedTerm: 'emergency medicine' },
] as const;

const STUDY_TYPE_CHIPS: readonly Omit<QueryChip, 'id'>[] = [
  { kind: 'studyType', labelKo: 'RCT', pubmedTerm: 'randomized controlled trial[pt]' },
  { kind: 'studyType', labelKo: '메타분석', pubmedTerm: 'meta-analysis[pt]' },
  { kind: 'studyType', labelKo: '체계 문헌고찰', pubmedTerm: 'systematic review[pt]' },
  { kind: 'studyType', labelKo: '코호트', pubmedTerm: 'cohort studies[mh]' },
  { kind: 'studyType', labelKo: '케이스 시리즈', pubmedTerm: 'case reports[pt]' },
] as const;

const YEAR_CHIPS: readonly Omit<QueryChip, 'id'>[] = [
  { kind: 'year', labelKo: '최근 5년', pubmedTerm: '"last 5 years"[dp]' },
  { kind: 'year', labelKo: '최근 10년', pubmedTerm: '"last 10 years"[dp]' },
  { kind: 'year', labelKo: '최근 1년', pubmedTerm: '"last 1 year"[dp]' },
] as const;

const CHIP_KIND_COLOR: Record<ChipKind, string> = {
  specialty: 'bg-accent-50 dark:bg-accent-900/30 border-accent-200 dark:border-accent-700',
  studyType: 'bg-violet-50 dark:bg-violet-900/30 border-violet-200 dark:border-violet-700',
  year: 'bg-amber-50 dark:bg-amber-900/30 border-amber-200 dark:border-amber-700',
  keyword: 'bg-sky-50 dark:bg-sky-900/30 border-sky-200 dark:border-sky-700',
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function assemblePubmedUrl(chips: readonly QueryChip[]): string {
  if (chips.length === 0) return 'https://pubmed.ncbi.nlm.nih.gov/';
  const term = chips.map((c) => c.pubmedTerm).join(' AND ');
  return `https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(term)}`;
}

let _chipIdCounter = 0;
function newChipId(base: string): string {
  _chipIdCounter += 1;
  return `${base}_${_chipIdCounter}`;
}

// ---------------------------------------------------------------------------
// Palette chip (clickable add)
// ---------------------------------------------------------------------------

interface PaletteChipProps {
  chip: Omit<QueryChip, 'id'>;
  onAdd: (chip: Omit<QueryChip, 'id'>) => void;
  isSelected: boolean;
  lang: Lang;
}

function PaletteChip({ chip, onAdd, isSelected, lang }: PaletteChipProps) {
  return (
    <Pressable
      onPress={() => onAdd(chip)}
      accessibilityRole="button"
      accessibilityLabel={t(lang, 'pubmedqb.chip.addA11y').replace('{label}', chip.labelKo)}
      className={`flex-row items-center gap-1 px-3 py-1.5 rounded-full border ${
        isSelected
          ? 'bg-bg-secondary dark:bg-bg-d-secondary border-bg-tertiary dark:border-bg-d-tertiary opacity-50'
          : CHIP_KIND_COLOR[chip.kind]
      } active:opacity-70`}
    >
      <Plus size={12} color={isSelected ? '#8B95A1' : '#374151'} strokeWidth={2.5} />
      <Text
        className={`text-xs font-semibold ${
          isSelected
            ? 'text-fg-tertiary dark:text-fg-d-tertiary'
            : 'text-fg-primary dark:text-fg-d-primary'
        }`}
      >
        {chip.labelKo}
      </Text>
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Selected query row (with reorder + remove)
// ---------------------------------------------------------------------------

interface SelectedChipProps {
  chip: QueryChip;
  index: number;
  total: number;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
  onRemove: (id: string) => void;
  onWebDragStart?: (e: unknown, index: number) => void;
  onWebDragOver?: (e: unknown) => void;
  onWebDrop?: (e: unknown, index: number) => void;
  lang: Lang;
}

function SelectedChip({
  chip,
  index,
  total,
  onMoveUp,
  onMoveDown,
  onRemove,
  onWebDragStart,
  onWebDragOver,
  onWebDrop,
  lang,
}: SelectedChipProps) {
  const isWeb = Platform.OS === 'web';
  const isFirst = index === 0;
  const isLast = index === total - 1;

  // Web-only HTML5 native drag attrs — pass-through to underlying <div>
  const webDragProps = isWeb
    ? {
        draggable: true,
        onDragStart: (e: unknown) => onWebDragStart?.(e, index),
        onDragOver: (e: unknown) => onWebDragOver?.(e),
        onDrop: (e: unknown) => onWebDrop?.(e, index),
      }
    : {};

  return (
    <View
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      {...(webDragProps as any)}
      accessibilityLabel={t(lang, 'pubmedqb.selected.orderA11y')
        .replace('{label}', chip.labelKo)
        .replace('{index}', String(index + 1))}
      className={`flex-row items-center gap-2 px-3 py-2 rounded-2xl border ${CHIP_KIND_COLOR[chip.kind]}`}
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      style={isWeb ? ({ cursor: 'grab' } as any) : undefined}
    >
      {/* Order number */}
      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold w-5">
        {index + 1}.
      </Text>

      {/* Label */}
      <Text className="flex-1 text-fg-primary dark:text-fg-d-primary text-sm font-semibold">
        {chip.labelKo}
      </Text>

      {/* ▲ */}
      <Pressable
        onPress={() => onMoveUp(index)}
        disabled={isFirst}
        accessibilityRole="button"
        accessibilityLabel={t(lang, 'pubmedqb.selected.moveUpA11y').replace('{label}', chip.labelKo)}
        className={isFirst ? 'opacity-30' : 'active:opacity-60'}
        hitSlop={6}
      >
        <ArrowUp size={14} color="#4E5968" strokeWidth={2.5} />
      </Pressable>

      {/* ▼ */}
      <Pressable
        onPress={() => onMoveDown(index)}
        disabled={isLast}
        accessibilityRole="button"
        accessibilityLabel={t(lang, 'pubmedqb.selected.moveDownA11y').replace('{label}', chip.labelKo)}
        className={isLast ? 'opacity-30' : 'active:opacity-60'}
        hitSlop={6}
      >
        <ArrowDown size={14} color="#4E5968" strokeWidth={2.5} />
      </Pressable>

      {/* ✕ */}
      <Pressable
        onPress={() => onRemove(chip.id)}
        accessibilityRole="button"
        accessibilityLabel={t(lang, 'pubmedqb.selected.removeA11y').replace('{label}', chip.labelKo)}
        className="active:opacity-60 ml-1"
        hitSlop={6}
      >
        <X size={14} color="#DC2626" strokeWidth={2.5} />
      </Pressable>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export function PubMedQueryBuilder() {
  const lang = useSettingsStore((s) => s.lang);
  const [selected, setSelected] = useState<QueryChip[]>([]);
  const [keywordInput, setKeywordInput] = useState('');
  const dragFromIndex = React.useRef<number | null>(null);

  // Set of selected pubmedTerms for palette dedup highlight
  const selectedTerms = useMemo(
    () => new Set(selected.map((c) => c.pubmedTerm)),
    [selected],
  );

  const addChip = useCallback((c: Omit<QueryChip, 'id'>) => {
    setSelected((prev) => {
      if (prev.some((p) => p.pubmedTerm === c.pubmedTerm)) return prev;
      return [...prev, { ...c, id: newChipId(c.kind) }];
    });
  }, []);

  const addKeyword = useCallback(() => {
    const v = keywordInput.trim();
    if (v.length === 0) return;
    addChip({ kind: 'keyword', labelKo: v, pubmedTerm: v });
    setKeywordInput('');
  }, [keywordInput, addChip]);

  const removeChip = useCallback((id: string) => {
    setSelected((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const moveUp = useCallback((index: number) => {
    setSelected((prev) => {
      if (index <= 0) return prev;
      const next = [...prev];
      [next[index - 1], next[index]] = [next[index], next[index - 1]];
      return next;
    });
  }, []);

  const moveDown = useCallback((index: number) => {
    setSelected((prev) => {
      if (index >= prev.length - 1) return prev;
      const next = [...prev];
      [next[index], next[index + 1]] = [next[index + 1], next[index]];
      return next;
    });
  }, []);

  // Web HTML5 drag handlers
  const handleWebDragStart = useCallback((_e: unknown, index: number) => {
    dragFromIndex.current = index;
  }, []);

  const handleWebDragOver = useCallback((e: unknown) => {
    const evt = e as { preventDefault?: () => void };
    evt.preventDefault?.();
  }, []);

  const handleWebDrop = useCallback((_e: unknown, toIndex: number) => {
    const fromIndex = dragFromIndex.current;
    dragFromIndex.current = null;
    if (fromIndex === null || fromIndex === toIndex) return;
    setSelected((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  }, []);

  const handleSearch = useCallback(() => {
    Linking.openURL(assemblePubmedUrl(selected));
  }, [selected]);

  const handleClear = useCallback(() => {
    setSelected([]);
  }, []);

  return (
    <View>
      {/* === Palette === */}
      <View className="mb-4">
        <Eyebrow>{t(lang, 'pubmedqb.section.specialty')}</Eyebrow>
        <View className="flex-row flex-wrap gap-2 mt-2">
          {SPECIALTY_CHIPS.map((c) => (
            <PaletteChip
              key={c.pubmedTerm}
              chip={c}
              onAdd={addChip}
              isSelected={selectedTerms.has(c.pubmedTerm)}
              lang={lang}
            />
          ))}
        </View>
      </View>

      <View className="mb-4">
        <Eyebrow>{t(lang, 'pubmedqb.section.studyType')}</Eyebrow>
        <View className="flex-row flex-wrap gap-2 mt-2">
          {STUDY_TYPE_CHIPS.map((c) => (
            <PaletteChip
              key={c.pubmedTerm}
              chip={c}
              onAdd={addChip}
              isSelected={selectedTerms.has(c.pubmedTerm)}
              lang={lang}
            />
          ))}
        </View>
      </View>

      <View className="mb-4">
        <Eyebrow>{t(lang, 'pubmedqb.section.year')}</Eyebrow>
        <View className="flex-row flex-wrap gap-2 mt-2">
          {YEAR_CHIPS.map((c) => (
            <PaletteChip
              key={c.pubmedTerm}
              chip={c}
              onAdd={addChip}
              isSelected={selectedTerms.has(c.pubmedTerm)}
              lang={lang}
            />
          ))}
        </View>
      </View>

      {/* === Keyword free-text === */}
      <View className="mb-6">
        <Eyebrow>{t(lang, 'pubmedqb.section.keyword')}</Eyebrow>
        <View className="flex-row items-center gap-2 mt-2">
          <TextInput
            value={keywordInput}
            onChangeText={setKeywordInput}
            onSubmitEditing={addKeyword}
            placeholder={t(lang, 'pubmedqb.keyword.placeholder')}
            placeholderTextColor="#8B95A1"
            accessibilityLabel={t(lang, 'pubmedqb.keyword.inputA11y')}
            className="flex-1 bg-bg-secondary dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-xl px-3 py-2 text-sm text-fg-primary dark:text-fg-d-primary"
          />
          <Pressable
            onPress={addKeyword}
            accessibilityRole="button"
            accessibilityLabel={t(lang, 'pubmedqb.keyword.addA11y')}
            className="bg-accent-500 px-4 py-2 rounded-xl active:opacity-80"
          >
            <Text className="text-white text-xs font-bold">{t(lang, 'pubmedqb.keyword.add')}</Text>
          </Pressable>
        </View>
      </View>

      {/* === Selected query (ordered, reorderable) === */}
      <View className="mb-4">
        <View className="flex-row items-center justify-between mb-2">
          <Eyebrow>
            {t(lang, 'pubmedqb.selected.title').replace('{count}', String(selected.length))}
          </Eyebrow>
          {selected.length > 0 ? (
            <Pressable
              onPress={handleClear}
              accessibilityRole="button"
              accessibilityLabel={t(lang, 'pubmedqb.selected.clearA11y')}
              className="active:opacity-60"
              hitSlop={6}
            >
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs font-semibold">
                {t(lang, 'pubmedqb.selected.clear')}
              </Text>
            </Pressable>
          ) : null}
        </View>

        {selected.length === 0 ? (
          <View className="bg-bg-secondary dark:bg-bg-d-secondary rounded-2xl p-6 items-center">
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-sm text-center">
              {t(lang, 'pubmedqb.empty.title')}
            </Text>
            {Platform.OS === 'web' ? (
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs text-center mt-1">
                {t(lang, 'pubmedqb.empty.hintWeb')}
              </Text>
            ) : (
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs text-center mt-1">
                {t(lang, 'pubmedqb.empty.hintNative')}
              </Text>
            )}
          </View>
        ) : (
          <View className="gap-2">
            {selected.map((chip, idx) => (
              <SelectedChip
                key={chip.id}
                chip={chip}
                index={idx}
                total={selected.length}
                onMoveUp={moveUp}
                onMoveDown={moveDown}
                onRemove={removeChip}
                onWebDragStart={handleWebDragStart}
                onWebDragOver={handleWebDragOver}
                onWebDrop={handleWebDrop}
                lang={lang}
              />
            ))}
          </View>
        )}
      </View>

      {/* === Search button === */}
      <Pressable
        onPress={handleSearch}
        accessibilityRole="button"
        accessibilityLabel={t(lang, 'pubmedqb.search.a11y')}
        className="bg-accent-500 rounded-2xl py-4 flex-row items-center justify-center gap-2 active:opacity-80"
      >
        <Search size={18} color="#FFFFFF" strokeWidth={2.5} />
        <Text className="text-white text-base font-bold">
          {selected.length > 0
            ? t(lang, 'pubmedqb.search.withTerms').replace('{count}', String(selected.length))
            : t(lang, 'pubmedqb.search.open')}
        </Text>
      </Pressable>

      {/* Preview URL */}
      {selected.length > 0 ? (
        <Text
          className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-3 px-2"
          numberOfLines={2}
          accessibilityLabel={t(lang, 'pubmedqb.urlA11y')}
        >
          {selected.map((c) => c.pubmedTerm).join(' AND ')}
        </Text>
      ) : null}
    </View>
  );
}
