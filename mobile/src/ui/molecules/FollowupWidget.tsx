/**
 * FollowupWidget — Home screen widget for follow-up reminders.
 *
 * Shows "오늘 확인할 것 (N)" header.
 * Lists overdue (red dot) + due today (orange dot).
 * Each item: patient label + followup type + D+N days overdue/due.
 * Tap → navigate to the note.
 * Empty state: "오늘은 확인할 것이 없어요"
 *
 * PHI guard: renders patientLabel as-is (already validated on write).
 * DisclaimerFooter is on the parent screen — not repeated here.
 *
 * Area 2 — FU01.
 */

import { useRouter } from 'expo-router';
import { Bell, Check, ChevronRight } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import { t } from '@/i18n/strings';
import {
  FOLLOWUP_TYPE_LABELS,
  useFollowupStore,
  type FollowupNote,
} from '@/stores/followup';
import { useSettingsStore } from '@/stores/settings';
import type { Lang } from '@/stores/settings';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function daysDiff(isoDate: string): number {
  const today = new Date(todayIso());
  const due = new Date(isoDate);
  return Math.round((today.getTime() - due.getTime()) / 86400000);
}

// ---------------------------------------------------------------------------
// Single item row
// ---------------------------------------------------------------------------

function FollowupRow({
  item,
  onPress,
  lang,
}: {
  item: FollowupNote;
  onPress: () => void;
  lang: Lang;
}) {
  const today = todayIso();
  const isOverdue = item.followupDueAt < today;
  const diff = daysDiff(item.followupDueAt);
  const typeLabel = FOLLOWUP_TYPE_LABELS[item.followupType];

  const statusLabel = isOverdue
    ? t(lang, 'followup.overdueDays').replace('{days}', String(diff))
    : t(lang, 'followup.dueToday');
  const a11yLabel = t(lang, 'followup.a11y.row')
    .replace('{patient}', item.patientLabel)
    .replace('{type}', typeLabel)
    .replace('{status}', statusLabel);

  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center px-4 py-3 active:bg-bg-secondary border-b border-bg-tertiary last:border-0"
      accessibilityRole="button"
      accessibilityLabel={a11yLabel}
    >
      {/* Dot indicator */}
      <View
        className={`w-2 h-2 rounded-full mr-3 flex-shrink-0 ${
          isOverdue ? 'bg-red-500' : 'bg-orange-400'
        }`}
      />

      <View className="flex-1 mr-2">
        <Text className="text-fg-primary text-sm font-semibold" numberOfLines={1}>
          {item.patientLabel}
        </Text>
        <Text className="text-fg-tertiary text-xs mt-0.5">
          {typeLabel} · {isOverdue ? `D+${diff}` : t(lang, 'followup.dueToday')}
        </Text>
      </View>

      <ChevronRight size={14} color="#8B95A1" strokeWidth={2.2} />
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Widget
// ---------------------------------------------------------------------------

export function FollowupWidget() {
  const lang = useSettingsStore((s) => s.lang);
  const router = useRouter();
  const getPendingToday = useFollowupStore((s) => s.getPendingToday);
  const getOverdue = useFollowupStore((s) => s.getOverdue);

  const overdue = getOverdue();
  const today = getPendingToday();
  const combined: FollowupNote[] = [...overdue, ...today];
  const count = combined.length;

  return (
    <View className="mx-5 mb-5">
      <View className="flex-row items-center mb-3">
        <Bell size={14} color="#059669" strokeWidth={2.4} />
        <Text className="text-fg-primary text-sm font-extrabold ml-2">
          {t(lang, 'followup.header')}
          {count > 0 ? (
            <Text className="text-accent-600"> ({count})</Text>
          ) : null}
        </Text>
        <View className="flex-1" />
        {count > 0 ? (
          <Pressable
            onPress={() => router.push('/notes/followups' as never)}
            className="active:opacity-60"
            accessibilityRole="button"
            accessibilityLabel={t(lang, 'followup.a11y.viewAll')}
          >
            <Text className="text-accent-600 text-xs font-bold">{t(lang, 'followup.viewAll')}</Text>
          </Pressable>
        ) : null}
      </View>

      <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
        {count === 0 ? (
          <View className="flex-row items-center px-4 py-4">
            <Check size={16} color="#059669" strokeWidth={2.4} />
            <Text className="text-fg-secondary text-sm ml-2">
              {t(lang, 'followup.empty')}
            </Text>
          </View>
        ) : (
          combined.slice(0, 3).map((item) => (
            <FollowupRow
              key={item.noteId}
              item={item}
              lang={lang}
              onPress={() => router.push(`/notes/${item.noteId}` as never)}
            />
          ))
        )}
        {count > 3 ? (
          <Pressable
            onPress={() => router.push('/notes/followups' as never)}
            className="px-4 py-3 items-center border-t border-bg-tertiary active:bg-bg-secondary"
            accessibilityRole="button"
            accessibilityLabel={t(lang, 'followup.a11y.more').replace(
              '{count}',
              String(count - 3),
            )}
          >
            <Text className="text-accent-600 text-xs font-bold">
              {t(lang, 'followup.more').replace('{count}', String(count - 3))}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
