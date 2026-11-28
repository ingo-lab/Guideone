/**
 * F340 — Bookmarks Screen
 *
 * Sort tabs: 최근 | 알파벳 | 카테고리 | 빈도(top20)
 * View modes: list (BookmarkRow) | grid (BookmarkGridCard, 3-col)
 * Each row = mini-card (title + category badge + star remove button)
 * 1-tap → navigate to full target
 * Long-press → memo editor (BookmarkMemoEditor)
 * Empty state with CTA
 * Search bar at top (instant, in-memory)
 * F120 DisclaimerFooter at bottom
 *
 * Performance: FlatList for virtualized rendering (100 items < 100ms)
 * Search p95 < 50ms (in-memory store filter, no network)
 */

// NOTE: @shopify/flash-list not yet installed — using RN FlatList (virtualized, sufficient for < 1000 items).
// Install with: cd mobile && npx expo install @shopify/flash-list, then swap import.
import { Stack, useRouter } from 'expo-router';
import { useShallow } from 'zustand/react/shallow';
import {
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  List,
  Search,
  Star,
  X,
} from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { fg } from '@/theme/tokens';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { BookmarkTargetType, BookmarkV2Entry } from '@/stores/bookmarks';
import { useBookmarksStore } from '@/stores/bookmarks';
import { useSettingsStore } from '@/stores/settings';
import { EmptyState } from '@/ui/atoms/EmptyState';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { BookmarkGridCard } from '@/ui/molecules/BookmarkGridCard';
import { BookmarkMemoEditor } from '@/ui/molecules/BookmarkMemoEditor';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';

// ---------------------------------------------------------------------------
// Sort tabs
// ---------------------------------------------------------------------------

type SortMode = 'recent' | 'alpha' | 'category' | 'top20';

const SORT_TABS: { key: SortMode; label: string }[] = [
  { key: 'recent', label: '최근' },
  { key: 'alpha', label: '알파벳' },
  { key: 'category', label: '카테고리' },
  { key: 'top20', label: '빈도' },
];

// ---------------------------------------------------------------------------
// Type badge labels + colors
// ---------------------------------------------------------------------------

const TYPE_META: Record<
  BookmarkTargetType,
  { label: string; bg: string; text: string }
> = {
  card: { label: '카드', bg: 'bg-brand-50', text: 'text-brand-700' },
  score: { label: '점수', bg: 'bg-accent-50', text: 'text-accent-700' },
  calc: { label: '계산기', bg: 'bg-info/10', text: 'text-info' },
  insurance: { label: '보험', bg: 'bg-ins-covered/10', text: 'text-ins-covered' },
  guideline: { label: '가이드라인', bg: 'bg-bg-secondary', text: 'text-fg-secondary' },
  note: { label: '노트', bg: 'bg-warning/10', text: 'text-warning' },
  checklist: { label: '체크리스트', bg: 'bg-violet-50', text: 'text-violet-700' },
};

// ---------------------------------------------------------------------------
// Route builder — maps targetType → expo-router path
// ---------------------------------------------------------------------------

function buildRoute(entry: BookmarkV2Entry): string {
  switch (entry.targetType) {
    case 'card':
      return `/(tabs)/cards/${entry.targetId}`;
    case 'score':
      return `/scores/${entry.targetId}`;
    case 'calc':
      return `/calc/${entry.targetId}`;
    case 'insurance':
      return `/(tabs)/insurance/${entry.targetId}`;
    case 'guideline':
      return `/(tabs)/guidelines/${entry.targetId}`;
    case 'note':
      return `/(tabs)/notes/${entry.targetId}`;
    default:
      return '/';
  }
}

// ---------------------------------------------------------------------------
// Sorting logic
// ---------------------------------------------------------------------------

function sortEntries(
  entries: BookmarkV2Entry[],
  mode: SortMode,
  top20Ids: Set<string>,
): BookmarkV2Entry[] {
  const arr = [...entries];
  switch (mode) {
    case 'recent':
      return arr.sort((a, b) => b.createdAt - a.createdAt);
    case 'alpha':
      return arr.sort((a, b) =>
        (a.titleSnapshot ?? a.targetId).localeCompare(b.titleSnapshot ?? b.targetId, 'ko'),
      );
    case 'category':
      return arr.sort((a, b) => {
        const typeCmp = a.targetType.localeCompare(b.targetType);
        if (typeCmp !== 0) return typeCmp;
        return (a.titleSnapshot ?? a.targetId).localeCompare(b.titleSnapshot ?? b.targetId, 'ko');
      });
    case 'top20':
      return arr
        .filter((e) => top20Ids.has(e.id))
        .sort((a, b) => b.accessCount - a.accessCount);
  }
}

// ---------------------------------------------------------------------------
// List row component
// ---------------------------------------------------------------------------

interface RowProps {
  entry: BookmarkV2Entry;
  onPress: () => void;
  onRemove: () => void;
  onLongPress: () => void;
  isLast: boolean;
}

function BookmarkRow({ entry, onPress, onRemove, onLongPress, isLast }: RowProps) {
  const meta = TYPE_META[entry.targetType];
  const title = entry.titleSnapshot ?? entry.targetId;
  const category = entry.categorySnapshot;
  const hasMemo = Boolean(entry.memo);

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={300}
      accessibilityRole="button"
      accessibilityLabel={`즐겨찾기 열기: ${title}`}
      accessibilityHint={hasMemo ? '길게 누르면 메모 편집' : '길게 누르면 메모 추가'}
      className={`px-4 py-3 flex-row items-center active:bg-bg-secondary ${
        isLast ? '' : 'border-b border-bg-tertiary'
      }`}
    >
      {/* Type badge */}
      <View className={`px-2 py-0.5 rounded-md mr-3 ${meta.bg} self-start mt-0.5`}>
        <Text className={`text-2xs font-extrabold ${meta.text}`}>{meta.label}</Text>
      </View>

      {/* Title + category + memo preview */}
      <View className="flex-1 mr-2">
        <Text
          className="text-fg-primary text-sm font-semibold leading-5"
          numberOfLines={1}
        >
          {title}
        </Text>
        {category ? (
          <Text className="text-fg-tertiary text-xs mt-0.5" numberOfLines={1}>
            {category}
          </Text>
        ) : null}
        {hasMemo ? (
          <Text className="text-fg-tertiary text-xs mt-0.5 italic" numberOfLines={1}>
            {entry.memo}
          </Text>
        ) : null}
      </View>

      {/* Remove button */}
      <Pressable
        onPress={(e) => {
          e.stopPropagation();
          onRemove();
        }}
        accessibilityRole="button"
        accessibilityLabel="즐겨찾기 제거"
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        className="p-1.5 mr-1 active:opacity-60"
      >
        <Star size={16} color="#F59E0B" fill="#F59E0B" strokeWidth={0} />
      </Pressable>

      <ChevronRight size={14} color="#8B95A1" strokeWidth={2.2} />
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------

export default function BookmarksScreen() {
  const router = useRouter();
  const [activeSort, setActiveSort] = useState<SortMode>('recent');
  const [query, setQuery] = useState('');
  const [memoTargetId, setMemoTargetId] = useState<string | null>(null);

  const viewMode = useSettingsStore((s) => s.bookmarksViewMode);
  const setViewMode = useSettingsStore((s) => s.setBookmarksViewMode);

  // useShallow: Object.values()는 매 렌더 새 배열 → useSyncExternalStore 무한 루프 방지.
  const allEntries = useBookmarksStore(useShallow((s) => Object.values(s.entriesById)));
  const searchFn = useBookmarksStore((s) => s.search);
  const top20Fn = useBookmarksStore((s) => s.top20);
  const remove = useBookmarksStore((s) => s.remove);
  const recordAccess = useBookmarksStore((s) => s.recordAccess);

  const top20Ids = useMemo(() => new Set(top20Fn().map((e) => e.id)), [top20Fn]);

  const filteredEntries = useMemo(() => {
    const base = query.trim() ? searchFn(query) : allEntries;
    return sortEntries(base, activeSort, top20Ids);
  }, [query, allEntries, searchFn, activeSort, top20Ids]);

  const handlePress = useCallback(
    (entry: BookmarkV2Entry) => {
      recordAccess(entry.id);
      router.push(buildRoute(entry) as never);
    },
    [router, recordAccess],
  );

  const handleRemove = useCallback(
    (id: string) => {
      remove(id);
    },
    [remove],
  );

  const handleOpenMemo = useCallback((id: string) => {
    setMemoTargetId(id);
  }, []);

  const handleCloseMemo = useCallback(() => {
    setMemoTargetId(null);
  }, []);

  // Grid render item — numColumns=3
  const renderGridItem = useCallback(
    ({ item }: { item: BookmarkV2Entry }) => (
      <BookmarkGridCard
        entry={item}
        onPress={() => handlePress(item)}
        onLongPress={() => handleOpenMemo(item.id)}
      />
    ),
    [handlePress, handleOpenMemo],
  );

  // List render item
  const renderListItem = useCallback(
    ({ item, index }: { item: BookmarkV2Entry; index: number }) => (
      <BookmarkRow
        entry={item}
        onPress={() => handlePress(item)}
        onRemove={() => handleRemove(item.id)}
        onLongPress={() => handleOpenMemo(item.id)}
        isLast={index === filteredEntries.length - 1}
      />
    ),
    [handlePress, handleRemove, handleOpenMemo, filteredEntries.length],
  );

  const keyExtractor = useCallback((item: BookmarkV2Entry) => item.id, []);

  // Build category-grouped sections for the 'category' sort mode
  const categoryGroups = useMemo(() => {
    if (activeSort !== 'category') return null;
    const base = query.trim() ? searchFn(query) : allEntries;
    const groupMap = new Map<string, BookmarkV2Entry[]>();
    for (const e of base) {
      const key = TYPE_META[e.targetType]?.label ?? e.targetType;
      if (!groupMap.has(key)) groupMap.set(key, []);
      groupMap.get(key)!.push(e);
    }
    return [...groupMap.entries()].sort((a, b) => a[0].localeCompare(b[0], 'ko'));
  }, [activeSort, query, allEntries, searchFn]);

  // Grid view is suppressed for the 'category' sort mode (grouped layout takes precedence)
  const showGrid = viewMode === 'grid' && activeSort !== 'category';

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} className="bg-bg-primary flex-1">

        {/* Header */}
        <View className="bg-white border-b border-bg-tertiary px-3 py-2 flex-row items-center gap-1.5">
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="뒤로"
            className="w-9 h-9 items-center justify-center active:opacity-60"
          >
            <ChevronLeft size={22} color="#191F28" strokeWidth={2.2} />
          </Pressable>
          <Text
            className="text-fg-primary text-base font-extrabold flex-1"
            style={{ letterSpacing: -0.1 }}
          >
            즐겨찾기
          </Text>
          {allEntries.length > 0 ? (
            <View className="bg-bg-secondary px-2.5 py-1 rounded-full">
              <Text className="text-fg-secondary text-2xs font-bold tabular-nums">
                {allEntries.length}개
              </Text>
            </View>
          ) : null}

          {/* 가이드라인 복습 진입 — 북마크 메모 → FSRS 복습 카드 */}
          <Pressable
            onPress={() => router.push('/guideline-review' as never)}
            accessibilityRole="button"
            accessibilityLabel="가이드라인 복습"
            className="bg-brand-50 px-2.5 py-1 rounded-full active:opacity-60"
          >
            <Text className="text-brand-700 text-2xs font-bold">복습</Text>
          </Pressable>

          {/* View mode toggle: list ↔ grid */}
          <Pressable
            onPress={() => setViewMode(viewMode === 'list' ? 'grid' : 'list')}
            className="w-9 h-9 items-center justify-center active:opacity-60"
            accessibilityRole="button"
            accessibilityLabel={viewMode === 'list' ? '그리드 보기로 전환' : '목록 보기로 전환'}
          >
            {viewMode === 'list' ? (
              <LayoutGrid size={18} color="#8B95A1" strokeWidth={2.2} />
            ) : (
              <List size={18} color="#191F28" strokeWidth={2.2} />
            )}
          </Pressable>

          <Pressable
            onPress={() => {/* focus TextInput below */}}
            className="w-9 h-9 items-center justify-center active:opacity-60"
            accessibilityRole="button"
            accessibilityLabel="검색"
          >
            <Search size={18} color="#8B95A1" strokeWidth={2.2} />
          </Pressable>
        </View>

        {/* Sort tabs */}
        <View className="px-4 pt-3 pb-2 flex-row gap-1.5 border-b border-bg-tertiary bg-white">
          {SORT_TABS.map((tab) => (
            <Pressable
              key={tab.key}
              onPress={() => setActiveSort(tab.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: activeSort === tab.key }}
              accessibilityLabel={`${tab.label} 정렬`}
              className={`px-3 py-1.5 rounded-full ${
                activeSort === tab.key ? 'bg-fg-primary' : 'bg-bg-secondary border border-bg-tertiary'
              }`}
            >
              <Text
                className={`text-xs font-bold ${
                  activeSort === tab.key ? 'text-white' : 'text-fg-secondary'
                }`}
              >
                {tab.label}
                {tab.key === 'top20' && top20Ids.size > 0
                  ? ` (${Math.min(top20Ids.size, 20)})`
                  : ''}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Search bar */}
        <View className="mx-4 mt-3 mb-2 bg-bg-secondary rounded-xl flex-row items-center px-3 py-2.5">
          <Search size={14} color="#8B95A1" strokeWidth={2.2} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="즐겨찾기 검색…"
            placeholderTextColor={fg.tertiary}
            returnKeyType="search"
            clearButtonMode="never"
            accessibilityLabel="즐겨찾기 검색"
            className="flex-1 text-fg-primary text-sm ml-2"
          />
          {query.length > 0 ? (
            <Pressable
              onPress={() => setQuery('')}
              accessibilityRole="button"
              accessibilityLabel="검색어 지우기"
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <X size={16} color="#8B95A1" strokeWidth={2.2} />
            </Pressable>
          ) : null}
        </View>

        {/* Content area */}
        {allEntries.length === 0 ? (
          <EmptyState
            icon={Star}
            title="아직 즐겨찾기가 없어요"
            body={`검색에서 ★ 눌러 즐겨찾기 추가\n카드·점수·가이드라인 어디서든 추가 가능해요.`}
            ctaLabel="가이드라인 보러가기"
            onCta={() => router.replace('/(tabs)/guidelines' as never)}
          />
        ) : filteredEntries.length === 0 && activeSort !== 'category' ? (
          <View className="flex-1 items-center justify-center px-8">
            <Text className="text-fg-secondary text-sm text-center leading-6">
              {`'${query}'에 대한 즐겨찾기가 없어요.`}
            </Text>
          </View>
        ) : activeSort === 'category' && categoryGroups ? (
          /* Category-grouped scroll view — grid suppressed here */
          <ScrollView
            contentContainerStyle={{ paddingBottom: 80 }}
            showsVerticalScrollIndicator={false}
          >
            {categoryGroups.length === 0 ? (
              <View className="flex-1 items-center justify-center px-8 pt-12">
                <Text className="text-fg-secondary text-sm text-center leading-6">
                  {`'${query}'에 대한 즐겨찾기가 없어요.`}
                </Text>
              </View>
            ) : (
              categoryGroups.map(([groupLabel, groupItems]) => (
                <View key={groupLabel} className="mt-5 px-4">
                  <Eyebrow color="#8B95A1">{groupLabel}</Eyebrow>
                  <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                    {groupItems.map((item, i) => (
                      <BookmarkRow
                        key={item.id}
                        entry={item}
                        onPress={() => handlePress(item)}
                        onRemove={() => handleRemove(item.id)}
                        onLongPress={() => handleOpenMemo(item.id)}
                        isLast={i === groupItems.length - 1}
                      />
                    ))}
                  </View>
                </View>
              ))
            )}
          </ScrollView>
        ) : showGrid ? (
          /* 1/3-grid view — "외래 5분 quick-card" (F340 partial) */
          <FlatList
            key="grid"
            data={filteredEntries}
            renderItem={renderGridItem}
            keyExtractor={keyExtractor}
            numColumns={3}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 12, paddingTop: 8, paddingBottom: 80 }}
            removeClippedSubviews
          />
        ) : (
          /* Default list view */
          <View className="flex-1 mx-4 mt-1">
            <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm flex-1">
              <FlatList
                key="list"
                data={filteredEntries}
                renderItem={renderListItem}
                keyExtractor={keyExtractor}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 80 }}
                getItemLayout={(_data, index) => ({
                  length: 62,
                  offset: 62 * index,
                  index,
                })}
                removeClippedSubviews
              />
            </View>
          </View>
        )}

      </SafeAreaView>

      {/* F120: sticky disclaimer footer */}
      <DisclaimerFooter lang="ko" />

      {/* Memo editor modal — outside SafeAreaView so it covers full screen */}
      {memoTargetId !== null ? (
        <BookmarkMemoEditor
          bookmarkId={memoTargetId}
          visible={memoTargetId !== null}
          onClose={handleCloseMemo}
        />
      ) : null}
    </View>
  );
}
