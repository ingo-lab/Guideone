/**
 * RecentlyChangedBadge — R195 · F080
 *
 * Compact pill shown on guideline rows and detail screens when a guideline
 * was published or revised within the last 6 months.
 *
 * Design follows BackendHealthPill pattern:
 *   - rounded-full pill, auto width, flex-row + gap
 *   - Background: brand-50 (calm teal) — warm amber avoided to prevent
 *     clinical urgency misreading (F250 guard)
 *   - Text: brand-700 (10 / 700 / tracking+)
 *   - Icon: Clock from lucide-react-native (neutral info signal)
 *
 * compact=true  → icon only + short label (used in list rows)
 * compact=false → icon + label + "N일 전 개정" days subtitle
 *
 * No hex literals — all colours from tokens.ts (CLAUDE.md anti-pattern guard).
 */

import { Clock } from 'lucide-react-native';
import { Text, View } from 'react-native';

import { brand } from '@/theme/tokens';

export interface RecentlyChangedBadgeProps {
  /** Number of days since revision. 0 = today. */
  daysSince: number;
  /** Compact mode: only icon + short label, no days-ago text. Default: false. */
  compact?: boolean;
  /** Language for label text. Default: 'ko'. */
  lang?: 'ko' | 'en';
}

export function RecentlyChangedBadge({
  daysSince,
  compact = false,
  lang = 'ko',
}: RecentlyChangedBadgeProps) {
  const label = lang === 'en' ? 'Recently changed' : '최근 개정';
  const daysLabel =
    lang === 'en'
      ? `Revised ${daysSince}d ago`
      : `${daysSince}일 전 개정`;

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: compact ? 6 : 8,
        paddingVertical: compact ? 2 : 4,
        borderRadius: 9999,
        backgroundColor: brand[50],
        borderWidth: 1,
        borderColor: brand[100],
        alignSelf: 'flex-start',
      }}
      accessibilityLabel={
        daysSince === 0
          ? lang === 'en' ? 'Revised today' : '오늘 개정됨'
          : daysLabel
      }
      accessibilityRole="text"
    >
      <Clock size={compact ? 10 : 12} color={brand[500]} strokeWidth={2.4} />
      <Text
        style={{
          fontSize: compact ? 9 : 10,
          fontWeight: '700',
          color: brand[700],
          letterSpacing: 0.4,
        }}
        allowFontScaling
      >
        {label}
      </Text>
      {!compact && daysSince >= 0 ? (
        <Text
          style={{
            fontSize: 9,
            fontWeight: '600',
            color: brand[500],
            letterSpacing: 0.2,
          }}
          allowFontScaling
        >
          {' · '}
          {daysSince === 0
            ? (lang === 'en' ? 'today' : '오늘')
            : daysLabel}
        </Text>
      ) : null}
    </View>
  );
}
