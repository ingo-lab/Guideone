/**
 * ResearchSummaryWidget — researcher/fellow/attending home hero.
 *
 * Surfaces two research signals in one card:
 *   1. 읽을거리 (나중에 보기) — recent saved papers/cards (useReadLaterStore)
 *   2. 학회 업데이트 — latest society/guideline updates (GUIDELINE_UPDATES,
 *      filtered to substantive 'revised'/'new' via selectResearchUpdates)
 *
 * 0byte rule: only metadata + deep-link references are read. No guideline body.
 * Tap anywhere → /(tabs)/research.
 * Empty state shown when nothing is saved AND no updates are available.
 *
 * SaMD-safe (F250): 명사형 only — no 권고/시행/처방/투여 action verbs.
 * Presentational + self-contained. Not yet wired into the home screen.
 *
 * R-NNN — home-widget foundation (per-role modes).
 */

import { useRouter } from 'expo-router';
import { BookOpen, ChevronRight, FlaskConical, Sparkles } from 'lucide-react-native';
import { useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';

import { GUIDELINE_UPDATES } from '@/data/guidelineUpdates';
import { selectResearchUpdates } from '@/lib/researchUpdates';
import { useReadLaterStore } from '@/stores/readLater';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Max read-later rows shown inline. */
const MAX_SAVED_ROWS = 2;
/** Max society-update rows shown inline. */
const MAX_UPDATE_ROWS = 2;

const RESEARCH_ROUTE = '/(tabs)/research';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface ResearchSummaryWidgetProps {
  testID?: string;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ResearchSummaryWidget({ testID }: ResearchSummaryWidgetProps) {
  const router = useRouter();

  // Loop-safe selector: count is a primitive (no new reference each render).
  const savedCount = useReadLaterStore((s) => Object.keys(s.byId).length);
  // For inline preview rows we read the byId map (stable ref) and memoize the slice.
  const savedById = useReadLaterStore((s) => s.byId);
  const savedRows = useMemo(
    () =>
      Object.values(savedById)
        .sort((a, b) => (a.addedAt < b.addedAt ? 1 : -1))
        .slice(0, MAX_SAVED_ROWS),
    [savedById],
  );

  const updates = useMemo(() => selectResearchUpdates(GUIDELINE_UPDATES), []);
  const updateRows = updates.slice(0, MAX_UPDATE_ROWS);

  const isEmpty = savedCount === 0 && updates.length === 0;

  function goResearch() {
    router.push(RESEARCH_ROUTE as never);
  }

  return (
    <Pressable
      onPress={goResearch}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={`연구 요약 — 읽을거리 ${savedCount}건, 학회 업데이트 ${updates.length}건. 연구 탭 열기`}
      className="mx-5 mb-5 bg-bg-primary dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm active:opacity-90"
    >
      {/* Header */}
      <View className="flex-row items-center px-4 pt-4 pb-2">
        <FlaskConical size={15} color="#3B82F6" strokeWidth={2.4} />
        <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-extrabold ml-2">
          연구 요약
        </Text>
        <View className="flex-1" />
        <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
      </View>

      {isEmpty ? (
        <View className="px-4 pb-4 pt-1">
          <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm">
            저장한 읽을거리가 없어요
          </Text>
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-1">
            논문·가이드라인을 나중에 보기로 담아 두면 여기에 모여요
          </Text>
        </View>
      ) : (
        <View className="pb-2">
          {/* 읽을거리 (나중에 보기) */}
          {savedCount > 0 ? (
            <View className="px-4 pb-1">
              <View className="flex-row items-center mb-1.5">
                <BookOpen size={12} color="#8B95A1" strokeWidth={2.4} />
                <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold ml-1.5">
                  읽을거리 ({savedCount})
                </Text>
              </View>
              {savedRows.map((row) => (
                <Text
                  key={row.cardId}
                  className="text-fg-secondary dark:text-fg-d-secondary text-xs leading-5 mb-0.5"
                  numberOfLines={1}
                >
                  · {row.titleKo}
                </Text>
              ))}
            </View>
          ) : null}

          {/* 학회 업데이트 */}
          {updateRows.length > 0 ? (
            <View className="px-4 pt-2">
              <View className="flex-row items-center mb-1.5">
                <Sparkles size={12} color="#8B95A1" strokeWidth={2.4} />
                <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold ml-1.5">
                  학회 업데이트 ({updates.length})
                </Text>
              </View>
              {updateRows.map((u) => (
                <Text
                  key={u.id}
                  className="text-fg-secondary dark:text-fg-d-secondary text-xs leading-5 mb-0.5"
                  numberOfLines={1}
                >
                  · {u.societyNameKo} — {u.guidelineTitleKo}
                </Text>
              ))}
            </View>
          ) : null}
        </View>
      )}
    </Pressable>
  );
}
