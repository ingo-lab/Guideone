/**
 * /study-card/[id] — 학습 카드 detail viewer (R168 Track B).
 *
 * Layout:
 *   Header: title + kind chip + createdAt
 *   Body:
 *     · summary
 *     · diagnosis chip
 *     · keyDecisions (numbered list)
 *     · references (deep link cards)
 *     · specialty chip
 *   "복습" 버튼 — R168c SR 알고리즘 placeholder
 *   삭제 버튼 (Trash icon)
 *   F120 DisclaimerFooter
 *
 * F250: 모든 텍스트 명사형. PHI guard: aliasGuard 필터 적용 데이터 base.
 */

import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  BookOpen,
  ChevronLeft,
  ClipboardList,
  ExternalLink,
  FlaskConical,
  RotateCcw,
  Star,
  Trash2,
} from 'lucide-react-native';
import { Alert, Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { studyCardKindLabel, useStudyCardsStore, type StudyCardKind } from '@/stores/studyCards';
import { ICON_HIT_SLOP } from '@/theme/spacing';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';

// ── Kind colour palette (mirrors StudyCardRow) ────────────────────────────────

interface KindStyle {
  bg: string;
  fg: string;
  Icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
}

const KIND_STYLE: Record<StudyCardKind, KindStyle> = {
  'rounds-case': { bg: '#E6F4F4', fg: '#0F7575', Icon: ClipboardList },
  'guideline-change': { bg: '#EDE9FE', fg: '#7C3AED', Icon: BookOpen },
  score: { bg: '#EFF6FF', fg: '#2563EB', Icon: Star },
  drug: { bg: '#ECFDF5', fg: '#059669', Icon: FlaskConical },
};

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function StudyCardDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const byId = useStudyCardsStore((s) => s.byId);
  const remove = useStudyCardsStore((s) => s.remove);

  const card = id ? byId[id] : undefined;

  // ── Card not found ────────────────────────────────────────────────────────

  if (!card) {
    return (
      <View className="flex-1 bg-bg-primary items-center justify-center px-8">
        <Text className="text-fg-primary text-lg font-bold text-center mb-2">
          학습 카드를 찾을 수 없습니다
        </Text>
        <Text className="text-fg-secondary text-sm text-center leading-5 mb-6">
          삭제되었거나 존재하지 않는 카드입니다.
        </Text>
        <Pressable
          onPress={() => router.back()}
          className="bg-accent-500 rounded-full px-6 py-3 active:opacity-90"
          accessibilityRole="button"
          accessibilityLabel="돌아가기"
        >
          <Text className="text-white text-sm font-bold">돌아가기</Text>
        </Pressable>
      </View>
    );
  }

  const style = KIND_STYLE[card.kind];
  const { Icon } = style;
  const kindLabel = studyCardKindLabel(card.kind);

  function handleDelete() {
    // card is guaranteed non-null here — guarded by the !card early return above.
    const cardId = card!.id;
    Alert.alert(
      '학습 카드 삭제',
      '이 학습 카드를 삭제하시겠습니까?',
      [
        { text: '취소', style: 'cancel' },
        {
          text: '삭제',
          style: 'destructive',
          onPress: () => {
            remove(cardId);
            router.back();
          },
        },
      ],
    );
  }

  function handleMarkReviewed() {
    // R168c — SR 알고리즘 연결 예정. 현재는 placeholder.
    Alert.alert('복습 기능', '복습 기록 기능은 다음 업데이트에서 제공됩니다.');
  }

  function handleOpenReference(url: string) {
    Linking.openURL(url).catch(() => {
      Alert.alert('링크 열기 실패', '브라우저에서 링크를 열 수 없습니다.');
    });
  }

  return (
    <View className="flex-1 bg-bg-primary">
      <SafeAreaView edges={['top']} className="flex-1 bg-bg-primary">
        <ScrollView
          contentContainerClassName="pb-32"
          showsVerticalScrollIndicator={false}
        >
          {/* Header row */}
          <View className="flex-row items-center px-2 pt-1 pb-3">
            <Pressable
              onPress={() => router.back()}
              hitSlop={ICON_HIT_SLOP}
              accessibilityRole="button"
              accessibilityLabel="뒤로"
              className="p-3 active:opacity-60"
            >
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <Text
              className="text-fg-primary text-base font-extrabold ml-1 flex-1"
              numberOfLines={1}
            >
              학습 카드
            </Text>
            <Pressable
              onPress={handleDelete}
              hitSlop={ICON_HIT_SLOP}
              accessibilityRole="button"
              accessibilityLabel="학습 카드 삭제"
              className="p-3 active:opacity-60"
            >
              <Trash2 size={20} color="#EF4444" strokeWidth={2} />
            </Pressable>
          </View>

          {/* Kind + date hero */}
          <View className="px-5 pb-4">
            <View className="flex-row items-center gap-2 mb-3">
              <View
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  backgroundColor: style.bg,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon size={20} color={style.fg} strokeWidth={2.2} />
              </View>
              <View>
                <View
                  style={{
                    paddingHorizontal: 8,
                    paddingVertical: 3,
                    borderRadius: 9999,
                    backgroundColor: style.bg,
                    alignSelf: 'flex-start',
                  }}
                >
                  <Text style={{ fontSize: 11, fontWeight: '700', color: style.fg }}>
                    {kindLabel}
                  </Text>
                </View>
                <Text className="text-fg-tertiary text-2xs mt-1">
                  {formatDate(card.createdAt)}
                </Text>
              </View>
            </View>

            <Eyebrow color="#0F7575">임상 학습 카드</Eyebrow>
            <Text className="text-fg-primary text-2xl font-extrabold tracking-tight leading-8 mt-1">
              {card.title}
            </Text>
          </View>

          {/* Summary */}
          <View className="mx-5 mb-4 bg-bg-secondary rounded-2xl px-4 py-4">
            <Eyebrow>요약</Eyebrow>
            <Text className="text-fg-primary text-sm leading-6 mt-1">{card.summary}</Text>
          </View>

          {/* Diagnosis chip */}
          {card.diagnosis ? (
            <View className="mx-5 mb-4">
              <Eyebrow>진단</Eyebrow>
              <View className="flex-row flex-wrap gap-2 mt-2">
                <View className="bg-white border border-bg-tertiary px-3 py-1.5 rounded-full">
                  <Text className="text-fg-primary text-sm font-semibold">
                    {card.diagnosis}
                  </Text>
                </View>
              </View>
            </View>
          ) : null}

          {/* Key decisions numbered list */}
          {card.keyDecisions && card.keyDecisions.length > 0 ? (
            <View className="mx-5 mb-4">
              <Eyebrow>핵심 결정 포인트</Eyebrow>
              <View className="mt-2 bg-white border border-bg-tertiary rounded-2xl overflow-hidden">
                {card.keyDecisions.map((point, i) => (
                  <View
                    key={i}
                    className={`flex-row items-start px-4 py-3 gap-3 ${
                      i < card.keyDecisions!.length - 1 ? 'border-b border-bg-tertiary' : ''
                    }`}
                  >
                    <View
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: 11,
                        backgroundColor: style.bg,
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        marginTop: 1,
                      }}
                    >
                      <Text
                        style={{ fontSize: 11, fontWeight: '700', color: style.fg }}
                      >
                        {i + 1}
                      </Text>
                    </View>
                    <Text className="text-fg-primary text-sm leading-5 flex-1">
                      {point}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          {/* References deep link cards */}
          {card.references && card.references.length > 0 ? (
            <View className="mx-5 mb-4">
              <Eyebrow>참고 자료</Eyebrow>
              <View className="mt-2 gap-2">
                {card.references.map((ref, i) => (
                  <Pressable
                    key={i}
                    onPress={() => handleOpenReference(ref.url)}
                    accessibilityRole="link"
                    accessibilityLabel={`참고 자료: ${ref.label}`}
                    className="bg-white border border-bg-tertiary rounded-2xl px-4 py-3.5 flex-row items-center gap-3 active:bg-bg-secondary"
                  >
                    <ExternalLink size={16} color="#0F7575" strokeWidth={2} />
                    <Text
                      className="text-accent-700 text-sm font-semibold flex-1"
                      numberOfLines={2}
                    >
                      {ref.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          {/* Specialty chip */}
          {card.specialty ? (
            <View className="mx-5 mb-6">
              <Eyebrow>분과</Eyebrow>
              <View className="flex-row mt-2">
                <View className="bg-brand-50 border border-brand-200 px-3 py-1.5 rounded-full">
                  <Text className="text-brand-700 text-sm font-bold">{card.specialty}</Text>
                </View>
              </View>
            </View>
          ) : null}

          {/* 복습 CTA — R168c placeholder */}
          <View className="mx-5 mb-4">
            <Pressable
              onPress={handleMarkReviewed}
              accessibilityRole="button"
              accessibilityLabel="복습"
              className="bg-accent-500 rounded-2xl px-4 py-4 flex-row items-center justify-center gap-2 active:opacity-90 shadow-sm"
            >
              <RotateCcw size={16} color="#FFFFFF" strokeWidth={2.4} />
              <Text className="text-white text-sm font-extrabold">복습</Text>
            </Pressable>
            {card.lastReviewedAt ? (
              <Text className="text-fg-tertiary text-2xs text-center mt-2">
                마지막 복습: {formatDate(card.lastReviewedAt)}
              </Text>
            ) : null}
          </View>
        </ScrollView>
      </SafeAreaView>

      <DisclaimerFooter lang="ko" />
    </View>
  );
}
