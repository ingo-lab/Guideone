/**
 * R173 — 교육 탭 (attending segment 전용).
 *
 * Phase 1 = stub screen. R175+에서 풀 구현 예정 (페르소나 critique R173-T0):
 *   - 학습 카드 share (기존 R168 studyCards 확장)
 *   - 케이스 컨퍼런스 template
 *   - 후학 progress tracker
 *
 * Critique 신호: "두 가지 (share + 컨퍼런스 template) 가 있어야 재방문" —
 * stub 으로는 교수가 다시 안 옴. R175 우선순위 높음.
 *
 * F250: 명사형 only.
 */

import { useRouter } from 'expo-router';
import {
  ClipboardCheck,
  GraduationCap,
  Presentation,
  Users,
} from 'lucide-react-native';
import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useStudyCardsStore } from '@/stores/studyCards';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';

export default function TeachTabScreen() {
  const router = useRouter();
  const studyCardCount = useStudyCardsStore((s) => Object.keys(s.byId).length);

  return (
    <SafeAreaView
      className="flex-1 bg-bg-primary dark:bg-bg-d-primary"
      accessibilityLabel="교육 탭"
    >
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 96 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="mb-6">
          <Eyebrow>교육</Eyebrow>
          <Text
            className="text-fg-primary dark:text-fg-d-primary text-2xl font-bold"
            accessibilityRole="header"
          >
            교육 도구
          </Text>
          <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-2">
            학습 카드 share · 케이스 컨퍼런스 · 후학 progress
          </Text>
        </View>

        {/* Existing studyCards bridge */}
        <Pressable
          onPress={() => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            router.push('/(tabs)/notes?filter=study' as any);
          }}
          accessibilityRole="button"
          accessibilityLabel="학습 카드 라이브러리 열기"
          className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4 py-4 mb-4 flex-row items-center active:opacity-80"
        >
          <GraduationCap size={20} color="#059669" />
          <View className="flex-1 ml-3">
            <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold">
              학습 카드 라이브러리
            </Text>
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-0.5">
              {`현재 카드 ${studyCardCount}장 · 향후 share 기능 추가`}
            </Text>
          </View>
          <Text className="text-accent-500 dark:text-accent-400 text-xs font-semibold">{'›'}</Text>
        </Pressable>

        {/* Coming-soon placeholders */}
        <View className="mb-6">
          <Eyebrow>준비 중</Eyebrow>
          <View className="bg-bg-secondary dark:bg-bg-d-secondary rounded-2xl p-4 mt-3 gap-3">
            <View className="flex-row items-center gap-3">
              <Presentation size={18} color="#8B95A1" />
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm">
                케이스 컨퍼런스 template
              </Text>
            </View>
            <View className="flex-row items-center gap-3">
              <Users size={18} color="#8B95A1" />
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm">
                전공의 progress tracker
              </Text>
            </View>
            <View className="flex-row items-center gap-3">
              <ClipboardCheck size={18} color="#8B95A1" />
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm">
                학습 카드 → 후학 공유 link
              </Text>
            </View>
          </View>
        </View>

        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs text-center px-4">
          교수 segment 전용 — 회진 교육과 학회 발표 자료 관리
        </Text>
      </ScrollView>
      <DisclaimerFooter lang="ko" />
    </SafeAreaView>
  );
}
