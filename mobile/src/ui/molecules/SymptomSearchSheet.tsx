/**
 * SymptomSearchSheet - bottom sheet that:
 *   1. Auto-extracts symptom/vital tokens from the current memo body.
 *   2. Lets user add/remove tokens.
 *   3. Shows top-5 section matches.
 *   4. "메모에 첨부" inserts a citation block at cursor and adds a CaseLink.
 *
 * Client component (stateful).
 *
 * Usage in NoteDetailScreen:
 *   <SymptomSearchSheet
 *     visible={...}
 *     memoBody={body}
 *     onAttach={(citations, links) => { ... }}
 *     onClose={() => setSheetOpen(false)}
 *   />
 */

import { useQuery } from '@tanstack/react-query';
import { BookOpen, Search, X } from 'lucide-react-native';
import { memo, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fetchGuidelineBody, type GuidelineBodyDoc } from '@/lib/guidelineBody';
import {
  buildChips,
  matchSections,
  parseQuery,
  type SectionMatch,
} from '@/lib/match/sectionMatch';
import { useGuidelinesIndex } from '@/lib/queries/useGuidelinesIndex';
import type { CaseLink } from '@/stores/caseNotes';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface AttachPayload {
  /** Citation text block to insert into memo body. */
  citationText: string;
  /** Links to add to caseNote.links[]. */
  links: CaseLink[];
}

interface Props {
  visible: boolean;
  /** Current memo body - used for auto-extraction. */
  memoBody: string;
  onAttach: (payload: AttachPayload) => void;
  onClose: () => void;
}

// ---------------------------------------------------------------------------
// Bodies batch hook (same logic as symptom screen)
// ---------------------------------------------------------------------------
function useBodiesMap(ids: string[], enabled: boolean): Map<string, GuidelineBodyDoc> {
  const key = ids.slice().sort().join(',');
  const { data } = useQuery({
    queryKey: ['bodies-batch', key],
    queryFn: async () => {
      const entries = await Promise.allSettled(
        ids.map(async (id) => {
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
    enabled,
    staleTime: 60 * 60_000,
    gcTime: 24 * 60 * 60_000,
  });
  return data ?? new Map();
}

// ---------------------------------------------------------------------------
// SectionResultRow
// ---------------------------------------------------------------------------
const SectionResultRow = memo(function SectionResultRow({
  match,
  onAttach,
}: {
  match: SectionMatch;
  onAttach: () => void;
}) {
  const REGION_LABEL: Record<string, string> = {
    kr: '한국',
    us: '미국',
    eu: '유럽',
    jp: '일본',
    global: '국제',
  };
  const regionLabel = match.guidelineRegion
    ? (REGION_LABEL[match.guidelineRegion] ?? match.guidelineRegion)
    : '';
  const page = match.page !== undefined ? ` p.${match.page}` : '';

  return (
    <View className="px-4 py-3 border-b border-bg-tertiary last:border-0">
      <View className="flex-row items-center mb-1 gap-1">
        {regionLabel ? (
          <View className="bg-bg-secondary px-1.5 py-0.5 rounded-full">
            <Text className="text-fg-tertiary text-2xs font-bold">{regionLabel}</Text>
          </View>
        ) : null}
        <Text className="text-fg-tertiary text-2xs flex-1" numberOfLines={1}>
          {match.guidelineTitle}{page}
        </Text>
      </View>
      <Text className="text-fg-primary text-sm font-bold mb-1">{match.heading}</Text>
      {match.snippet ? (
        <Text className="text-fg-secondary text-xs leading-5 mb-2" numberOfLines={2}>
          {match.snippet}
        </Text>
      ) : null}
      <Pressable
        onPress={onAttach}
        accessibilityRole="button"
        accessibilityLabel={`${match.heading} 메모에 첨부`}
        className="self-start bg-accent-50 border border-accent-200 rounded-full px-3 py-1.5 active:bg-accent-100"
      >
        <Text className="text-accent-700 text-2xs font-extrabold">메모에 첨부</Text>
      </Pressable>
    </View>
  );
});

// ---------------------------------------------------------------------------
// Main sheet
// ---------------------------------------------------------------------------
export function SymptomSearchSheet({ visible, memoBody, onAttach, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const [extraQuery, setExtraQuery] = useState('');
  const [searched, setSearched] = useState(false);

  // Combine memo auto-tokens + extra input for the match query
  const combinedQuery = useMemo(
    () => `${memoBody} ${extraQuery}`.trim(),
    [memoBody, extraQuery],
  );

  const parsed = useMemo(
    () => (combinedQuery ? parseQuery(combinedQuery) : null),
    [combinedQuery],
  );
  const chips = useMemo(
    () => (parsed ? buildChips(parsed, combinedQuery) : []),
    [parsed, combinedQuery],
  );

  const { data: indexData, isLoading: indexLoading } = useGuidelinesIndex({
    enabled: visible,
  });
  const catalog = indexData?.guidelines ?? [];

  const topIds = useMemo(
    () =>
      catalog
        .filter((g) => (g.priority ?? 99) <= 50)
        .sort((a, b) => (a.priority ?? 99) - (b.priority ?? 99))
        .slice(0, 40)
        .map((g) => g.id),
    [catalog],
  );
  const topCatalog = useMemo(
    () => catalog.filter((g) => topIds.includes(g.id)),
    [catalog, topIds],
  );

  const bodies = useBodiesMap(topIds, searched && visible);

  const matches = useMemo<SectionMatch[]>(() => {
    if (!searched || bodies.size === 0) return [];
    return matchSections(combinedQuery, topCatalog, bodies, 5);
  }, [searched, combinedQuery, topCatalog, bodies]);

  // Reset state when sheet is opened
  useEffect(() => {
    if (visible) {
      setExtraQuery('');
      setSearched(false);
    }
  }, [visible]);

  function handleSearch() {
    if (!combinedQuery.trim()) return;
    setSearched(true);
  }

  function handleAttach(match: SectionMatch) {
    const page = match.page !== undefined ? ` p.${match.page}` : '';
    const snippet = match.snippet.slice(0, 120) + (match.snippet.length > 120 ? '…' : '');
    const citationText =
      `\n[참고] ${match.guidelineTitle} §${match.heading}${page}\n${snippet}\n`;
    const link: CaseLink = {
      kind: 'guideline',
      id: match.guidelineId,
      label: `${match.guidelineTitle} §${match.heading}`,
    };
    onAttach({ citationText, links: [link] });
  }

  const bodiesLoading = searched && bodies.size === 0 && topIds.length > 0;

  const content = (
    <View
      style={{
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        paddingBottom: insets.bottom + 8,
        maxHeight: '88%',
      }}
    >
      {/* Handle */}
      <View className="items-center pt-3 pb-1">
        <View className="w-10 h-1 rounded-full bg-bg-tertiary" />
      </View>

      {/* Title row */}
      <View className="flex-row items-center justify-between px-4 pt-2 pb-3">
        <View className="flex-row items-center">
          <Search size={18} color="#191F28" strokeWidth={2.4} />
          <Text className="text-fg-primary text-base font-extrabold ml-2">
            증상으로 가이드라인 찾기
          </Text>
        </View>
        <Pressable
          onPress={onClose}
          className="p-2 active:opacity-60"
          accessibilityRole="button"
          accessibilityLabel="닫기"
        >
          <X size={20} color="#8B95A1" strokeWidth={2.2} />
        </Pressable>
      </View>

      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 16 }}
      >
        {/* Auto-extracted chips from memo */}
        {chips.length > 0 ? (
          <View className="px-4 mb-3">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
              메모에서 추출된 토큰
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="gap-2"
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
          </View>
        ) : null}

        {/* Extra query input */}
        <View className="mx-4 mb-3 flex-row items-center bg-bg-secondary rounded-xl px-3 py-2.5">
          <Search size={16} color="#8B95A1" strokeWidth={2.2} />
          <TextInput
            value={extraQuery}
            onChangeText={(t) => {
              setExtraQuery(t);
              if (searched) setSearched(false);
            }}
            placeholder="추가 증상/수치 입력 (선택)"
            placeholderTextColor="#B0B8C1"
            returnKeyType="search"
            onSubmitEditing={handleSearch}
            accessibilityLabel="추가 증상/수치 입력"
            className="flex-1 text-fg-primary text-sm ml-2"
          />
          {extraQuery.length > 0 ? (
            <Pressable
              onPress={() => { setExtraQuery(''); setSearched(false); }}
              className="p-1 active:opacity-60"
            >
              <X size={14} color="#8B95A1" strokeWidth={2.2} />
            </Pressable>
          ) : null}
        </View>

        {/* Search button */}
        <Pressable
          onPress={handleSearch}
          disabled={!combinedQuery.trim() || indexLoading}
          accessibilityRole="button"
          accessibilityLabel="관련 섹션 검색"
          className={`mx-4 mb-4 rounded-2xl py-3 flex-row items-center justify-center active:opacity-80 ${
            combinedQuery.trim() && !indexLoading ? 'bg-accent-500' : 'bg-bg-tertiary'
          }`}
        >
          <Text
            className={`text-sm font-extrabold ${
              combinedQuery.trim() ? 'text-white' : 'text-fg-tertiary'
            }`}
          >
            {indexLoading ? '로딩 중...' : '관련 섹션 찾기'}
          </Text>
        </Pressable>

        {/* Disclaimer */}
        <View className="mx-4 mb-4 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
          <Text className="text-amber-800 text-2xs leading-4">
            참고용 — 실제 진단·처방은 의료진의 판단에 따라야 합니다.
          </Text>
        </View>

        {/* Loading */}
        {bodiesLoading ? (
          <View className="items-center py-8">
            <ActivityIndicator size="small" color="#0F7575" />
            <Text className="text-fg-tertiary text-xs mt-2">가이드라인 로딩 중...</Text>
          </View>
        ) : null}

        {/* Results */}
        {searched && !bodiesLoading && matches.length > 0 ? (
          <View className="mx-4">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
              관련 섹션 {matches.length}건
            </Text>
            <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
              {matches.map((m) => (
                <SectionResultRow
                  key={`${m.guidelineId}::${m.sectionIdx}`}
                  match={m}
                  onAttach={() => handleAttach(m)}
                />
              ))}
            </View>
          </View>
        ) : null}

        {/* Empty state */}
        {searched && !bodiesLoading && matches.length === 0 && bodies.size > 0 ? (
          <View className="items-center py-8 mx-4">
            <BookOpen size={32} color="#B0B8C1" strokeWidth={1.5} />
            <Text className="text-fg-tertiary text-sm font-semibold mt-2">관련 섹션 없음</Text>
            <Text className="text-fg-tertiary text-xs mt-1 text-center leading-5">
              더 구체적인 증상이나 수치를 추가해보세요.
            </Text>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View
        style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' }}
      >
        <Pressable
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="시트 닫기"
        />
        {content}
      </View>
    </Modal>
  );
}
