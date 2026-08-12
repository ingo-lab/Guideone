/**
 * GuidelineCommunitySection — composes CM01 + HP05 entry points.
 *
 * Renders:
 *  1. PointDiscussionPill (from communityThreads store count)
 *  2. List of AdaptationLayerCard (from adaptations store)
 *  3. CTA buttons: "동료 토론 시작" + "원내 적용 메모 작성"
 *
 * When pointKey is null, a guideline-level degrade note is shown.
 * DisclaimerFooter is NOT duplicated here — [id].tsx already has one.
 *
 * Round 334 — Phase 0 UI entry points (CM01 pill + HP05 adaptation panel).
 * F250-clean: no action verbs (처방/권고/시행/투여/prescribe/recommend).
 * Design tokens only — no raw hex, no direct utility colours.
 */

import { MessageCircle, FilePen } from 'lucide-react-native';
import { ICON_COLORS } from '@/theme/iconColors';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { AdaptationLayerCard } from './AdaptationLayerCard';
import { PointDiscussionPill } from './PointDiscussionPill';
import { useSettingsStore } from '@/stores/settings';
import { useCommunityThreadsStore } from '@/stores/communityThreads';
import { useAdaptationsStore } from '@/stores/adaptations';
import { t } from '@/i18n/strings';

export interface GuidelineCommunitySectionProps {
  guidelineId: string;
  pointKey?: string | null;
  deepLink?: string;
  societyLabel?: string;
}

export function GuidelineCommunitySection({
  guidelineId,
  pointKey,
  deepLink,
  societyLabel,
}: GuidelineCommunitySectionProps) {
  const router = useRouter();
  const lang = useSettingsStore((s) => s.lang);

  const threadCount = useCommunityThreadsStore((s) =>
    s.countForPoint(guidelineId, pointKey ?? null),
  );
  const adaptations = useAdaptationsStore((s) =>
    s.listForPoint(guidelineId, pointKey ?? null),
  );

  function handleThreadPress() {
    // Navigate to the community thread list for this anchor.
    // Falls back to community tab if the point-anchored route is not yet wired.
    try {
      router.push({
        pathname: '/(tabs)/community',
        params: { guidelineId, pointKey: pointKey ?? '' },
      } as never);
    } catch {
      router.push('/(tabs)/community' as never);
    }
  }

  function handleStartDiscussion() {
    try {
      router.push({
        pathname: '/(tabs)/community/compose',
        params: { category: 'note', guidelineId, pointKey: pointKey ?? '' },
      } as never);
    } catch {
      router.push('/(tabs)/community/compose' as never);
    }
  }

  function handleWriteAdaptation() {
    try {
      router.push({
        pathname: '/(tabs)/community/compose',
        params: { category: 'note', guidelineId, pointKey: pointKey ?? '', type: 'adaptation' },
      } as never);
    } catch {
      router.push('/(tabs)/community/compose' as never);
    }
  }

  function handleOpenOfficial(link?: string) {
    if (!link) return;
    // Delegate to linking — actual expo-linking call happens in parent if needed.
    // For Phase 0 no-op here; parent can pass onOpenOfficial override.
  }

  return (
    <View>
      {/* Guideline-level degrade notice when pointKey is null */}
      {pointKey == null ? (
        <Text className="text-fg-tertiary text-2xs leading-4 mb-2">
          {t(lang, 'cm.point.guidelineLevel')}
        </Text>
      ) : null}

      {/* CM01 — Point discussion pill */}
      {threadCount > 0 ? (
        <View className="mb-3">
          <PointDiscussionPill
            guidelineId={guidelineId}
            pointKey={pointKey}
            count={threadCount}
            onPress={handleThreadPress}
          />
        </View>
      ) : null}

      {/* HP05 — Adaptation cards */}
      {adaptations.length > 0 ? (
        <View className="mb-3">
          {adaptations.map((adaptation) => (
            <AdaptationLayerCard
              key={adaptation.id}
              adaptation={adaptation}
              onOpenOfficial={
                adaptation.baseRef?.deepLink
                  ? () => handleOpenOfficial(adaptation.baseRef?.deepLink)
                  : deepLink
                    ? () => handleOpenOfficial(deepLink)
                    : undefined
              }
            />
          ))}
        </View>
      ) : null}

      {/* CTA row */}
      <View className="flex-row gap-2 flex-wrap mt-1">
        {/* "동료 토론 시작" */}
        <Pressable
          onPress={handleStartDiscussion}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={t(lang, 'cm.point.cta.start')}
          className="flex-row items-center gap-1.5 bg-bg-secondary border border-border rounded-xl px-3 py-2 active:opacity-60"
        >
          <MessageCircle size={13} color={ICON_COLORS.muted} strokeWidth={2.2} />
          <Text className="text-fg-secondary text-xs font-semibold">
            {t(lang, 'cm.point.cta.start')}
          </Text>
        </Pressable>

        {/* "원내 적용 메모 작성" */}
        <Pressable
          onPress={handleWriteAdaptation}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={t(lang, 'hp.adapt.cta.write')}
          className="flex-row items-center gap-1.5 bg-bg-secondary border border-border rounded-xl px-3 py-2 active:opacity-60"
        >
          <FilePen size={13} color={ICON_COLORS.muted} strokeWidth={2.2} />
          <Text className="text-fg-secondary text-xs font-semibold">
            {t(lang, 'hp.adapt.cta.write')}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
