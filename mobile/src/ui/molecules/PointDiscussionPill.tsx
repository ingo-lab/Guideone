/**
 * PointDiscussionPill — CM01 entry point.
 *
 * Shows a tappable pill summarising peer discussion count for a guideline
 * point anchor. Returns null when count === 0 (empty state shown elsewhere).
 *
 * Round 334 — Phase 0 UI entry point.
 * F250: no action verbs (처방/권고/시행/투여/prescribe/recommend).
 * Design tokens only — no raw hex, no direct utility colours.
 */

import { MessageCircle } from 'lucide-react-native';
import { ICON_COLORS } from '@/theme/iconColors';
import { Pressable, Text, View } from 'react-native';

import { useSettingsStore } from '@/stores/settings';
import { t } from '@/i18n/strings';

export interface PointDiscussionPillProps {
  guidelineId: string;
  pointKey?: string | null;
  count: number;
  onPress: () => void;
}

export function PointDiscussionPill({
  count,
  onPress,
}: PointDiscussionPillProps) {
  const lang = useSettingsStore((s) => s.lang);

  if (count === 0) return null;

  const label = t(lang, 'cm.point.pill.label').replace('{count}', String(count));
  const a11yLabel = t(lang, 'cm.point.pill.a11y').replace('{count}', String(count));

  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={a11yLabel}
      className="flex-row items-center gap-1.5 bg-bg-secondary border border-border rounded-full px-3 py-2 self-start active:opacity-60"
    >
      <MessageCircle size={13} color={ICON_COLORS.muted} strokeWidth={2.2} />
      <Text className="text-fg-secondary text-xs font-semibold tabular-nums">
        {label}
      </Text>
    </Pressable>
  );
}
