/**
 * Round 114 — Rounds Mode: QuickGuidelineLookup molecule
 *
 * Given a patient's diagnosis, surfaces top-3 relevant guidelines.
 * Copyright guard: only metadata + society deep link. Zero body content.
 *
 * Renders as an inline expandable section (Phase 0).
 * Phase 1: full bottom-sheet with gesture-driven expansion.
 *
 * F250 compliant — card labels use "참조/확인/점검" only.
 * F350 ESLint: DisclaimerFooter handled by parent screen.
 */

import * as Haptics from 'expo-haptics';
import * as WebBrowser from 'expo-web-browser';
import { ExternalLink, Search } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { Pressable, Text, View, Alert } from 'react-native';

import {
  getGuidelinesForDiagnosis,
  type GuidelineMeta,
} from '@/features/rounds/diagnosisGuidelineMap';
import { useRoundsStore } from '@/features/rounds/store';
import { t } from '@/i18n/strings';
import type { Lang } from '@/stores/settings';
import { useSettingsStore } from '@/stores/settings';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface QuickGuidelineLookupProps {
  diagnosis: string;
  patientId: string;
  onSearchPress?: () => void;
  maxResults?: number;
}

// ---------------------------------------------------------------------------
// Guideline card
// ---------------------------------------------------------------------------

interface GuidelineCardProps {
  meta: GuidelineMeta;
  onPress: (meta: GuidelineMeta) => void;
  lang: Lang;
}

function GuidelineCard({ meta, onPress, lang }: GuidelineCardProps) {
  async function handlePress() {
    try { await Haptics.selectionAsync(); } catch {}
    onPress(meta);
  }

  return (
    <Pressable
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={t(lang, 'quicklookup.a11yCard')
        .replace('{name}', meta.nameKo)
        .replace('{year}', String(meta.year))
        .replace('{society}', meta.society)}
      className="flex-row items-start px-4 py-3 bg-token-surface-elevated dark:bg-bg-d-secondary rounded-xl mb-2 active:bg-bg-secondary dark:active:bg-bg-d-tertiary border border-token-border dark:border-bg-d-tertiary"
    >
      {/* Score calc indicator */}
      {meta.isScoreCalc ? (
        <View className="w-8 h-8 rounded-lg bg-violet-100 dark:bg-violet-900/30 items-center justify-center mr-3 mt-0.5 shrink-0">
          <Text className="text-violet-600 dark:text-violet-300 text-base">≡</Text>
        </View>
      ) : (
        <View className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 items-center justify-center mr-3 mt-0.5 shrink-0">
          <Text className="text-emerald-600 dark:text-emerald-300 text-xs font-bold">KR</Text>
        </View>
      )}

      {/* Content */}
      <View className="flex-1">
        <Text
          className="text-sm font-semibold text-fg-primary dark:text-fg-d-primary leading-5"
          numberOfLines={2}
          allowFontScaling
        >
          {meta.nameKo}
        </Text>
        <Text className="text-xs text-fg-secondary dark:text-fg-d-secondary mt-0.5">
          {meta.society} · {meta.year}
        </Text>
        {meta.sectionHint ? (
          <Text className="text-xs text-fg-tertiary dark:text-fg-d-tertiary mt-0.5 italic">
            {meta.sectionHint}
          </Text>
        ) : null}
      </View>

      {/* Arrow */}
      <ExternalLink
        size={16}
        color="#9CA3AF"
        strokeWidth={2}
        style={{ marginLeft: 8, marginTop: 2 }}
      />
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export function QuickGuidelineLookup({
  diagnosis,
  patientId,
  onSearchPress,
  maxResults = 3,
}: QuickGuidelineLookupProps) {
  const [expanded, setExpanded] = useState(false);
  const lang = useSettingsStore((s) => s.lang);
  const recordLookup = useRoundsStore((s) => s.recordLookup);

  const guidelines = getGuidelinesForDiagnosis(diagnosis, maxResults);
  const hasDiagnosis = diagnosis.trim().length > 0;
  const hasGuidelines = guidelines.length > 0;

  const handleGuidelinePress = useCallback(
    async (meta: GuidelineMeta) => {
      const startMs = Date.now();
      // Record lookup event
      recordLookup(patientId, {
        patientId,
        timestamp: Date.now(),
        query: diagnosis,
        guidelineId: meta.id,
        guidelineNameKo: meta.nameKo,
        url: meta.url,
        tookMs: Date.now() - startMs,
      });

      if (meta.isScoreCalc && meta.calcRoute) {
        // Internal route — handled by router in parent screen
        Alert.alert(
          t(lang, 'quicklookup.scoreCalcTitle'),
          t(lang, 'quicklookup.scoreCalcBody').replace('{name}', meta.nameKo),
          [{ text: t(lang, 'common.ok') }],
        );
        return;
      }

      // Open society deep link in in-app browser
      try {
        await WebBrowser.openBrowserAsync(meta.url, {
          presentationStyle: WebBrowser.WebBrowserPresentationStyle.PAGE_SHEET,
        });
      } catch {
        Alert.alert(
          t(lang, 'quicklookup.errorTitle'),
          t(lang, 'quicklookup.errorOpenSite'),
          [{ text: t(lang, 'common.ok') }],
        );
      }
    },
    [diagnosis, lang, patientId, recordLookup],
  );

  if (!hasDiagnosis) {
    return (
      <View className="px-4 py-3">
        <Text className="text-sm text-fg-tertiary dark:text-fg-d-tertiary text-center">
          {t(lang, 'quicklookup.prompt')}
        </Text>
      </View>
    );
  }

  return (
    <View>
      {/* Header row */}
      <Pressable
        onPress={() => setExpanded((p) => !p)}
        accessibilityRole="button"
        accessibilityLabel={
          expanded
            ? t(lang, 'quicklookup.a11yCollapse')
            : t(lang, 'quicklookup.a11yExpand')
        }
        className="flex-row items-center justify-between px-4 py-3 active:bg-bg-secondary dark:active:bg-bg-d-secondary"
      >
        <Text className="text-sm font-semibold text-fg-primary dark:text-fg-d-primary">
          {t(lang, 'quicklookup.header')}
          {hasGuidelines ? ` (${guidelines.length})` : ''}
        </Text>
        <Text className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
          {expanded ? t(lang, 'quicklookup.collapseToggle') : t(lang, 'quicklookup.expandToggle')}
        </Text>
      </Pressable>

      {expanded ? (
        <View className="px-4">
          {hasGuidelines ? (
            <>
              {guidelines.map((meta) => (
                <GuidelineCard
                  key={meta.id}
                  meta={meta}
                  onPress={handleGuidelinePress}
                  lang={lang}
                />
              ))}
              {/* Direct search fallback */}
              {onSearchPress ? (
                <Pressable
                  onPress={onSearchPress}
                  accessibilityRole="button"
                  accessibilityLabel={t(lang, 'quicklookup.a11yDirectSearch')}
                  className="flex-row items-center justify-center py-2 active:opacity-60"
                >
                  <Search size={14} color="#6B7280" strokeWidth={2} />
                  <Text className="ml-1.5 text-xs text-fg-secondary dark:text-fg-d-secondary">
                    {t(lang, 'quicklookup.directSearch')}
                  </Text>
                </Pressable>
              ) : null}
            </>
          ) : (
            <View className="py-4 items-center">
              <Text className="text-sm text-fg-secondary dark:text-fg-d-secondary text-center">
                {t(lang, 'quicklookup.empty')}
              </Text>
              {onSearchPress ? (
                <Pressable
                  onPress={onSearchPress}
                  accessibilityRole="button"
                  accessibilityLabel={t(lang, 'quicklookup.a11yDirectSearch')}
                  className="mt-2 active:opacity-60"
                >
                  <Text className="text-sm text-emerald-600 dark:text-emerald-400 font-medium">
                    {t(lang, 'quicklookup.directSearchArrow')}
                  </Text>
                </Pressable>
              ) : null}
            </View>
          )}
        </View>
      ) : null}
    </View>
  );
}
