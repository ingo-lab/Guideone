/**
 * AdaptationLayerCard — HP05 adaptation panel + HP08-lite divergence banner.
 *
 * Renders a single HospitalAdaptation in a subordinate gray surface below
 * the society layer (ARCHITECTURE_COMMUNITY_HOSPITAL §6 rendering order).
 * Never replaces or outranks society content.
 *
 * Banner copy from §6.2 — informational only, F250-clean.
 * Design tokens only — no raw hex, no direct utility colours.
 *
 * Round 334 — Phase 0 UI entry point.
 */

import { ExternalLink } from 'lucide-react-native';
import { ICON_COLORS } from '@/theme/iconColors';
import { Pressable, Text, View } from 'react-native';

import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { useSettingsStore } from '@/stores/settings';
import { t } from '@/i18n/strings';
import type { HospitalAdaptation, DivergenceKind } from '@/features/communityHospital/types';

export interface AdaptationLayerCardProps {
  adaptation: HospitalAdaptation;
  onOpenOfficial?: () => void;
}

// Staleness thresholds in days
const STALE_180_MS = 180 * 24 * 60 * 60 * 1000;
const STALE_90_MS = 90 * 24 * 60 * 60 * 1000;

function getStalenessLevel(lastVerifiedAt?: string | null): 'stale180' | 'stale90' | null {
  if (!lastVerifiedAt) return null;
  const elapsed = Date.now() - new Date(lastVerifiedAt).getTime();
  if (elapsed > STALE_180_MS) return 'stale180';
  if (elapsed > STALE_90_MS) return 'stale90';
  return null;
}

function getDivergenceKey(divergence: DivergenceKind) {
  switch (divergence) {
    case 'narrower':
    case 'broader':
      return divergence; // both map to same banner copy
    default:
      return divergence;
  }
}

/** Badge background for staleness level. */
function stalenessStyle(level: 'stale90' | 'stale180') {
  return level === 'stale180'
    ? 'bg-red-50 border border-red-200'
    : 'bg-amber-50 border border-amber-200';
}

function stalenessBadgeTextClass(level: 'stale90' | 'stale180') {
  return level === 'stale180' ? 'text-red-700' : 'text-amber-700';
}

export function AdaptationLayerCard({ adaptation, onOpenOfficial }: AdaptationLayerCardProps) {
  const lang = useSettingsStore((s) => s.lang);

  const divKey = getDivergenceKey(adaptation.divergence);
  const badgeKey = `hp.adapt.badge.${divKey}` as const;
  const bannerKey = `hp.adapt.banner.${divKey}` as const;
  const badge = t(lang, badgeKey);
  const banner = t(lang, bannerKey);

  const staleLevel = getStalenessLevel(adaptation.lastVerifiedAt);

  const versionLabel = t(lang, 'hp.adapt.version').replace(
    '{version}',
    String(adaptation.version),
  );

  // Show a maximum of 200 characters of bodyMd as an excerpt
  const bodyExcerpt =
    adaptation.bodyMd.length > 200
      ? adaptation.bodyMd.slice(0, 200) + '…'
      : adaptation.bodyMd;

  return (
    <View
      className="bg-bg-secondary border border-border rounded-2xl overflow-hidden mt-2"
      accessibilityRole="none"
    >
      {/* Header */}
      <View className="px-4 pt-3 pb-2">
        <Eyebrow>{t(lang, 'hp.adapt.eyebrow')}</Eyebrow>

        {/* Divergence badge */}
        <View className="flex-row items-center gap-2 flex-wrap mb-2">
          <View className="bg-bg-tertiary border border-border rounded-md px-2 py-0.5">
            <Text className="text-fg-tertiary text-2xs font-extrabold">{badge}</Text>
          </View>
          <Text className="text-fg-tertiary text-2xs">{versionLabel}</Text>
          {adaptation.departmentCode ? (
            <Text className="text-fg-tertiary text-2xs">{adaptation.departmentCode}</Text>
          ) : null}
        </View>

        {/* Staleness badge */}
        {staleLevel ? (
          <View className={`flex-row items-center px-2 py-0.5 rounded-md self-start mb-2 ${stalenessStyle(staleLevel)}`}>
            <Text className={`text-2xs font-extrabold ${stalenessBadgeTextClass(staleLevel)}`}>
              {t(lang, `hp.adapt.badge.${staleLevel}`)}
            </Text>
          </View>
        ) : null}
      </View>

      {/* Title + body excerpt */}
      <View className="px-4 pb-3">
        <Text className="text-fg-primary text-sm font-semibold leading-5 mb-1.5">
          {adaptation.title}
        </Text>
        <Text className="text-fg-secondary text-xs leading-5" numberOfLines={4}>
          {bodyExcerpt}
        </Text>
      </View>

      {/* Divergence banner */}
      <View className="px-4 py-2.5 border-t border-border bg-bg-tertiary">
        <Text className="text-fg-tertiary text-2xs leading-4">{banner}</Text>
        {staleLevel ? (
          <Text className={`text-2xs leading-4 mt-1 ${stalenessBadgeTextClass(staleLevel)}`}>
            {t(lang, `hp.adapt.banner.${staleLevel}`)}
          </Text>
        ) : null}
      </View>

      {/* Open official link CTA */}
      {onOpenOfficial ? (
        <Pressable
          onPress={onOpenOfficial}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={t(lang, 'hp.adapt.openOfficial')}
          className="flex-row items-center gap-1.5 px-4 py-2.5 border-t border-border active:opacity-60"
        >
          <ExternalLink size={13} color={ICON_COLORS.muted} strokeWidth={2.2} />
          <Text className="text-fg-secondary text-xs font-semibold">
            {t(lang, 'hp.adapt.openOfficial')}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}
