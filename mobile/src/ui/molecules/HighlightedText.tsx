/**
 * HighlightedText — pure helper for in-guideline search result highlighting.
 *
 * CLIENT COMPONENT — uses React Native Text only, no hooks.
 *
 * Usage:
 *   <HighlightedText text="수축기 혈압 측정" query="혈압" className="text-sm" />
 *
 * Behaviour:
 *  - If query is empty → renders text as a single <Text> node (no overhead).
 *  - Case-insensitive, Unicode-safe split via RegExp w/ 'i' + 'u' flags.
 *  - Matched spans wrapped in amber highlight: bg-amber-200 text-fg-primary.
 *  - Korean (multi-byte) + Latin partial-word match both supported.
 *  - Exported prop type: HighlightedTextProps
 */

import { memo } from 'react';
import { Text } from 'react-native';

export interface HighlightedTextProps {
  text: string;
  query: string;
  /** NativeWind class string forwarded to the outer Text node */
  className?: string;
}

export const HighlightedText = memo(function HighlightedText({
  text,
  query,
  className = '',
}: HighlightedTextProps) {
  const q = query.trim();

  if (!q) {
    return <Text className={className}>{text}</Text>;
  }

  // Escape special regex chars so arbitrary user input never throws
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  let parts: { value: string; match: boolean }[];
  try {
    // 'u' flag: correct Unicode codepoint handling (covers Korean syllables)
    const re = new RegExp(`(${escaped})`, 'iu');
    const raw = text.split(re);
    parts = raw.map((chunk) => ({
      value: chunk,
      match: chunk.toLowerCase() === q.toLowerCase(),
    }));
  } catch {
    // Regex construction failed — degrade gracefully
    return <Text className={className}>{text}</Text>;
  }

  return (
    <Text className={className}>
      {parts.map((part, i) =>
        part.match ? (
          <Text
            key={i}
            className="bg-amber-200 text-fg-primary rounded-sm"
            accessibilityLabel={`검색 일치: ${part.value}`}
          >
            {part.value}
          </Text>
        ) : (
          <Text key={i}>{part.value}</Text>
        ),
      )}
    </Text>
  );
});
