/**
 * /abbreviations — 의학 약어 사전 (Medical Abbreviation Lookup) — AB01.
 *
 * 차트/노트에서 자주 보이는 표준 의학 약어를 빠르게 OFFLINE 으로 찾는 사전.
 * 약어 OR 한국어 의미 OR 영문 원어로 검색, 카테고리 칩으로 필터.
 *
 * 이것은 용어 정의 사전(GLOSSARY)이며 임상 조언이 아니다. 각 항목은 사실적
 * 확장("BID — 1일 2회")이며 지시/권고가 아니다. (SaMD 비접촉)
 *
 * 규칙:
 *   - F250: 정보·명사형 표현만. 액션 동사 명령형 없음.
 *   - F120: DisclaimerFooter 하단 고정.
 *   - PHI 0: 정적 참조 데이터.
 *   - useSafeBack: 콜드 스타트/딥링크에서도 갇히지 않는 뒤로가기.
 *   - 다크 모드 토큰 + 접근성 라벨.
 *   - 성능: FlatList 로 ~192 항목 가상화. 헤더(검색/칩)는 ListHeaderComponent.
 */

import { Stack } from 'expo-router';
import { BookText, ChevronLeft, Clock, Star } from 'lucide-react-native';
import { memo, useCallback, useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  ABBREV_CATEGORY_META,
  type MedicalAbbreviation,
} from '@/data/medicalAbbreviations';
import { listCategories, searchAbbreviations } from '@/features/abbrev/searchAbbrev';
import { t } from '@/i18n/strings';
import { useSafeBack } from '@/lib/useSafeBack';
import { ICON_HIT_SLOP } from '@/theme/spacing';
import { useAbbrevPrefsStore } from '@/stores/abbrevPrefs';
import { useSettingsStore, type Lang } from '@/stores/settings';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { InlineSearchBar } from '@/ui/molecules/InlineSearchBar';

const ALL = 'all' as const;
type CategoryFilter = typeof ALL | string;

// 카테고리 코드 → 현재 언어 라벨 (메타의 ko/en 재사용; 메타에 없으면 코드 그대로).
function categoryLabel(lang: Lang, code: string): string {
  const meta = (ABBREV_CATEGORY_META as Record<string, { ko: string; en: string }>)[code];
  return meta ? meta[lang] : code;
}

// 데이터에 실제 존재하는 카테고리 (정의 순서).
const PRESENT_CATEGORIES = listCategories();

interface ChipProps {
  label: string;
  isActive: boolean;
  onPress: () => void;
  filterA11y: string;
}

const FilterChip = memo(function FilterChip({ label, isActive, onPress, filterA11y }: ChipProps) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
      accessibilityRole="tab"
      accessibilityState={{ selected: isActive }}
      accessibilityLabel={filterA11y.replace('{label}', label)}
      className={`px-3.5 py-2 rounded-full mr-2 border active:opacity-70 ${
        isActive
          ? 'bg-accent-500 border-accent-500'
          : 'bg-white dark:bg-bg-d-secondary border-bg-tertiary dark:border-bg-d-tertiary'
      }`}
    >
      <Text
        className={`text-xs font-bold ${
          isActive ? 'text-white' : 'text-fg-secondary dark:text-fg-d-secondary'
        }`}
      >
        {label}
      </Text>
    </Pressable>
  );
});

// 즐겨찾기 / 최근 본 섹션의 컴팩트 칩. 탭하면 검색어를 해당 약어로 설정.
const QuickAbbrevChip = memo(function QuickAbbrevChip({
  abbr,
  onPress,
  viewA11y,
}: {
  abbr: string;
  onPress: (abbr: string) => void;
  viewA11y: string;
}) {
  return (
    <Pressable
      onPress={() => onPress(abbr)}
      hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
      accessibilityRole="button"
      accessibilityLabel={viewA11y.replace('{abbr}', abbr)}
      className="px-3 py-2 rounded-xl mr-2 bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary active:opacity-70"
    >
      <Text
        className="text-fg-primary dark:text-fg-d-primary text-xs font-extrabold"
        numberOfLines={1}
      >
        {abbr}
      </Text>
    </Pressable>
  );
});

const AbbrevRow = memo(function AbbrevRow({
  item,
  isLast,
  isFavorite,
  lang,
  onPress,
  onToggleFavorite,
}: {
  item: MedicalAbbreviation;
  isLast: boolean;
  isFavorite: boolean;
  lang: Lang;
  onPress: (abbr: string) => void;
  onToggleFavorite: (abbr: string) => void;
}) {
  const alsoMeansA11y =
    item.alsoMeans && item.alsoMeans.length > 0
      ? `, ${t(lang, 'abbrev.alsoMeansA11y').replace(
          '{alts}',
          item.alsoMeans.map((alt) => `${alt.expansionEn} ${alt.meaningKo}`).join(', '),
        )}`
      : '';
  return (
    <View
      className={`flex-row items-center ${
        !isLast ? 'border-b border-bg-tertiary dark:border-bg-d-tertiary' : ''
      }`}
    >
      {/* 행 본문 — 탭하면 "최근 본"에 기록. */}
      <Pressable
        onPress={() => onPress(item.abbr)}
        accessibilityRole="button"
        accessibilityLabel={`${item.abbr}, ${item.expansionEn}, ${item.meaningKo}, ${categoryLabel(
          lang,
          item.category,
        )}${alsoMeansA11y}`}
        className="flex-1 pl-4 py-3.5 flex-row items-start active:opacity-60"
      >
        {/* 약어 (큰 표기) */}
        <View className="mr-3 min-w-[68px]">
          <Text
            className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold"
            numberOfLines={1}
          >
            {item.abbr}
          </Text>
        </View>
        {/* 원어 + 의미 (+ 동음이의 "다른 뜻") */}
        <View className="flex-1 mr-2">
          <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs" numberOfLines={1}>
            {item.expansionEn}
          </Text>
          <Text className="text-fg-primary dark:text-fg-d-primary text-sm mt-0.5" numberOfLines={2}>
            {item.meaningKo}
          </Text>

          {/* 동음이의 대체 의미 — 같은 약어의 분과별 다른 뜻 (오독 방지). */}
          {item.alsoMeans && item.alsoMeans.length > 0 && (
            <View className="mt-1.5 pl-2 border-l-2 border-bg-tertiary dark:border-bg-d-tertiary">
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold mb-0.5">
                {t(lang, 'abbrev.alsoMeans')}
              </Text>
              {item.alsoMeans.map((alt) => (
                <View
                  key={`${item.abbr}-${alt.expansionEn}`}
                  className="flex-row items-baseline flex-wrap mt-0.5"
                >
                  <Text
                    className="text-fg-secondary dark:text-fg-d-secondary text-2xs"
                    numberOfLines={1}
                  >
                    {alt.expansionEn}
                  </Text>
                  <Text
                    className="text-fg-primary dark:text-fg-d-primary text-xs ml-1"
                    numberOfLines={1}
                  >
                    {alt.meaningKo}
                  </Text>
                  {alt.category != null && alt.category.length > 0 && (
                    <View className="bg-bg-secondary dark:bg-bg-d-tertiary px-1.5 py-px rounded ml-1.5 self-center">
                      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold">
                        {categoryLabel(lang, alt.category)}
                      </Text>
                    </View>
                  )}
                </View>
              ))}
            </View>
          )}
        </View>
        {/* 카테고리 태그 */}
        <View className="bg-bg-secondary dark:bg-bg-d-tertiary px-2 py-0.5 rounded-md self-start mt-0.5">
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold">
            {categoryLabel(lang, item.category)}
          </Text>
        </View>
      </Pressable>

      {/* ⭐ 즐겨찾기 토글 — 행 본문과 형제(sibling) Pressable 이므로
          탭해도 행 onPress 가 발생하지 않는다(이벤트 분리). */}
      <Pressable
        onPress={() => onToggleFavorite(item.abbr)}
        accessibilityRole="button"
        accessibilityState={{ selected: isFavorite }}
        accessibilityLabel={t(lang, isFavorite ? 'abbrev.favoriteRemove' : 'abbrev.favoriteAdd')}
        hitSlop={8}
        className="pl-2 pr-4 py-3.5 self-stretch items-center justify-center active:opacity-50"
      >
        <Star
          size={20}
          color={isFavorite ? '#F2A93B' : '#B0B8C1'}
          fill={isFavorite ? '#F2A93B' : 'transparent'}
          strokeWidth={2.2}
        />
      </Pressable>
    </View>
  );
});

export default function AbbreviationsScreen() {
  const onBack = useSafeBack();
  const lang = useSettingsStore((s) => s.lang);

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>(ALL);

  // 루프 안전 셀렉터: favorites/recent 는 쓰기 시점에만 새 배열 → 참조 안정.
  // 셀렉터 내부에서 새 배열을 만들지 않는다.
  const favorites = useAbbrevPrefsStore((s) => s.favorites);
  const recent = useAbbrevPrefsStore((s) => s.recent);
  const toggleFavorite = useAbbrevPrefsStore((s) => s.toggleFavorite);
  const recordView = useAbbrevPrefsStore((s) => s.recordView);

  // 빠른 멤버십 조회용 Set (favorites 참조 변경 시에만 재생성).
  const favoriteSet = useMemo(() => new Set(favorites), [favorites]);

  // 행 탭 → "최근 본" 기록. 별 탭 → 즐겨찾기 토글.
  const handleRowPress = useCallback((abbr: string) => recordView(abbr), [recordView]);
  const handleToggleFavorite = useCallback(
    (abbr: string) => toggleFavorite(abbr),
    [toggleFavorite],
  );

  // 검색 + 필터 (순수 함수). query/category 변경 시에만 재계산.
  const results = useMemo<MedicalAbbreviation[]>(
    () =>
      searchAbbreviations(query, {
        category: category === ALL ? undefined : category,
      }),
    [query, category],
  );

  const chips: CategoryFilter[] = useMemo(() => [ALL, ...PRESENT_CATEGORIES], []);

  // 즐겨찾기 / 최근 본 섹션은 검색어가 없고 카테고리가 전체일 때만 노출.
  const showQuickSections = query.trim() === '' && category === ALL;

  // 헤더(hero + 검색 + 칩 + count)는 리스트 위에 한 번만 렌더.
  const header = (
    <View>
      {/* Hero */}
      <View className="px-5 pt-2">
        <View className="flex-row items-center mb-2">
          <BookText size={12} color="#0F7575" strokeWidth={2.4} />
          <View className="ml-1.5">
            <Eyebrow color="#0F7575">{t(lang, 'abbrev.eyebrow')}</Eyebrow>
          </View>
        </View>
        <Text className="text-fg-primary dark:text-fg-d-primary text-2xl font-extrabold tracking-tight leading-8">
          {t(lang, 'abbrev.heroTitle')}
        </Text>
        <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-1.5 leading-5">
          {t(lang, 'abbrev.heroSubtitle')}
        </Text>
      </View>

      {/* Search */}
      <View className="px-5 mt-4">
        <InlineSearchBar
          value={query}
          onChange={setQuery}
          placeholder={t(lang, 'abbrev.searchPlaceholder')}
          accessibilityLabel={t(lang, 'abbrev.searchA11y')}
        />
      </View>

      {/* Category chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingVertical: 14 }}
        keyboardShouldPersistTaps="handled"
      >
        {chips.map((c) => (
          <FilterChip
            key={c}
            label={c === ALL ? t(lang, 'abbrev.chipAll') : categoryLabel(lang, c)}
            isActive={category === c}
            onPress={() => setCategory(c)}
            filterA11y={t(lang, 'abbrev.chipFilterA11y')}
          />
        ))}
      </ScrollView>

      {/* 즐겨찾기 / 최근 본 — 검색 전, 전체 카테고리일 때만. 비어 있으면 숨김. */}
      {showQuickSections && favorites.length > 0 && (
        <View className="mb-1">
          <View className="flex-row items-center px-5 mb-2">
            <Star size={13} color="#F2A93B" fill="#F2A93B" strokeWidth={2.2} />
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs font-extrabold ml-1.5">
              {t(lang, 'abbrev.favorites')}
            </Text>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 12 }}
            keyboardShouldPersistTaps="handled"
          >
            {favorites.map((abbr) => (
              <QuickAbbrevChip
                key={`fav-${abbr}`}
                abbr={abbr}
                onPress={setQuery}
                viewA11y={t(lang, 'abbrev.viewA11y')}
              />
            ))}
          </ScrollView>
        </View>
      )}

      {showQuickSections && recent.length > 0 && (
        <View className="mb-1">
          <View className="flex-row items-center px-5 mb-2">
            <Clock size={13} color="#0F7575" strokeWidth={2.4} />
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs font-extrabold ml-1.5">
              {t(lang, 'abbrev.recent')}
            </Text>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 12 }}
            keyboardShouldPersistTaps="handled"
          >
            {recent.map((abbr) => (
              <QuickAbbrevChip
                key={`recent-${abbr}`}
                abbr={abbr}
                onPress={setQuery}
                viewA11y={t(lang, 'abbrev.viewA11y')}
              />
            ))}
          </ScrollView>
        </View>
      )}

      {/* Count */}
      <View className="px-5 pb-2">
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold">
          {t(lang, 'abbrev.count').replace('{count}', String(results.length))}
        </Text>
      </View>
    </View>
  );

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <Stack.Screen options={{ headerShown: false, animation: 'slide_from_right' }} />
      <SafeAreaView edges={['top']} className="bg-bg-primary dark:bg-bg-d-primary flex-1">
        {/* Header bar */}
        <View className="flex-row items-center px-2 pt-1 pb-2">
          <Pressable
            onPress={onBack}
            hitSlop={ICON_HIT_SLOP}
            className="p-3 active:opacity-60"
            accessibilityRole="button"
            accessibilityLabel={t(lang, 'common.back')}
          >
            <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
          </Pressable>
          <Text className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold ml-1">
            {t(lang, 'abbrev.headerTitle')}
          </Text>
        </View>

        <FlatList
          data={results}
          keyExtractor={(item) => item.abbr}
          renderItem={({ item, index }) => (
            <AbbrevRow
              item={item}
              isLast={index === results.length - 1}
              isFavorite={favoriteSet.has(item.abbr)}
              lang={lang}
              onPress={handleRowPress}
              onToggleFavorite={handleToggleFavorite}
            />
          )}
          ListHeaderComponent={header}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 80 }}
          // 결과 행을 카드처럼 감싸는 좌우 여백 + 경계.
          style={{ flex: 1 }}
          ItemSeparatorComponent={null}
          ListEmptyComponent={
            <View className="mx-5 mt-8 bg-bg-secondary dark:bg-bg-d-secondary rounded-2xl p-8 items-center">
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm font-bold">
                {t(lang, 'abbrev.emptyTitle')}
              </Text>
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-2 text-center leading-5">
                {t(lang, 'abbrev.emptyBody')}
              </Text>
            </View>
          }
        />
      </SafeAreaView>

      {/* F120 — sticky disclaimer */}
      <DisclaimerFooter lang={lang} />
    </View>
  );
}
