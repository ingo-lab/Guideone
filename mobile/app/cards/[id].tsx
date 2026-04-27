import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  GitBranch,
  Pill,
  Stethoscope,
} from 'lucide-react-native';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  fetchCard,
  fetchCards,
  type CardSection,
} from '@/lib/api';
import { useBookmarksStore } from '@/stores/bookmarks';
import { useSettingsStore } from '@/stores/settings';

type Lang = 'ko' | 'en';

// ───── 권고 등급 → 색·라벨 매핑 ─────
const REC_TONES: Record<string, { bg: string; text: string; dot: string; label: string }> = {
  'Class I': { bg: 'bg-rec-classI/10', text: 'text-rec-classI', dot: 'bg-rec-classI', label: 'CLASS I · 권고' },
  'Class IIa': { bg: 'bg-rec-classIIa/15', text: 'text-rec-classIIa', dot: 'bg-rec-classIIa', label: 'CLASS IIA · 타당' },
  'Class IIb': { bg: 'bg-rec-classIIb/15', text: 'text-rec-classIIb', dot: 'bg-rec-classIIb', label: 'CLASS IIB · 고려' },
  'Class III': { bg: 'bg-rec-classIII/10', text: 'text-rec-classIII', dot: 'bg-rec-classIII', label: 'CLASS III · 비권고' },
};

const CARD_TYPE_LABEL_KO: Record<string, string> = {
  diagnosis: '진단',
  treatment: '치료',
  drug: '약',
  score: '점수',
  caution: '주의',
};

// ───── 섹션 별 렌더 ─────

function CriteriaList({ section, lang }: { section: Extract<CardSection, { type: 'criteria_list' }>; lang: Lang }) {
  return (
    <View className="bg-white border border-bg-tertiary rounded-2xl p-5 shadow-sm">
      {section.heading ? (
        <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-3">
          {section.heading}
        </Text>
      ) : null}
      <View className="gap-2.5">
        {section.items.map((item, i) => (
          <View key={i} className="flex-row">
            <View className="w-5 mt-1">
              <View className="w-1.5 h-1.5 rounded-full bg-accent-500" />
            </View>
            <Text className="text-fg-primary text-base leading-6 flex-1">{item}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function NoteSection({ section }: { section: Extract<CardSection, { type: 'note' }> }) {
  return (
    <View className="bg-info/5 border border-info/20 rounded-2xl p-5">
      {section.heading ? (
        <View className="flex-row items-center mb-2">
          <View className="w-1.5 h-1.5 rounded-full bg-info mr-2" />
          <Text className="text-info text-2xs font-extrabold tracking-widest uppercase">
            {section.heading}
          </Text>
        </View>
      ) : null}
      <Text className="text-fg-primary text-sm leading-6">{section.text}</Text>
    </View>
  );
}

function AlgorithmSteps({ section }: { section: Extract<CardSection, { type: 'algorithm' }> }) {
  return (
    <View className="gap-2.5">
      {section.steps.map((s, i) => {
        const tone = s.rec ? REC_TONES[s.rec] : null;
        return (
          <View key={i} className="bg-white border border-bg-tertiary rounded-2xl p-5 shadow-sm">
            <View className="flex-row items-start">
              <View className="w-9 h-9 rounded-full bg-brand-50 items-center justify-center mr-3 mt-0.5">
                <Text className="text-brand-700 text-sm font-extrabold">{s.step}</Text>
              </View>
              <View className="flex-1">
                <View className="flex-row items-center gap-2 mb-1.5 flex-wrap">
                  <Text className="text-fg-primary text-base font-extrabold">{s.label}</Text>
                  {tone ? (
                    <View className={`${tone.bg} px-2 py-0.5 rounded-md`}>
                      <Text className={`${tone.text} text-2xs font-extrabold tracking-wide`}>
                        {tone.label}
                      </Text>
                    </View>
                  ) : null}
                </View>
                <Text className="text-fg-secondary text-sm leading-6">{s.detail}</Text>
              </View>
            </View>
          </View>
        );
      })}
    </View>
  );
}

function DecisionTreeSection({ section }: { section: Extract<CardSection, { type: 'decision_tree' }> }) {
  return (
    <View className="gap-2.5">
      {section.branches.map((b, i) => {
        const tone = b.rec ? REC_TONES[b.rec] : null;
        return (
          <View key={i} className="bg-white border border-bg-tertiary rounded-2xl p-5 shadow-sm">
            <View className="flex-row items-center mb-2">
              <GitBranch size={14} color="#8B95A1" strokeWidth={2.2} />
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                조건
              </Text>
            </View>
            <Text className="text-fg-primary text-sm leading-6 mb-3">{b.condition}</Text>

            <View className="flex-row items-center bg-accent-50 px-3 py-2 rounded-xl">
              <ChevronRight size={16} color="#059669" strokeWidth={2.4} />
              <Text className="text-accent-700 text-sm font-extrabold ml-1.5 flex-1" numberOfLines={2}>
                {b.action}
              </Text>
              {tone ? (
                <View className={`${tone.bg} px-2 py-0.5 rounded-md`}>
                  <Text className={`${tone.text} text-2xs font-extrabold tracking-wide`}>
                    {tone.label}
                  </Text>
                </View>
              ) : null}
            </View>

            {b.note ? (
              <Text className="text-fg-tertiary text-xs mt-2.5 leading-5">{b.note}</Text>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

function DrugListSection({ section }: { section: Extract<CardSection, { type: 'drug_list' }> }) {
  return (
    <View className="gap-2">
      {section.items.map((d, i) => {
        const tone = d.rec ? REC_TONES[d.rec] : null;
        return (
          <View key={i} className="bg-white border border-bg-tertiary rounded-2xl p-4 shadow-sm">
            <View className="flex-row items-center mb-1 gap-2 flex-wrap">
              <View className="w-7 h-7 rounded-full bg-accent-50 items-center justify-center">
                <Pill size={14} color="#059669" strokeWidth={2.2} />
              </View>
              <Text className="text-fg-primary text-base font-extrabold">{d.drug}</Text>
              {tone ? (
                <View className={`${tone.bg} px-2 py-0.5 rounded-md`}>
                  <Text className={`${tone.text} text-2xs font-extrabold tracking-wide`}>
                    {tone.label}
                  </Text>
                </View>
              ) : null}
            </View>
            {d.indication ? (
              <Text className="text-fg-secondary text-sm leading-6 ml-9">
                <Text className="text-fg-tertiary">적응증: </Text>
                {d.indication}
              </Text>
            ) : null}
            {d.duration ? (
              <Text className="text-fg-secondary text-sm leading-6 ml-9">
                <Text className="text-fg-tertiary">기간: </Text>
                {d.duration}
              </Text>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

function WarningListSection({ section }: { section: Extract<CardSection, { type: 'warning_list' }> }) {
  return (
    <View className="bg-warning/5 border border-warning/30 rounded-2xl p-5">
      <View className="flex-row items-center mb-3">
        <AlertTriangle size={14} color="#F59E0B" strokeWidth={2.4} />
        <Text className="text-warning text-2xs font-extrabold tracking-widest uppercase ml-1.5">
          주의
        </Text>
      </View>
      <View className="gap-2.5">
        {section.items.map((item, i) => (
          <View key={i} className="flex-row">
            <Text className="text-warning text-sm font-extrabold mr-2">!</Text>
            <Text className="text-fg-primary text-sm leading-6 flex-1">{item}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function renderSection(s: CardSection, lang: Lang, key: number) {
  switch (s.type) {
    case 'criteria_list':
      return <CriteriaList key={key} section={s} lang={lang} />;
    case 'note':
      return <NoteSection key={key} section={s} />;
    case 'algorithm':
      return <AlgorithmSteps key={key} section={s} />;
    case 'decision_tree':
      return <DecisionTreeSection key={key} section={s} />;
    case 'drug_list':
      return <DrugListSection key={key} section={s} />;
    case 'warning_list':
      return <WarningListSection key={key} section={s} />;
  }
}

// ───── Screen ─────

export default function CardDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const settingsLang = useSettingsStore((s) => s.lang);
  const [bodyLang, setBodyLang] = useState<Lang>(settingsLang);
  const isBookmarked = useBookmarksStore((s) => s.isBookmarked(id ?? ''));
  const toggleBookmark = useBookmarksStore((s) => s.toggle);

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
  const body = bodyLang === 'en' && card.body_en ? card.body_en : card.body_ko;
  const title = bodyLang === 'en' && card.title_en ? card.title_en : card.title_ko;
  const tone = card.recommendation ? REC_TONES[card.recommendation] : null;
  const cardTypeLabel = CARD_TYPE_LABEL_KO[card.card_type] ?? card.card_type;
  const siblings =
    allQ.data?.cards.filter((c) => c.id !== card.id).sort((a, b) => a.order_idx - b.order_idx) ?? [];

  function onBookmark() {
    const becameBookmarked = toggleBookmark({
      cardId: card.id,
      titleKo: card.title_ko,
      guidelineTitleKo: guideline.title_ko,
      societyCode: guideline.society.code,
      recommendation: card.recommendation,
      reviewedAt: null,
    });
    if (becameBookmarked) {
      Alert.alert('즐겨찾기 추가', '내 정보 → 즐겨찾기 에서 볼 수 있어요.');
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
            <Pressable onPress={onBookmark} className="p-3 active:opacity-60">
              <Bookmark
                size={22}
                color={isBookmarked ? '#10B981' : '#4E5968'}
                strokeWidth={2}
                fill={isBookmarked ? '#10B981' : 'transparent'}
              />
            </Pressable>
          </View>

          {/* Provenance line */}
          <View className="px-5">
            <View className="flex-row items-center flex-wrap">
              <View className="bg-brand-50 px-2 py-0.5 rounded-md">
                <Text className="text-brand-700 text-2xs font-extrabold">
                  {guideline.society.name_ko}
                </Text>
              </View>
              <Text className="text-fg-tertiary text-xs ml-2">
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
              {title}
            </Text>

            {/* Lang toggle — radio group for screen readers */}
            <View
              accessibilityRole="radiogroup"
              accessibilityLabel="카드 본문 언어 선택"
              className="flex-row mt-4 bg-bg-secondary rounded-full p-0.5 self-start"
            >
              <Pressable
                onPress={() => setBodyLang('ko')}
                accessibilityRole="radio"
                accessibilityLabel="한국어"
                accessibilityState={{ selected: bodyLang === 'ko' }}
                className={`px-4 py-1.5 rounded-full ${bodyLang === 'ko' ? 'bg-white shadow-sm' : ''}`}
              >
                <Text className={`text-xs font-bold ${bodyLang === 'ko' ? 'text-fg-primary' : 'text-fg-tertiary'}`}>
                  한국어
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setBodyLang('en')}
                disabled={!card.body_en}
                accessibilityRole="radio"
                accessibilityLabel="English"
                accessibilityState={{ selected: bodyLang === 'en', disabled: !card.body_en }}
                className={`px-4 py-1.5 rounded-full ${bodyLang === 'en' ? 'bg-white shadow-sm' : ''} ${!card.body_en ? 'opacity-40' : ''}`}
              >
                <Text className={`text-xs font-bold ${bodyLang === 'en' ? 'text-fg-primary' : 'text-fg-tertiary'}`}>
                  English
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Body sections */}
          <View className="px-5 mt-6 gap-4">
            {body.sections.map((s, i) => renderSection(s, bodyLang, i))}
          </View>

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
                    onPress={() =>
                      Alert.alert(code, '점수 계산기 화면은 다음 task 에서 활성됩니다.')
                    }
                    className="bg-white border border-bg-tertiary rounded-full px-3.5 py-2 active:bg-bg-secondary shadow-sm flex-row items-center"
                  >
                    <Text className="text-fg-primary text-xs font-bold">{code}</Text>
                    <ChevronRight size={14} color="#8B95A1" strokeWidth={2.2} />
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
                    onPress={() => router.push({ pathname: '/insurance/[code]', params: { code } })}
                    className="bg-white border border-bg-tertiary rounded-full px-3.5 py-2 active:bg-bg-secondary shadow-sm flex-row items-center"
                  >
                    <Text className="text-fg-primary text-xs font-bold font-mono">{code}</Text>
                    <ChevronRight size={14} color="#059669" strokeWidth={2.4} />
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          {/* Sibling cards */}
          {siblings.length > 0 ? (
            <View className="mt-8 px-5">
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-3">
                이 가이드라인의 다른 카드
              </Text>
              <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                {siblings.map((s, i) => (
                  <Pressable
                    key={s.id}
                    onPress={() => router.push(`/cards/${s.id}`)}
                    className={`px-4 py-3.5 flex-row items-center active:bg-bg-secondary ${
                      i < siblings.length - 1 ? 'border-b border-bg-tertiary' : ''
                    }`}
                  >
                    <Text className="text-fg-tertiary text-xs font-extrabold w-7">
                      {s.order_idx}
                    </Text>
                    <View className="flex-1 mr-2">
                      <Text className="text-fg-primary text-sm font-semibold" numberOfLines={1}>
                        {s.title_ko}
                      </Text>
                      <Text className="text-fg-tertiary text-2xs mt-0.5">
                        {CARD_TYPE_LABEL_KO[s.card_type] ?? s.card_type}
                        {s.recommendation ? ` · ${s.recommendation}` : ''}
                      </Text>
                    </View>
                    <ChevronRight size={14} color="#8B95A1" strokeWidth={2.2} />
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          {/* Source */}
          <View className="mt-8 mx-5 bg-bg-secondary rounded-2xl p-5">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
              출처
            </Text>
            <Text className="text-fg-primary text-sm leading-6">
              {guideline.title_ko} ({guideline.version})
            </Text>
            {guideline.source_url ? (
              <Text className="text-fg-tertiary text-xs mt-1" numberOfLines={1}>
                {guideline.source_url}
              </Text>
            ) : null}
            <Text className="text-fg-tertiary text-2xs mt-2 leading-5">
              draft · 출시 전 학회 reviewer 사인오프 필요
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* Sticky disclaimer (F120) */}
      <View className="absolute bottom-0 left-0 right-0 bg-white/95 border-t border-bg-tertiary px-5 pt-2.5 pb-3">
        <Text className="text-fg-tertiary text-2xs text-center leading-4">
          교육·참고용 · 진료 판단은 의료진의 책임입니다
        </Text>
      </View>
    </View>
  );
}
