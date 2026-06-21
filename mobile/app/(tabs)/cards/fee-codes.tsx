/**
 * DR07 — 수가코드 검색 스크린
 *
 * 완전 오프라인 — bundled seed data 사용. 백엔드 호출 없음.
 * F250: 모든 임상 내용 정보형/명사형. 액션 동사 (처방/투여/시행/권고/진단) 없음.
 * F120: DisclaimerFooter 하단 고정.
 */

import {
  Beaker,
  Bookmark,
  BookmarkCheck,
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  Clock,
  FileImage,
  FlaskConical,
  Heart,
  Receipt,
  Search,
  Stethoscope,
  Users,
  X,
  Zap,
} from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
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

import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { useSettingsStore } from '@/stores/settings';
import { useFeeCodesStore } from '@/stores/feeCodes';
import {
  searchFeeCodes,
  getFeeCodesByCategory,
  type FeeCode,
  type FeeCategory,
} from '@/data/feeCodes';

// ---------------------------------------------------------------------------
// Category metadata
// ---------------------------------------------------------------------------

type CategoryFilter = FeeCategory | 'all';

interface CategoryMeta {
  key: CategoryFilter;
  labelKo: string;
  Icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  color: string;
}

const CATEGORIES: CategoryMeta[] = [
  { key: 'all', labelKo: '전체', Icon: Receipt, color: '#10B981' },
  { key: 'procedure', labelKo: '시술', Icon: Stethoscope, color: '#7C3AED' },
  { key: 'lab', labelKo: '검사', Icon: FlaskConical, color: '#2563EB' },
  { key: 'imaging', labelKo: '영상', Icon: FileImage, color: '#0F766E' },
  { key: 'consultation', labelKo: '협진', Icon: Users, color: '#EA580C' },
  { key: 'medication', labelKo: '약·처치', Icon: Beaker, color: '#DC2626' },
  { key: 'rehab', labelKo: '재활', Icon: Heart, color: '#D97706' },
  { key: 'nursing', labelKo: '간호', Icon: Zap, color: '#7C3AED' },
];

const CATEGORY_MAP = new Map<CategoryFilter, CategoryMeta>(
  CATEGORIES.map((c) => [c.key, c]),
);

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

interface CategoryPillProps {
  meta: CategoryMeta;
  active: boolean;
  onPress: () => void;
}

function CategoryPill({ meta, active, onPress }: CategoryPillProps) {
  const { Icon, labelKo, color } = meta;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityLabel={labelKo}
      accessibilityState={{ selected: active }}
      className={`flex-row items-center px-3 py-1.5 rounded-full mr-2 ${
        active
          ? 'bg-accent-500'
          : 'bg-bg-secondary dark:bg-bg-d-tertiary border border-bg-tertiary dark:border-bg-d-tertiary'
      }`}
    >
      <Icon size={13} color={active ? '#fff' : color} strokeWidth={2.2} />
      <Text
        className={`text-xs font-bold ml-1 ${
          active ? 'text-white' : 'text-fg-secondary dark:text-fg-d-secondary'
        }`}
      >
        {labelKo}
      </Text>
    </Pressable>
  );
}

interface FeeCodeRowProps {
  feeCode: FeeCode;
  isExpanded: boolean;
  onToggle: () => void;
  bookmarked: boolean;
  onBookmarkToggle: () => void;
}

function FeeCodeRow({
  feeCode,
  isExpanded,
  onToggle,
  bookmarked,
  onBookmarkToggle,
}: FeeCodeRowProps) {
  const catMeta = CATEGORY_MAP.get(feeCode.category);
  const Icon = catMeta?.Icon ?? Receipt;
  const iconColor = catMeta?.color ?? '#10B981';

  return (
    <View className="border-b border-bg-tertiary dark:border-bg-d-tertiary">
      {/* Row header — always visible */}
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityLabel={`${feeCode.nameKo}, 코드 ${feeCode.code}, ${catMeta?.labelKo ?? ''}`}
        accessibilityState={{ expanded: isExpanded }}
        className="px-4 py-3.5 flex-row items-center active:bg-bg-secondary dark:active:bg-bg-d-elevated"
      >
        {/* Category icon */}
        <View className="w-9 h-9 rounded-full bg-bg-secondary dark:bg-bg-d-tertiary items-center justify-center mr-3 flex-shrink-0">
          <Icon size={16} color={iconColor} strokeWidth={2} />
        </View>

        {/* Main content */}
        <View className="flex-1 mr-2">
          {/* Code badge + category */}
          <View className="flex-row items-center gap-1.5 mb-1 flex-wrap">
            <View className="bg-accent-50 dark:bg-accent-900/20 px-2 py-0.5 rounded-md">
              <Text className="text-accent-700 dark:text-accent-300 text-2xs font-extrabold tracking-wide">
                {feeCode.code}
              </Text>
            </View>
            <View className="bg-bg-secondary dark:bg-bg-d-tertiary px-2 py-0.5 rounded-md">
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-2xs font-bold">
                {catMeta?.labelKo ?? feeCode.category}
              </Text>
            </View>
          </View>

          {/* Korean name */}
          <Text
            className="text-fg-primary dark:text-fg-d-primary text-base font-semibold leading-5"
            numberOfLines={2}
          >
            {feeCode.nameKo}
          </Text>

          {/* English name */}
          <Text
            className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-0.5"
            numberOfLines={1}
          >
            {feeCode.nameEn}
          </Text>

          {/* Points */}
          <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs mt-1 tabular-nums">
            {feeCode.points.toLocaleString()} 점
          </Text>
        </View>

        {/* Expand chevron */}
        {isExpanded ? (
          <ChevronUp size={16} color="#8B95A1" strokeWidth={2.2} />
        ) : (
          <ChevronDown size={16} color="#8B95A1" strokeWidth={2.2} />
        )}
      </Pressable>

      {/* Expanded details */}
      {isExpanded ? (
        <View className="px-4 pb-4 pt-1 bg-bg-secondary/40 dark:bg-bg-d-elevated/20">
          {/* Specialties */}
          {feeCode.specialty.length > 0 ? (
            <View className="mb-2">
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase mb-1.5">
                관련 분과
              </Text>
              <View className="flex-row flex-wrap gap-1.5">
                {feeCode.specialty.map((sp) => (
                  <View
                    key={sp}
                    className="bg-bg-tertiary dark:bg-bg-d-tertiary px-2 py-0.5 rounded-full"
                  >
                    <Text className="text-fg-secondary dark:text-fg-d-secondary text-2xs font-bold uppercase">
                      {sp}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          {/* Aliases */}
          {feeCode.commonAliases.length > 0 ? (
            <View className="mb-2">
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase mb-1.5">
                별칭
              </Text>
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs leading-5">
                {feeCode.commonAliases.join(' · ')}
              </Text>
            </View>
          ) : null}

          {/* Notes */}
          {feeCode.notes ? (
            <View className="mb-3">
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase mb-1.5">
                참고사항
              </Text>
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs leading-5">
                {feeCode.notes}
              </Text>
            </View>
          ) : null}

          {/* Bookmark button */}
          <Pressable
            onPress={onBookmarkToggle}
            accessibilityRole="button"
            accessibilityLabel={bookmarked ? '북마크 해제' : '북마크 추가'}
            accessibilityState={{ selected: bookmarked }}
            className={`self-start flex-row items-center px-3 py-1.5 rounded-full border ${
              bookmarked
                ? 'bg-accent-50 dark:bg-accent-900/20 border-accent-300 dark:border-accent-700'
                : 'bg-white dark:bg-bg-d-secondary border-bg-tertiary dark:border-bg-d-tertiary'
            }`}
          >
            {bookmarked ? (
              <BookmarkCheck size={14} color="#10B981" strokeWidth={2.2} />
            ) : (
              <Bookmark size={14} color="#8B95A1" strokeWidth={2.2} />
            )}
            <Text
              className={`text-xs font-bold ml-1.5 ${
                bookmarked
                  ? 'text-accent-600 dark:text-accent-400'
                  : 'text-fg-secondary dark:text-fg-d-secondary'
              }`}
            >
              {bookmarked ? '북마크됨' : '북마크'}
            </Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------

export default function FeeCodesScreen() {
  const router = useRouter();
  const lang = useSettingsStore((s) => s.lang);
  const {
    addBookmark,
    removeBookmark,
    isBookmarked,
    addRecentSearch,
    recentSearches,
  } = useFeeCodesStore();

  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Filtered + searched results
  const results = useMemo<FeeCode[]>(() => {
    const q = query.trim();
    const base = q ? searchFeeCodes(q) : getFeeCodesByCategory(activeCategory);
    // When query is present, additionally filter by selected category
    if (q && activeCategory !== 'all') {
      return base.filter((fc) => fc.category === activeCategory);
    }
    return base;
  }, [query, activeCategory]);

  const handleSearch = useCallback((text: string) => {
    setQuery(text);
    setExpandedId(null);
  }, []);

  const handleClearSearch = useCallback(() => {
    setQuery('');
    setExpandedId(null);
  }, []);

  const handleRecentSearchTap = useCallback((term: string) => {
    setQuery(term);
    setExpandedId(null);
  }, []);

  const handleSearchSubmit = useCallback(() => {
    const q = query.trim();
    if (q) addRecentSearch(q);
  }, [query, addRecentSearch]);

  const handleToggleExpand = useCallback((id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  }, []);

  const handleBookmarkToggle = useCallback(
    (id: string) => {
      if (isBookmarked(id)) {
        removeBookmark(id);
      } else {
        addBookmark(id);
      }
    },
    [isBookmarked, addBookmark, removeBookmark],
  );

  const showRecentSearches = !query.trim() && recentSearches.length > 0;

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <SafeAreaView edges={['top']} className="bg-bg-primary dark:bg-bg-d-primary flex-1">
        {/* Header */}
        <View className="flex-row items-center px-4 pt-2 pb-3 border-b border-bg-tertiary dark:border-bg-d-tertiary">
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="뒤로 가기"
            className="w-8 h-8 items-center justify-center rounded-full mr-2 active:bg-bg-secondary dark:active:bg-bg-d-tertiary"
          >
            <ChevronLeft size={22} color="#4E5968" strokeWidth={2.2} />
          </Pressable>
          <View className="flex-1">
            <Text className="text-fg-primary dark:text-fg-d-primary text-lg font-extrabold leading-6">
              수가코드 검색
            </Text>
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs">
              HIRA 수가 코드 빠른 검색
            </Text>
          </View>
        </View>

        {/* Search bar */}
        <View className="px-4 pt-3 pb-2">
          <View className="flex-row items-center bg-bg-secondary dark:bg-bg-d-tertiary rounded-xl px-3 py-2.5 border border-bg-tertiary dark:border-bg-d-tertiary">
            <Search size={16} color="#8B95A1" strokeWidth={2.2} />
            <TextInput
              value={query}
              onChangeText={handleSearch}
              onSubmitEditing={handleSearchSubmit}
              placeholder="코드, 한국어, 영문명, 별칭 검색..."
              placeholderTextColor={fg.tertiary}
              returnKeyType="search"
              accessibilityLabel="수가 코드 검색"
              className="flex-1 text-fg-primary dark:text-fg-d-primary text-sm ml-2 py-0"
            />
            {query.length > 0 ? (
              <Pressable
                onPress={handleClearSearch}
                accessibilityRole="button"
                accessibilityLabel="검색어 지우기"
                hitSlop={8}
              >
                <X size={16} color="#8B95A1" strokeWidth={2.2} />
              </Pressable>
            ) : null}
          </View>
        </View>

        {/* Category filter pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="px-4 py-2"
        >
          {CATEGORIES.map((cat) => (
            <CategoryPill
              key={cat.key}
              meta={cat}
              active={activeCategory === cat.key}
              onPress={() => {
                setActiveCategory(cat.key);
                setExpandedId(null);
              }}
            />
          ))}
        </ScrollView>

        {/* Result count bar */}
        {!showRecentSearches ? (
          <View className="px-4 py-1.5">
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs tabular-nums">
              {results.length}개 항목
            </Text>
          </View>
        ) : null}

        {/* Main scroll area */}
        <ScrollView
          contentContainerClassName="pb-28"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Recent searches */}
          {showRecentSearches ? (
            <View className="px-4 pt-2 pb-3">
              <View className="flex-row items-center mb-3">
                <Clock size={14} color="#8B95A1" strokeWidth={2.2} />
                <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                  최근 검색
                </Text>
              </View>
              <View className="flex-row flex-wrap gap-2">
                {recentSearches.map((term) => (
                  <Pressable
                    key={term}
                    onPress={() => handleRecentSearchTap(term)}
                    accessibilityRole="button"
                    accessibilityLabel={`최근 검색어: ${term}`}
                    className="bg-bg-secondary dark:bg-bg-d-tertiary border border-bg-tertiary dark:border-bg-d-tertiary px-3 py-1.5 rounded-full active:opacity-70"
                  >
                    <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs font-medium">
                      {term}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          {/* Results list */}
          {results.length > 0 ? (
            <View className="mt-1 mx-4 bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm">
              {results.map((fc) => (
                <FeeCodeRow
                  key={fc.id}
                  feeCode={fc}
                  isExpanded={expandedId === fc.id}
                  onToggle={() => handleToggleExpand(fc.id)}
                  bookmarked={isBookmarked(fc.id)}
                  onBookmarkToggle={() => handleBookmarkToggle(fc.id)}
                />
              ))}
            </View>
          ) : null}

          {/* Empty state */}
          {results.length === 0 && !showRecentSearches ? (
            <View className="items-center pt-16 px-8">
              <Receipt size={40} color="#CBD5E1" strokeWidth={1.5} />
              <Text className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold mt-4">
                검색 결과 없음
              </Text>
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-2 text-center leading-5">
                다른 검색어나 카테고리를 선택해 보세요.
              </Text>
            </View>
          ) : null}

          {/* Inline fee code disclaimer */}
          <View className="mx-4 mt-4 mb-2 bg-warning-50 dark:bg-warning-900/10 border border-warning-200 dark:border-warning-800 rounded-xl px-4 py-3">
            <Text className="text-warning-700 dark:text-warning-400 text-xs leading-5">
              수가 코드 및 점수는 참고용이며, 실제 수가는 의료기관 및 심평원 고시에 따라 다를 수 있습니다.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* Sticky disclaimer footer (F120) */}
      <DisclaimerFooter lang={lang} />
    </View>
  );
}
