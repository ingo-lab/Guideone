/**
 * /match/symptom - Section-level guideline search from free-form symptoms/vitals.
 *
 * Client component: stateful textarea + async body loading.
 *
 * Flow:
 *   1. User types free-form text (증상, 수치).
 *   2. parseQuery() extracts chips automatically.
 *   3. matchSections() scores section-level content.
 *   4. User selects sections to attach.
 *   5. "메모 작성 + 첨부" creates a new CaseNote pre-filled with section citations.
 *
 * DISCLAIMER: 참고용 - 실제 진단·처방은 의료진의 판단에 따라야 합니다.
 */

import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { BookOpen, ChevronLeft, Clipboard, FileText, Search, X } from 'lucide-react-native';
import { useState, useMemo, useCallback } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { fg } from '@/theme/tokens';
import { SafeAreaView } from 'react-native-safe-area-context';

import { fetchGuidelineBody, type GuidelineBodyDoc } from '@/lib/guidelineBody';
import { buildChips, matchSections, parseQuery, type SectionMatch } from '@/lib/match/sectionMatch';
import { useSafeBack } from '@/lib/useSafeBack';
import { useGuidelinesIndex } from '@/lib/queries/useGuidelinesIndex';
import { newCaseNoteId, useCaseNotesStore } from '@/stores/caseNotes';

const REGION_LABEL: Record<string, string> = {
  kr: '한국',
  us: '미국',
  eu: '유럽',
  jp: '일본',
  global: '국제',
};

// ---------------------------------------------------------------------------
// Hook: load bodies for a slice of guideline IDs
// ---------------------------------------------------------------------------
function useBodiesMap(guidelineIds: string[]): Map<string, GuidelineBodyDoc> {
  const key = guidelineIds.slice().sort().join(',');
  const { data } = useQuery({
    queryKey: ['bodies-batch', key],
    queryFn: async () => {
      const entries = await Promise.allSettled(
        guidelineIds.map(async (id) => {
          const res = await fetchGuidelineBody(id);
          return { id, res };
        }),
      );
      const map = new Map<string, GuidelineBodyDoc>();
      for (const e of entries) {
        if (e.status === 'fulfilled' && e.value.res.kind === 'body') {
          map.set(e.value.id, e.value.res.body);
        }
      }
      return map;
    },
    enabled: guidelineIds.length > 0,
    staleTime: 60 * 60_000,
    gcTime: 24 * 60 * 60_000,
  });
  return data ?? new Map();
}

// ---------------------------------------------------------------------------
// Sub-component: section result card
// ---------------------------------------------------------------------------
interface SectionCardProps {
  match: SectionMatch;
  selected: boolean;
  onToggle: () => void;
}

function SectionCard({ match, selected, onToggle }: SectionCardProps) {
  const regionLabel = match.guidelineRegion ? (REGION_LABEL[match.guidelineRegion] ?? match.guidelineRegion) : '';
  return (
    <Pressable
      onPress={onToggle}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={`${match.guidelineTitle} 섹션 ${match.heading} 선택`}
      className={`mb-3 rounded-2xl border p-4 active:opacity-80 ${
        selected ? 'bg-accent-50 border-accent-300' : 'bg-white border-bg-tertiary'
      }`}
    >
      {/* Header row */}
      <View className="flex-row items-center mb-1.5 gap-2">
        {regionLabel ? (
          <View className="bg-bg-secondary px-2 py-0.5 rounded-full">
            <Text className="text-fg-tertiary text-2xs font-bold">{regionLabel}</Text>
          </View>
        ) : null}
        <Text className="text-fg-tertiary text-2xs flex-1" numberOfLines={1}>
          {match.guidelineTitle}
        </Text>
        {match.page !== undefined ? (
          <Text className="text-fg-tertiary text-2xs">p.{match.page}</Text>
        ) : null}
      </View>

      {/* Section heading */}
      <Text className="text-fg-primary text-sm font-bold mb-1">{match.heading}</Text>

      {/* Snippet */}
      {match.snippet.length > 0 ? (
        <Text className="text-fg-secondary text-xs leading-5" numberOfLines={3}>
          {match.snippet}
        </Text>
      ) : null}

      {/* Matched terms chips */}
      <View className="flex-row flex-wrap gap-1 mt-2">
        {match.matchedTerms
          .filter((t) => !t.startsWith('heading:'))
          .slice(0, 4)
          .map((t) => (
            <View key={t} className="bg-accent-50 border border-accent-100 rounded-full px-2 py-0.5">
              <Text className="text-accent-700 text-2xs font-semibold">{t}</Text>
            </View>
          ))}
      </View>

      {/* Select indicator */}
      {selected ? (
        <View className="absolute top-3 right-3 w-5 h-5 rounded-full bg-accent-500 items-center justify-center">
          <Text className="text-white text-2xs font-extrabold">✓</Text>
        </View>
      ) : (
        <View className="absolute top-3 right-3 w-5 h-5 rounded-full border-2 border-bg-tertiary" />
      )}
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------
export default function SymptomSearchScreen() {
  const router = useRouter();
  const onBack = useSafeBack();
  const [query, setQuery] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());

  const upsert = useCaseNotesStore((s) => s.upsert);

  const { data: indexData, isLoading: indexLoading } = useGuidelinesIndex();
  const catalog = indexData?.guidelines ?? [];

  // Only attempt to load bodies for the top 20 catalog entries (sorted by priority)
  // so we don't fire 100+ network requests on first render.
  const topCatalog = useMemo(
    () =>
      catalog
        .filter((g) => (g.priority ?? 99) <= 50)
        .sort((a, b) => (a.priority ?? 99) - (b.priority ?? 99))
        .slice(0, 40),
    [catalog],
  );
  const topIds = useMemo(() => topCatalog.map((g) => g.id), [topCatalog]);
  const bodies = useBodiesMap(submitted ? topIds : []);

  // Parsed query (chips)
  const parsed = useMemo(() => (query.trim() ? parseQuery(query) : null), [query]);
  const chips = useMemo(
    () => (parsed ? buildChips(parsed, query) : []),
    [parsed, query],
  );

  // Section matches
  const matches = useMemo<SectionMatch[]>(() => {
    if (!submitted || !query.trim() || bodies.size === 0) return [];
    return matchSections(query, topCatalog, bodies, 10);
  }, [submitted, query, topCatalog, bodies]);

  // Selected section key = `${guidelineId}::${sectionIdx}`
  function sectionKey(m: SectionMatch) {
    return `${m.guidelineId}::${m.sectionIdx}`;
  }

  function toggleSelect(m: SectionMatch) {
    setSelectedKeys((prev) => {
      const next = new Set(prev);
      const k = sectionKey(m);
      if (next.has(k)) next.delete(k);
      else next.add(k);
      return next;
    });
  }

  function handleSearch() {
    if (!query.trim()) return;
    setSubmitted(true);
    setSelectedKeys(new Set());
  }

  function handleClear() {
    setQuery('');
    setSubmitted(false);
    setSelectedKeys(new Set());
  }

  const selectedMatches = useMemo(
    () => matches.filter((m) => selectedKeys.has(sectionKey(m))),
    [matches, selectedKeys],
  );

  function createNoteWithAttachments() {
    if (selectedMatches.length === 0) return;

    const now = new Date().toISOString();
    const id = newCaseNoteId();

    // Build body with citations
    const citations = selectedMatches
      .map((m) => {
        const page = m.page !== undefined ? ` p.${m.page}` : '';
        return `[참고] ${m.guidelineTitle} §${m.heading}${page}\n${m.snippet ? m.snippet.slice(0, 120) + (m.snippet.length > 120 ? '…' : '') : ''}`;
      })
      .join('\n\n');

    const body = `[증상 입력]\n${query}\n\n[가이드라인 섹션 첨부]\n${citations}\n\n[메모]\n`;

    upsert({
      id,
      title: `증상 메모 ${new Date().toLocaleDateString('ko-KR')}`,
      body,
      createdAt: now,
      links: selectedMatches.map((m) => ({
        kind: 'guideline' as const,
        id: m.guidelineId,
        label: `${m.guidelineTitle} §${m.heading}`,
      })),
    });

    router.push({ pathname: '/(tabs)/notes/[id]', params: { id } });
  }

  const bodiesLoading = submitted && bodies.size === 0 && topIds.length > 0;

  return (
    <View className="flex-1 bg-bg-primary">
      <SafeAreaView edges={['top']} className="flex-1">
        <ScrollView
          contentContainerClassName="pb-40"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View className="flex-row items-center px-2 pt-1 pb-2">
            <Pressable
              onPress={onBack}
              className="p-3 active:opacity-60"
              accessibilityRole="button"
              accessibilityLabel="뒤로"
            >
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <Text className="text-fg-primary text-lg font-extrabold ml-1">
              증상으로 가이드라인 찾기
            </Text>
          </View>

          {/* Input area */}
          <View className="mx-5 mb-4">
            <View className="bg-white border border-bg-tertiary rounded-2xl px-4 py-3 shadow-sm">
              <TextInput
                value={query}
                onChangeText={(t) => {
                  setQuery(t);
                  if (submitted) setSubmitted(false);
                }}
                placeholder={`증상·수치를 자유롭게 입력하세요.\n\n예) 55세 남자, 흉통 30분, ECG ST 상승, Troponin 상승\n예) BP 150/95 + 두통 + 시야장애\n예) 발열 39도 + WBC 14k + qSOFA 2점`}
                placeholderTextColor={fg.tertiary}
                multiline
                textAlignVertical="top"
                accessibilityLabel="증상 및 수치 입력"
                className="text-fg-primary text-sm leading-6 min-h-[120px]"
              />
            </View>

            {/* Chips row */}
            {chips.length > 0 ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerClassName="gap-2 pt-2.5 pb-1"
              >
                {chips.map((c) => (
                  <View
                    key={c}
                    className="bg-accent-50 border border-accent-200 rounded-full px-2.5 py-1"
                  >
                    <Text className="text-accent-700 text-xs font-semibold">{c}</Text>
                  </View>
                ))}
              </ScrollView>
            ) : null}

            {/* Search button */}
            <Pressable
              onPress={handleSearch}
              disabled={!query.trim() || indexLoading}
              accessibilityRole="button"
              accessibilityLabel="가이드라인 섹션 검색"
              className={`mt-3 rounded-2xl py-3.5 flex-row items-center justify-center active:opacity-80 ${
                query.trim() && !indexLoading ? 'bg-accent-500' : 'bg-bg-tertiary'
              }`}
            >
              <Search size={16} color={query.trim() ? '#FFFFFF' : '#8B95A1'} strokeWidth={2.4} />
              <Text
                className={`ml-2 text-sm font-extrabold ${
                  query.trim() ? 'text-white' : 'text-fg-tertiary'
                }`}
              >
                {indexLoading ? '인덱스 로딩 중...' : '관련 섹션 찾기'}
              </Text>
            </Pressable>
          </View>

          {/* Disclaimer */}
          <View className="mx-5 mb-4 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2.5">
            <Text className="text-amber-800 text-2xs leading-4">
              참고용 — 실제 진단·처방은 의료진의 판단에 따라야 합니다. 본 기능은 관련 가이드라인 섹션을 탐색하는 도구입니다.
            </Text>
          </View>

          {/* Loading state */}
          {bodiesLoading ? (
            <View className="items-center py-12">
              <ActivityIndicator size="large" color="#0F7575" />
              <Text className="text-fg-tertiary text-sm mt-3">가이드라인 본문 로딩 중...</Text>
            </View>
          ) : null}

          {/* Results */}
          {submitted && !bodiesLoading && matches.length > 0 ? (
            <View className="mx-5">
              <View className="flex-row items-center justify-between mb-3">
                <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase">
                  관련 섹션 {matches.length}건
                </Text>
                {selectedKeys.size > 0 ? (
                  <Text className="text-accent-600 text-2xs font-bold">
                    {selectedKeys.size}개 선택됨
                  </Text>
                ) : null}
              </View>

              {matches.map((m) => (
                <SectionCard
                  key={sectionKey(m)}
                  match={m}
                  selected={selectedKeys.has(sectionKey(m))}
                  onToggle={() => toggleSelect(m)}
                />
              ))}
            </View>
          ) : null}

          {/* Empty state */}
          {submitted && !bodiesLoading && matches.length === 0 && bodies.size > 0 ? (
            <View className="mx-5 items-center py-12">
              <BookOpen size={40} color="#B0B8C1" strokeWidth={1.5} />
              <Text className="text-fg-tertiary text-base font-semibold mt-3">
                관련 섹션 없음
              </Text>
              <Text className="text-fg-tertiary text-sm mt-1 text-center px-4 leading-5">
                더 구체적인 증상이나 수치를 입력해보세요.
              </Text>
              <Pressable
                onPress={handleClear}
                className="mt-4 px-4 py-2 bg-bg-secondary rounded-full active:opacity-70"
              >
                <Text className="text-fg-secondary text-sm font-semibold">다시 입력</Text>
              </Pressable>
            </View>
          ) : null}

          {/* Selected attachments stack */}
          {selectedMatches.length > 0 ? (
            <View className="mx-5 mt-4">
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
                첨부할 섹션 ({selectedMatches.length})
              </Text>
              <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                {selectedMatches.map((m, i) => (
                  <View
                    key={sectionKey(m)}
                    className={`px-4 py-3 flex-row items-center ${
                      i < selectedMatches.length - 1 ? 'border-b border-bg-tertiary' : ''
                    }`}
                  >
                    <FileText size={14} color="#0F7575" strokeWidth={2} />
                    <View className="flex-1 ml-2">
                      <Text className="text-fg-primary text-xs font-bold" numberOfLines={1}>
                        {m.heading}
                      </Text>
                      <Text className="text-fg-tertiary text-2xs" numberOfLines={1}>
                        {m.guidelineTitle}
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => toggleSelect(m)}
                      accessibilityRole="button"
                      accessibilityLabel={`${m.heading} 첨부 취소`}
                      className="p-1.5 active:opacity-60"
                    >
                      <X size={14} color="#8B95A1" strokeWidth={2.2} />
                    </Pressable>
                  </View>
                ))}
              </View>
            </View>
          ) : null}
        </ScrollView>
      </SafeAreaView>

      {/* Bottom action bar */}
      {selectedMatches.length > 0 ? (
        <View className="absolute bottom-0 left-0 right-0 bg-white/98 border-t border-bg-tertiary px-5 pb-5 pt-3">
          <Pressable
            onPress={createNoteWithAttachments}
            accessibilityRole="button"
            accessibilityLabel="메모 작성 및 섹션 첨부"
            className="bg-accent-500 rounded-2xl py-4 flex-row items-center justify-center active:bg-accent-600"
          >
            <Clipboard size={18} color="#FFFFFF" strokeWidth={2.4} />
            <Text className="text-white text-base font-extrabold ml-2">
              메모 작성 + 첨부 ({selectedMatches.length}개)
            </Text>
          </Pressable>
          <Text className="text-fg-tertiary text-2xs text-center mt-2 leading-4">
            참고용 · 진료 판단은 의료진의 책임입니다
          </Text>
        </View>
      ) : (
        <View className="absolute bottom-0 left-0 right-0 bg-white/95 border-t border-bg-tertiary px-5 pt-2.5 pb-3">
          <Text className="text-fg-tertiary text-2xs text-center leading-4">
            교육·참고용 · 진료 판단은 의료진의 책임입니다
          </Text>
        </View>
      )}
    </View>
  );
}
