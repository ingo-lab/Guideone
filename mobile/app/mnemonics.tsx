/**
 * /mnemonics — 의학 니모닉(암기법) 모음 (Medical Mnemonics) — MN01.
 *
 * 학생/인턴이 늘 쓰는 고전적 의학 암기법(MUDPILES, SOCRATES 등)을 빠르게
 * OFFLINE 으로 찾는 참고 화면. 니모닉 OR 주제 OR 항목 의미로 검색,
 * 카테고리 칩으로 필터.
 *
 * 이것은 교육용 암기 보조(memory aid)이며 임상 조언이 아니다. 각 항목은
 * 사실적·명사형 나열이며 지시/권고가 아니다. (SaMD 비접촉)
 *
 * 규칙:
 *   - F250: 정보·명사형 표현만. 액션 동사 명령형 없음.
 *   - F120: DisclaimerFooter 하단 고정 (+ 화면 전용 보조 안내선).
 *   - PHI 0: 정적 참조 데이터.
 *   - useSafeBack: 콜드 스타트/딥링크에서도 갇히지 않는 뒤로가기.
 *   - 다크 모드 토큰 + 접근성 라벨.
 *   - 성능: FlatList 로 50개 항목 가상화. 헤더(검색/칩)는 ListHeaderComponent.
 */

import { Stack } from 'expo-router';
import { Brain, Check, ChevronLeft, Plus, Star } from 'lucide-react-native';
import { memo, useCallback, useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  MEDICAL_MNEMONICS,
  MNEMONIC_CATEGORY_META,
  type MedicalMnemonic,
} from '@/data/medicalMnemonics';
import { buildMnemonicCard } from '@/features/mnemonics/mnemonicCard';
import { listMnemonicCategories, searchMnemonics } from '@/features/mnemonics/searchMnemonics';
import { t } from '@/i18n/strings';
import { useSafeBack } from '@/lib/useSafeBack';
import { ICON_HIT_SLOP } from '@/theme/spacing';
import { useMnemonicPrefsStore } from '@/stores/mnemonicPrefs';
import { useSettingsStore, type Lang } from '@/stores/settings';
import { useSrCardsStore } from '@/stores/srCards';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { useToast } from '@/ui/atoms/Toast';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { InlineSearchBar } from '@/ui/molecules/InlineSearchBar';

const ALL = 'all' as const;
type CategoryFilter = typeof ALL | string;

// 카테고리 코드 → 현재 언어 라벨 (메타의 ko/en 재사용; 메타에 없으면 코드 그대로).
function categoryLabel(lang: Lang, code: string): string {
  const meta = (MNEMONIC_CATEGORY_META as Record<string, { ko: string; en: string }>)[code];
  return meta ? meta[lang] : code;
}

// 데이터에 실제 존재하는 카테고리 (정의 순서).
const PRESENT_CATEGORIES = listMnemonicCategories();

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

// 즐겨찾기 섹션의 컴팩트 칩. 탭하면 검색어를 해당 니모닉 표기로 설정.
const QuickMnemonicChip = memo(function QuickMnemonicChip({
  mnemonic,
  onPress,
  viewA11y,
}: {
  mnemonic: string;
  onPress: (mnemonic: string) => void;
  viewA11y: string;
}) {
  return (
    <Pressable
      onPress={() => onPress(mnemonic)}
      hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
      accessibilityRole="button"
      accessibilityLabel={viewA11y.replace('{mnemonic}', mnemonic)}
      className="px-3 py-2 rounded-xl mr-2 bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary active:opacity-70"
    >
      <Text
        className="text-fg-primary dark:text-fg-d-primary text-xs font-extrabold"
        numberOfLines={1}
      >
        {mnemonic}
      </Text>
    </Pressable>
  );
});

const MnemonicCard = memo(function MnemonicCard({
  item,
  isFavorite,
  lang,
  onToggleFavorite,
  onAddToReview,
}: {
  item: MedicalMnemonic;
  isFavorite: boolean;
  lang: Lang;
  onToggleFavorite: (id: string) => void;
  onAddToReview: (item: MedicalMnemonic) => void;
}) {
  // 이 카드가 이번 세션에 복습 카드로 담겼는지(추가됨 상태 표시용). addCard 는 멱등.
  const [added, setAdded] = useState(false);
  const a11yItems = item.items.map((it) => `${it.key}: ${it.meaningKo}`).join(', ');

  const handleAdd = useCallback(() => {
    onAddToReview(item);
    setAdded(true);
  }, [onAddToReview, item]);

  return (
    <View
      accessible
      accessibilityLabel={`${item.mnemonic}, ${item.topicKo}, ${categoryLabel(
        lang,
        item.category,
      )}. ${a11yItems}`}
      className="mx-5 mb-3 bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4 py-4 shadow-sm"
    >
      {/* 헤더: 니모닉(큰 표기) + 즐겨찾기 별 + 카테고리 태그 */}
      <View className="flex-row items-start justify-between">
        <View className="flex-1 mr-2">
          <Text
            className="text-fg-primary dark:text-fg-d-primary text-xl font-extrabold tracking-tight"
            numberOfLines={2}
          >
            {item.mnemonic}
          </Text>
          <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs mt-1 leading-5">
            {item.topicKo}
          </Text>
        </View>
        <View className="flex-row items-start">
          <View className="bg-bg-secondary dark:bg-bg-d-tertiary px-2 py-0.5 rounded-md self-start mr-1">
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold">
              {categoryLabel(lang, item.category)}
            </Text>
          </View>
          {/* ⭐ 즐겨찾기 토글 — 카드 헤더 안의 형제(sibling) Pressable.
              카드 본문은 누름 동작이 없으므로 별 탭만 단독으로 동작(이벤트 분리). */}
          <Pressable
            onPress={() => onToggleFavorite(item.id)}
            accessibilityRole="button"
            accessibilityState={{ selected: isFavorite }}
            accessibilityLabel={t(lang, isFavorite ? 'mnemonic.favoriteRemove' : 'mnemonic.favoriteAdd')}
            hitSlop={8}
            className="-mt-1 -mr-1 p-1 active:opacity-50"
          >
            <Star
              size={20}
              color={isFavorite ? '#F2A93B' : '#B0B8C1'}
              fill={isFavorite ? '#F2A93B' : 'transparent'}
              strokeWidth={2.2}
            />
          </Pressable>
        </View>
      </View>

      {/* 확장 항목 — key (badge) + meaningKo */}
      <View className="mt-3 border-t border-bg-tertiary dark:border-bg-d-tertiary pt-2.5">
        {item.items.map((it, idx) => (
          <View key={`${item.id}-${idx}`} className="flex-row items-start py-1">
            <View className="min-w-[40px] mr-2.5 items-center">
              <View className="bg-accent-50 dark:bg-bg-d-tertiary rounded-md px-2 py-0.5">
                <Text className="text-accent-700 dark:text-accent-300 text-xs font-extrabold">
                  {it.key}
                </Text>
              </View>
            </View>
            <Text className="text-fg-primary dark:text-fg-d-primary text-sm flex-1 leading-5">
              {it.meaningKo}
            </Text>
          </View>
        ))}
      </View>

      {/* 복습 카드 추가 — 기존 SR 엔진에 담아 간격 반복 복습으로 다시 떠오르게 함.
          멱등(같은 니모닉은 한 번만 추가). F250: 명사형 라벨. */}
      <View className="mt-3 border-t border-bg-tertiary dark:border-bg-d-tertiary pt-3">
        {added ? (
          <View
            accessibilityRole="text"
            accessibilityLabel={t(lang, 'mnemonic.reviewAdded')}
            className="flex-row items-center justify-center py-2 rounded-xl bg-bg-secondary dark:bg-bg-d-tertiary"
          >
            <Check size={15} color="#0F7575" strokeWidth={2.6} />
            <Text className="text-brand-700 dark:text-accent-300 text-xs font-extrabold ml-1.5">
              {t(lang, 'mnemonic.reviewAdded')}
            </Text>
          </View>
        ) : (
          <Pressable
            onPress={handleAdd}
            hitSlop={{ top: 6, bottom: 6, left: 0, right: 0 }}
            accessibilityRole="button"
            accessibilityLabel={t(lang, 'mnemonic.reviewAddA11y').replace('{mnemonic}', item.mnemonic)}
            className="flex-row items-center justify-center py-2 rounded-xl bg-accent-500 active:opacity-80"
          >
            <Plus size={15} color="#FFFFFF" strokeWidth={2.6} />
            <Text className="text-white text-xs font-extrabold ml-1.5">{t(lang, 'mnemonic.reviewAdd')}</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
});

// mnemonic id → 표기(mnemonic) 조회 (즐겨찾기 칩 라벨용). 모듈 1회 계산.
const MNEMONIC_BY_ID: Record<string, MedicalMnemonic> = MEDICAL_MNEMONICS.reduce(
  (acc, m) => {
    acc[m.id] = m;
    return acc;
  },
  {} as Record<string, MedicalMnemonic>,
);

export default function MnemonicsScreen() {
  const onBack = useSafeBack();
  const lang = useSettingsStore((s) => s.lang);
  const toast = useToast();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>(ALL);

  // 루프 안전 셀렉터: favorites 는 쓰기 시점에만 새 배열 → 참조 안정.
  // 셀렉터 내부에서 새 배열을 만들지 않는다.
  const favorites = useMnemonicPrefsStore((s) => s.favorites);
  const toggleFavorite = useMnemonicPrefsStore((s) => s.toggleFavorite);

  // 빠른 멤버십 조회용 Set (favorites 참조 변경 시에만 재생성).
  const favoriteSet = useMemo(() => new Set(favorites), [favorites]);

  const handleToggleFavorite = useCallback(
    (id: string) => toggleFavorite(id),
    [toggleFavorite],
  );

  // 복습 카드 추가 — 기존 SR 엔진(useSrCardsStore)에 담음. addCard 는 멱등.
  const handleAddToReview = useCallback(
    (m: MedicalMnemonic) => {
      useSrCardsStore.getState().addCard(buildMnemonicCard(m));
      toast.show(t(lang, 'mnemonic.reviewAddedToast').replace('{mnemonic}', m.mnemonic));
    },
    [toast, lang],
  );

  // 검색 + 필터 (순수 함수). query/category 변경 시에만 재계산.
  const results = useMemo<MedicalMnemonic[]>(
    () =>
      searchMnemonics(query, {
        category: category === ALL ? undefined : category,
      }),
    [query, category],
  );

  const chips: CategoryFilter[] = useMemo(() => [ALL, ...PRESENT_CATEGORIES], []);

  // 즐겨찾기 섹션은 검색어가 없고 카테고리가 전체일 때만 노출.
  const showFavorites = query.trim() === '' && category === ALL;

  // 즐겨찾기 칩 데이터: 존재하는 id 만(데이터 변경 후 stale id 방어).
  const favoriteMnemonics = useMemo(
    () => favorites.map((id) => MNEMONIC_BY_ID[id]).filter((m): m is MedicalMnemonic => !!m),
    [favorites],
  );

  // 헤더(hero + 검색 + 칩 + count)는 리스트 위에 한 번만 렌더.
  const header = (
    <View>
      {/* Hero */}
      <View className="px-5 pt-2">
        <View className="flex-row items-center mb-2">
          <Brain size={12} color="#0F7575" strokeWidth={2.4} />
          <View className="ml-1.5">
            <Eyebrow color="#0F7575">{t(lang, 'mnemonic.eyebrow')}</Eyebrow>
          </View>
        </View>
        <Text className="text-fg-primary dark:text-fg-d-primary text-2xl font-extrabold tracking-tight leading-8">
          {t(lang, 'mnemonic.heroTitle')}
        </Text>
        <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-1.5 leading-5">
          {t(lang, 'mnemonic.heroSubtitle')}
        </Text>
      </View>

      {/* Search */}
      <View className="px-5 mt-4">
        <InlineSearchBar
          value={query}
          onChange={setQuery}
          placeholder={t(lang, 'mnemonic.searchPlaceholder')}
          accessibilityLabel={t(lang, 'mnemonic.searchA11y')}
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
            label={c === ALL ? t(lang, 'mnemonic.chipAll') : categoryLabel(lang, c)}
            isActive={category === c}
            onPress={() => setCategory(c)}
            filterA11y={t(lang, 'mnemonic.chipFilterA11y')}
          />
        ))}
      </ScrollView>

      {/* ⭐ 즐겨찾기 — 검색 전, 전체 카테고리일 때만. 비어 있으면 숨김. */}
      {showFavorites && favoriteMnemonics.length > 0 && (
        <View className="mb-1">
          <View className="flex-row items-center px-5 mb-2">
            <Star size={13} color="#F2A93B" fill="#F2A93B" strokeWidth={2.2} />
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs font-extrabold ml-1.5">
              {t(lang, 'mnemonic.favorites')}
            </Text>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 12 }}
            keyboardShouldPersistTaps="handled"
          >
            {favoriteMnemonics.map((m) => (
              <QuickMnemonicChip
                key={`fav-${m.id}`}
                mnemonic={m.mnemonic}
                onPress={setQuery}
                viewA11y={t(lang, 'mnemonic.viewA11y')}
              />
            ))}
          </ScrollView>
        </View>
      )}

      {/* Count */}
      <View className="px-5 pb-2">
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold">
          {t(lang, 'mnemonic.count').replace('{count}', String(results.length))}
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
            {t(lang, 'mnemonic.headerTitle')}
          </Text>
        </View>

        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <MnemonicCard
              item={item}
              isFavorite={favoriteSet.has(item.id)}
              lang={lang}
              onToggleFavorite={handleToggleFavorite}
              onAddToReview={handleAddToReview}
            />
          )}
          ListHeaderComponent={header}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 96 }}
          style={{ flex: 1 }}
          ListEmptyComponent={
            <View className="mx-5 mt-8 bg-bg-secondary dark:bg-bg-d-secondary rounded-2xl p-8 items-center">
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm font-bold">
                {t(lang, 'mnemonic.emptyTitle')}
              </Text>
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-2 text-center leading-5">
                {t(lang, 'mnemonic.emptyBody')}
              </Text>
            </View>
          }
          ListFooterComponent={
            <View className="px-5 pt-1">
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs text-center leading-4">
                {t(lang, 'mnemonic.featureNote')}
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
