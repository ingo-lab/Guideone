/**
 * Personal Library — List screen (F011)
 *
 * Round 191 — shows all imported PDFs grouped by specialty_ko.
 *
 * F120: DisclaimerFooter (clinical screen).
 * F250: no action verbs.
 * Copyright safety: PDFs are local; no backend calls.
 *
 * States handled: loading (hydration), empty, grouped list.
 */

import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  FileText,
  Library,
} from 'lucide-react-native';
import { useCallback, useMemo } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useLibraryStore } from '@/features/personalLibrary/store';
import { deletePdf, formatFileSize } from '@/features/personalLibrary/storage';
import type { LibraryEntry } from '@/features/personalLibrary/types';
import { t } from '@/i18n/strings';
import { useSettingsStore } from '@/stores/settings';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function matchBadgeLabel(confidence: LibraryEntry['matchConfidence'] | null): string {
  if (!confidence) return '미연결';
  const map: Record<string, string> = {
    exact: '자동 매칭',
    fuzzy: '유사 매칭',
    manual: '직접 선택',
  };
  return map[confidence] ?? '미연결';
}

function matchBadgeColor(confidence: LibraryEntry['matchConfidence'] | null): string {
  if (!confidence) return '#8B95A1';
  if (confidence === 'exact') return '#0F7575';
  if (confidence === 'fuzzy') return '#B45309';
  return '#7C3AED';
}

// ---------------------------------------------------------------------------
// Entry row
// ---------------------------------------------------------------------------

interface EntryRowProps {
  entry: LibraryEntry;
  isLast: boolean;
  onPress: () => void;
  onRemove: () => void;
}

function EntryRow({ entry, isLast, onPress, onRemove }: EntryRowProps) {
  const badgeLabel = matchBadgeLabel(entry.guidelineId ? entry.matchConfidence : null);
  const badgeColor = matchBadgeColor(entry.guidelineId ? entry.matchConfidence : null);

  return (
    <Pressable
      onPress={onPress}
      onLongPress={() => {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        Alert.alert(
          entry.filename,
          formatFileSize(entry.fileSize),
          [
            { text: '취소', style: 'cancel' },
            {
              text: '라이브러리에서 제거',
              style: 'destructive',
              onPress: onRemove,
            },
          ],
        );
      }}
      accessibilityRole="button"
      accessibilityLabel={`${entry.filename}, ${formatFileSize(entry.fileSize)}`}
      className={`px-4 py-3.5 flex-row items-center active:bg-bg-secondary dark:active:bg-bg-d-elevated ${
        !isLast ? 'border-b border-bg-tertiary dark:border-bg-d-tertiary' : ''
      }`}
    >
      <View className="w-10 h-10 rounded-xl bg-accent-50 items-center justify-center mr-3">
        <FileText size={20} color="#0F7575" strokeWidth={2} />
      </View>

      <View className="flex-1 min-w-0">
        <Text
          className="text-fg-primary dark:text-fg-d-primary text-sm font-semibold"
          numberOfLines={2}
        >
          {entry.filename.replace(/\.pdf$/i, '')}
        </Text>
        <View className="flex-row items-center mt-0.5 gap-2 flex-wrap">
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs">
            {formatFileSize(entry.fileSize)}
          </Text>
          <View
            style={{
              backgroundColor: `${badgeColor}20`,
              borderRadius: 4,
              paddingHorizontal: 5,
              paddingVertical: 1,
            }}
          >
            <Text style={{ color: badgeColor, fontSize: 10, fontWeight: '700' }}>
              {badgeLabel}
            </Text>
          </View>
        </View>
      </View>

      <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Screen
// ---------------------------------------------------------------------------

export default function LibraryIndexScreen() {
  const router = useRouter();
  const lang = useSettingsStore((s) => s.lang);
  const entries = useLibraryStore((s) => s.entries);
  const hasHydrated = useLibraryStore((s) => s._hasHydrated);
  const removeEntry = useLibraryStore((s) => s.removeEntry);

  const grouped = useMemo(() => {
    const map = new Map<string, LibraryEntry[]>();
    for (const entry of entries) {
      const key = entry.guidelineId ? '연결된 가이드라인' : '미연결 파일';
      const list = map.get(key) ?? [];
      list.push(entry);
      map.set(key, list);
    }
    return map;
  }, [entries]);

  const handleRemove = useCallback(
    (entry: LibraryEntry) => {
      Alert.alert(
        t(lang, 'library.viewer.removeConfirmTitle'),
        t(lang, 'library.viewer.removeConfirmBody'),
        [
          { text: '취소', style: 'cancel' },
          {
            text: '제거',
            style: 'destructive',
            onPress: async () => {
              await deletePdf(entry.localUri);
              removeEntry(entry.id);
            },
          },
        ],
      );
    },
    [lang, removeEntry],
  );

  const isEmpty = entries.length === 0;

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <SafeAreaView edges={['top']} className="flex-1">
        {/* Header */}
        <View className="flex-row items-center px-2 pt-1 pb-3">
          <Pressable
            onPress={() => router.back()}
            className="p-3 active:opacity-60"
            accessibilityRole="button"
            accessibilityLabel="뒤로 가기"
          >
            <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
          </Pressable>
          <View className="flex-1">
            <Text className="text-fg-primary dark:text-fg-d-primary text-xl font-extrabold tracking-tight">
              {t(lang, 'library.title')}
            </Text>
            {entries.length > 0 ? (
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-0.5">
                {t(lang, 'library.entryCount').replace('{count}', String(entries.length))}
              </Text>
            ) : null}
          </View>
          <Library size={22} color="#0F7575" strokeWidth={2} />
        </View>

        {/* Loading skeleton */}
        {!hasHydrated ? (
          <View className="flex-1 items-center justify-center">
            <Text className="text-fg-tertiary text-sm">불러오는 중…</Text>
          </View>
        ) : isEmpty ? (
          /* Empty state */
          <View className="flex-1 items-center justify-center px-8">
            <View className="w-16 h-16 rounded-3xl bg-accent-50 items-center justify-center mb-5">
              <BookOpen size={28} color="#0F7575" strokeWidth={2} />
            </View>
            <Text className="text-fg-primary dark:text-fg-d-primary text-xl font-extrabold text-center tracking-tight">
              {t(lang, 'library.emptyTitle')}
            </Text>
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-3 text-center leading-6">
              {t(lang, 'library.emptyBody')}
            </Text>
          </View>
        ) : (
          /* Grouped list */
          <ScrollView
            contentContainerClassName="pb-32 px-5"
            showsVerticalScrollIndicator={false}
          >
            {Array.from(grouped.entries()).map(([group, groupEntries]) => (
              <View key={group} className="mt-6">
                <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2 px-1">
                  {group} ({groupEntries.length})
                </Text>
                <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm">
                  {groupEntries.map((entry, idx) => (
                    <EntryRow
                      key={entry.id}
                      entry={entry}
                      isLast={idx === groupEntries.length - 1}
                      onPress={() => router.push(`/library/${entry.id}` as never)}
                      onRemove={() => handleRemove(entry)}
                    />
                  ))}
                </View>
              </View>
            ))}
          </ScrollView>
        )}

        {/* FAB — add PDF */}
        <Pressable
          onPress={() => router.push('/library/add' as never)}
          accessibilityRole="button"
          accessibilityLabel={t(lang, 'library.addFab')}
          style={{
            position: 'absolute',
            right: 24,
            bottom: 80,
            backgroundColor: '#0F7575',
            borderRadius: 28,
            paddingHorizontal: 20,
            paddingVertical: 14,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.2,
            shadowRadius: 8,
            elevation: 6,
          }}
          className="active:opacity-80"
        >
          <FileText size={18} color="#fff" strokeWidth={2.4} />
          <Text style={{ color: '#fff', fontSize: 14, fontWeight: '800' }}>
            {t(lang, 'library.addFab')}
          </Text>
        </Pressable>
      </SafeAreaView>

      {/* F120: DisclaimerFooter */}
      <DisclaimerFooter lang={lang} />
    </View>
  );
}
