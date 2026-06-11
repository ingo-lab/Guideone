/**
 * InGuidelineSearch — sticky search bar for the guideline detail body.
 *
 * CLIENT COMPONENT — stateful TextInput + navigation buttons.
 *
 * Position: rendered between the hero section and the body sections inside
 * GuidelineReader's BodyShell. The parent lifts `query` state so both this
 * component and the section list share the same filtered view.
 *
 * Props:
 *  - query / onQueryChange  — controlled text value
 *  - totalMatches           — sum of all paragraph-level match counts
 *  - matchingSections       — number of sections that contain at least one match
 *  - currentMatch           — 1-based index of the focused match (0 = none)
 *  - onPrev / onNext        — navigate between matches
 *  - iframeMode             — when true: show "본문 임베드 모드 — …" notice instead
 *
 * Example summary states:
 *  query=""           → placeholder only
 *  totalMatches=0     → "검색 결과 없음"
 *  totalMatches=12    → "12개 일치 · 4개 섹션"   (up/down enabled)
 */

import { ChevronDown, ChevronUp, Search as SearchIcon, X } from 'lucide-react-native';
import { memo } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { t } from '@/i18n/strings';
import { useSettingsStore } from '@/stores/settings';

export interface InGuidelineSearchProps {
  query: string;
  onQueryChange: (q: string) => void;
  totalMatches: number;
  matchingSections: number;
  currentMatch: number;
  onPrev: () => void;
  onNext: () => void;
  /** When true: suppress nav arrows, show iframe-mode message instead */
  iframeMode?: boolean;
}

export const InGuidelineSearch = memo(function InGuidelineSearch({
  query,
  onQueryChange,
  totalMatches,
  matchingSections,
  currentMatch,
  onPrev,
  onNext,
  iframeMode = false,
}: InGuidelineSearchProps) {
  const lang = useSettingsStore((s) => s.lang);
  const hasQuery = query.trim().length > 0;
  const hasMatches = totalMatches > 0;

  const summaryText = hasMatches
    ? (currentMatch > 0
        ? t(lang, 'inguidelinesearch.summaryCurrent')
            .replace('{matches}', String(totalMatches))
            .replace('{sections}', String(matchingSections))
            .replace('{current}', String(currentMatch))
            .replace('{matches}', String(totalMatches))
        : t(lang, 'inguidelinesearch.summary')
            .replace('{matches}', String(totalMatches))
            .replace('{sections}', String(matchingSections)))
    : t(lang, 'inguidelinesearch.empty');

  return (
    <View className="mb-3">
      {/* Input row */}
      <View className="bg-white border border-bg-tertiary rounded-2xl px-3 py-2.5 flex-row items-center">
        <SearchIcon size={14} color="#8B95A1" strokeWidth={2.2} />
        <TextInput
          value={query}
          onChangeText={onQueryChange}
          placeholder={t(lang, 'inguidelinesearch.placeholder')}
          placeholderTextColor="#B0B8C1"
          className="flex-1 text-fg-primary text-sm ml-2 py-0"
          accessibilityLabel={t(lang, 'inguidelinesearch.a11y.input')}
          returnKeyType="search"
          clearButtonMode="never"
          autoCorrect={false}
          autoCapitalize="none"
        />
        {hasQuery ? (
          <Pressable
            onPress={() => onQueryChange('')}
            className="ml-1 p-1 active:opacity-60"
            accessibilityRole="button"
            accessibilityLabel={t(lang, 'inguidelinesearch.a11y.clear')}
          >
            <X size={13} color="#8B95A1" strokeWidth={2.4} />
          </Pressable>
        ) : null}
      </View>

      {/* Status row — only visible when a query is typed */}
      {hasQuery ? (
        iframeMode ? (
          /* Iframe / Tier-2 notice */
          <View className="mt-1.5 px-1 flex-row items-center">
            <Text className="text-fg-tertiary text-2xs leading-4 flex-1">
              {t(lang, 'inguidelinesearch.iframeNotice')}
            </Text>
          </View>
        ) : (
          <View className="mt-1.5 px-1 flex-row items-center">
            {/* Match count summary */}
            <Text
              className={`text-2xs font-semibold flex-1 ${
                hasMatches ? 'text-accent-700' : 'text-fg-tertiary'
              }`}
              accessibilityLiveRegion="polite"
            >
              {summaryText}
            </Text>

            {/* Up / Down navigation — only when there are matches */}
            {hasMatches ? (
              <View className="flex-row items-center gap-1">
                <Pressable
                  onPress={onPrev}
                  disabled={totalMatches <= 1}
                  className={`w-7 h-7 rounded-lg bg-bg-secondary items-center justify-center active:opacity-60 ${
                    totalMatches <= 1 ? 'opacity-30' : ''
                  }`}
                  accessibilityRole="button"
                  accessibilityLabel={t(lang, 'inguidelinesearch.a11y.prev')}
                >
                  <ChevronUp size={14} color="#4E5968" strokeWidth={2.4} />
                </Pressable>
                <Pressable
                  onPress={onNext}
                  disabled={totalMatches <= 1}
                  className={`w-7 h-7 rounded-lg bg-bg-secondary items-center justify-center active:opacity-60 ${
                    totalMatches <= 1 ? 'opacity-30' : ''
                  }`}
                  accessibilityRole="button"
                  accessibilityLabel={t(lang, 'inguidelinesearch.a11y.next')}
                >
                  <ChevronDown size={14} color="#4E5968" strokeWidth={2.4} />
                </Pressable>
              </View>
            ) : null}
          </View>
        )
      ) : null}
    </View>
  );
});
