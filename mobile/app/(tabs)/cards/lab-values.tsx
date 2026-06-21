/**
 * LB01 — 검사 수치 해석 참고 스크린 (Lab Value Reference)
 *
 * 검사명 검색 → 정상 참고범위 + 상승/감소 시 연관 소견(참고 정보).
 *
 * 완전 오프라인 — bundled seed data. 백엔드 호출 없음.
 * F250: 모든 임상 내용 정보형/연관 표현. 진단/처방/권고 동사 없음.
 * F120: DisclaimerFooter 하단 고정.
 */

import {
  Activity,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  Heart,
  Search,
  TriangleAlert,
  X,
} from 'lucide-react-native';
import React, { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { fg } from '@/theme/tokens';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { useColorScheme } from '@/hooks/use-color-scheme';

import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import {
  LAB_VALUES,
  LAB_CATEGORY_META,
  LAB_CATEGORY_ORDER,
  getLabsByCategory,
  searchLabs,
  type LabValue,
  type LabCategory,
} from '@/data/labValues';
import { useLabValuesStore } from '@/stores/labValues';

// ---------------------------------------------------------------------------
// Filters
// ---------------------------------------------------------------------------

type CategoryFilter = 'all' | LabCategory;

const CATEGORY_FILTERS: { key: CategoryFilter; labelKo: string }[] = [
  { key: 'all', labelKo: '전체' },
  ...LAB_CATEGORY_ORDER.map((c) => ({ key: c, labelKo: LAB_CATEGORY_META[c].labelKo })),
];

// Theme-aware icon tints. Lucide icons take a hex `color` prop (not a NativeWind
// class), so a hardcoded light-only hex (e.g. the back chevron at #4E5968) is
// near-invisible on the dark background (#0B0F19). These mirror the fg-* tokens
// per theme so header / search / chevron icons stay visible in BOTH themes.
const ICON_COLORS = {
  light: { primary: '#4E5968', muted: '#8B95A1' },
  dark: { primary: '#B8C0CE', muted: '#7A8497' },
} as const;

// ---------------------------------------------------------------------------
// Screen
// ---------------------------------------------------------------------------

export default function LabValuesScreen() {
  const router = useRouter();
  const scheme = useColorScheme();
  const icon = scheme === 'dark' ? ICON_COLORS.dark : ICON_COLORS.light;
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [query, setQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const isFavorite = useLabValuesStore((s) => s.isFavorite);
  const addFavorite = useLabValuesStore((s) => s.addFavorite);
  const removeFavorite = useLabValuesStore((s) => s.removeFavorite);
  const addRecentlyViewed = useLabValuesStore((s) => s.addRecentlyViewed);
  // Re-render on favorites change
  useLabValuesStore((s) => s.favorites);

  const labs = useMemo<LabValue[]>(() => {
    const q = query.trim();
    return q ? searchLabs(q) : getLabsByCategory(category);
  }, [query, category]);

  const toggleExpand = useCallback(
    (lab: LabValue) => {
      setExpandedId((prev) => {
        const next = prev === lab.id ? null : lab.id;
        if (next) addRecentlyViewed(lab.id);
        return next;
      });
    },
    [addRecentlyViewed],
  );

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <SafeAreaView edges={['top']} className="flex-1">
        {/* Header */}
        <View className="px-5 pt-2 pb-3 flex-row items-center">
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="뒤로"
            className="w-9 h-9 items-center justify-center -ml-1.5 mr-1"
          >
            <ChevronLeft size={24} color={icon.primary} strokeWidth={2.2} />
          </Pressable>
          <View className="flex-1">
            <Text className="text-fg-primary dark:text-fg-d-primary text-xl font-extrabold tracking-tight">
              검사 수치 해석
            </Text>
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs mt-0.5">
              정상 참고범위 + 연관 소견 · {LAB_VALUES.length}개 검사
            </Text>
          </View>
          <Activity size={22} color="#2563EB" strokeWidth={2} />
        </View>

        {/* Search */}
        <View className="px-5 pb-2">
          <View className="flex-row items-center bg-bg-secondary dark:bg-bg-d-tertiary rounded-xl px-3 h-11">
            <Search size={18} color={icon.muted} strokeWidth={2} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="검사명 검색 (예: K, Hb, CRP)"
              placeholderTextColor={fg.tertiary}
              className="flex-1 ml-2 text-fg-primary dark:text-fg-d-primary text-sm"
              accessibilityLabel="검사명 검색"
            />
            {query.length > 0 ? (
              <Pressable onPress={() => setQuery('')} accessibilityLabel="검색어 지우기">
                <X size={18} color={icon.muted} strokeWidth={2} />
              </Pressable>
            ) : null}
          </View>
        </View>

        {/* Category pills (hidden while searching) */}
        {query.trim().length === 0 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="px-5 gap-2 pb-3"
          >
            {CATEGORY_FILTERS.map((f) => {
              const active = category === f.key;
              return (
                <Pressable
                  key={f.key}
                  onPress={() => setCategory(f.key)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  className={`px-3.5 h-9 rounded-full items-center justify-center ${
                    active
                      ? 'bg-accent-500'
                      : 'bg-bg-secondary dark:bg-bg-d-tertiary'
                  }`}
                >
                  <Text
                    className={`text-sm font-bold ${
                      active ? 'text-white' : 'text-fg-secondary dark:text-fg-d-secondary'
                    }`}
                  >
                    {f.labelKo}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        ) : null}

        <ScrollView contentContainerClassName="px-5 pb-28" showsVerticalScrollIndicator={false}>
          {labs.length === 0 ? (
            <View className="items-center pt-16">
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-sm">
                검색 결과가 없습니다
              </Text>
            </View>
          ) : (
            labs.map((lab) => {
              const expanded = expandedId === lab.id;
              const fav = isFavorite(lab.id);
              return (
                <View
                  key={lab.id}
                  className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl mb-2.5 overflow-hidden"
                >
                  <Pressable
                    onPress={() => toggleExpand(lab)}
                    accessibilityRole="button"
                    accessibilityState={{ expanded }}
                    accessibilityLabel={`${lab.nameKo} ${lab.nameEn} 참고범위`}
                    className="px-4 py-3.5 flex-row items-center active:opacity-80"
                  >
                    <View className="flex-1">
                      <View className="flex-row items-center">
                        <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold">
                          {lab.nameKo}
                        </Text>
                        <View className="bg-bg-secondary dark:bg-bg-d-tertiary rounded-sm px-1.5 py-0.5 ml-2">
                          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold">
                            {LAB_CATEGORY_META[lab.category].labelKo}
                          </Text>
                        </View>
                      </View>
                      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-0.5">
                        {lab.nameEn} · {lab.abbr}
                      </Text>
                      <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm font-mono mt-1">
                        {lab.refRange.text}
                      </Text>
                    </View>
                    {expanded ? (
                      <ChevronUp size={18} color={icon.muted} strokeWidth={2.2} />
                    ) : (
                      <ChevronDown size={18} color={icon.muted} strokeWidth={2.2} />
                    )}
                  </Pressable>

                  {expanded ? (
                    <View className="px-4 pb-4 pt-1 border-t border-bg-tertiary dark:border-bg-d-tertiary">
                      {lab.criticalText ? (
                        <View className="flex-row items-start bg-danger-50 dark:bg-danger-900/30 rounded-xl px-3 py-2 mt-3">
                          <TriangleAlert size={16} color="#DC2626" strokeWidth={2} />
                          <Text className="text-danger-700 dark:text-danger-300 text-xs ml-2 flex-1 leading-5">
                            {lab.criticalText}
                          </Text>
                        </View>
                      ) : null}

                      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase mt-4 mb-1.5">
                        상승 시 연관
                      </Text>
                      {lab.highAssocKo.map((a, i) => (
                        <View key={`h-${i}`} className="flex-row items-start mb-1">
                          <Text className="text-warning-600 dark:text-warning-400 text-xs mr-1.5">▲</Text>
                          <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm flex-1 leading-5">
                            {a}
                          </Text>
                        </View>
                      ))}

                      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase mt-3 mb-1.5">
                        감소 시 연관
                      </Text>
                      {lab.lowAssocKo.map((a, i) => (
                        <View key={`l-${i}`} className="flex-row items-start mb-1">
                          <Text className="text-rec-levelA dark:text-info text-xs mr-1.5">▼</Text>
                          <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm flex-1 leading-5">
                            {a}
                          </Text>
                        </View>
                      ))}

                      {lab.noteKo ? (
                        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-3 leading-5">
                          참고: {lab.noteKo}
                        </Text>
                      ) : null}

                      <Pressable
                        onPress={() => (fav ? removeFavorite(lab.id) : addFavorite(lab.id))}
                        accessibilityRole="button"
                        accessibilityLabel={fav ? '즐겨찾기 해제' : '즐겨찾기 추가'}
                        className="flex-row items-center self-start mt-4 px-3 h-9 rounded-full bg-bg-secondary dark:bg-bg-d-tertiary active:opacity-80"
                      >
                        <Heart
                          size={15}
                          color={fav ? '#EF4444' : '#8B95A1'}
                          fill={fav ? '#EF4444' : 'transparent'}
                          strokeWidth={2}
                        />
                        <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs font-bold ml-1.5">
                          {fav ? '즐겨찾기됨' : '즐겨찾기'}
                        </Text>
                      </Pressable>
                    </View>
                  ) : null}
                </View>
              );
            })
          )}

          <View className="mt-2">
            <DisclaimerFooter lang="ko" />
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs text-center mt-2 leading-4">
              참고범위는 검사실·측정법·연령에 따라 다를 수 있습니다.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
