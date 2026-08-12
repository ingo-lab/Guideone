/**
 * AuthorBadge — CM02 verification identity chip.
 *
 * Displays a compact verification-state badge for community content authors.
 * Intentionally shows NO PII — handle is a pseudonym at most; the segment/
 * specialty pair is aggregate role information, not identifying.
 *
 * Render matrix (priority order):
 *   pending          → "심사 대기" (Clock icon)
 *   !verified        → "미인증"    (AlertCircle icon)
 *   anonymous        → "인증됨 · 익명"
 *   segment_only     → "{specialtyLabel} · {segmentLabel}"
 *   handle           → "인증 의사 · {specialtyLabel} {segmentLabel}"
 *
 * Design rules:
 *   - bg-bg-secondary chip (no raw hex)
 *   - ICON_COLORS for all icon tints
 *   - F250-clean: no action verbs
 *
 * Round 335 — initial implementation.
 */

import React from 'react';
import { View, Text } from 'react-native';
import { CheckCircle, Clock, AlertCircle } from 'lucide-react-native';

import { ICON_COLORS } from '@/theme/iconColors';
import { SEGMENT_LABELS } from '@/data/communityNotes';
import { t } from '@/i18n/strings';
import { useSettingsStore } from '@/stores/settings';
import type { Segment } from '@/stores/auth';

// IdentityMode matches CommunityThread.identityMode from types.ts
export type IdentityMode = 'handle' | 'segment_only' | 'anonymous';

export interface AuthorBadgeProps {
  /** Pseudonymous handle — only shown in 'handle' mode. Never a real name. */
  handle?: string;
  /** Auth segment code: r1, r2, fellow, attending… */
  segment?: Segment | string | null;
  /** Human-readable specialty string from user.specialty. */
  specialtyLabel?: string | null;
  /** How the author's identity is presented in this post/context. */
  identityMode: IdentityMode;
  /**
   * True when the license is approved and not expired.
   * False → "미인증" badge. Defaults to true so verified authors render
   * their role chip without the caller having to pass the flag.
   */
  verified?: boolean;
  /**
   * True when licenseStatus === 'pending'. Overrides verified state.
   * Renders a "심사 대기" chip.
   */
  pending?: boolean;
}

// ---------------------------------------------------------------------------
// Internal chip
// ---------------------------------------------------------------------------

interface ChipProps {
  icon: React.ReactNode;
  label: string;
  testID?: string;
  accessibilityLabel?: string;
}

function BadgeChip({ icon, label, testID, accessibilityLabel }: ChipProps) {
  return (
    <View
      testID={testID}
      className="flex-row items-center gap-1 bg-bg-secondary rounded-full px-2.5 py-1 self-start"
      accessibilityRole="text"
      accessibilityLabel={accessibilityLabel ?? label}
    >
      {icon}
      <Text className="text-fg-secondary text-2xs font-medium">{label}</Text>
    </View>
  );
}

// ---------------------------------------------------------------------------
// AuthorBadge
// ---------------------------------------------------------------------------

export function AuthorBadge({
  segment,
  specialtyLabel,
  identityMode,
  verified = true,
  pending = false,
}: AuthorBadgeProps) {
  const lang = useSettingsStore((s) => s.lang);

  // Resolve segment code → Korean label, fall back to the raw string.
  const segmentLabel =
    segment ? (SEGMENT_LABELS[segment as Segment] ?? (segment as string)) : null;

  // ── pending state ────────────────────────────────────────────────────────
  if (pending) {
    return (
      <BadgeChip
        testID="author-badge-pending"
        icon={<Clock size={11} color={ICON_COLORS.muted} strokeWidth={2} />}
        label={t(lang, 'cm.badge.pending')}
      />
    );
  }

  // ── unverified / expired state ───────────────────────────────────────────
  if (!verified) {
    return (
      <BadgeChip
        testID="author-badge-unverified"
        icon={<AlertCircle size={11} color={ICON_COLORS.muted} strokeWidth={2} />}
        label={t(lang, 'cm.badge.unverified')}
      />
    );
  }

  // ── anonymous mode ───────────────────────────────────────────────────────
  if (identityMode === 'anonymous') {
    return (
      <BadgeChip
        testID="author-badge-anonymous"
        icon={
          <CheckCircle size={11} color={ICON_COLORS.accent} strokeWidth={2} />
        }
        label={t(lang, 'cm.badge.anonymous')}
      />
    );
  }

  // Build the role part: "{specialty} · {segment}" or just whichever is set.
  const roleParts = [specialtyLabel, segmentLabel].filter(Boolean);
  const roleText = roleParts.join(' · ');

  // ── segment_only mode ────────────────────────────────────────────────────
  if (identityMode === 'segment_only') {
    const label = roleText || t(lang, 'cm.badge.anonymous');
    return (
      <BadgeChip
        testID="author-badge-segment"
        icon={
          <CheckCircle size={11} color={ICON_COLORS.accent} strokeWidth={2} />
        }
        label={label}
        accessibilityLabel={label}
      />
    );
  }

  // ── handle mode (default verified physician display) ─────────────────────
  const prefix = t(lang, 'cm.badge.verifiedPrefix');
  const label = roleText ? `${prefix} · ${roleText}` : prefix;
  return (
    <BadgeChip
      testID="author-badge-handle"
      icon={
        <CheckCircle size={11} color={ICON_COLORS.accent} strokeWidth={2} />
      }
      label={label}
      accessibilityLabel={label}
    />
  );
}
