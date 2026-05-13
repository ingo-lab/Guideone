/**
 * /study-card/[id] — 학습 카드 detail viewer (R168 Track B / R169 SR 통합).
 *
 * Layout:
 *   Header: title + kind chip + createdAt
 *   Body:
 *     · SR 상태 panel (stability / reviewCount / lastReviewedAt / nextReviewAt)
 *     · summary
 *     · diagnosis chip
 *     · keyDecisions (numbered list)
 *     · references (deep link cards)
 *     · specialty chip
 *   "복습" 버튼 → Review Modal (4 button: Again / Hard / Good / Easy)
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
import { useState } from 'react';
import { Alert, Linking, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  studyCardKindLabel,
  useStudyCardsStore,
  type ReviewRating,
  type StudyCardKind,
} from '@/stores/studyCards';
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

// ── Review rating options ─────────────────────────────────────────────────────

interface RatingMeta {
  rating: ReviewRating;
  label: string;
  bg: string;
  fg: string;
  border: string;
  description: string;
}

const RATING_OPTIONS: RatingMeta[] = [
  { rating: 1, label: '다시',   bg: '#FEF2F2', fg: '#DC2626', border: '#FECACA', description: '기억 안 남' },
  { rating: 2, label: '어려움', bg: '#FFF7ED', fg: '#EA580C', border: '#FED7AA', description: '겨우 기억' },
  { rating: 3, label: '보통',   bg: '#F0FDF4', fg: '#16A34A', border: '#BBF7D0', description: '잘 기억' },
  { rating: 4, label: '쉬움',   bg: '#EFF6FF', fg: '#2563EB', border: '#BFDBFE', description: '완전히 기억' },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatDate(iso: string): string {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatNextReview(iso: string): string {
  if (!iso) return '';
  const now = new Date();
  const next = new Date(iso);
  const diffMs = next.getTime() - now.getTime();
  const diffDays = Math.ceil(diffMs / (24 * 60 * 60 * 1000));

  if (diffDays <= 0) return '오늘';
  if (diffDays === 1) return '1일 후';
  if (diffDays < 7) return `${diffDays}일 후`;
  if (diffDays < 30) return `${Math.round(diffDays / 7)}주 후`;
  return `${Math.round(diffDays / 30)}개월 후`;
}

// ── Screen ────────────────────────────────────────────────────────────────────

export default function StudyCardDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const byId = useStudyCardsStore((s) => s.byId);
  const remove = useStudyCardsStore((s) => s.remove);
  const markReviewed = useStudyCardsStore((s) => s.markReviewed);
  const getDueCount = useStudyCardsStore((s) => s.getDueCount);

  const [reviewModalVisible, setReviewModalVisible] = useState(false);
  const [lastResult, setLastResult] = useState<{ nextReviewAt: string } | null>(null);

  const card = id ? byId[id] : undefined;
  const dueCount = getDueCount();

  // ── Not found ─────────────────────────────────────────────────────────────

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
  const sr = card.srState;

  function handleDelete() {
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

  function handleRating(rating: ReviewRating) {
    markReviewed(card!.id, rating);
    // Read updated srState synchronously from store after mutation
    const updated = useStudyCardsStore.getState().byId[card!.id];
    setLastResult({ nextReviewAt: updated?.srState?.nextReviewAt ?? '' });
    setReviewModalVisible(false);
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
          {/* ── Header ─────────────────────────────────────────────────────── */}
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

          {/* ── Due count banner ────────────────────────────────────────────── */}
          {dueCount > 0 ? (
            <View
              className="mx-5 mb-4 rounded-2xl px-4 py-3 flex-row items-center gap-2"
              style={{ backgroundColor: '#FFF7ED', borderWidth: 1, borderColor: '#FED7AA' }}
            >
              <RotateCcw size={14} color="#EA580C" strokeWidth={2.4} />
              <Text className="text-sm font-bold" style={{ color: '#EA580C' }}>
                오늘 복습할 카드 {dueCount}장
              </Text>
            </View>
          ) : null}

          {/* ── Kind + date hero ────────────────────────────────────────────── */}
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

          {/* ── SR state panel ──────────────────────────────────────────────── */}
          {sr ? (
            <View className="mx-5 mb-4 bg-bg-secondary rounded-2xl px-4 py-4">
              <Eyebrow>복습 현황</Eyebrow>
              <View className="flex-row flex-wrap gap-3 mt-3">
                <View style={{ minWidth: 80 }}>
                  <Text className="text-fg-tertiary text-2xs font-bold mb-0.5">안정도</Text>
                  <Text className="text-fg-primary text-sm font-extrabold">
                    {sr.stability.toFixed(1)}일
                  </Text>
                </View>
                <View style={{ minWidth: 80 }}>
                  <Text className="text-fg-tertiary text-2xs font-bold mb-0.5">복습 횟수</Text>
                  <Text className="text-fg-primary text-sm font-extrabold">
                    {sr.reviewCount}회
                  </Text>
                </View>
                {sr.lastReviewedAt ? (
                  <View style={{ minWidth: 120 }}>
                    <Text className="text-fg-tertiary text-2xs font-bold mb-0.5">최근 복습</Text>
                    <Text className="text-fg-primary text-sm font-extrabold">
                      {formatDate(sr.lastReviewedAt)}
                    </Text>
                  </View>
                ) : null}
                {sr.nextReviewAt ? (
                  <View style={{ minWidth: 120 }}>
                    <Text className="text-fg-tertiary text-2xs font-bold mb-0.5">다음 복습</Text>
                    <Text className="text-sm font-extrabold" style={{ color: '#0F7575' }}>
                      {formatNextReview(sr.nextReviewAt)}
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>
          ) : null}

          {/* ── Last rating feedback ─────────────────────────────────────────── */}
          {lastResult ? (
            <View
              className="mx-5 mb-4 rounded-2xl px-4 py-3"
              style={{ backgroundColor: '#F0FDF4', borderWidth: 1, borderColor: '#BBF7D0' }}
            >
              <Text className="text-sm font-bold" style={{ color: '#16A34A' }}>
                복습 완료 — 다음 복습{' '}
                <Text className="font-extrabold">
                  {formatNextReview(lastResult.nextReviewAt)}
                </Text>
              </Text>
            </View>
          ) : null}

          {/* ── Summary ─────────────────────────────────────────────────────── */}
          <View className="mx-5 mb-4 bg-bg-secondary rounded-2xl px-4 py-4">
            <Eyebrow>요약</Eyebrow>
            <Text className="text-fg-primary text-sm leading-6 mt-1">{card.summary}</Text>
          </View>

          {/* ── Diagnosis chip ───────────────────────────────────────────────── */}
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

          {/* ── Key decisions ────────────────────────────────────────────────── */}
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
                      <Text style={{ fontSize: 11, fontWeight: '700', color: style.fg }}>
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

          {/* ── References ──────────────────────────────────────────────────── */}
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

          {/* ── Specialty chip ───────────────────────────────────────────────── */}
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

          {/* ── 복습 CTA ─────────────────────────────────────────────────────── */}
          <View className="mx-5 mb-4">
            <Pressable
              onPress={() => setReviewModalVisible(true)}
              accessibilityRole="button"
              accessibilityLabel="복습 평가 시작"
              className="bg-accent-500 rounded-2xl px-4 py-4 flex-row items-center justify-center gap-2 active:opacity-90 shadow-sm"
            >
              <RotateCcw size={16} color="#FFFFFF" strokeWidth={2.4} />
              <Text className="text-white text-sm font-extrabold">복습</Text>
            </Pressable>
            {sr && sr.reviewCount > 0 && sr.nextReviewAt ? (
              <Text className="text-fg-tertiary text-2xs text-center mt-2">
                다음 복습 예정: {formatNextReview(sr.nextReviewAt)}
              </Text>
            ) : null}
          </View>
        </ScrollView>
      </SafeAreaView>

      <DisclaimerFooter lang="ko" />

      {/* ── Review Modal ──────────────────────────────────────────────────────── */}
      <Modal
        visible={reviewModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setReviewModalVisible(false)}
        accessibilityViewIsModal
      >
        <Pressable
          style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' }}
          onPress={() => setReviewModalVisible(false)}
          accessibilityLabel="복습 모달 닫기"
        >
          <View
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              backgroundColor: '#FFFFFF',
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              paddingHorizontal: 20,
              paddingTop: 24,
              paddingBottom: 40,
            }}
          >
            {/* Handle */}
            <View
              style={{
                width: 40,
                height: 4,
                borderRadius: 2,
                backgroundColor: '#E5E8EC',
                alignSelf: 'center',
                marginBottom: 20,
              }}
            />

            <Eyebrow color="#0F7575">복습 자가 평가</Eyebrow>
            <Text
              style={{
                fontSize: 18,
                fontWeight: '800',
                color: '#191F28',
                marginTop: 4,
                marginBottom: 16,
              }}
            >
              이 카드를 얼마나 잘 기억했나요?
            </Text>

            <View style={{ gap: 10 }}>
              {RATING_OPTIONS.map((opt) => (
                <Pressable
                  key={opt.rating}
                  onPress={() => handleRating(opt.rating)}
                  accessibilityRole="button"
                  accessibilityLabel={`${opt.label} — ${opt.description}`}
                  style={({ pressed }) => ({
                    backgroundColor: opt.bg,
                    borderWidth: 1.5,
                    borderColor: opt.border,
                    borderRadius: 16,
                    paddingHorizontal: 16,
                    paddingVertical: 14,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    opacity: pressed ? 0.85 : 1,
                  })}
                >
                  <View>
                    <Text style={{ fontSize: 15, fontWeight: '800', color: opt.fg }}>
                      {opt.label}
                    </Text>
                    <Text style={{ fontSize: 12, color: opt.fg, opacity: 0.75, marginTop: 1 }}>
                      {opt.description}
                    </Text>
                  </View>
                  <View
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 14,
                      backgroundColor: opt.fg,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '800' }}>
                      {opt.rating}
                    </Text>
                  </View>
                </Pressable>
              ))}
            </View>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}
