/**
 * R207 — 외래 탭 (private = 개원의 segment 전용).
 *
 * Phase 1 구현 (PHI-safe, 기존 surface 재사용):
 *   - 팔로우업 환자 bridge (기존 /profile/followup — 메타 link 만)
 *   - 외래 5분 카드: 흔한 외래 빠른 참고 시나리오 (정보 카드 + deep link, 본문 X)
 *   - 보험 코드 레퍼런스: 기존 /(tabs)/insurance 탭 재사용 (로직 중복 X)
 *   - 외래 도구: /calc · /scores 의 외래 관련 점수 link
 *
 * PHI 0: 환자 list / 기록 / 식별자 저장·표시 절대 X (원래 계획의 환자 list 는 금지).
 * 0byte: 가이드라인 본문 저장 X — 메타데이터 + 링크만.
 * F250: 명사형 only. 동사 (처방·투여·권고·시행·진단·처치) 사용 X.
 */

import { useRouter } from 'expo-router';
import {
  CalendarCheck,
  ChevronRight,
  ClipboardList,
  Receipt,
} from 'lucide-react-native';
import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { ExpandableSection } from '@/ui/molecules/ExpandableSection';

/** 외래 5분 빠른 참고 카드 — 정보 표현 (명사형). 본문 저장 X, 메타 + deep link 만. */
interface QuickCard {
  id: string;
  titleKo: string;
  subtitleKo: string;
  /** 연결 가능한 in-app route (없으면 카드 표시만). */
  route?: '/(tabs)/guidelines' | '/calc' | '/(tabs)/insurance';
}

const OPD_QUICK_CARDS: readonly QuickCard[] = [
  {
    id: 'htn-followup',
    titleKo: '고혈압 정기 방문 참고',
    subtitleKo: '혈압 분류 · 추적 주기 메모',
    route: '/(tabs)/guidelines',
  },
  {
    id: 'dm-followup',
    titleKo: '당뇨 추적 지표 참고',
    subtitleKo: 'HbA1c · 합병증 선별 항목',
    route: '/(tabs)/guidelines',
  },
  {
    id: 'lipid-panel',
    titleKo: '이상지질혈증 수치 참고',
    subtitleKo: 'LDL 목표 구간 분류',
    route: '/(tabs)/guidelines',
  },
  {
    id: 'uri-triage',
    titleKo: '상기도 감염 분류 참고',
    subtitleKo: '바이러스 · 세균 감별 지표',
    route: '/(tabs)/guidelines',
  },
  {
    id: 'health-screen',
    titleKo: '건강검진 결과 해석 참고',
    subtitleKo: '국가검진 항목 기준치',
    route: '/(tabs)/guidelines',
  },
  {
    id: 'vaccine-schedule',
    titleKo: '성인 예방접종 일정 참고',
    subtitleKo: '연령별 권장 접종 목록',
    route: '/(tabs)/guidelines',
  },
] as const;

/** 외래 관련 점수 — 만성질환 / 흔한 외래 상황 위주. /scores/[code] live registry. */
interface OpdTool {
  id: string;
  titleKo: string;
  subtitleKo: string;
  /** live score code → /scores/[code]. */
  scoreCode: string;
}

const OPD_TOOLS: readonly OpdTool[] = [
  {
    id: 'chads-vasc',
    titleKo: 'CHA₂DS₂-VASc',
    subtitleKo: '심방세동 뇌졸중 위험 점수',
    scoreCode: 'chads-vasc',
  },
  {
    id: 'has-bled',
    titleKo: 'HAS-BLED',
    subtitleKo: '항응고 출혈 위험 점수',
    scoreCode: 'has-bled',
  },
  {
    id: 'curb-65',
    titleKo: 'CURB-65',
    subtitleKo: '지역사회 폐렴 중증도 분류',
    scoreCode: 'curb-65',
  },
] as const;

export default function OpdTabScreen() {
  const router = useRouter();

  return (
    <SafeAreaView
      className="flex-1 bg-bg-primary dark:bg-bg-d-primary"
      accessibilityLabel="외래 탭"
    >
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 96 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="mb-6">
          <Eyebrow>외래</Eyebrow>
          <Text
            className="text-fg-primary dark:text-fg-d-primary text-2xl font-bold"
            accessibilityRole="header"
          >
            외래 모드
          </Text>
          <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-2">
            5분 진료 카드 · 만성질환 관리 · 보험 참고
          </Text>
        </View>

        {/* Existing followup bridge (메타 link 만 — PHI 저장 X) */}
        <Pressable
          onPress={() => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            router.push('/profile/followup' as any);
          }}
          accessibilityRole="button"
          accessibilityLabel="팔로우업 환자 목록 열기"
          className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4 py-4 mb-6 flex-row items-center active:opacity-80"
        >
          <CalendarCheck size={20} color="#059669" />
          <View className="flex-1 ml-3">
            <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold">
              팔로우업 환자
            </Text>
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-0.5">
              만성질환 정기 방문 관리
            </Text>
          </View>
          <ChevronRight size={16} color="#8B95A1" />
        </Pressable>

        {/* 외래 5분 카드 — 흔한 외래 빠른 참고 (정보 카드, deep link, 본문 X) */}
        <View className="mb-6">
          <Eyebrow>외래 5분 카드</Eyebrow>
          <View className="mt-1">
            <ExpandableSection
              title="흔한 외래 빠른 참고"
              count={OPD_QUICK_CARDS.length}
              defaultOpen
              testID="opd-quick-cards"
            >
              <View className="gap-2 pt-2">
                {OPD_QUICK_CARDS.map((card) => (
                  <Pressable
                    key={card.id}
                    onPress={() => {
                      if (card.route) {
                        router.push(card.route as never);
                      }
                    }}
                    disabled={!card.route}
                    accessibilityRole={card.route ? 'button' : 'text'}
                    accessibilityLabel={
                      card.route ? `${card.titleKo} 열기` : card.titleKo
                    }
                    className="flex-row items-center gap-3 bg-bg-secondary dark:bg-bg-d-tertiary rounded-xl px-3 py-3 active:opacity-70"
                  >
                    <View className="w-8 h-8 rounded-lg bg-accent-50 items-center justify-center flex-shrink-0">
                      <ClipboardList size={15} color="#10B981" strokeWidth={2} />
                    </View>
                    <View className="flex-1">
                      <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-semibold">
                        {card.titleKo}
                      </Text>
                      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-0.5">
                        {card.subtitleKo}
                      </Text>
                    </View>
                    {card.route ? (
                      <ChevronRight size={15} color="#8B95A1" />
                    ) : null}
                  </Pressable>
                ))}
              </View>
            </ExpandableSection>
          </View>
        </View>

        {/* 보험 코드 레퍼런스 — 기존 insurance 탭 재사용 (로직 중복 X) */}
        <View className="mb-6">
          <Eyebrow>보험 코드 레퍼런스</Eyebrow>
          <Pressable
            onPress={() => router.push('/(tabs)/insurance' as never)}
            accessibilityRole="button"
            accessibilityLabel="보험 코드 레퍼런스 열기"
            className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4 py-4 mt-1 flex-row items-center active:opacity-80"
          >
            <View className="w-9 h-9 rounded-xl bg-accent-50 items-center justify-center flex-shrink-0">
              <Receipt size={18} color="#10B981" strokeWidth={2} />
            </View>
            <View className="flex-1 ml-3">
              <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold">
                EDI · KDC 코드 검색
              </Text>
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-0.5">
                급여 분류 · 자기부담률 참고
              </Text>
            </View>
            <ChevronRight size={16} color="#8B95A1" />
          </Pressable>
        </View>

        {/* 외래 도구 — 외래 관련 점수 link (/scores · /calc) */}
        <View className="mb-6">
          <Eyebrow>외래 도구</Eyebrow>
          <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm mt-1">
            {OPD_TOOLS.map((tool, idx, arr) => (
              <Pressable
                key={tool.id}
                onPress={() =>
                  router.push({
                    pathname: '/scores/[code]',
                    params: { code: tool.scoreCode },
                  })
                }
                accessibilityRole="button"
                accessibilityLabel={`${tool.titleKo} 열기`}
                className={`flex-row items-center justify-between px-4 py-3.5${
                  idx === arr.length - 1
                    ? ''
                    : ' border-b border-bg-tertiary dark:border-bg-d-tertiary'
                } active:bg-bg-secondary dark:active:bg-bg-d-tertiary`}
              >
                <View className="flex-1">
                  <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-semibold">
                    {tool.titleKo}
                  </Text>
                  <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-0.5">
                    {tool.subtitleKo}
                  </Text>
                </View>
                <ChevronRight size={16} color="#8B95A1" />
              </Pressable>
            ))}
          </View>
          <Pressable
            onPress={() => router.push('/calc')}
            accessibilityRole="button"
            accessibilityLabel="점수 · 계산기 전체 보기"
            className="flex-row items-center justify-center gap-1 mt-3 py-2 active:opacity-70"
          >
            <Text className="text-accent-600 dark:text-accent-400 text-xs font-semibold">
              점수 · 계산기 전체 보기
            </Text>
            <ChevronRight size={13} color="#10B981" />
          </Pressable>
        </View>

        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs text-center px-4">
          개원의 segment 전용 — 회진 대신 외래 중심 워크플로
        </Text>
      </ScrollView>
      <DisclaimerFooter lang="ko" />
    </SafeAreaView>
  );
}
