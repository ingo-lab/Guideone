/**
 * MyToolsWidget — "역할 추천 도구" home rail.
 *
 * Surfaces the idea-collider utility tools the APP curates as most relevant to
 * the user's role (segment). This is an AUTO recommendation rail — explicitly
 * distinct from R208 `pinnedTools` (the user's manually pinned "내 도구") and
 * from saved threads. The eyebrow label "역할 추천 도구" reads as a suggestion,
 * not as the user's own pinned set.
 *
 * Data source: roleToolsMap.toolsForSegment(segment) — a static, role-driven
 * map of 3–4 tools. No store reads, so the component is loop-safe by
 * construction (no selector returning a fresh reference each render).
 * Navigation is the only side effect (router.push on tap).
 *
 * Empty curation → render null (segment with no tools shows nothing).
 *
 * SaMD-safe (F250): 명사형 labels only — no action verbs.
 * Design tokens + dark mode only (no raw hex in className). TS strict.
 */

import { useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import type { Segment } from '@/stores/auth';
import { toolsForSegment } from '@/data/roleToolsMap';
import { ICON_HIT_SLOP } from '@/theme/spacing';
import { Eyebrow } from '@/ui/atoms/Eyebrow';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface MyToolsWidgetProps {
  /** Drives which tools are recommended. */
  segment: Segment;
  testID?: string;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function MyToolsWidget({ segment, testID = 'home-my-tools' }: MyToolsWidgetProps) {
  const router = useRouter();
  const tools = toolsForSegment(segment);

  // Segment with no curated tools → render nothing.
  if (tools.length === 0) return null;

  return (
    <View testID={testID}>
      <Eyebrow>역할 추천 도구</Eyebrow>
      <View className="flex-row flex-wrap gap-2">
        {tools.map((tool) => (
          <Pressable
            key={tool.href}
            onPress={() => router.push(tool.href as never)}
            hitSlop={ICON_HIT_SLOP}
            accessibilityRole="button"
            accessibilityLabel={`${tool.labelKo} 열기`}
            className="grow basis-[30%] bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-3 py-3.5 active:bg-bg-secondary dark:active:bg-bg-d-elevated shadow-sm"
          >
            {tool.icon ? (
              // 장식용 이모지 — 타일 라벨이 이미 읽히므로 별도 낭독 방지.
              <Text className="text-xl mb-1.5" importantForAccessibility="no">
                {tool.icon}
              </Text>
            ) : null}
            <Text
              className="text-fg-primary dark:text-fg-d-primary text-xs font-extrabold tracking-tight"
              numberOfLines={1}
            >
              {tool.labelKo}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
