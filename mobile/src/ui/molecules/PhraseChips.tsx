/**
 * Round 114 — Rounds Mode: PhraseChips molecule
 *
 * Pre-curated SaMD-safe phrase chips for memo input.
 * ALL phrases are noun/adjective form — NO action verbs (권고/시행/처방/투여/진단).
 * Tapping a chip appends the phrase to the parent text field.
 *
 * F250 enforced at code level: SAFE_PHRASES must pass F350 ESLint check.
 * A11Y: each chip is accessibilityRole="button".
 */

import * as Haptics from 'expo-haptics';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { t } from '@/i18n/strings';
import { useSettingsStore } from '@/stores/settings';

// ---------------------------------------------------------------------------
// Safe phrase library
// F250 guard: every phrase is noun/adjective. No 권고/시행/처방/투여/진단.
// ---------------------------------------------------------------------------

export const SAFE_PHRASES: readonly string[] = [
  '안정',
  '호전',
  '악화',
  'CRP 감소',
  'CRP 증가',
  'WBC 감소',
  'WBC 증가',
  'Afebrile',
  'IV→PO 검토 필요',
  '영상 대기 중',
  '퇴원 계획 검토',
  '협진 검토',
  'Lab 결과 대기',
  'Mental 안정',
  'I/O 균형',
  'Vital sign 안정',
  'O2 보조 중',
  '자발호흡 회복',
] as const;

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface PhraseChipsProps {
  /** Called when a chip is tapped. Parent appends to input. */
  onPhraseSelect: (phrase: string) => void;
  /** Optionally limit which phrases are shown. */
  phrases?: readonly string[];
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function PhraseChips({
  onPhraseSelect,
  phrases = SAFE_PHRASES,
}: PhraseChipsProps) {
  const lang = useSettingsStore((s) => s.lang);

  async function handleChipPress(phrase: string) {
    try { await Haptics.selectionAsync(); } catch {}
    onPhraseSelect(phrase);
  }

  return (
    <View>
      <Text className="text-xs text-fg-tertiary dark:text-fg-d-tertiary px-4 mb-1.5 font-medium">
        {t(lang, 'phrasechips.header')}
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="px-4 gap-x-2"
        accessibilityLabel={t(lang, 'phrasechips.a11yList')}
      >
        {phrases.map((phrase) => (
          <Pressable
            key={phrase}
            onPress={() => handleChipPress(phrase)}
            accessibilityRole="button"
            accessibilityLabel={t(lang, 'phrasechips.a11yInsert').replace('{phrase}', phrase)}
            className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 px-3 py-1.5 rounded-full active:bg-emerald-100 dark:active:bg-emerald-900/40"
          >
            <Text className="text-emerald-700 dark:text-emerald-300 text-sm font-medium">
              {phrase}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}
