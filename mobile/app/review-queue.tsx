/**
 * /review-queue — 복습 큐 (Spaced Review Queue) 화면.
 *
 * idea-collider #5. 자동 수련 로그북에 passive 로 쌓인 도구 사용 기록을
 * 능동 학습 루프로 전환: 예전에 찾아봤지만 최근엔 안 본 도구(기억에서
 * 흐려지는 중)를 추려, 한 번의 탭으로 기존 SR(간격 반복) 엔진에 추가.
 *
 * passive → active learning. 학습 도구일 뿐 임상 권고 아님.
 * PHI 0: 로그북 항목(toolCode / category / at)만 사용.
 * 저작권: 카드 본문은 앱 레지스트리 메타만(가이드라인 본문 0 byte).
 * F250: 모든 라벨 명사형("복습 큐", "복습 후보", "복습 카드 추가", "복습하기").
 *
 * 헤더·디자인 토큰·뒤로가기 컨벤션은 /logbook 화면과 동일.
 */

import { Stack, useRouter } from 'expo-router';
import {
  BrainCircuit,
  Check,
  ChevronLeft,
  ChevronRight,
  Layers,
  Plus,
  RefreshCw,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { categoryForCode, displayNameForCode } from '@/features/logbook/categoryForCode';
import { buildReviewCard } from '@/features/reviewQueue/cardContent';
import { selectReviewCandidates } from '@/features/reviewQueue/selectCandidates';
import { useSafeBack } from '@/lib/useSafeBack';
import { useLogbookStore } from '@/stores/logbook';
import { useSrCardsStore } from '@/stores/srCards';
import { useToast } from '@/ui/atoms/Toast';
import { Eyebrow } from '@/ui/atoms/Eyebrow';

/** 한 화면에 노출할 복습 후보 상한. */
const MAX_CANDIDATES = 30;

export default function ReviewQueueScreen() {
  const onBack = useSafeBack();
  const router = useRouter();
  const toast = useToast();

  // 루프 안전: primitive 배열 참조만 셀렉트.
  const entries = useLogbookStore((s) => s.entries);

  // 이번 세션에 추가한 code 집합(추가됨 상태 표시용). addCard 는 멱등.
  const [addedCodes, setAddedCodes] = useState<Set<string>>(() => new Set());

  const candidates = useMemo(
    () => selectReviewCandidates(entries, Date.now(), { limit: MAX_CANDIDATES }),
    [entries],
  );

  function onAdd(code: string) {
    const payload = buildReviewCard(code);
    if (!payload) {
      // 레지스트리에 없는 도구 — 카드를 만들 수 없음(드물게 deprecated code).
      toast.show('이 도구는 복습 카드로 추가할 수 없습니다');
      return;
    }
    useSrCardsStore.getState().addCard(payload);
    setAddedCodes((prev) => {
      const next = new Set(prev);
      next.add(code);
      return next;
    });
    toast.show(`${displayNameForCode(code)} 복습 카드 추가됨`);
  }

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false, animation: 'slide_from_right' }} />
      <SafeAreaView edges={['top']} className="flex-1 bg-bg-primary">
        {/* Header */}
        <View className="flex-row items-center px-2 pt-1 pb-2">
          <Pressable
            onPress={onBack}
            className="p-3 active:opacity-60"
            accessibilityRole="button"
            accessibilityLabel="뒤로"
          >
            <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
          </Pressable>
          <Text className="text-fg-primary text-base font-extrabold ml-1">복습 큐</Text>
          <View className="flex-1" />
          <Pressable
            onPress={() => router.push('/learn/sr' as never)}
            className="px-3 py-2 active:opacity-60 flex-row items-center"
            accessibilityRole="button"
            accessibilityLabel="복습하기"
          >
            <Text className="text-brand-700 text-sm font-extrabold mr-0.5">복습하기</Text>
            <ChevronRight size={16} color="#0F7575" strokeWidth={2.4} />
          </Pressable>
        </View>

        <ScrollView contentContainerClassName="pb-16" showsVerticalScrollIndicator={false}>
          {/* Title block */}
          <View className="px-5 pt-1 pb-2">
            <View className="flex-row items-center mb-2">
              <BrainCircuit size={12} color="#0F7575" strokeWidth={2.4} />
              <Text className="text-brand-700 text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                간격 반복 학습
              </Text>
            </View>
            <Text className="text-fg-primary text-2xl font-extrabold tracking-tight leading-8">
              복습 큐
            </Text>
            <Text className="text-fg-secondary text-sm mt-1.5 leading-5">
              예전에 찾아봤지만 최근엔 안 본 도구를 모았습니다. 한 번의 탭으로 복습 카드에
              담아 간격 반복으로 다시 익혀 보세요.
            </Text>
          </View>

          {candidates.length === 0 ? (
            /* Empty state — coaching */
            <View className="mx-5 mt-8 bg-bg-secondary rounded-2xl p-8 items-center">
              <RefreshCw size={28} color="#8B95A1" strokeWidth={1.8} />
              <Text className="text-fg-secondary text-sm font-bold mt-3">
                복습 후보가 아직 없습니다
              </Text>
              <Text className="text-fg-tertiary text-2xs mt-2 text-center leading-5">
                점수·계산기·용량 참고 도구를 사용하면 복습 후보가 쌓입니다. 한 번
                열어 본 도구가 며칠 지나 기억에서 흐려질 때쯤 이 목록에 나타납니다.
              </Text>
              <Pressable
                onPress={() => router.push('/learn/sr' as never)}
                className="mt-5 bg-brand-500 rounded-xl px-5 py-3 active:opacity-80"
                accessibilityRole="button"
                accessibilityLabel="복습하기"
              >
                <Text className="text-white text-sm font-extrabold">복습 카드 보기</Text>
              </Pressable>
            </View>
          ) : (
            <>
              {/* Count summary */}
              <View className="mx-5 mt-3 bg-brand-500 rounded-2xl px-5 py-4">
                <Text className="text-brand-100 text-2xs font-bold tracking-wide uppercase">
                  복습 후보
                </Text>
                <Text className="text-white text-4xl font-extrabold tabular-nums mt-1">
                  {candidates.length}
                  <Text className="text-brand-100 text-base font-bold"> 개</Text>
                </Text>
              </View>

              {/* Candidate list */}
              <View className="mt-7 px-5">
                <View className="flex-row items-center mb-3">
                  <Layers size={13} color="#0F7575" strokeWidth={2.2} />
                  <View className="ml-1.5">
                    <Eyebrow color="#0F7575">복습 후보 목록</Eyebrow>
                  </View>
                </View>
                <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                  {candidates.map((c, i) => {
                    const added = addedCodes.has(c.toolCode);
                    const name = displayNameForCode(c.toolCode);
                    const category = categoryForCode(c.toolCode);
                    return (
                      <View
                        key={c.toolCode}
                        className={`px-4 py-3.5 flex-row items-center ${
                          i !== candidates.length - 1 ? 'border-b border-bg-tertiary' : ''
                        }`}
                      >
                        <View className="flex-1 mr-3">
                          <Text
                            className="text-fg-primary text-sm font-bold"
                            numberOfLines={1}
                          >
                            {name}
                          </Text>
                          <Text className="text-fg-tertiary text-2xs mt-0.5" numberOfLines={1}>
                            {category} · {c.daysSinceLastOpen}일 전 · {c.openCount}회
                          </Text>
                        </View>
                        {added ? (
                          <View
                            className="flex-row items-center rounded-xl px-3 py-2"
                            style={{ backgroundColor: '#E6F4F4' }}
                          >
                            <Check size={14} color="#0F7575" strokeWidth={2.6} />
                            <Text className="text-brand-700 text-2xs font-extrabold ml-1">
                              추가됨
                            </Text>
                          </View>
                        ) : (
                          <Pressable
                            onPress={() => onAdd(c.toolCode)}
                            className="flex-row items-center bg-brand-500 rounded-xl px-3 py-2 active:opacity-80"
                            accessibilityRole="button"
                            accessibilityLabel={`${name} 복습 카드 추가`}
                          >
                            <Plus size={14} color="#FFFFFF" strokeWidth={2.6} />
                            <Text className="text-white text-2xs font-extrabold ml-1">
                              복습 카드 추가
                            </Text>
                          </Pressable>
                        )}
                      </View>
                    );
                  })}
                </View>
              </View>

              {/* Disclaimer */}
              <View className="mt-6 mx-5 bg-bg-secondary rounded-2xl p-4">
                <Text className="text-fg-tertiary text-2xs leading-5">
                  본 목록은 앱 도구 사용 기록 기반의 학습 참고용 요약입니다. 환자 정보·진단·
                  계산 결과는 포함되지 않으며, 복습 카드 본문은 앱이 보유한 도구 메타데이터만
                  사용합니다.
                </Text>
              </View>
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
