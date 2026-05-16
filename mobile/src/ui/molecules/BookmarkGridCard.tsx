/**
 * F340 — BookmarkGridCard molecule
 *
 * 1/3-width tile for the "외래 5분 quick-card" grid view in the bookmarks screen.
 *
 * Layout: 3-column grid (numColumns=3), ~100px tall.
 * Each tile shows:
 *   - Type badge (compact, top-left)
 *   - Title (bold, up to 2 lines)
 *   - Category snippet (1 line, muted)
 *   - Memo indicator dot (when memo is present)
 *
 * Interactions:
 *   - 1-tap  → onPress (navigate to full screen)
 *   - Long-press → onLongPress (open memo editor)
 *
 * DS01 tokens: bg-token-surface-elevated, text-fg-primary, text-fg-tertiary,
 *              border-token-border, rounded-2xl, shadow-sm.
 *
 * F250: No action verbs in UI text.
 * Accessibility: accessibilityLabel and accessibilityRole on all interactive surfaces.
 */

import { Pressable, Text, View } from 'react-native';

import type { BookmarkTargetType, BookmarkV2Entry } from '@/stores/bookmarks';

// ---------------------------------------------------------------------------
// Type badge meta (mirrors bookmarks.tsx TYPE_META — kept local to avoid coupling)
// ---------------------------------------------------------------------------

const TYPE_BADGE: Record<BookmarkTargetType, { label: string; bg: string; text: string }> = {
  card:       { label: '카드',      bg: 'bg-brand-50',       text: 'text-brand-700' },
  score:      { label: '점수',      bg: 'bg-accent-50',      text: 'text-accent-700' },
  calc:       { label: '계산기',    bg: 'bg-info/10',        text: 'text-info' },
  insurance:  { label: '보험',      bg: 'bg-ins-covered/10', text: 'text-ins-covered' },
  guideline:  { label: '가이드라인', bg: 'bg-bg-secondary',  text: 'text-fg-secondary' },
  note:       { label: '노트',      bg: 'bg-warning/10',     text: 'text-warning' },
  checklist:  { label: '체크',      bg: 'bg-violet-50',      text: 'text-violet-700' },
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

interface BookmarkGridCardProps {
  entry: BookmarkV2Entry;
  onPress: () => void;
  onLongPress: () => void;
}

export function BookmarkGridCard({
  entry,
  onPress,
  onLongPress,
}: BookmarkGridCardProps) {
  const badge = TYPE_BADGE[entry.targetType];
  const title = entry.titleSnapshot ?? entry.targetId;
  const hasMemo = Boolean(entry.memo);

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={300}
      accessibilityRole="button"
      accessibilityLabel={`즐겨찾기 열기: ${title}`}
      accessibilityHint={hasMemo ? '길게 누르면 메모 편집' : '길게 누르면 메모 추가'}
      className="flex-1 m-1 bg-token-surface-elevated border border-token-border rounded-2xl p-2.5 shadow-sm active:opacity-70"
      style={{ minHeight: 100 }}
    >
      {/* Top row: type badge + memo dot */}
      <View className="flex-row items-center justify-between mb-1.5">
        <View className={`px-1.5 py-0.5 rounded-md ${badge.bg}`}>
          <Text className={`text-2xs font-extrabold ${badge.text}`}>{badge.label}</Text>
        </View>
        {hasMemo ? (
          <View
            className="w-2 h-2 rounded-full bg-accent-500"
            accessibilityLabel="메모 있음"
          />
        ) : null}
      </View>

      {/* Title */}
      <Text
        className="text-fg-primary text-xs font-bold leading-4 flex-1"
        numberOfLines={2}
      >
        {title}
      </Text>

      {/* Category snippet */}
      {entry.categorySnapshot ? (
        <Text
          className="text-fg-tertiary text-2xs mt-1 leading-3"
          numberOfLines={1}
        >
          {entry.categorySnapshot}
        </Text>
      ) : null}
    </Pressable>
  );
}
