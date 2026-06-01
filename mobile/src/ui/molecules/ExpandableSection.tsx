/**
 * ExpandableSection — reusable collapsible section molecule.
 *
 * A bordered container with a Pressable header (title + optional count badge +
 * a chevron that flips by open state) toggling visibility of arbitrary
 * children. Distilled from the accordion pattern in GuidelineReader's
 * BodySections (open Set + header-press toggle + bordered shell) into a clean
 * standalone primitive for grouping unrelated feature blocks on a screen.
 *
 * Usage:
 *   <ExpandableSection title="오늘의 복습" count={3}>
 *     <ReviewCards />
 *   </ExpandableSection>
 */

import { ChevronDown } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

export interface ExpandableSectionProps {
  /** Header label (Korean noun-form preferred). */
  title: string;
  /** Optional item count rendered as a "N개" badge beside the title. */
  count?: number;
  /** Whether the section starts expanded. Defaults to true. */
  defaultOpen?: boolean;
  children: React.ReactNode;
  /** Propagated to the header Pressable for testing / E2E. */
  testID?: string;
}

export function ExpandableSection({
  title,
  count,
  defaultOpen = true,
  children,
  testID,
}: ExpandableSectionProps) {
  const [expanded, setExpanded] = useState(defaultOpen);

  return (
    <View className="bg-white dark:bg-bg-secondary border border-bg-tertiary rounded-2xl overflow-hidden">
      <Pressable
        testID={testID}
        onPress={() => setExpanded((prev) => !prev)}
        className="px-4 py-3 flex-row items-center active:bg-bg-secondary dark:active:bg-bg-tertiary"
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityLabel={`${title} ${expanded ? '접기' : '펼치기'}`}
      >
        <Text className="text-fg-primary dark:text-fg-primary text-sm font-extrabold flex-1">
          {title}
        </Text>

        {count !== undefined ? (
          <View className="bg-bg-secondary dark:bg-bg-tertiary px-2 py-0.5 rounded-md mr-2">
            <Text className="text-fg-tertiary text-2xs font-extrabold tabular-nums">
              {count}개
            </Text>
          </View>
        ) : null}

        <View style={{ transform: [{ rotate: expanded ? '0deg' : '-90deg' }] }}>
          <ChevronDown size={16} color="#8B95A1" strokeWidth={2.4} />
        </View>
      </Pressable>

      {expanded ? (
        <View className="px-4 pb-4 pt-1 border-t border-bg-tertiary">{children}</View>
      ) : null}
    </View>
  );
}
