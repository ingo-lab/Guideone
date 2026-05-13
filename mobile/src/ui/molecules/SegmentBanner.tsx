/**
 * R171 — SegmentBanner
 *
 * Segment-specific colored banner shown at the top of Home and Rounds screens.
 * Each segment gets a distinct color so users can immediately orient to their
 * workflow context.
 *
 * Color map:
 *   student            → violet  (학습 동기)
 *   intern/r1-r4       → brand-teal (회진 중심)
 *   fellow/attending   → sky     (근거 심화)
 *   private            → emerald (외래 참고)
 *   researcher         → sky     (연구 중심)
 *
 * F250: 액션 동사(처방·투여·권고·시행·진단) 없음.
 * Accessibility: accessibilityRole="none" — 장식성 정보 banner.
 */

import React from 'react';
import { Text, View } from 'react-native';

import type { Segment } from '@/stores/auth';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface SegmentBannerProps {
  titleKo: string;
  subtitleKo: string;
  segment: Segment;
}

// ---------------------------------------------------------------------------
// Color theme per segment (discriminated by Segment union)
// ---------------------------------------------------------------------------

interface BannerTheme {
  readonly bg: string;
  readonly border: string;
  readonly dot: string;
  readonly title: string;
  readonly subtitle: string;
}

const SEGMENT_THEME: Record<Segment, BannerTheme> = {
  // 실습생 — violet
  student: {
    bg: '#F5F3FF',
    border: '#DDD6FE',
    dot: '#7C3AED',
    title: '#4C1D95',
    subtitle: '#6D28D9',
  },
  // 인턴/레지던트 — brand-teal
  intern: {
    bg: '#F0FDFA',
    border: '#99F6E4',
    dot: '#0F7575',
    title: '#134E4A',
    subtitle: '#0F766E',
  },
  r1: {
    bg: '#F0FDFA',
    border: '#99F6E4',
    dot: '#0F7575',
    title: '#134E4A',
    subtitle: '#0F766E',
  },
  r2: {
    bg: '#F0FDFA',
    border: '#99F6E4',
    dot: '#0F7575',
    title: '#134E4A',
    subtitle: '#0F766E',
  },
  r3: {
    bg: '#F0FDFA',
    border: '#99F6E4',
    dot: '#0F7575',
    title: '#134E4A',
    subtitle: '#0F766E',
  },
  r4: {
    bg: '#F0FDFA',
    border: '#99F6E4',
    dot: '#0F7575',
    title: '#134E4A',
    subtitle: '#0F766E',
  },
  // 전임의/교수 — sky
  fellow: {
    bg: '#F0F9FF',
    border: '#BAE6FD',
    dot: '#0284C7',
    title: '#0C4A6E',
    subtitle: '#075985',
  },
  attending: {
    bg: '#F0F9FF',
    border: '#BAE6FD',
    dot: '#0284C7',
    title: '#0C4A6E',
    subtitle: '#075985',
  },
  // 연구자 — sky
  researcher: {
    bg: '#F0F9FF',
    border: '#BAE6FD',
    dot: '#0284C7',
    title: '#0C4A6E',
    subtitle: '#075985',
  },
  // 개원의 — emerald
  private: {
    bg: '#ECFDF5',
    border: '#A7F3D0',
    dot: '#059669',
    title: '#064E3B',
    subtitle: '#065F46',
  },
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function SegmentBanner({ titleKo, subtitleKo, segment }: SegmentBannerProps) {
  const theme = SEGMENT_THEME[segment];

  return (
    <View
      accessibilityRole="none"
      style={{
        backgroundColor: theme.bg,
        borderWidth: 1,
        borderColor: theme.border,
        borderRadius: 14,
        paddingHorizontal: 14,
        paddingVertical: 10,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
      }}
    >
      {/* Colored dot indicator */}
      <View
        style={{
          width: 8,
          height: 8,
          borderRadius: 4,
          backgroundColor: theme.dot,
          flexShrink: 0,
        }}
      />

      <View style={{ flex: 1 }}>
        <Text
          style={{
            color: theme.title,
            fontSize: 13,
            fontWeight: '700',
            lineHeight: 18,
          }}
          numberOfLines={1}
          accessibilityLabel={titleKo}
        >
          {titleKo}
        </Text>
        <Text
          style={{
            color: theme.subtitle,
            fontSize: 11,
            fontWeight: '500',
            lineHeight: 16,
            marginTop: 1,
          }}
          numberOfLines={2}
        >
          {subtitleKo}
        </Text>
      </View>
    </View>
  );
}
