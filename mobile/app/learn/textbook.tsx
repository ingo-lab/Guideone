/**
 * Learn — Textbook Navigator screen.
 *
 * Tree: 분과 → 토픽 → 세부항목.
 * Each item: topic name + textbook reference + related guideline deep links.
 * Tappable → opens AI tutor with topic pre-filled.
 * Search bar at top.
 * Specialty chip filter row at top when user has specialty set.
 * No actual textbook content — navigation index only.
 *
 * DisclaimerFooter mandatory (F120).
 * Area 1 — EDU06.
 */

import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Book,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Search,
  X,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { fg } from '@/theme/tokens';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  ALL_TEXTBOOK_CHAPTERS,
  TEXTBOOK_MAP,
  type TextbookChapter,
} from '@/data/textbookIndex';
import { getSpecialtyMode } from '@/data/specialtyModes';
import { useAuthStore } from '@/stores/auth';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';

// ---------------------------------------------------------------------------
// Filter chip state
// ---------------------------------------------------------------------------

type FilterMode = 'all' | 'specialty' | string; // string = specific textbookId

// ---------------------------------------------------------------------------
// Entry row — renders a chapter from textbookIndex
// ---------------------------------------------------------------------------

function ChapterRow({
  chapter,
  onOpenTutor,
  onOpenGuideline,
  onOpenScore,
}: {
  chapter: TextbookChapter;
  onOpenTutor: () => void;
  onOpenGuideline?: (tag: string) => void;
  onOpenScore?: (code: string) => void;
}) {
  const tb = TEXTBOOK_MAP[chapter.textbookId];
  const refLabel = tb
    ? `${tb.titleKo.split(' ')[0]} ${tb.edition} Ch.${chapter.chapterNumber}${chapter.pageRange ? ' ' + chapter.pageRange : ''}`
    : `Ch.${chapter.chapterNumber}`;

  const firstGuideline = chapter.relatedGuidelineTags?.[0];
  const firstScore = chapter.relatedScoreCodes?.[0];

  return (
    <View className="px-4 py-3 border-b border-bg-tertiary last:border-0">
      <Pressable
        onPress={onOpenTutor}
        className="active:opacity-70"
        accessibilityRole="button"
        accessibilityLabel={`${chapter.titleKo} AI 튜터로 열기`}
      >
        <View className="flex-row items-start justify-between">
          <View className="flex-1 mr-2">
            <Text className="text-fg-primary text-sm font-semibold leading-5">
              {chapter.titleKo}
            </Text>
            <Text className="text-fg-tertiary text-2xs mt-0.5" numberOfLines={1}>
              {chapter.titleEn}
            </Text>
            <View className="flex-row items-center mt-1">
              <Book size={10} color="#8B95A1" strokeWidth={2} />
              <Text className="text-fg-tertiary text-xs ml-1">{refLabel}</Text>
            </View>
          </View>
          <ChevronRight size={14} color="#8B95A1" strokeWidth={2.2} />
        </View>
      </Pressable>

      {/* Deep-link chips */}
      <View className="flex-row flex-wrap gap-1 mt-2">
        {firstGuideline && onOpenGuideline ? (
          <Pressable
            onPress={() => onOpenGuideline(firstGuideline)}
            className="flex-row items-center active:opacity-70 bg-brand-50 px-2 py-0.5 rounded-full"
            accessibilityRole="link"
            accessibilityLabel={`${firstGuideline} 가이드라인`}
          >
            <ExternalLink size={9} color="#0F7575" strokeWidth={2.4} />
            <Text className="text-brand-700 text-2xs font-semibold ml-1">
              가이드라인
            </Text>
          </Pressable>
        ) : null}
        {firstScore && onOpenScore ? (
          <Pressable
            onPress={() => onOpenScore(firstScore)}
            className="flex-row items-center active:opacity-70 bg-accent-50 px-2 py-0.5 rounded-full"
            accessibilityRole="link"
            accessibilityLabel={`${firstScore} 점수 계산기`}
          >
            <ExternalLink size={9} color="#059669" strokeWidth={2.4} />
            <Text className="text-accent-700 text-2xs font-semibold ml-1">
              계산기
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Group chapters by textbook for tree view
// ---------------------------------------------------------------------------

interface TextbookSection {
  textbookId: string;
  titleKo: string;
  chapters: TextbookChapter[];
}

function groupByTextbook(chapters: TextbookChapter[]): TextbookSection[] {
  const map = new Map<string, TextbookChapter[]>();
  for (const ch of chapters) {
    const existing = map.get(ch.textbookId);
    if (existing) {
      existing.push(ch);
    } else {
      map.set(ch.textbookId, [ch]);
    }
  }
  return Array.from(map.entries()).map(([textbookId, chs]) => ({
    textbookId,
    titleKo: TEXTBOOK_MAP[textbookId]?.titleKo ?? textbookId,
    chapters: chs,
  }));
}

// ---------------------------------------------------------------------------
// Search helper — searches the real textbookIndex
// ---------------------------------------------------------------------------

function searchChaptersLocal(query: string, chapters: TextbookChapter[]) {
  if (!query.trim()) return [];
  const q = query.toLowerCase();
  return chapters.filter(
    (ch) =>
      ch.titleKo.includes(q) ||
      ch.titleEn.toLowerCase().includes(q) ||
      ch.topics.some((t) => t.toLowerCase().includes(q)) ||
      (ch.relatedGuidelineTags ?? []).some((g) => g.includes(q)) ||
      TEXTBOOK_MAP[ch.textbookId]?.titleKo.toLowerCase().includes(q),
  );
}

// ---------------------------------------------------------------------------
// Filter chip component
// ---------------------------------------------------------------------------

function FilterChip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      className={`px-3 py-1.5 rounded-full mr-2 border active:opacity-70 ${
        active
          ? 'bg-brand-600 border-brand-600'
          : 'bg-white border-bg-tertiary'
      }`}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
    >
      <Text
        className={`text-xs font-bold ${
          active ? 'text-white' : 'text-fg-secondary'
        }`}
      >
        {label}
      </Text>
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------

export default function TextbookScreen() {
  const router = useRouter();
  const specialty = useAuthStore((s) => s.user?.specialty);
  const specialtyMode = specialty ? getSpecialtyMode(specialty) : undefined;

  // 개념 도감(과목→교과서) deep-link: ?textbook=<id> 면 그 교과서로 사전 필터.
  const params = useLocalSearchParams<{ textbook?: string }>();
  const initialFilter: FilterMode =
    typeof params.textbook === 'string' && TEXTBOOK_MAP[params.textbook]
      ? params.textbook
      : 'all';

  const [query, setQuery] = useState('');
  const [filterMode, setFilterMode] = useState<FilterMode>(initialFilter);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  // Build the set of textbook IDs for user's specialty
  const specialtyTextbookIds = useMemo(
    () => new Set(specialtyMode?.primaryTextbooks.map((tb) => tb.id) ?? []),
    [specialtyMode],
  );

  // Filtered chapters based on chip selection
  const filteredChapters = useMemo(() => {
    if (filterMode === 'all') return ALL_TEXTBOOK_CHAPTERS;
    if (filterMode === 'specialty') {
      return ALL_TEXTBOOK_CHAPTERS.filter((ch) =>
        specialtyTextbookIds.has(ch.textbookId),
      );
    }
    // specific textbookId
    return ALL_TEXTBOOK_CHAPTERS.filter((ch) => ch.textbookId === filterMode);
  }, [filterMode, specialtyTextbookIds]);

  // Unique textbook IDs present in filtered set, for chip row
  const availableTextbookIds = useMemo(() => {
    const ids = new Set<string>();
    for (const ch of ALL_TEXTBOOK_CHAPTERS) ids.add(ch.textbookId);
    return Array.from(ids);
  }, []);

  const searchResults = useMemo(
    () => searchChaptersLocal(query, filteredChapters),
    [query, filteredChapters],
  );
  const isSearching = query.trim().length > 0;

  const sections = useMemo(
    () => groupByTextbook(filteredChapters),
    [filteredChapters],
  );

  // Auto-expand first section when filter changes
  useMemo(() => {
    if (sections.length > 0) {
      setExpandedIds(new Set([sections[0]!.textbookId]));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterMode]);

  function toggleSection(id: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function openTutor(topicKo: string) {
    router.push({ pathname: '/learn/tutor', params: { prefill: topicKo } } as never);
  }

  function openGuideline(tag: string) {
    // Navigate to guideline search with tag
    router.push({ pathname: '/search', params: { q: tag } } as never);
  }

  function openScore(code: string) {
    router.push(`/scores/${code}` as never);
  }

  return (
    <View className="flex-1 bg-bg-primary">
      <SafeAreaView edges={['top']} className="flex-1">
        <ScrollView contentContainerClassName="pb-32" showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View className="flex-row items-center px-2 pt-1 pb-3">
            <Pressable
              onPress={() => router.back()}
              className="p-3 active:opacity-60"
              accessibilityRole="button"
              accessibilityLabel="뒤로"
            >
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <Text className="text-fg-primary text-base font-extrabold ml-1">교과서 네비게이터</Text>
          </View>

          {/* Description */}
          <View className="px-5 mb-4">
            <View className="flex-row items-center mb-1">
              <BookOpen size={12} color="#0F7575" strokeWidth={2.4} />
              <Text className="text-brand-700 text-2xs font-extrabold tracking-widests uppercase ml-1.5">
                교과서 챕터 인덱스 · 본문 없음
              </Text>
            </View>
            <Text className="text-fg-secondary text-sm leading-5">
              분과 → 토픽으로 이동하거나, 검색으로 찾으세요.
              AI 튜터 또는 관련 계산기로 바로 이동할 수 있습니다.
            </Text>
          </View>

          {/* Search bar */}
          <View className="px-5 mb-3">
            <View className="flex-row items-center bg-white border border-bg-tertiary rounded-2xl px-3 py-2.5">
              <Search size={16} color="#8B95A1" strokeWidth={2} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="토픽, 교과서, 분과 검색..."
                placeholderTextColor={fg.tertiary}
                className="flex-1 text-fg-primary text-sm ml-2"
                returnKeyType="search"
                accessibilityLabel="교과서 토픽 검색"
              />
              {query.length > 0 ? (
                <Pressable
                  onPress={() => setQuery('')}
                  className="p-1 active:opacity-60"
                  accessibilityRole="button"
                  accessibilityLabel="검색어 지우기"
                >
                  <X size={14} color="#8B95A1" strokeWidth={2} />
                </Pressable>
              ) : null}
            </View>
          </View>

          {/* Filter chip row */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="px-5 pb-3"
          >
            <FilterChip
              label="전체"
              active={filterMode === 'all'}
              onPress={() => setFilterMode('all')}
            />
            {specialtyMode ? (
              <FilterChip
                label={`내 분과 (${specialtyMode.nameKo})`}
                active={filterMode === 'specialty'}
                onPress={() => setFilterMode('specialty')}
              />
            ) : null}
            {availableTextbookIds.map((tbId) => {
              const tb = TEXTBOOK_MAP[tbId];
              if (!tb) return null;
              // Show only the first word of the Korean title for brevity
              const shortName = tb.titleKo.split(' ').slice(0, 2).join(' ');
              return (
                <FilterChip
                  key={tbId}
                  label={shortName}
                  active={filterMode === tbId}
                  onPress={() => setFilterMode(filterMode === tbId ? 'all' : tbId)}
                />
              );
            })}
          </ScrollView>

          {/* Empty state when specialty filter but no specialty set */}
          {filterMode === 'specialty' && !specialtyMode ? (
            <View className="px-5">
              <View className="bg-bg-secondary rounded-2xl p-5 items-center">
                <BookOpen size={24} color="#8B95A1" strokeWidth={1.8} />
                <Text className="text-fg-secondary text-sm font-semibold mt-3 text-center">
                  분과를 설정하면 맞춤 교과서를 볼 수 있어요
                </Text>
                <Pressable
                  onPress={() => router.push('/profile/specialty' as never)}
                  className="mt-3 bg-brand-600 px-4 py-2 rounded-xl active:opacity-80"
                  accessibilityRole="button"
                >
                  <Text className="text-white text-sm font-extrabold">분과 설정하기</Text>
                </Pressable>
              </View>
            </View>
          ) : isSearching ? (
            /* Search results */
            <View className="px-5">
              {searchResults.length === 0 ? (
                <View className="bg-bg-secondary rounded-2xl p-5 items-center">
                  <Text className="text-fg-tertiary text-sm">검색 결과가 없습니다.</Text>
                </View>
              ) : (
                <View>
                  <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widests uppercase mb-3">
                    검색 결과 {searchResults.length}건
                  </Text>
                  <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                    {searchResults.map((chapter) => (
                      <ChapterRow
                        key={`${chapter.textbookId}-${chapter.chapterNumber}`}
                        chapter={chapter}
                        onOpenTutor={() => openTutor(chapter.titleKo)}
                        onOpenGuideline={
                          chapter.relatedGuidelineTags?.length
                            ? openGuideline
                            : undefined
                        }
                        onOpenScore={
                          chapter.relatedScoreCodes?.length ? openScore : undefined
                        }
                      />
                    ))}
                  </View>
                </View>
              )}
            </View>
          ) : (
            /* Tree view grouped by textbook */
            <View className="px-5 gap-3">
              {sections.length === 0 ? (
                <View className="bg-bg-secondary rounded-2xl p-5 items-center">
                  <Text className="text-fg-tertiary text-sm">해당 분과 교과서 챕터가 없습니다.</Text>
                </View>
              ) : null}
              {sections.map((section) => {
                const isExpanded = expandedIds.has(section.textbookId);
                return (
                  <View
                    key={section.textbookId}
                    className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm"
                  >
                    {/* Section header */}
                    <Pressable
                      onPress={() => toggleSection(section.textbookId)}
                      className="flex-row items-center px-4 py-4 active:bg-bg-secondary"
                      accessibilityRole="button"
                      accessibilityLabel={`${section.titleKo} 섹션 ${isExpanded ? '접기' : '펼치기'}`}
                      accessibilityState={{ expanded: isExpanded }}
                    >
                      <View className="w-7 h-7 rounded-lg bg-brand-50 items-center justify-center mr-3">
                        <BookOpen size={14} color="#0F7575" strokeWidth={2.2} />
                      </View>
                      <Text className="text-fg-primary text-base font-extrabold flex-1" numberOfLines={1}>
                        {section.titleKo}
                      </Text>
                      <Text className="text-fg-tertiary text-xs mr-2">
                        {section.chapters.length}개 챕터
                      </Text>
                      {isExpanded ? (
                        <ChevronDown size={16} color="#6B7684" strokeWidth={2.2} />
                      ) : (
                        <ChevronRight size={16} color="#6B7684" strokeWidth={2.2} />
                      )}
                    </Pressable>

                    {/* Chapters */}
                    {isExpanded ? (
                      <View className="border-t border-bg-tertiary">
                        {section.chapters.map((chapter) => (
                          <ChapterRow
                            key={`${chapter.textbookId}-${chapter.chapterNumber}`}
                            chapter={chapter}
                            onOpenTutor={() => openTutor(chapter.titleKo)}
                            onOpenGuideline={
                              chapter.relatedGuidelineTags?.length
                                ? openGuideline
                                : undefined
                            }
                            onOpenScore={
                              chapter.relatedScoreCodes?.length ? openScore : undefined
                            }
                          />
                        ))}
                      </View>
                    ) : null}
                  </View>
                );
              })}
            </View>
          )}

          <View className="mt-6 mx-5 bg-bg-secondary rounded-2xl px-4 py-3">
            <Text className="text-fg-tertiary text-2xs leading-5">
              본 화면은 교과서 챕터 참고 인덱스입니다. 교과서 본문은 포함되지 않습니다.
              AI 튜터는 개념 요약을 제공하며, 실제 교과서를 대체하지 않습니다.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>

      <DisclaimerFooter lang="ko" />
    </View>
  );
}
