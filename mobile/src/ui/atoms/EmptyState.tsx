// Server boundary: CLIENT (interactive — CTA buttons)
/**
 * EmptyState atom — centered empty-screen scaffold.
 *
 * Usage:
 *   <EmptyState
 *     icon={Star}
 *     title="아직 즐겨찾기가 없어요"
 *     body="카드 상세에서 ☆ 를 눌러 추가하세요."
 *     ctaLabel="가이드라인 보러가기"
 *     onCta={() => router.push('/(tabs)/guidelines')}
 *     sampleAction={{ label: '샘플 보기', onPress: () => {} }}
 *   />
 */

import React from 'react';
import { Pressable, Text, View } from 'react-native';

interface SampleAction {
  label: string;
  onPress: () => void;
}

interface EmptyStateProps {
  /** Lucide icon component (e.g. Star, Bookmark, FileText). */
  icon?: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  /** Primary headline (Korean first). */
  title: string;
  /** Supporting body copy. */
  body?: string;
  /** Primary CTA button label. */
  ctaLabel?: string;
  /** Called when the primary CTA is pressed. */
  onCta?: () => void;
  /** Optional secondary "샘플 보기" action. */
  sampleAction?: SampleAction;
}

export function EmptyState({
  icon: Icon,
  title,
  body,
  ctaLabel,
  onCta,
  sampleAction,
}: EmptyStateProps) {
  return (
    <View className="items-center px-10 pt-20 pb-12">
      {Icon ? (
        <View className="w-20 h-20 rounded-full bg-accent-50 items-center justify-center mb-6">
          <Icon size={32} color="#10B981" strokeWidth={2} />
        </View>
      ) : null}

      <Text className="text-fg-primary text-xl font-extrabold tracking-tight text-center leading-7">
        {title}
      </Text>

      {body ? (
        <Text className="text-fg-secondary text-sm mt-3 text-center leading-6 px-2">
          {body}
        </Text>
      ) : null}

      {ctaLabel && onCta ? (
        <Pressable
          onPress={onCta}
          accessibilityRole="button"
          accessibilityLabel={ctaLabel}
          className="mt-8 bg-accent-500 rounded-full px-6 py-3.5 active:opacity-90 shadow-sm"
        >
          <Text className="text-white text-sm font-extrabold">{ctaLabel}</Text>
        </Pressable>
      ) : null}

      {sampleAction ? (
        <Pressable
          onPress={sampleAction.onPress}
          accessibilityRole="button"
          accessibilityLabel={sampleAction.label}
          className="mt-3 px-6 py-3 rounded-full border border-bg-tertiary bg-white active:bg-bg-secondary"
        >
          <Text className="text-fg-secondary text-sm font-bold">{sampleAction.label}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
