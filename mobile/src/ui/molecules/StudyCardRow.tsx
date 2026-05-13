/**
 * StudyCardRow — R168 Track B.
 *
 * List row for a single StudyCard in the notes tab "학습 카드" filter view.
 *
 * Layout:
 *   [kind icon square 40×40] [content flex-1] [chevron]
 *
 * kind 별 색상:
 *   rounds-case       → brand-teal  (#0F7575 fg / #E6F4F4 bg)
 *   guideline-change  → purple      (#7C3AED fg / #EDE9FE bg)
 *   score             → blue        (#2563EB fg / #EFF6FF bg)
 *   drug              → green       (#059669 fg / #ECFDF5 bg)
 *
 * F250: 명사형 텍스트. PHI guard: aliasGuard 필터가 적용된 데이터 base.
 */

import { BookOpen, ChevronRight, ClipboardList, FlaskConical, Star } from 'lucide-react-native';
import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';

import type { StudyCard, StudyCardKind } from '@/stores/studyCards';
import { studyCardKindLabel } from '@/stores/studyCards';

// ── Kind colour palette ───────────────────────────────────────────────────────

interface KindStyle {
  bg: string;
  fg: string;
  Icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
}

const KIND_STYLE: Record<StudyCardKind, KindStyle> = {
  'rounds-case': {
    bg: '#E6F4F4',
    fg: '#0F7575',
    Icon: ClipboardList,
  },
  'guideline-change': {
    bg: '#EDE9FE',
    fg: '#7C3AED',
    Icon: BookOpen,
  },
  score: {
    bg: '#EFF6FF',
    fg: '#2563EB',
    Icon: Star,
  },
  drug: {
    bg: '#ECFDF5',
    fg: '#059669',
    Icon: FlaskConical,
  },
};

// ── Short date helper ─────────────────────────────────────────────────────────

function shortDate(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const sameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();
  if (sameDay) {
    return `오늘 ${d.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}`;
  }
  const diffDays = Math.floor((now.getTime() - d.getTime()) / 86400000);
  if (diffDays < 7) return `${diffDays}일 전`;
  return d.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' });
}

// ── Props ─────────────────────────────────────────────────────────────────────

export interface StudyCardRowProps {
  card: StudyCard;
  onPress: () => void;
  isLast?: boolean;
}

// ── Component ─────────────────────────────────────────────────────────────────

function StudyCardRowImpl({ card, onPress, isLast = false }: StudyCardRowProps) {
  const style = KIND_STYLE[card.kind];
  const { Icon } = style;
  const kindLabel = studyCardKindLabel(card.kind);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${card.title}, ${kindLabel}, ${shortDate(card.createdAt)}`}
      className={`flex-row items-start px-4 py-3.5 gap-3 active:bg-bg-secondary ${
        !isLast ? 'border-b border-bg-tertiary' : ''
      }`}
    >
      {/* Kind icon square */}
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 10,
          backgroundColor: style.bg,
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          marginTop: 1,
        }}
      >
        <Icon size={18} color={style.fg} strokeWidth={2.2} />
      </View>

      {/* Content */}
      <View className="flex-1 min-w-0 mr-1">
        {/* Meta row: kind chip + date + reviewed badge */}
        <View className="flex-row items-center flex-wrap mb-1" style={{ gap: 6 }}>
          <View
            style={{
              paddingHorizontal: 7,
              paddingVertical: 2,
              borderRadius: 9999,
              backgroundColor: style.bg,
            }}
          >
            <Text
              style={{ fontSize: 10, fontWeight: '700', color: style.fg, letterSpacing: 0.3 }}
            >
              {kindLabel}
            </Text>
          </View>
          <Text className="text-fg-tertiary text-2xs">{shortDate(card.createdAt)}</Text>
          {card.lastReviewedAt ? (
            <View className="bg-accent-50 px-1.5 py-0.5 rounded-full">
              <Text className="text-accent-700 text-2xs font-bold">복습 완료</Text>
            </View>
          ) : null}
        </View>

        {/* Title */}
        <Text className="text-fg-primary text-base font-bold leading-5" numberOfLines={1}>
          {card.title}
        </Text>

        {/* Diagnosis */}
        {card.diagnosis ? (
          <Text className="text-fg-secondary text-xs mt-0.5" numberOfLines={1}>
            {card.diagnosis}
          </Text>
        ) : null}
      </View>

      {/* Chevron */}
      <View className="self-center">
        <ChevronRight size={14} color="#8B95A1" strokeWidth={2.2} />
      </View>
    </Pressable>
  );
}

export const StudyCardRow = memo(StudyCardRowImpl);
