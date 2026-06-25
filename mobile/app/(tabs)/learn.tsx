import { useRouter } from 'expo-router';
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronLeft,
  Eye,
  GraduationCap,
  Library,
  ListChecks,
  MessageCircle,
  RefreshCw,
  Sparkles,
  Brain,
  X,
} from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { ExpandableSection } from '@/ui/molecules/ExpandableSection';
import { QuickActionTile } from '@/ui/molecules/QuickActionTile';
import { StreakWidget } from '@/ui/molecules/StreakWidget';
import { ExamPrepHubCard } from '@/ui/molecules/ExamPrepHubCard';
import { ReviewBreakdownGlance } from '@/ui/molecules/ReviewBreakdownGlance';
import { DailyCurationCard } from '@/ui/molecules/DailyCurationCard';
import { useSrCardsStore } from '@/stores/srCards';
import { useDailyCurationStore } from '@/stores/dailyCuration';
import { seedSrCardsIfEmpty } from '@/features/sr/seedOnLaunch';
import { formatDateKey } from '@/features/curation/dailyGuideline';

/**
 * 학습 모드 — Round 16 + EDU01 (Round 76).
 *
 * EDU01 추가: FSRS 간격반복 카드 (AnKing 패턴).
 *   - "오늘의 카드" entry → /learn/sr 로 이동
 *   - 기존 Phase 0 flashcard deck 유지 (하단)
 *
 * Phase 0 deck = 10 임상 시나리오 flashcards (기존 기능 유지).
 * FSRS 30 seed cards auto-seeded on mount.
 *
 * v1.0 에서 KMLE 출제빈도 + segment 별 deck 확장 예정.
 */

interface FlashCard {
  id: string;
  front: string;
  frontHint?: string;
  back: {
    keyword: string;
    society: string;
    deepLink?: { label: string; href: string };
  };
}

const DECK: FlashCard[] = [
  {
    id: 'fc_curb65',
    front: '55세 남자, CAP 입원 vs 외래 결정에 쓰는 점수?',
    frontHint: '5개 항목 · 의식·BUN·호흡수·혈압·나이',
    back: {
      keyword: 'CURB-65',
      society: 'ATS / IDSA 2019',
      deepLink: { label: 'CURB-65 계산기 열기', href: '/scores/curb65' },
    },
  },
  {
    id: 'fc_qsofa',
    front: '병동 호출 — 패혈증 빠른 선별 도구?',
    frontHint: '3개 bedside 항목',
    back: {
      keyword: 'qSOFA',
      society: 'SCCM 2021',
      deepLink: { label: 'qSOFA 계산기 열기', href: '/scores/qsofa' },
    },
  },
  {
    id: 'fc_wells',
    front: '하지 부종, DVT 의심 — 전검사 확률 도구?',
    frontHint: '9-point clinical decision rule',
    back: {
      keyword: 'Wells score (DVT)',
      society: 'AHA 2020',
      deepLink: { label: 'Wells DVT 계산기 열기', href: '/scores/wells_dvt' },
    },
  },
  {
    id: 'fc_meld',
    front: '간이식 대기 우선순위 점수?',
    frontHint: 'INR · Cr · Bili · Na',
    back: {
      keyword: 'MELD-Na',
      society: 'OPTN/UNOS',
      deepLink: { label: 'MELD-Na 계산기 열기', href: '/calc/meld_na' },
    },
  },
  {
    id: 'fc_egfr',
    front: '신기능 평가 — 표준 추정 사구체여과율 공식?',
    frontHint: '2021 race-free 버전',
    back: {
      keyword: 'eGFR (CKD-EPI 2021)',
      society: 'KDIGO 2024',
      deepLink: { label: 'eGFR 계산기 열기', href: '/calc/egfr-ckd-epi' },
    },
  },
  {
    id: 'fc_cha2ds2',
    front: 'AF 환자 — 항응고제 결정 위험 점수?',
    frontHint: '7-항목 stroke risk',
    back: {
      keyword: 'CHA₂DS₂-VASc',
      society: 'ESC 2024',
    },
  },
  {
    id: 'fc_anion',
    front: 'HAGMA 산증 — 첫 평가 공식?',
    frontHint: 'Na · Cl · HCO3',
    back: {
      keyword: 'Anion Gap',
      society: 'Standard formula',
      deepLink: { label: 'Anion Gap 계산기 열기', href: '/calc/anion_gap' },
    },
  },
  {
    id: 'fc_gcs',
    front: '의식 저하 환자 — 신경학적 의식 평가 점수?',
    frontHint: 'Eye / Verbal / Motor — 3-15점',
    back: {
      keyword: 'GCS',
      society: 'Teasdale & Jennett 1974',
      deepLink: { label: 'GCS 계산기 열기', href: '/calc/gcs' },
    },
  },
  {
    id: 'fc_aagrad',
    front: '저산소증 감별 — 폐포-동맥 산소 차?',
    frontHint: 'PAO2 - PaO2 · 정상 < 15',
    back: {
      keyword: 'A-a Gradient',
      society: 'Standard formula',
      deepLink: { label: 'A-a Gradient 계산기 열기', href: '/calc/a_a_gradient' },
    },
  },
  {
    id: 'fc_holliday',
    front: '소아 유지수액 계산 — 4/2/1 rule?',
    frontHint: '체중 기반 mL/hr',
    back: {
      keyword: 'Holliday-Segar',
      society: 'Pediatrics 1957',
      deepLink: { label: 'Holliday-Segar 계산기 열기', href: '/calc/holliday_segar' },
    },
  },
];

type CardState = 'unseen' | 'known' | 'unknown';

export default function LearnScreen() {
  const router = useRouter();

  // EDU01 — FSRS store
  const srStats = useSrCardsStore((s) => s.stats);
  const fsrsStats = srStats();

  // EN02 — Daily curation ack state
  const hasAcked = useDailyCurationStore((s) => s.hasAcked);
  const todayKey = formatDateKey(new Date());
  const curationAckedToday = hasAcked(todayKey);

  // Seed 30 sample cards if none exist (idempotent)
  useEffect(() => {
    seedSrCardsIfEmpty();
  }, []);

  // Hooks must run unconditionally — keep state declarations above the
  // segment redirect to avoid hooks-order violations on rehydrate.
  const [idx, setIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [states, setStates] = useState<Record<string, CardState>>({});

  const total = DECK.length;
  const knownCount = useMemo(
    () => Object.values(states).filter((s) => s === 'known').length,
    [states],
  );
  const unknownCount = useMemo(
    () => Object.values(states).filter((s) => s === 'unknown').length,
    [states],
  );
  const progress = (knownCount + unknownCount) / total;
  const card = DECK[idx];
  const isLastCard = idx === total - 1;
  const allReviewed = knownCount + unknownCount === total;

  // Round 33: segment guard 제거 — 학습 탭은 발견 빠른 진입에서만 접근,
  // 모든 사용자에게 열림 (학생 한정 X).

  function mark(state: 'known' | 'unknown') {
    setStates((prev) => ({ ...prev, [card.id]: state }));
    if (!isLastCard) {
      setIdx((i) => i + 1);
      setRevealed(false);
    } else {
      setRevealed(true);
    }
  }

  function reset() {
    setIdx(0);
    setRevealed(false);
    setStates({});
  }

  if (allReviewed) {
    return (
      <View className="flex-1 bg-bg-primary">
        <SafeAreaView edges={['top']} className="flex-1">
          <ScrollView contentContainerClassName="px-5 pb-32" showsVerticalScrollIndicator={false}>
            <View className="flex-row items-center pt-1 pb-3">
              <Pressable
                onPress={() => router.replace('/(tabs)')}
                className="p-3 active:opacity-60"
              >
                <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
              </Pressable>
              <Text className="text-fg-primary text-base font-extrabold ml-1">학습 결과</Text>
            </View>

            <View className="items-center mt-6 mb-8">
              <View className="w-20 h-20 rounded-3xl bg-accent-50 items-center justify-center mb-5">
                <Sparkles size={36} color="#059669" strokeWidth={1.8} />
              </View>
              <Text className="text-fg-primary text-3xl font-extrabold tracking-tight">
                오늘 학습 완료
              </Text>
              <Text className="text-fg-secondary text-sm mt-2 text-center">
                {total}장 모두 한 번씩 보셨어요.
              </Text>
            </View>

            <View className="bg-white border border-bg-tertiary rounded-2xl p-5 shadow-sm mb-4">
              <View className="flex-row">
                <View className="flex-1 items-center">
                  <Text className="text-accent-600 text-3xl font-extrabold tabular-nums">
                    {knownCount}
                  </Text>
                  <Text className="text-fg-tertiary text-2xs font-bold mt-1">알아요</Text>
                </View>
                <View className="w-px bg-bg-tertiary" />
                <View className="flex-1 items-center">
                  <Text className="text-orange-500 text-3xl font-extrabold tabular-nums">
                    {unknownCount}
                  </Text>
                  <Text className="text-fg-tertiary text-2xs font-bold mt-1">다시 볼래요</Text>
                </View>
              </View>
            </View>

            <Pressable
              onPress={reset}
              className="bg-accent-500 active:bg-accent-600 rounded-2xl py-4 items-center shadow-sm flex-row justify-center mb-3"
            >
              <RefreshCw size={16} color="#FFFFFF" strokeWidth={2.4} />
              <Text className="text-white text-base font-extrabold ml-2">다시 학습</Text>
            </Pressable>

            <Pressable
              onPress={() => router.replace('/(tabs)')}
              className="bg-white border border-bg-tertiary rounded-2xl py-4 items-center active:bg-bg-secondary"
            >
              <Text className="text-fg-secondary text-base font-bold">홈으로</Text>
            </Pressable>

            <Text className="text-fg-tertiary text-2xs text-center mt-6 px-4 leading-4">
              Phase 0 · 10장 데모 deck · Anki TSV export 와 segment 별 deck · KMLE 출제빈도는 v1.0
              에서 활성됩니다.
            </Text>
          </ScrollView>
        </SafeAreaView>

        <DisclaimerFooter lang="ko" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-bg-primary">
      <SafeAreaView edges={['top']} className="flex-1">
        {/* Header */}
        <View className="flex-row items-center px-2 pt-1 pb-3">
          <Pressable
            onPress={() => router.replace('/(tabs)')}
            className="p-3 active:opacity-60"
          >
            <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
          </Pressable>
          <Text className="text-fg-primary text-base font-extrabold ml-1">학습 모드</Text>
          <View className="flex-1" />
          <Text className="text-fg-tertiary text-xs tabular-nums mr-4">
            {idx + 1} / {total}
          </Text>
        </View>

        {/* Progress bar */}
        <View className="px-5">
          <View className="h-1 bg-bg-tertiary rounded-full overflow-hidden">
            <View
              className="h-full bg-accent-500"
              style={{ width: `${Math.max(progress * 100, 4)}%` }}
            />
          </View>
        </View>

        <ScrollView contentContainerClassName="px-5 pt-4 pb-44" showsVerticalScrollIndicator={false}>
          {/* EN02 — Daily curation card (top, above StreakWidget). Hide after ack. */}
          {!curationAckedToday ? (
            <DailyCurationCard
              onAck={() =>
                Alert.alert('', '📚 오늘의 카드에 추가됨!', [{ text: '확인' }])
              }
            />
          ) : null}

          {/* EN01 — Streak widget (above FSRS entry) */}
          <View className="-mx-5">
            <StreakWidget />
          </View>

          {/* 통합 복습 글랜스 — 오늘 due 카드를 출처별로(시험·오답·가이드라인·점수) */}
          <View className="mt-5">
            <ReviewBreakdownGlance
              onStart={() => router.push('/learn/sr' as never)}
              testID="learn-review-breakdown"
            />
          </View>

          {/* 시험 정조준 허브 — 목표시험 D-day + 준비도 + 오늘의 정조준 한 장 */}
          <View className="mt-5">
            <ExamPrepHubCard
              onSetExam={() => router.push('/exam-target' as never)}
              onReview={() => router.push('/review-queue')}
              testID="learn-examprep-hub"
            />
            <View className="mt-2 flex-row justify-end" style={{ gap: 14 }}>
              <Pressable
                onPress={() => router.push('/concept-atlas' as never)}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="개념 도감"
                className="px-2 py-1"
              >
                <Text className="text-2xs font-bold text-accent-700 dark:text-accent-300">
                  개념 도감 ›
                </Text>
              </Pressable>
              <Pressable
                onPress={() => router.push('/exam-passes' as never)}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="회독 진도"
                className="px-2 py-1"
              >
                <Text className="text-2xs font-bold text-accent-700 dark:text-accent-300">
                  회독 진도 ›
                </Text>
              </Pressable>
              <Pressable
                onPress={() => router.push('/wrong-notes' as never)}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="오답노트"
                className="px-2 py-1"
              >
                <Text className="text-2xs font-bold text-accent-700 dark:text-accent-300">
                  오답노트 ›
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Learning modes 2×2 grid */}
          <View className="mt-5 mb-5">
            <Eyebrow>학습 모드</Eyebrow>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
              <View style={{ width: '48%', flexGrow: 1 }}>
                <QuickActionTile
                  icon={GraduationCap}
                  label="케이스 시뮬"
                  sub="임상 시나리오"
                  variant="emerald"
                  onPress={() => router.push('/learn/case/list' as never)}
                />
              </View>
              <View style={{ width: '48%', flexGrow: 1 }}>
                <QuickActionTile
                  icon={ListChecks}
                  label="MCQ 문제"
                  sub="KMLE 스타일"
                  variant="violet"
                  onPress={() => router.push('/learn/questions' as never)}
                />
              </View>
              <View style={{ width: '48%', flexGrow: 1 }}>
                <QuickActionTile
                  icon={MessageCircle}
                  label="AI 튜터"
                  sub="Claude 기반"
                  variant="brand"
                  onPress={() => router.push('/learn/tutor' as never)}
                />
              </View>
              <View style={{ width: '48%', flexGrow: 1 }}>
                <QuickActionTile
                  icon={Library}
                  label="교재 탐색"
                  sub="가이드라인 북"
                  variant="sky"
                  onPress={() => router.push('/learn/textbook' as never)}
                />
              </View>
            </View>
          </View>

          {/* ── 오늘의 복습 (FSRS 간격반복) — modern spaced repetition ── */}
          <Eyebrow>오늘의 복습</Eyebrow>
          <Pressable
            onPress={() => router.push('/learn/sr' as never)}
            className="bg-white border border-bg-tertiary rounded-2xl p-4 mb-6 shadow-sm flex-row items-center active:bg-bg-secondary"
            accessibilityRole="button"
            accessibilityLabel={`간격반복 학습 — 오늘의 카드 ${fsrsStats.dueToday}장`}
          >
            <View className="w-10 h-10 rounded-xl bg-accent-50 items-center justify-center mr-3">
              <Brain size={20} color="#059669" strokeWidth={2} />
            </View>
            <View className="flex-1">
              <Text className="text-fg-primary text-sm font-extrabold">오늘의 카드</Text>
              <Text className="text-fg-tertiary text-xs mt-0.5">
                FSRS 간격반복 · {fsrsStats.dueToday}장 대기 중
              </Text>
            </View>
            {fsrsStats.dueToday > 0 ? (
              <View className="bg-accent-500 rounded-full px-2.5 py-1 mr-2">
                <Text className="text-white text-xs font-extrabold tabular-nums">
                  {fsrsStats.dueToday}
                </Text>
              </View>
            ) : null}
            <ArrowRight size={16} color="#6B7684" strokeWidth={2.2} />
          </Pressable>

          {/* ── 학습 카드 (Phase 0 데모 deck) — static flashcards ────── */}
          <ExpandableSection title="학습 카드" count={total} testID="learn-deck-section">
            <Eyebrow color="#0F7575">Flashcard #{idx + 1}</Eyebrow>

            {/* Question card */}
            <View className="bg-white border border-bg-tertiary rounded-3xl p-6 shadow-sm min-h-[280px]">
              {!revealed ? (
                <>
                  <Text className="text-fg-primary text-2xl font-extrabold tracking-tight leading-8">
                    {card.front}
                  </Text>
                  {card.frontHint ? (
                    <View className="mt-4 bg-bg-secondary rounded-xl px-4 py-3">
                      <Text className="text-fg-tertiary text-2xs font-bold tracking-wide uppercase mb-1">
                        힌트
                      </Text>
                      <Text className="text-fg-secondary text-sm leading-5">{card.frontHint}</Text>
                    </View>
                  ) : null}
                </>
              ) : (
                <>
                  <Text className="text-fg-tertiary text-2xs font-bold tracking-widest uppercase mb-2">
                    정답
                  </Text>
                  <Text className="text-accent-600 text-3xl font-extrabold tracking-tight leading-9">
                    {card.back.keyword}
                  </Text>
                  <View className="h-px bg-bg-tertiary my-4" />
                  <Text className="text-fg-tertiary text-2xs font-bold tracking-widest uppercase mb-1">
                    출처
                  </Text>
                  <Text className="text-fg-primary text-sm font-semibold">{card.back.society}</Text>

                  {card.back.deepLink ? (
                    <Pressable
                      onPress={() => router.push(card.back.deepLink!.href as never)}
                      className="mt-5 bg-brand-50 border border-brand-100 rounded-xl px-4 py-3 flex-row items-center active:opacity-80"
                    >
                      <Text className="text-brand-700 text-sm font-bold flex-1">
                        {card.back.deepLink.label}
                      </Text>
                      <ArrowRight size={16} color="#0F7575" strokeWidth={2.4} />
                    </Pressable>
                  ) : null}
                </>
              )}
            </View>

            {/* Reveal button */}
            {!revealed ? (
              <Pressable
                onPress={() => setRevealed(true)}
                className="mt-6 bg-fg-primary active:opacity-90 rounded-2xl py-4 items-center flex-row justify-center"
                accessibilityRole="button"
                accessibilityLabel="정답 보기"
              >
                <Eye size={16} color="#FFFFFF" strokeWidth={2.4} />
                <Text className="text-white text-base font-extrabold ml-2">정답 보기</Text>
              </Pressable>
            ) : null}
          </ExpandableSection>
        </ScrollView>

        {/* Sticky action bar — only when revealed */}
        {revealed ? (
          <View className="absolute bottom-12 left-0 right-0 px-5">
            <View className="flex-row gap-3">
              <Pressable
                onPress={() => mark('unknown')}
                className="flex-1 bg-white border border-orange-300 rounded-2xl py-4 items-center flex-row justify-center active:bg-orange-50 shadow-sm"
                accessibilityRole="button"
                accessibilityLabel="다시 볼래요"
              >
                <X size={16} color="#F97316" strokeWidth={2.6} />
                <Text className="text-orange-600 text-base font-extrabold ml-2">다시</Text>
              </Pressable>
              <Pressable
                onPress={() => mark('known')}
                className="flex-1 bg-accent-500 active:bg-accent-600 rounded-2xl py-4 items-center flex-row justify-center shadow-sm"
                accessibilityRole="button"
                accessibilityLabel="알아요"
              >
                <Check size={16} color="#FFFFFF" strokeWidth={2.6} />
                <Text className="text-white text-base font-extrabold ml-2">알아요</Text>
              </Pressable>
            </View>
          </View>
        ) : null}
      </SafeAreaView>

      <DisclaimerFooter lang="ko" />
    </View>
  );
}
