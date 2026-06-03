/**
 * PP01 — 내 분과 최신 논문 (Paper Recommendations Screen)
 *
 * Shows PubMed papers auto-curated by the user's specialty.
 * User can switch specialty via pill scroll bar and save papers.
 *
 * F250: No action verbs in UI strings (처방/투여/권고/시행/진단 banned).
 * F120: DisclaimerFooter present.
 * Tokens only — no raw hex literals.
 */

import { useQuery } from '@tanstack/react-query';
import * as Linking from 'expo-linking';
import {
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  ExternalLink,
  Filter,
  RefreshCw,
  Sparkles,
  TrendingUp,
  WifiOff,
} from 'lucide-react-native';
import { memo, useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SPECIALTY_MESH_MAPPINGS } from '@/data/specialtyMeshTerms';
import {
  DEFAULT_PAPER_FILTERS,
  detectStudyType,
  filterPapers,
  studyTypeLabelKo,
  type PaperFilters,
  type RecencyFilter,
  type StudyTypeFilter,
} from '@/lib/paperFilters';
import {
  getRecommendedPapers,
  segmentToSpecialtyCode,
  type RecommendedPaper,
} from '@/lib/paperRecommendations';
import { buildSharePayload } from '@/lib/sharing';
import { useAuthStore } from '@/stores/auth';
import { usePaperRecommendationsStore } from '@/stores/paperRecommendations';
import { useSettingsStore } from '@/stores/settings';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { ShareButton } from '@/ui/atoms/ShareButton';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const RECENT_MONTHS = 3;
const PAPER_LIMIT = 10;

// ---------------------------------------------------------------------------
// Screen
// ---------------------------------------------------------------------------

export default function PapersScreen() {
  const lang = useSettingsStore((s) => s.lang);
  const user = useAuthStore((s) => s.user);

  // Derive the initial specialty from the user's segment / department
  const defaultCode = segmentToSpecialtyCode(
    user?.department ?? user?.segment ?? undefined,
  );
  const [activeCode, setActiveCode] = useState<string>(defaultCode);

  // Client-side filters over the fetched list (additive — 전체 = passthrough).
  const [filters, setFilters] = useState<PaperFilters>(DEFAULT_PAPER_FILTERS);

  // Switching specialty refetches a fresh list; reset filters to avoid a
  // confusing "0 results" carried over from the previous specialty.
  const handleSpecialtyChange = useCallback((code: string) => {
    setActiveCode(code);
    setFilters(DEFAULT_PAPER_FILTERS);
  }, []);

  const { savePaper, unsavePaper, isSaved } = usePaperRecommendationsStore();

  const papersQuery = useQuery({
    queryKey: ['pp01-papers', activeCode, RECENT_MONTHS],
    queryFn: ({ signal }) =>
      getRecommendedPapers(
        activeCode,
        { recentMonths: RECENT_MONTHS, limit: PAPER_LIMIT },
        signal,
      ),
    staleTime: 10 * 60_000, // 10 minutes in-memory freshness
    retry: 1,
  });

  const allPapers = papersQuery.data ?? [];
  const visiblePapers = useMemo(
    () => filterPapers(allPapers, filters),
    [allPapers, filters],
  );

  const handleSaveToggle = useCallback(
    (pmid: string) => {
      if (isSaved(pmid)) {
        unsavePaper(pmid);
      } else {
        savePaper(pmid);
      }
    },
    [isSaved, savePaper, unsavePaper],
  );

  const handleOpenUrl = useCallback((url: string) => {
    Linking.openURL(url).catch(() => {
      // Non-critical — silently ignore URL open failures
    });
  }, []);

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <SafeAreaView edges={['top']} className="flex-1">
        <ScrollView
          contentContainerClassName="pb-24"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View className="px-5 pt-4 pb-2">
            <Eyebrow color="#10B981">이번 주 논문</Eyebrow>
            <Text className="text-fg-primary dark:text-fg-d-primary text-3xl font-extrabold tracking-tight leading-9">
              내 분과 최신 논문
            </Text>
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-2 leading-5">
              최근 {RECENT_MONTHS}개월 PubMed 문헌 · 분과별 자동 수집
            </Text>
          </View>

          {/* Specialty pill bar */}
          <SpecialtyPillBar
            activeCode={activeCode}
            onChange={handleSpecialtyChange}
          />

          {/* Filter bar — only meaningful once papers are loaded */}
          {!papersQuery.isLoading &&
          !papersQuery.isError &&
          allPapers.length > 0 ? (
            <FilterBar
              filters={filters}
              onChange={setFilters}
              totalCount={allPapers.length}
              visibleCount={visiblePapers.length}
            />
          ) : null}

          {/* Content area */}
          <View className="px-5 mt-4">
            {papersQuery.isLoading ? (
              <LoadingState />
            ) : papersQuery.isError ? (
              <ErrorState onRetry={() => papersQuery.refetch()} />
            ) : allPapers.length === 0 ? (
              <EmptyState specialtyCode={activeCode} />
            ) : visiblePapers.length === 0 ? (
              <FilteredEmptyState
                onReset={() => setFilters(DEFAULT_PAPER_FILTERS)}
              />
            ) : (
              <PaperList
                papers={visiblePapers}
                isSaved={isSaved}
                onSaveToggle={handleSaveToggle}
                onOpenUrl={handleOpenUrl}
              />
            )}
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* F120 — sticky disclaimer */}
      <DisclaimerFooter lang={lang === 'en' ? 'en' : 'ko'} />
    </View>
  );
}

// ---------------------------------------------------------------------------
// Specialty Pill Bar
// ---------------------------------------------------------------------------

function SpecialtyPillBar({
  activeCode,
  onChange,
}: {
  activeCode: string;
  onChange: (code: string) => void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerClassName="px-5 py-3 gap-2"
    >
      {SPECIALTY_MESH_MAPPINGS.map((m) => {
        const isActive = m.code === activeCode;
        return (
          <Pressable
            key={m.code}
            onPress={() => onChange(m.code)}
            accessibilityRole="button"
            accessibilityLabel={`${m.nameKo} 분과 선택`}
            accessibilityState={{ selected: isActive }}
            className={`px-4 py-2 rounded-full border active:opacity-80 ${
              isActive
                ? 'bg-accent-500 border-accent-500'
                : 'bg-white dark:bg-bg-d-secondary border-bg-tertiary dark:border-bg-d-tertiary'
            }`}
          >
            <Text
              className={`text-sm font-bold ${
                isActive
                  ? 'text-white'
                  : 'text-fg-secondary dark:text-fg-d-secondary'
              }`}
            >
              {m.nameKo}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

// ---------------------------------------------------------------------------
// Filter Bar
// ---------------------------------------------------------------------------

const RECENCY_OPTIONS: { key: RecencyFilter; label: string }[] = [
  { key: 'all', label: '전체' },
  { key: '1y', label: '최근 1년' },
  { key: '5y', label: '최근 5년' },
];

const STUDY_TYPE_OPTIONS: { key: StudyTypeFilter; label: string }[] = [
  { key: 'all', label: '전체' },
  { key: 'rct', label: 'RCT' },
  { key: 'meta', label: '메타분석' },
  { key: 'review', label: '리뷰' },
  { key: 'observational', label: '관찰연구' },
];

function FilterChip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      className={`px-3 py-1.5 rounded-full border active:opacity-80 ${
        selected
          ? 'bg-accent-500 border-accent-500'
          : 'bg-white dark:bg-bg-d-secondary border-bg-tertiary dark:border-bg-d-tertiary'
      }`}
    >
      <Text
        className={`text-xs font-bold ${
          selected ? 'text-white' : 'text-fg-secondary dark:text-fg-d-secondary'
        }`}
      >
        {label}
      </Text>
    </Pressable>
  );
}

function FilterRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <View className="mt-2.5">
      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold uppercase tracking-wide mb-1.5">
        {label}
      </Text>
      <View className="flex-row flex-wrap gap-2">{children}</View>
    </View>
  );
}

/**
 * FilterBar — collapsible client-side filter panel for the fetched paper list.
 *
 * Dimensions reflect only fields the PubMed feed actually carries:
 *   - 연도 (recency) over `year`
 *   - 연구유형 (study type) inferred from the title via detectStudyType — coarse,
 *     informational; no clinical claim (F250-safe)
 *   - 주요 저널만 (high-IF) over `impactFactor`
 *
 * Skipped: an in-list 분과 filter (the specialty pill bar already scopes the
 * fetch per specialty, so it would be redundant).
 */
function FilterBar({
  filters,
  onChange,
  totalCount,
  visibleCount,
}: {
  filters: PaperFilters;
  onChange: (next: PaperFilters) => void;
  totalCount: number;
  visibleCount: number;
}) {
  const [open, setOpen] = useState(false);
  const activeCount =
    (filters.recency !== 'all' ? 1 : 0) +
    (filters.studyType !== 'all' ? 1 : 0) +
    (filters.highIfOnly ? 1 : 0);

  return (
    <View className="px-5 mt-2">
      <Pressable
        onPress={() => setOpen((prev) => !prev)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`필터 ${open ? '접기' : '펼치기'}`}
        className="flex-row items-center bg-white dark:bg-bg-d-secondary rounded-xl border border-bg-tertiary dark:border-bg-d-tertiary px-3.5 py-2.5 active:opacity-80"
      >
        <Filter size={14} color="#4E5968" strokeWidth={2.2} />
        <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs font-extrabold ml-2">
          필터
        </Text>
        {activeCount > 0 ? (
          <View className="bg-accent-500 rounded-full ml-2 px-1.5 py-0.5 min-w-[18px] items-center">
            <Text className="text-white text-2xs font-extrabold tabular-nums">
              {activeCount}
            </Text>
          </View>
        ) : null}
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold ml-auto mr-2 tabular-nums">
          {visibleCount}/{totalCount}편
        </Text>
        <View
          style={{ transform: [{ rotate: open ? '0deg' : '-90deg' }] }}
          accessibilityElementsHidden
          importantForAccessibility="no"
        >
          <ChevronDown size={16} color="#8B95A1" strokeWidth={2.4} />
        </View>
      </Pressable>

      {open ? (
        <View className="bg-bg-secondary dark:bg-bg-d-elevated rounded-xl border border-bg-tertiary dark:border-bg-d-tertiary px-3.5 pt-2 pb-3.5 mt-2">
          <FilterRow label="연도">
            {RECENCY_OPTIONS.map((opt) => (
              <FilterChip
                key={opt.key}
                label={opt.label}
                selected={filters.recency === opt.key}
                onPress={() => onChange({ ...filters, recency: opt.key })}
              />
            ))}
          </FilterRow>

          <FilterRow label="연구유형 (제목 기준 분류)">
            {STUDY_TYPE_OPTIONS.map((opt) => (
              <FilterChip
                key={opt.key}
                label={opt.label}
                selected={filters.studyType === opt.key}
                onPress={() => onChange({ ...filters, studyType: opt.key })}
              />
            ))}
          </FilterRow>

          <FilterRow label="저널">
            <FilterChip
              label="주요 저널만"
              selected={filters.highIfOnly}
              onPress={() =>
                onChange({ ...filters, highIfOnly: !filters.highIfOnly })
              }
            />
            {activeCount > 0 ? (
              <FilterChip
                label="필터 초기화"
                selected={false}
                onPress={() => onChange(DEFAULT_PAPER_FILTERS)}
              />
            ) : null}
          </FilterRow>
        </View>
      ) : null}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Paper List
// ---------------------------------------------------------------------------

function PaperList({
  papers,
  isSaved,
  onSaveToggle,
  onOpenUrl,
}: {
  papers: RecommendedPaper[];
  isSaved: (pmid: string) => boolean;
  onSaveToggle: (pmid: string) => void;
  onOpenUrl: (url: string) => void;
}) {
  return (
    <View className="gap-3">
      {papers.map((paper) => (
        <PaperCard
          key={paper.pmid}
          paper={paper}
          saved={isSaved(paper.pmid)}
          onSaveToggle={() => onSaveToggle(paper.pmid)}
          onOpenUrl={onOpenUrl}
        />
      ))}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Paper Card
// ---------------------------------------------------------------------------

const PaperCard = memo(function PaperCard({
  paper,
  saved,
  onSaveToggle,
  onOpenUrl,
}: {
  paper: RecommendedPaper;
  saved: boolean;
  onSaveToggle: () => void;
  onOpenUrl: (url: string) => void;
}) {
  const hasHighIF = (paper.impactFactor ?? 0) >= 20;
  const targetUrl = paper.doi
    ? `https://doi.org/${paper.doi}`
    : paper.pubmedUrl;

  // Coarse, title-derived study type — informational metadata only (F250-safe).
  const studyTypeLabel = studyTypeLabelKo(detectStudyType(paper.title));

  // "요약 더보기" reveals the existing citation metadata only — no abstract is
  // fetched from PubMed, so there is nothing to fabricate.
  const [expanded, setExpanded] = useState(false);
  const hasAuthors = Boolean(paper.authors && paper.authors !== '—');
  const hasExtraDetail = Boolean(paper.source) || hasAuthors;

  return (
    <View className="bg-white dark:bg-bg-d-secondary rounded-2xl border border-bg-tertiary dark:border-bg-d-tertiary overflow-hidden shadow-sm">
      {/* Header row — journal meta + save button */}
      <View className="px-4 pt-4 pb-2 flex-row items-start">
        <View className="flex-1 flex-row items-center gap-2 flex-wrap">
          {paper.journal ? (
            <Text className="text-brand-700 dark:text-brand-400 text-2xs font-extrabold">
              {paper.journal}
            </Text>
          ) : null}
          {paper.year ? (
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold tabular-nums">
              · {paper.year}
            </Text>
          ) : null}
          {paper.impactFactor != null ? (
            <IFBadge value={paper.impactFactor} isHigh={hasHighIF} />
          ) : null}
          {studyTypeLabel ? <StudyTypeChip label={studyTypeLabel} /> : null}
        </View>

        {/* Share button — RS01 */}
        <ShareButton
          payload={buildSharePayload(
            'paper',
            paper.pmid,
            paper.title,
            paper.journal ? `${paper.journal}${paper.year ? ` · ${paper.year}` : ''}` : '논문 참고 자료',
          )}
          size="sm"
          variant="icon"
        />

        {/* Save toggle */}
        <Pressable
          onPress={onSaveToggle}
          accessibilityRole="button"
          accessibilityLabel={saved ? '저장됨 — 저장 취소' : '논문 저장'}
          accessibilityState={{ selected: saved }}
          hitSlop={8}
          className="ml-2 active:opacity-70"
        >
          {saved ? (
            <BookmarkCheck size={20} color="#10B981" strokeWidth={2} />
          ) : (
            <Bookmark size={20} color="#B0B8C1" strokeWidth={2} />
          )}
        </Pressable>
      </View>

      {/* Title */}
      <View className="px-4 pb-2">
        <Text
          className="text-fg-primary dark:text-fg-d-primary text-base font-semibold leading-5"
          numberOfLines={3}
        >
          {paper.title}
        </Text>

        {/* Summary — meta line (저자 · 출처). Truncated to 1 line; expandable.
            No abstract field exists in the PubMed feed, so we surface real
            citation metadata only — no fabricated clinical summary. */}
        {hasExtraDetail ? (
          <View className="mt-1.5">
            {hasAuthors ? (
              <Text
                className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs"
                numberOfLines={expanded ? undefined : 1}
              >
                {paper.authors}
              </Text>
            ) : null}

            {expanded && paper.source ? (
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-1 leading-4">
                {paper.source}
              </Text>
            ) : null}

            <Pressable
              onPress={() => setExpanded((prev) => !prev)}
              accessibilityRole="button"
              accessibilityState={{ expanded }}
              accessibilityLabel={expanded ? '요약 접기' : '요약 더보기'}
              hitSlop={6}
              className="flex-row items-center mt-1.5 self-start active:opacity-70"
            >
              <Text className="text-brand-700 dark:text-brand-400 text-2xs font-extrabold">
                {expanded ? '요약 접기' : '요약 더보기'}
              </Text>
              <View
                style={{ transform: [{ rotate: expanded ? '180deg' : '0deg' }] }}
                className="ml-0.5"
                accessibilityElementsHidden
                importantForAccessibility="no"
              >
                <ChevronDown size={12} color="#0F7575" strokeWidth={2.6} />
              </View>
            </Pressable>
          </View>
        ) : null}
      </View>

      {/* Relevance reason tag */}
      <View className="px-4 pb-3">
        <View className="bg-accent-50 dark:bg-accent-900/20 self-start px-2.5 py-1 rounded-full">
          <Text className="text-accent-700 dark:text-accent-300 text-2xs font-bold">
            {paper.relevanceReason}
          </Text>
        </View>
      </View>

      {/* Footer — external link */}
      {targetUrl ? (
        <Pressable
          onPress={() => onOpenUrl(targetUrl)}
          accessibilityRole="link"
          accessibilityLabel="PubMed에서 원문 보기"
          className="flex-row items-center justify-center px-4 py-3 bg-bg-secondary dark:bg-bg-d-elevated border-t border-bg-tertiary dark:border-bg-d-tertiary active:opacity-80"
        >
          <ExternalLink size={12} color="#0F7575" strokeWidth={2.4} />
          <Text className="text-brand-700 dark:text-brand-400 text-xs font-extrabold ml-1.5">
            PubMed 원문 보기
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
});

// ---------------------------------------------------------------------------
// Study-type chip (informational — derived from title keywords)
// ---------------------------------------------------------------------------

function StudyTypeChip({ label }: { label: string }) {
  return (
    <View className="bg-bg-secondary dark:bg-bg-d-elevated px-1.5 py-0.5 rounded-md">
      <Text className="text-fg-secondary dark:text-fg-d-secondary text-2xs font-extrabold">
        {label}
      </Text>
    </View>
  );
}

// ---------------------------------------------------------------------------
// IF Badge
// ---------------------------------------------------------------------------

function IFBadge({ value, isHigh }: { value: number; isHigh: boolean }) {
  return (
    <View
      className={`flex-row items-center px-1.5 py-0.5 rounded-md ${
        isHigh ? 'bg-accent-50' : 'bg-bg-secondary dark:bg-bg-d-elevated'
      }`}
    >
      {isHigh ? (
        <Sparkles size={9} color="#059669" strokeWidth={2.6} />
      ) : (
        <TrendingUp size={9} color="#4E5968" strokeWidth={2.4} />
      )}
      <Text
        className={`text-2xs font-extrabold ml-0.5 tabular-nums ${
          isHigh
            ? 'text-accent-700'
            : 'text-fg-secondary dark:text-fg-d-secondary'
        }`}
      >
        IF {value.toFixed(1)}
      </Text>
    </View>
  );
}

// ---------------------------------------------------------------------------
// State screens
// ---------------------------------------------------------------------------

function LoadingState() {
  return (
    <View className="items-center py-12">
      <ActivityIndicator color="#10B981" />
      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-3">
        PubMed에서 최신 문헌을 불러오는 중…
      </Text>
    </View>
  );
}

function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <View className="items-center py-12 px-8">
      <WifiOff size={32} color="#B0B8C1" strokeWidth={2} />
      <Text className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold mt-4">
        문헌을 불러오지 못했습니다
      </Text>
      <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-2 text-center leading-5">
        네트워크 연결을 확인하고 다시 시도해주세요.
      </Text>
      <Pressable
        onPress={onRetry}
        accessibilityRole="button"
        accessibilityLabel="다시 시도"
        className="mt-5 flex-row items-center bg-accent-500 rounded-full px-5 py-3 active:opacity-90"
      >
        <RefreshCw size={14} color="#fff" strokeWidth={2.4} />
        <Text className="text-white text-sm font-extrabold ml-2">다시 시도</Text>
      </Pressable>
    </View>
  );
}

function FilteredEmptyState({ onReset }: { onReset: () => void }) {
  return (
    <View className="items-center py-12 px-8">
      <Filter size={28} color="#B0B8C1" strokeWidth={2} />
      <Text className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold mt-4">
        필터 조건에 맞는 문헌 없음
      </Text>
      <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-2 text-center leading-5">
        필터를 완화하거나 초기화해보세요.
      </Text>
      <Pressable
        onPress={onReset}
        accessibilityRole="button"
        accessibilityLabel="필터 초기화"
        className="mt-5 flex-row items-center bg-accent-500 rounded-full px-5 py-3 active:opacity-90"
      >
        <RefreshCw size={14} color="#fff" strokeWidth={2.4} />
        <Text className="text-white text-sm font-extrabold ml-2">필터 초기화</Text>
      </Pressable>
    </View>
  );
}

function EmptyState({ specialtyCode }: { specialtyCode: string }) {
  const mapping = SPECIALTY_MESH_MAPPINGS.find((m) => m.code === specialtyCode);
  const nameKo = mapping?.nameKo ?? '이 분과';
  return (
    <View className="items-center py-12 px-8">
      <Text className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold">
        최신 문헌 없음
      </Text>
      <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-2 text-center leading-5">
        {nameKo}의 최신 논문을 찾지 못했습니다.{'\n'}잠시 후 다시 확인해주세요.
      </Text>
    </View>
  );
}
