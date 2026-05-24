/**
 * PersonalLibraryLinkRow — molecule for guideline detail screens (F011)
 *
 * Round 191 — shows "내 PDF 열기" if a local copy is linked to the
 * given guidelineId, otherwise "내 PDF 연결".
 *
 * Hidden when personalLibraryEnabled feature flag is off (default on).
 *
 * F250 — no action verbs.
 * F120 — not a standalone clinical screen; DisclaimerFooter is the
 *         responsibility of the parent screen.
 */

import { useRouter } from 'expo-router';
import { FileText, Link } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import { useLibraryStore } from '@/features/personalLibrary/store';
import { t } from '@/i18n/strings';
import { useSettingsStore } from '@/stores/settings';

export interface PersonalLibraryLinkRowProps {
  /** The catalog guideline id (e.g. "C01") */
  guidelineId: string;
}

/**
 * PersonalLibraryLinkRow
 *
 * - If a LibraryEntry exists for this guidelineId: "내 PDF 열기" → /library/{entryId}
 * - Otherwise: "내 PDF 연결" → /library/add?guidelineId={guidelineId}
 */
export function PersonalLibraryLinkRow({ guidelineId }: PersonalLibraryLinkRowProps) {
  const router = useRouter();
  const lang = useSettingsStore((s) => s.lang);

  // Feature flag: read from settings. Defaults to true if the key is absent.
  // Cast via unknown required since personalLibraryEnabled is not yet in SettingsState type.
  const personalLibraryEnabled = useSettingsStore(
    (s) =>
      (s as unknown as Record<string, unknown>).personalLibraryEnabled !== false,
  );

  const entry = useLibraryStore((s) => s.findByGuidelineId(guidelineId));

  if (!personalLibraryEnabled) return null;

  if (entry) {
    return (
      <Pressable
        onPress={() => router.push(`/library/${entry.id}` as never)}
        accessibilityRole="button"
        accessibilityLabel={t(lang, 'library.linkRow.openPdf')}
        className="flex-row items-center gap-3 px-4 py-3 bg-accent-50 dark:bg-accent-900/20 rounded-2xl border border-accent-100 dark:border-accent-800 active:opacity-80"
      >
        <View className="w-9 h-9 rounded-xl bg-accent-500 items-center justify-center">
          <FileText size={18} color="#fff" strokeWidth={2.2} />
        </View>
        <View className="flex-1">
          <Text className="text-accent-700 dark:text-accent-300 text-sm font-extrabold">
            {t(lang, 'library.linkRow.openPdf')}
          </Text>
          <Text
            className="text-accent-500 dark:text-accent-400 text-xs mt-0.5"
            numberOfLines={1}
          >
            {entry.filename}
          </Text>
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={() =>
        router.push(`/library/add?guidelineId=${guidelineId}` as never)
      }
      accessibilityRole="button"
      accessibilityLabel={t(lang, 'library.linkRow.addPdf')}
      className="flex-row items-center gap-3 px-4 py-3 bg-bg-secondary dark:bg-bg-d-secondary rounded-2xl border border-bg-tertiary dark:border-bg-d-tertiary active:opacity-80"
    >
      <View className="w-9 h-9 rounded-xl bg-bg-tertiary dark:bg-bg-d-tertiary items-center justify-center">
        <Link size={18} color="#8B95A1" strokeWidth={2.2} />
      </View>
      <View className="flex-1">
        <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm font-semibold">
          {t(lang, 'library.linkRow.addPdf')}
        </Text>
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-0.5">
          학회 PDF 다운로드 후 연결
        </Text>
      </View>
    </Pressable>
  );
}
