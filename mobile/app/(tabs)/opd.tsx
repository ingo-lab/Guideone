/**
 * R173 — 외래 탭 (private = 개원의 segment 전용).
 *
 * Phase 1 = stub screen. R174+에서 풀 구현 예정 (페르소나 critique R173-T0):
 *   - OPD 환자 list (회진 환자 list 재사용 + visit type 분리)
 *   - 다음 진료 예약 link
 *   - 처방 history (점수만 — 약물명 X, F250 가드)
 *   - 보험 코드 sidebar
 *
 * Critique 신호: "환자 list + 보험 코드 sidebar 없으면 진입 안 함" —
 * stub 으로 재방문 어려움. R174 = R173 직후 풀 구현 우선순위 #1.
 *
 * F250: 명사형 only. 동사 (처방·투여·권고·시행·진단) 사용 X.
 */

import { useRouter } from 'expo-router';
import {
  CalendarClock,
  CalendarCheck,
  ScrollText,
  Stethoscope,
} from 'lucide-react-native';
import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';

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

        {/* Existing followup bridge */}
        <Pressable
          onPress={() => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            router.push('/profile/followup' as any);
          }}
          accessibilityRole="button"
          accessibilityLabel="팔로우업 환자 목록 열기"
          className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4 py-4 mb-4 flex-row items-center active:opacity-80"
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
          <Text className="text-accent-500 dark:text-accent-400 text-xs font-semibold">{'›'}</Text>
        </Pressable>

        {/* Coming-soon placeholders */}
        <View className="mb-6">
          <Eyebrow>준비 중</Eyebrow>
          <View className="bg-bg-secondary dark:bg-bg-d-secondary rounded-2xl p-4 mt-3 gap-3">
            <View className="flex-row items-center gap-3">
              <Stethoscope size={18} color="#8B95A1" />
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm">
                OPD 환자 list + visit type 분리
              </Text>
            </View>
            <View className="flex-row items-center gap-3">
              <CalendarClock size={18} color="#8B95A1" />
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm">
                다음 진료 예약 link
              </Text>
            </View>
            <View className="flex-row items-center gap-3">
              <ScrollText size={18} color="#8B95A1" />
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm">
                보험 코드 sidebar + 청구 reference
              </Text>
            </View>
          </View>
        </View>

        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs text-center px-4">
          개원의 segment 전용 — 회진 대신 외래 중심 워크플로
        </Text>
      </ScrollView>
      <DisclaimerFooter lang="ko" />
    </SafeAreaView>
  );
}
