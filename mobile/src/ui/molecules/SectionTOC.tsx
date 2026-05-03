import { ChevronUp, List } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

/**
 * Round 33 — compact ToC for Tier 1 guideline bodies.
 *
 * Renders a tappable list of section headings with paragraph counts.
 * Tap → caller scrolls / opens the section. Used at the top of
 * GuidelineReader's BodyShell.
 *
 * On web we'd use anchor + scrollIntoView; on RN we hand the index back
 * to the parent and let it expand + scroll via a measured ref. Here we
 * only emit the index — parent handles the scroll behaviour.
 */
interface Section {
  heading: string;
  paragraphs: string[];
}

interface Props {
  sections: Section[];
  onJump: (index: number) => void;
  /** Whether all sections are currently expanded; toggles full expand/collapse. */
  allExpanded: boolean;
  onToggleAll: () => void;
}

export function SectionTOC({ sections, onJump, allExpanded, onToggleAll }: Props) {
  if (sections.length === 0) return null;

  return (
    <View className="bg-bg-secondary rounded-2xl px-4 py-3 mb-3">
      <View className="flex-row items-center justify-between mb-2">
        <View className="flex-row items-center">
          <List size={12} color="#7A8497" strokeWidth={2.4} />
          <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
            목차 · {sections.length} 섹션
          </Text>
        </View>
        <Pressable
          onPress={onToggleAll}
          className="px-2 py-0.5 active:opacity-60 flex-row items-center"
          accessibilityRole="button"
          accessibilityLabel={allExpanded ? '전체 접기' : '전체 펼치기'}
        >
          <ChevronUp
            size={11}
            color="#10B981"
            strokeWidth={2.4}
            style={{ transform: [{ rotate: allExpanded ? '0deg' : '180deg' }] }}
          />
          <Text className="text-accent-600 text-2xs font-extrabold ml-1">
            {allExpanded ? '전체 접기' : '전체 펼치기'}
          </Text>
        </Pressable>
      </View>
      <View>
        {sections.map((s, i) => (
          <Pressable
            key={i}
            onPress={() => onJump(i)}
            className="flex-row items-start py-1.5 active:opacity-60"
            accessibilityRole="link"
            accessibilityLabel={`${s.heading}로 이동`}
          >
            <Text className="text-accent-600 text-2xs font-extrabold w-7 tabular-nums">
              {String(i + 1).padStart(2, '0')}
            </Text>
            <Text
              className="flex-1 text-fg-secondary text-xs leading-5"
              numberOfLines={2}
            >
              {s.heading}
            </Text>
            <Text className="text-fg-tertiary text-2xs ml-2 tabular-nums">
              {s.paragraphs.length}p
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
