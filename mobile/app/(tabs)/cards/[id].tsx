import { useQuery } from '@tanstack/react-query';
import * as Linking from 'expo-linking';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Stethoscope,
} from 'lucide-react-native';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { fetchCard, fetchCards } from '@/lib/api';
import { useSettingsStore } from '@/stores/settings';
import { BookmarkButton } from '@/ui/molecules/BookmarkButton';
import { CommunityNotes } from '@/ui/molecules/CommunityNotes';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { HospitalTimerBadge } from '@/ui/molecules/HospitalTimerBadge';
import { PersonalLibraryLinkRow } from '@/ui/molecules/PersonalLibraryLinkRow';
import { ShareButton } from '@/ui/molecules/ShareButton';

const REC_TONES: Record<string, { bg: string; text: string; dot: string; label: string }> = {
  'Class I': { bg: 'bg-rec-classI/10', text: 'text-rec-classI', dot: 'bg-rec-classI', label: 'CLASS I · 권고 등급' },
  'Class IIa': { bg: 'bg-rec-classIIa/15', text: 'text-rec-classIIa', dot: 'bg-rec-classIIa', label: 'CLASS IIA · 권고 등급' },
  'Class IIb': { bg: 'bg-rec-classIIb/15', text: 'text-rec-classIIb', dot: 'bg-rec-classIIb', label: 'CLASS IIB · 권고 등급' },
  'Class III': { bg: 'bg-rec-classIII/10', text: 'text-rec-classIII', dot: 'bg-rec-classIII', label: 'CLASS III · 권고 등급' },
};

const CARD_TYPE_LABEL_KO: Record<string, string> = {
  diagnosis: '진단',
  treatment: '치료',
  drug: '약',
  score: '점수',
  caution: '주의',
};

export default function CardDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const lang = useSettingsStore((s) => s.lang);
  // Bookmark state now managed by BookmarkButton component via useBookmarksStore internally

  const cardQ = useQuery({
    queryKey: ['card', id],
    queryFn: () => fetchCard(id!),
    enabled: Boolean(id),
  });
  const allQ = useQuery({ queryKey: ['cards'], queryFn: fetchCards });

  if (cardQ.isLoading) {
    return (
      <View className="flex-1 bg-bg-primary items-center justify-center">
        <ActivityIndicator color="#10B981" />
        <Text className="text-fg-tertiary text-sm mt-3">불러오는 중…</Text>
      </View>
    );
  }

  if (cardQ.isError || !cardQ.data) {
    return (
      <View className="flex-1 bg-bg-primary">
        <SafeAreaView edges={['top']} className="bg-bg-primary flex-1">
          <View className="flex-row items-center px-2 pt-1 pb-3">
            <Pressable onPress={() => router.back()} className="p-3 active:opacity-60">
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
          </View>
          <View className="px-5 pt-12 items-center">
            <View className="w-16 h-16 rounded-full bg-warning/10 items-center justify-center mb-5">
              <AlertTriangle size={28} color="#F59E0B" strokeWidth={2} />
            </View>
            <Text className="text-fg-primary text-xl font-extrabold tracking-tight text-center">
              카드를 가져오지 못했어요
            </Text>
            <Text className="text-fg-secondary text-sm mt-2 text-center px-6 leading-5">
              백엔드 응답이 없어요. {'\n'}좌상단 'Backend OK' pill 을 확인해 보세요.
            </Text>
            <Pressable
              onPress={() => cardQ.refetch()}
              className="bg-accent-500 rounded-full px-5 py-3 mt-6 active:opacity-90"
            >
              <Text className="text-white text-sm font-extrabold">다시 시도</Text>
            </Pressable>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  const { card, guideline } = cardQ.data;
  const tone = card.recommendation ? REC_TONES[card.recommendation] : null;
  const cardTypeLabel = CARD_TYPE_LABEL_KO[card.card_type] ?? card.card_type;
  const sourceUrl = guideline.source_url;
  // Round 28 fix: Round 21 expansion made allQ.data.cards span ALL guidelines.
  // Filter to current guideline so the "이 가이드라인의 섹션" list stays focused.
  const sameGuidelineCards =
    allQ.data?.cards.filter((c) => (c.guideline_id ?? guideline.id) === guideline.id) ?? [];
  const siblings = sameGuidelineCards
    .filter((c) => c.id !== card.id)
    .sort((a, b) => a.order_idx - b.order_idx);

  async function openSource() {
    if (!sourceUrl) {
      Alert.alert('원문 링크 없음', '학회 공식 페이지 URL 이 등록되지 않았어요.');
      return;
    }
    const supported = await Linking.canOpenURL(sourceUrl);
    if (supported) {
      await Linking.openURL(sourceUrl);
    } else {
      Alert.alert('열 수 없음', `브라우저에서 열어주세요:\n${sourceUrl}`);
    }
  }

  return (
    <View className="flex-1 bg-bg-primary">
      <SafeAreaView edges={['top']} className="bg-bg-primary flex-1">
        <ScrollView contentContainerClassName="pb-32" showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View className="flex-row items-center justify-between px-2 pt-1 pb-3">
            <Pressable onPress={() => router.back()} className="p-3 active:opacity-60">
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <View className="flex-row items-center">
              <ShareButton
                shareOpts={{
                  type: 'card',
                  id: card.id,
                  title: card.title_ko,
                  societyName: guideline.society.name_ko,
                  publicationYear: guideline.published_at
                    ? Number(guideline.published_at.slice(0, 4))
                    : undefined,
                  recommendationGrade: card.recommendation ?? undefined,
                }}
                size="md"
              />
              <BookmarkButton
                targetType="card"
                targetId={card.id}
                titleSnapshot={card.title_ko}
                categorySnapshot={guideline.title_ko}
              />
            </View>
          </View>

          {/* Provenance line */}
          <View className="px-5">
            <View className="flex-row items-center flex-wrap gap-2">
              <View className="bg-brand-50 px-2 py-0.5 rounded-md">
                <Text className="text-brand-700 text-2xs font-extrabold">
                  {guideline.society.name_ko}
                </Text>
              </View>
              <Text className="text-fg-tertiary text-xs">
                {guideline.title_ko} · {guideline.version}
              </Text>
            </View>
            <View className="flex-row items-center mt-1.5">
              <Stethoscope size={12} color="#8B95A1" strokeWidth={2} />
              <Text className="text-fg-tertiary text-xs ml-1.5">{cardTypeLabel}</Text>
              <Text className="text-fg-tertiary text-xs mx-1.5">·</Text>
              <Clock size={12} color="#8B95A1" strokeWidth={2} />
              <Text className="text-fg-tertiary text-xs ml-1.5">발행 {guideline.published_at}</Text>
            </View>
          </View>

          {/* Recommendation badge + title */}
          <View className="px-5 mt-4">
            {tone ? (
              <View className={`${tone.bg} self-start px-2.5 py-1 rounded-md flex-row items-center mb-3`}>
                <View className={`w-1.5 h-1.5 rounded-full ${tone.dot} mr-1.5`} />
                <Text className={`${tone.text} text-2xs font-extrabold tracking-wide`}>
                  {tone.label}
                </Text>
                {card.evidence_level ? (
                  <Text className={`${tone.text} text-2xs font-extrabold ml-1.5`}>
                    · {card.evidence_level.replace('Level ', '근거 ')}
                  </Text>
                ) : null}
              </View>
            ) : null}
            <Text className="text-fg-primary text-3xl font-extrabold tracking-tight leading-9">
              {card.title_ko}
            </Text>
            {card.title_en ? (
              <Text className="text-fg-tertiary text-sm mt-1.5">{card.title_en}</Text>
            ) : null}
          </View>

          {/* 출처 링크 — small inline reference (Round 22: copyright framing dropped) */}
          {sourceUrl ? (
            <View className="mx-5 mt-5">
              <Pressable
                onPress={openSource}
                className="bg-bg-secondary rounded-2xl px-4 py-3 flex-row items-center justify-between active:opacity-80"
                accessibilityRole="link"
                accessibilityLabel="원문 페이지 열기"
              >
                <View className="flex-row items-center flex-1">
                  <ExternalLink size={14} color="#4E5968" strokeWidth={2.2} />
                  <View className="ml-2 flex-1">
                    <Text className="text-fg-secondary text-2xs font-extrabold tracking-wide uppercase">
                      출처 — {guideline.society.name_ko}
                    </Text>
                    <Text className="text-fg-tertiary text-2xs mt-0.5" numberOfLines={1}>
                      {sourceUrl}
                    </Text>
                  </View>
                </View>
                <ChevronRight size={14} color="#8B95A1" strokeWidth={2.2} />
              </Pressable>
            </View>
          ) : null}

          {/* HM02 — Hospital protocol timer badge (STEMI/Sepsis/Stroke/Trauma cards) */}
          <HospitalTimerBadge cardId={card.id} titleKo={card.title_ko} />

          {/* Community notes (Round 25) — 의국 노하우 layer */}
          <View className="mt-7 px-5">
            <CommunityNotes cardId={card.id} />
          </View>

          {/* Section index — descriptive titles only, no body content */}
          {sameGuidelineCards.length > 0 ? (
            <View className="mt-7 px-5">
              <View className="flex-row items-center justify-between mb-3">
                <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase">
                  이 가이드라인의 섹션
                </Text>
                <Pressable
                  onPress={() => router.push('/(tabs)/guidelines' as never)}
                  className="active:opacity-60 flex-row items-center"
                  accessibilityRole="link"
                >
                  <Text className="text-accent-600 text-2xs font-extrabold">전체 가이드라인</Text>
                  <ChevronRight size={11} color="#059669" strokeWidth={2.6} />
                </Pressable>
              </View>
              <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                {sameGuidelineCards.sort((a, b) => a.order_idx - b.order_idx).map((c, i, arr) => {
                  const isCurrent = c.id === card.id;
                  const ct = REC_TONES[c.recommendation ?? ''];
                  return (
                    <Pressable
                      key={c.id}
                      onPress={() => isCurrent ? null : router.push(`/(tabs)/cards/${c.id}`)}
                      disabled={isCurrent}
                      className={`px-4 py-3.5 flex-row items-center ${i < arr.length - 1 ? 'border-b border-bg-tertiary' : ''} ${isCurrent ? 'bg-bg-secondary' : 'active:bg-bg-secondary'}`}
                    >
                      <Text className={`text-xs font-extrabold w-7 ${isCurrent ? 'text-accent-600' : 'text-fg-tertiary'}`}>
                        {c.order_idx}
                      </Text>
                      <View className="flex-1 mr-2">
                        <Text className={`text-sm ${isCurrent ? 'text-fg-primary font-extrabold' : 'text-fg-primary font-semibold'}`} numberOfLines={1}>
                          {c.title_ko}
                        </Text>
                        <Text className="text-fg-tertiary text-2xs mt-0.5">
                          {CARD_TYPE_LABEL_KO[c.card_type] ?? c.card_type}
                          {c.recommendation ? ` · ${c.recommendation}` : ''}
                        </Text>
                      </View>
                      {isCurrent ? (
                        <Text className="text-accent-600 text-2xs font-extrabold">현재</Text>
                      ) : (
                        <ChevronRight size={14} color="#8B95A1" strokeWidth={2.2} />
                      )}
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : null}

          {/* Linked scores */}
          {card.linked_scores && card.linked_scores.length > 0 ? (
            <View className="px-5 mt-7">
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-3">
                관련 점수
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {card.linked_scores.map((code) => (
                  <Pressable
                    key={code}
                    onPress={() => router.push({ pathname: '/scores/[code]', params: { code } })}
                    className="bg-white border border-bg-tertiary rounded-full px-3.5 py-2 active:bg-bg-secondary shadow-sm flex-row items-center"
                  >
                    <Text className="text-fg-primary text-xs font-bold">{code}</Text>
                    <ChevronRight size={14} color="#059669" strokeWidth={2.4} />
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          {/* Linked insurance */}
          {card.linked_insurance_codes && card.linked_insurance_codes.length > 0 ? (
            <View className="px-5 mt-7">
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-3">
                관련 보험 코드
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {card.linked_insurance_codes.map((code) => (
                  <Pressable
                    key={code}
                    onPress={() => router.push({ pathname: '/(tabs)/insurance/[code]', params: { code } })}
                    className="bg-white border border-bg-tertiary rounded-full px-3.5 py-2 active:bg-bg-secondary shadow-sm flex-row items-center"
                  >
                    <Text className="text-fg-primary text-xs font-bold font-mono">{code}</Text>
                    <ChevronRight size={14} color="#059669" strokeWidth={2.4} />
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          {/* F011: Personal Library link row — R191 */}
          <View className="mt-6 mx-5">
            <PersonalLibraryLinkRow guidelineId={guideline.id} />
          </View>

          {/* Source / disclosure (F020 출처·검수 footer) */}
          <View className="mt-8 mx-5 bg-bg-secondary rounded-2xl p-5">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
              출처
            </Text>
            <Text className="text-fg-primary text-sm leading-6">
              {guideline.title_ko} · {guideline.version}
            </Text>
            <View className="flex-row flex-wrap mt-2 gap-x-3 gap-y-1">
              <Text className="text-fg-tertiary text-xs">
                <Text className="font-bold">검수 학회 · </Text>
                {guideline.society.name_ko}
              </Text>
              {guideline.published_at ? (
                <Text className="text-fg-tertiary text-xs">
                  <Text className="font-bold">검수일 · </Text>
                  {guideline.published_at}
                </Text>
              ) : null}
            </View>
            {sourceUrl ? (
              <Text className="text-fg-tertiary text-xs mt-1.5" numberOfLines={1}>
                {sourceUrl}
              </Text>
            ) : null}
            <Text className="text-fg-tertiary text-2xs mt-2 leading-5">
              본 화면은 메타데이터·코드 인덱스만 표시. 임상 권고는 학회 본문에서 확인.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* F120: sticky disclaimer footer (F021 lang-aware) */}
      <DisclaimerFooter lang={lang} />
    </View>
  );
}
