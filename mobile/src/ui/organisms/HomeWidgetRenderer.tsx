/**
 * HomeWidgetRenderer — renders the per-role home widget sequence.
 *
 * The payoff of the modes work: each segment declares a `homeLayout`
 * (HomeWidgetType[]) in roleFeatureGates.ts. This organism walks that array in
 * order and renders the matching widget, so every role's home reflects its
 * own priorities instead of a single hardcoded sequence.
 *
 * Gating model (NO double-rendering):
 *   - A widget renders ONLY when (a) its type is in the segment's homeLayout,
 *     AND (b) its per-widget condition holds.
 *   - Per-widget conditions are passed in as props (showOncall, showRounds,
 *     showDailyCuration, department, activeRoundsSession). The HOST screen owns
 *     the loop-safe store reads that derive these flags; the renderer never
 *     re-reads those stores, so there is no risk of a second, un-memoized
 *     selector returning a fresh array/object each render.
 *   - The host MUST stop rendering these widgets inline once it delegates to
 *     this renderer — otherwise a widget would appear twice. (See index.tsx U4.)
 *
 * Layout note: each entry owns its own vertical rhythm (mt-8 between sections)
 * and 'px-5' gutter so the host can drop <HomeWidgetRenderer /> in as one block.
 *
 * SaMD-safe (F250): no action verbs introduced — labels are 명사형.
 * Dark mode + design tokens only (no raw hex in className). TS strict.
 */

import type { ReactNode } from 'react';
import { View } from 'react-native';

import type { Segment } from '@/stores/auth';
import type { DepartmentCode } from '@/data/departmentPresets';
import type { RoundsSession } from '@/features/rounds/types';
import {
  getRoleFeatureGate,
  type HomeWidgetType,
} from '@/data/roleFeatureGates';
import { toolsForSegment } from '@/data/roleToolsMap';

import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { RoundsEntryButton } from '@/ui/atoms/RoundsEntryButton';
import { DailyCurationCard } from '@/ui/molecules/DailyCurationCard';
import { FollowupWidget } from '@/ui/molecules/FollowupWidget';
import { MyToolsWidget } from '@/ui/molecules/MyToolsWidget';
import { OncallWidget } from '@/ui/molecules/OncallWidget';
import { PeerTrendingList } from '@/ui/molecules/PeerTrendingList';
import { RecentCalcTiles } from '@/ui/molecules/RecentCalcTiles';
import { ResearchSummaryWidget } from '@/ui/molecules/ResearchSummaryWidget';
import { StudyProgressWidget } from '@/ui/molecules/StudyProgressWidget';
import { TeachingCasesWidget } from '@/ui/molecules/TeachingCasesWidget';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface HomeWidgetRendererProps {
  /** Drives which widgets render and in what order. null = guest/unknown. */
  segment: Segment | null;
  /** oncall widget condition — host derives (feature flag + department set). */
  showOncall: boolean;
  /** rounds entry condition — host derives (feature flag OR demo mode). */
  showRounds: boolean;
  /** daily-curation condition — host derives (srCards enabled + not acked). */
  showDailyCuration: boolean;
  /** Department for the oncall widget (required when showOncall). */
  department?: DepartmentCode | null;
  /** Active rounds session (null when none). Forwarded to RoundsEntryButton. */
  activeRoundsSession: RoundsSession | null;
  /** Start a fresh rounds session. */
  onRoundsStart: () => void;
  /** Resume an existing rounds session. */
  onRoundsResume: (sessionId: string) => void;
}

// ---------------------------------------------------------------------------
// Section wrapper — consistent rhythm + gutter for each rendered widget.
// ---------------------------------------------------------------------------

function Section({
  label,
  children,
}: {
  label?: string;
  children: ReactNode;
}) {
  return (
    <View className="mt-8 px-5">
      {label ? <Eyebrow>{label}</Eyebrow> : null}
      {children}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function HomeWidgetRenderer({
  segment,
  showOncall,
  showRounds,
  showDailyCuration,
  department,
  activeRoundsSession,
  onRoundsStart,
  onRoundsResume,
}: HomeWidgetRendererProps) {
  // Guests (segment === null) have no role layout → render nothing here.
  // The host still shows guest-appropriate content above/below this block.
  if (!segment) return null;

  // Non-null capture: TS narrows `segment` here, but that narrowing does not
  // propagate into the nested renderWidget closure below — so bind a const.
  const activeSegment = segment;

  const layout = getRoleFeatureGate(segment).homeLayout;

  /**
   * Render one widget by type, honoring its per-widget condition. Returns null
   * when the condition is off — that single null both (a) skips the widget and
   * (b) guarantees the host's inline gate (which is removed in U4) can't cause
   * a duplicate.
   */
  function renderWidget(type: HomeWidgetType): ReactNode {
    switch (type) {
      case 'followup':
        // FollowupWidget owns its own mx-5/mb-5 gutter + empty state.
        return <FollowupWidget />;

      case 'daily_learning':
        // Students get study progress first, then the daily curation card
        // (when not yet acked). Non-students get the curation card only.
        if (segment === 'student') {
          return (
            <View className="mx-5">
              <StudyProgressWidget testID="home-study-progress" />
              {showDailyCuration ? <DailyCurationCard /> : null}
            </View>
          );
        }
        return showDailyCuration ? (
          <Section label="오늘의 5분 가이드라인">
            <DailyCurationCard />
          </Section>
        ) : null;

      case 'oncall':
        return showOncall && department ? (
          <Section label="오늘 당직">
            <OncallWidget department={department} compact />
          </Section>
        ) : null;

      case 'rounds':
        return showRounds || activeRoundsSession ? (
          <View className="mt-8">
            <View className="px-5">
              <Eyebrow>회진 모드</Eyebrow>
            </View>
            <RoundsEntryButton
              activeSession={activeRoundsSession}
              onStartNew={onRoundsStart}
              onResume={onRoundsResume}
            />
          </View>
        ) : null;

      case 'trending':
        return (
          <Section>
            <PeerTrendingList testID="home-peer-trending" />
          </Section>
        );

      case 'recent_calc':
        return (
          <Section>
            <RecentCalcTiles testID="home-recent-calc" />
          </Section>
        );

      case 'my_tools':
        // AUTO role-curated tool rail. Distinct from user-pinned tools.
        // MyToolsWidget already renders null when the segment has no curated
        // tools, and owns its own eyebrow, so it's placed in a bare Section
        // (no label) to keep the home rhythm/gutter without an empty wrapper.
        return toolsForSegment(activeSegment).length > 0 ? (
          <Section>
            <MyToolsWidget segment={activeSegment} testID="home-my-tools" />
          </Section>
        ) : null;

      case 'research':
        // ResearchSummaryWidget owns its own mx-5/mb-5 gutter.
        return (
          <View className="mt-8">
            <View className="px-5 mb-3">
              <Eyebrow>연구</Eyebrow>
            </View>
            <ResearchSummaryWidget testID="home-research" />
          </View>
        );

      case 'teaching_cases':
        // TeachingCasesWidget owns its own mx-5/mb-5 gutter.
        return (
          <View className="mt-8">
            <View className="px-5 mb-3">
              <Eyebrow>교육 사례</Eyebrow>
            </View>
            <TeachingCasesWidget testID="home-teaching" />
          </View>
        );

      default: {
        // Exhaustiveness guard — a new HomeWidgetType must be handled above.
        const _never: never = type;
        return _never;
      }
    }
  }

  return (
    <View testID="home-widget-renderer">
      {layout.map((type) => {
        const node = renderWidget(type);
        if (node === null) return null;
        return <View key={type}>{node}</View>;
      })}
    </View>
  );
}
