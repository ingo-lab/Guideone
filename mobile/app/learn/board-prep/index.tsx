/**
 * R195 Phase D — 분과 보드 prep 화면 (index)
 *
 * 분과 선택 목록. R3/R4 segment 만 접근 가능 (segment guard in learn.tsx entry).
 * 각 분과 카드 수 + 진행률 표시.
 *
 * F120 준수: DisclaimerFooter 필수.
 * F250 준수: 모든 UI 문자열에 액션 동사 없음.
 */
import { useRouter } from 'expo-router';
import { BookOpen, ChevronLeft, ChevronRight } from 'lucide-react-native';
import { useMemo } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import {
  BOARD_PREP_SPECIALTIES,
  SPECIALTY_LABELS,
  getCardCountsBySpecialty,
  type BoardPrepSpecialty,
} from '@/data/boardPrepCards';
import { useAuthStore } from '@/stores/auth';
import { useSrCardsStore } from '@/stores/srCards';

/**
 * R196 Fix 6 — map user's specialty string to a BoardPrepSpecialty key.
 * Auth store stores specialty as freeform string (e.g. 'internal', 'im', '내과').
 * Normalises to a known BoardPrepSpecialty or returns null.
 */
const SPECIALTY_ALIASES: Record<string, BoardPrepSpecialty> = {
  internal: 'internal', im: 'internal', '내과': 'internal',
  surgery: 'surgery', sx: 'surgery', '외과': 'surgery',
  peds: 'peds', '소아과': 'peds', '소아청소년과': 'peds',
  obgyn: 'obgyn', ob: 'obgyn', '산부인과': 'obgyn',
  em: 'em', '응급의학과': 'em', er: 'em',
  fm: 'fm', '가정의학과': 'fm',
  neuro: 'neuro', '신경과': 'neuro',
};

function resolveUserSpecialty(raw: string | undefined): BoardPrepSpecialty | null {
  if (!raw) return null;
  const key = raw.trim().toLowerCase();
  return SPECIALTY_ALIASES[key] ?? null;
}

// Specialty accent background classes (design tokens — no hex)
const SPECIALTY_BG: Record<BoardPrepSpecialty, string> = {
  internal: 'bg-accent-50',
  surgery: 'bg-orange-50',
  peds: 'bg-sky-50',
  obgyn: 'bg-pink-50',
  em: 'bg-red-50',
  fm: 'bg-violet-50',
  neuro: 'bg-amber-50',
};

// Icon fill colors mapped from design tokens
const SPECIALTY_ICON_COLOR: Record<BoardPrepSpecialty, string> = {
  internal: '#059669',   // accent-600
  surgery: '#EA580C',    // orange-600
  peds: '#0284C7',       // sky-600
  obgyn: '#DB2777',      // pink-600
  em: '#DC2626',         // red-600
  fm: '#7C3AED',         // violet-600
  neuro: '#D97706',      // amber-600
};

export default function BoardPrepIndexScreen() {
  const router = useRouter();
  const cardCounts = getCardCountsBySpecialty();
  const getDueCards = useSrCardsStore((s) => s.dueToday);
  const user = useAuthStore((s) => s.user);

  // R196 Fix 6 — resolve user's specialty from profile
  const mySpecialty = useMemo(() => {
    const raw = user?.specialty;
    return resolveUserSpecialty(raw);
  }, [user?.specialty]);

  // Sort: user's specialty first, then others in original order
  const sortedSpecialties = useMemo(() => {
    if (!mySpecialty) return BOARD_PREP_SPECIALTIES;
    return [
      mySpecialty,
      ...BOARD_PREP_SPECIALTIES.filter((s) => s !== mySpecialty),
    ];
  }, [mySpecialty]);

  function getDueCountForDeck(deckId: string): number {
    return getDueCards().filter(
      (c) => c.refId === deckId || c.refId.startsWith(deckId),
    ).length;
  }

  return (
    <View className="flex-1 bg-bg-primary">
      <SafeAreaView edges={['top']} className="flex-1">
        {/* Header */}
        <View className="flex-row items-center px-2 pt-1 pb-3">
          <Pressable
            onPress={() => router.back()}
            className="p-3 active:opacity-60"
            accessibilityRole="button"
            accessibilityLabel="뒤로 가기"
          >
            <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
          </Pressable>
          <View className="flex-1 ml-1">
            <Text className="text-fg-primary text-base font-extrabold">분과 보드 prep</Text>
            <Text className="text-fg-tertiary text-xs mt-0.5">
              R3/R4 대상 · 한국 분과 보드 SR 카드
            </Text>
          </View>
        </View>

        <ScrollView
          contentContainerClassName="px-5 pb-32"
          showsVerticalScrollIndicator={false}
        >
          <Eyebrow>분과 선택</Eyebrow>

          {/* R196 Fix 6 — my specialty header chip when profile is set */}
          {mySpecialty ? (
            <View className="flex-row items-center mb-3 mt-1 gap-1.5">
              <View className="bg-accent-100 border border-accent-200 rounded-full px-2.5 py-1">
                <Text className="text-accent-700 text-2xs font-bold">내 분과 우선</Text>
              </View>
              <Text className="text-fg-tertiary text-2xs">{SPECIALTY_LABELS[mySpecialty]} 상단 표시</Text>
            </View>
          ) : null}

          <View className="gap-3">
            {sortedSpecialties.map((specialty) => {
              const total = cardCounts[specialty];
              const deckId = `board_prep_${specialty}`;
              const dueCount = getDueCountForDeck(deckId);
              const bgClass = SPECIALTY_BG[specialty];
              const iconColor = SPECIALTY_ICON_COLOR[specialty];
              const label = SPECIALTY_LABELS[specialty];
              const isMySpecialty = specialty === mySpecialty;

              return (
                <Pressable
                  key={specialty}
                  onPress={() =>
                    router.push(
                      `/learn/board-prep/specialty?specialty=${specialty}` as never,
                    )
                  }
                  className={`${isMySpecialty ? 'bg-white border-accent-300 shadow-md' : 'bg-bg-secondary border-bg-tertiary'} border rounded-2xl p-4 flex-row items-center active:bg-bg-secondary`}
                  accessibilityRole="button"
                  accessibilityLabel={`${label} 보드 prep, ${total}장 카드${isMySpecialty ? ', 내 분과' : ''}`}
                >
                  <View
                    className={`w-10 h-10 rounded-xl ${isMySpecialty ? bgClass : 'bg-bg-tertiary'} items-center justify-center mr-3`}
                  >
                    <BookOpen size={18} color={isMySpecialty ? iconColor : '#8B95A1'} strokeWidth={2} />
                  </View>
                  <View className="flex-1">
                    <Text className={`${isMySpecialty ? 'text-fg-primary' : 'text-fg-secondary'} text-sm font-extrabold`}>{label}</Text>
                    <Text className="text-fg-tertiary text-xs mt-0.5">
                      핵심 키워드 {total}장
                    </Text>
                  </View>
                  {isMySpecialty ? (
                    <View className="bg-accent-100 border border-accent-200 rounded-full px-2 py-0.5 mr-2">
                      <Text className="text-accent-700 text-2xs font-bold">내 분과</Text>
                    </View>
                  ) : null}
                  {dueCount > 0 ? (
                    <View className="bg-accent-500 rounded-full px-2.5 py-1 mr-2">
                      <Text
                        className="text-white text-xs font-extrabold tabular-nums"
                        accessibilityLabel={`오늘 ${dueCount}장 due`}
                      >
                        {dueCount}
                      </Text>
                    </View>
                  ) : null}
                  <ChevronRight size={16} color="#6B7684" strokeWidth={2.2} />
                </Pressable>
              );
            })}
          </View>

          <Text className="text-fg-tertiary text-2xs text-center mt-6 px-4 leading-4">
            카드 내용은 각 학회 가이드라인 메타데이터 기반 학습용 정보입니다.
            임상 결정의 근거로 사용하지 마세요.
          </Text>
        </ScrollView>
      </SafeAreaView>

      <DisclaimerFooter lang="ko" />
    </View>
  );
}
