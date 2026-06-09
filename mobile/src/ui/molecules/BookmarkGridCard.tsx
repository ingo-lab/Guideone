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

import { t } from '@/i18n/strings';
import type { BookmarkTargetType, BookmarkV2Entry } from '@/stores/bookmarks';
import { useSettingsStore } from '@/stores/settings';

// ---------------------------------------------------------------------------
// Type badge meta (mirrors bookmarks.tsx TYPE_META — kept local to avoid coupling)
// Label is localized at render time via t(lang, `bookmarkcard.badge.${type}`);
// only the design-token colors live here.
// ---------------------------------------------------------------------------

const TYPE_BADGE: Record<BookmarkTargetType, { bg: string; text: string }> = {
  card:       { bg: 'bg-brand-50',       text: 'text-brand-700' },
  score:      { bg: 'bg-accent-50',      text: 'text-accent-700' },
  calc:       { bg: 'bg-info/10',        text: 'text-info' },
  insurance:  { bg: 'bg-ins-covered/10', text: 'text-ins-covered' },
  guideline:  { bg: 'bg-bg-secondary',   text: 'text-fg-secondary' },
  note:       { bg: 'bg-warning/10',     text: 'text-warning' },
  checklist:  { bg: 'bg-violet-50',      text: 'text-violet-700' },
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
  const lang = useSettingsStore((s) => s.lang);
  const badge = TYPE_BADGE[entry.targetType];
  const badgeLabel = t(lang, `bookmarkcard.badge.${entry.targetType}`);
  const title = entry.titleSnapshot ?? entry.targetId;
  const hasMemo = Boolean(entry.memo);

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={300}
      accessibilityRole="button"
      accessibilityLabel={t(lang, 'bookmarkcard.a11yOpen').replace('{title}', title)}
      accessibilityHint={
        hasMemo
          ? t(lang, 'bookmarkcard.a11yHintEdit')
          : t(lang, 'bookmarkcard.a11yHintAdd')
      }
      className="flex-1 m-1 bg-token-surface-elevated border border-token-border rounded-2xl p-2.5 shadow-sm active:opacity-70"
      style={{ minHeight: 100 }}
    >
      {/* Top row: type badge + memo dot */}
      <View className="flex-row items-center justify-between mb-1.5">
        <View className={`px-1.5 py-0.5 rounded-md ${badge.bg}`}>
          <Text className={`text-2xs font-extrabold ${badge.text}`}>{badgeLabel}</Text>
        </View>
        {hasMemo ? (
          <View
            className="w-2 h-2 rounded-full bg-accent-500"
            accessibilityLabel={t(lang, 'bookmarkcard.a11yHasMemo')}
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
