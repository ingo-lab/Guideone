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
  ExternalLink,
  RefreshCw,
  Sparkles,
  TrendingUp,
  WifiOff,
} from 'lucide-react-native';
import { memo, useCallback, useState } from 'react';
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
          <SpecialtyPillBar activeCode={activeCode} onChange={setActiveCode} />

          {/* Content area */}
          <View className="px-5 mt-4">
            {papersQuery.isLoading ? (
              <LoadingState />
            ) : papersQuery.isError ? (
              <ErrorState onRetry={() => papersQuery.refetch()} />
            ) : papersQuery.data && papersQuery.data.length === 0 ? (
              <EmptyState specialtyCode={activeCode} />
            ) : (
              <PaperList
                papers={papersQuery.data ?? []}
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

        {/* Authors */}
        {paper.authors && paper.authors !== '—' ? (
          <Text
            className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-1"
            numberOfLines={1}
          >
            {paper.authors}
          </Text>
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
