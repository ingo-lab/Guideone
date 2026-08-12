/**
 * GuidelineCommunitySection — composes CM01 + HP05 entry points.
 *
 * Renders:
 *  1. PointDiscussionPill (from communityThreads store count)
 *  2. List of AdaptationLayerCard (from adaptations store)
 *  3. AuthorBadge for the current user (when authenticated)
 *  4. CTA buttons: "동료 토론 시작" + "원내 적용 메모 작성"
 *
 * CM02 (Round 335) — License gate integration:
 *   - Visitor: CTAs visible but press → Alert + redirect to /profile/license
 *   - Student: discussion CTA works; adaptation CTA gated (physician required)
 *   - Physician: both CTAs fully active
 *
 * When pointKey is null, a guideline-level degrade note is shown.
 * DisclaimerFooter is NOT duplicated here — [id].tsx already has one.
 *
 * F250-clean: no action verbs (처방/권고/시행/투여/prescribe/recommend).
 * Design tokens only — no raw hex, no direct utility colours.
 */

import { useMemo } from 'react';
import { MessageCircle, FilePen } from 'lucide-react-native';
import { ICON_COLORS } from '@/theme/iconColors';
import { Alert, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { AdaptationLayerCard } from './AdaptationLayerCard';
import { PointDiscussionPill } from './PointDiscussionPill';
import { AuthorBadge } from './AuthorBadge';
import { useSettingsStore } from '@/stores/settings';
import { useCommunityThreadsStore } from '@/stores/communityThreads';
import { useAdaptationsStore } from '@/stores/adaptations';
import { useAuthStore } from '@/stores/auth';
import { useLicenseGate } from '@/lib/useLicenseGate';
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
  const user = useAuthStore((s) => s.user);

  // Select stable store slices — NEVER select freshly-allocated arrays from
  // helper methods (listForPoint returns a new [] each call → infinite re-render).
  const threadsMap = useCommunityThreadsStore((s) => s.threads);
  const adaptationsMap = useAdaptationsStore((s) => s.adaptations);

  const threadCount = useMemo(() => {
    return Object.values(threadsMap).filter((th) => {
      if (th.status !== 'published') return false;
      if (th.guidelineId !== guidelineId) return false;
      if (pointKey == null) return th.pointKey == null || th.pointKey === '';
      return th.pointKey === pointKey;
    }).length;
  }, [threadsMap, guidelineId, pointKey]);

  const adaptations = useMemo(() => {
    return Object.values(adaptationsMap).filter((a) => {
      if (a.status !== 'published') return false;
      if (a.baseGuidelineId !== guidelineId) return false;
      if (pointKey == null) return !a.pointKey;
      return a.pointKey === pointKey;
    });
  }, [adaptationsMap, guidelineId, pointKey]);

  // CM02 — license gates
  const { hasAccess: canDiscuss, upgradeUrl } = useLicenseGate('student');
  const { hasAccess: canAdapt } = useLicenseGate('physician');

  // ── Alert helper ─────────────────────────────────────────────────────────
  function showGateAlert(message: string) {
    Alert.alert(t(lang, 'cm.gate.title'), message, [
      {
        text: t(lang, 'cm.gate.action'),
        onPress: () => router.push(upgradeUrl as never),
      },
      { text: '취소', style: 'cancel' },
    ]);
  }

  // ── Thread navigation ─────────────────────────────────────────────────────
  function handleThreadPress() {
    try {
      router.push({
        pathname: '/(tabs)/community',
        params: { guidelineId, pointKey: pointKey ?? '' },
      } as never);
    } catch {
      router.push('/(tabs)/community' as never);
    }
  }

  // ── CTA handlers with license gates ──────────────────────────────────────

  function handleStartDiscussion() {
    if (!canDiscuss) {
      showGateAlert(t(lang, 'cm.gate.studentRequired'));
      return;
    }
    try {
      router.push({
        pathname: '/(tabs)/community/compose',
        params: {
          guidelineId,
          pointKey: pointKey ?? '',
          type: 'thread',
          kind: 'discussion',
        },
      } as never);
    } catch {
      router.push('/(tabs)/community/compose' as never);
    }
  }

  function handleWriteAdaptation() {
    if (!canAdapt) {
      showGateAlert(t(lang, 'cm.gate.physicianRequired'));
      return;
    }
    try {
      router.push({
        pathname: '/(tabs)/community/compose',
        params: { guidelineId, pointKey: pointKey ?? '', type: 'adaptation' },
      } as never);
    } catch {
      router.push('/(tabs)/community/compose' as never);
    }
  }

  function handleWriteCaveat() {
    try {
      router.push({
        pathname: '/(tabs)/community/compose',
        params: {
          guidelineId,
          pointKey: pointKey ?? '',
          type: 'thread',
          kind: 'caveat',
        },
      } as never);
    } catch {
      router.push('/(tabs)/community/compose' as never);
    }
  }

  function handleOpenOfficial(link?: string) {
    if (!link) return;
  }

  // ── AuthorBadge props for current user ───────────────────────────────────
  const showBadge = canDiscuss && user != null;
  const isVerified =
    user?.licenseStatus === 'approved' &&
    (user.licenseExpiresAt == null || user.licenseExpiresAt > Date.now());
  const isPending = user?.licenseStatus === 'pending';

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

      {/* CM02 — AuthorBadge for current user (authenticated only) */}
      {showBadge ? (
        <View className="mb-2">
          <AuthorBadge
            identityMode="handle"
            verified={isVerified}
            pending={isPending}
            segment={user.segment ?? null}
            specialtyLabel={user.specialty ?? null}
            handle={user.displayName}
          />
        </View>
      ) : null}

      {/* CTA row — CTAs remain VISIBLE for all tiers; gate runs on press */}
      <View className="flex-row gap-2 flex-wrap mt-1">
        {/* "동료 토론 시작" — gated: student+ */}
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

        {/* "원내 적용 메모 작성" — gated: physician+ */}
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

        {/* "맥락 단서" — caveat compose (physician gate happens inside compose) */}
        <Pressable
          onPress={handleWriteCaveat}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={t(lang, 'cm.compose.cta.caveat')}
          className="flex-row items-center gap-1.5 bg-bg-secondary border border-border rounded-xl px-3 py-2 active:opacity-60"
        >
          <MessageCircle size={13} color={ICON_COLORS.muted} strokeWidth={2.2} />
          <Text className="text-fg-secondary text-xs font-semibold">
            {t(lang, 'cm.compose.cta.caveat')}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
