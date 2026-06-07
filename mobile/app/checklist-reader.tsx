/**
 * /checklist-reader — 집중 리더 (Hands-free Checklist Reader).
 *
 * 기존 체크리스트를 karaoke 스타일로 "한 단계씩" 크게 보여주는 읽기 보조 화면.
 * 한 단계만 큼직하게 + 앞뒤 단계는 흐리게(peek) + 화면 어디든 탭하면 "다음".
 * 장갑 낀 손·젖은 손으로 시술/인수인계 중 시선이 환자↔폰 오갈 때 자리를 잃지 않게.
 *
 * 라우트 파라미터:
 *   - source=handoff & id=<HandoffTemplate.id>  → handoffChecklists 평탄화
 *   - source=rounds  & id=<RoundsPatient.id>    → 회진 환자 checklist
 *   - title (선택): 헤더에 표시할 체크리스트 이름
 *
 * SaMD 비접촉 경계:
 *   - 이미 존재하는 체크리스트 step 라벨을 "표시"만 한다. 권고·진단 없음.
 *   - auto-advance / setInterval 타이머 없음 — 진행은 수동 탭(다음/이전)만.
 *   - F250: UI 명사형만 ("단계 / 다음 / 이전 / 처음 / 완료 / 진행").
 *   - PHI 0: 일반 체크리스트 텍스트만. 환자 식별자·입력값 없음.
 *
 * 접근성: 큰 터치 타깃(장갑 손), accessibilityRole/Label/Hint, 진행바 progressbar.
 */

import { Stack, useLocalSearchParams } from 'expo-router';
import { CheckCircle2, ChevronLeft, ChevronUp, Hand, RotateCcw } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Fonts } from '@/constants/theme';
import { getTemplateById } from '@/data/handoffChecklists';
import {
  clampIndex,
  isLastStep,
  nextIndex,
  prevIndex,
  progress,
  toReaderStepsFromCheckList,
  toReaderStepsFromHandoff,
  type ReaderStep,
} from '@/features/checklistReader/readerState';
import { useRoundsStore } from '@/features/rounds/store';
import { useSafeBack } from '@/lib/useSafeBack';
import { Eyebrow } from '@/ui/atoms/Eyebrow';

// ---------------------------------------------------------------------------
// Header
// ---------------------------------------------------------------------------

interface ReaderHeaderProps {
  titleKo: string;
  onBack: () => void;
}

function ReaderHeader({ titleKo, onBack }: ReaderHeaderProps) {
  return (
    <View className="flex-row items-center px-2 pt-1 pb-2">
      <Pressable
        onPress={onBack}
        className="p-3 active:opacity-60"
        accessibilityRole="button"
        accessibilityLabel="뒤로"
      >
        <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
      </Pressable>
      <Text className="text-fg-primary text-base font-extrabold ml-1 flex-1" numberOfLines={1}>
        {titleKo}
      </Text>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Empty / invalid state
// ---------------------------------------------------------------------------

function ReaderEmpty({ onBack }: { onBack: () => void }) {
  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false, animation: 'slide_from_right' }} />
      <SafeAreaView edges={['top']} className="flex-1 bg-bg-primary">
        <ReaderHeader titleKo="집중 리더" onBack={onBack} />
        <View className="flex-1 items-center justify-center px-8">
          <View className="w-14 h-14 rounded-2xl bg-bg-secondary items-center justify-center mb-4">
            <Hand size={26} color="#8B95A1" strokeWidth={1.8} />
          </View>
          <Text className="text-fg-secondary text-base font-extrabold text-center">
            표시할 체크리스트가 없습니다
          </Text>
          <Text className="text-fg-tertiary text-sm mt-2 text-center leading-5">
            인수인계 또는 회진 화면에서 체크리스트를 선택한 뒤 다시 열어주세요.
          </Text>
          <Pressable
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel="뒤로"
            className="mt-7 bg-brand-500 rounded-2xl px-8 py-4 active:opacity-80"
          >
            <Text className="text-white text-base font-extrabold">뒤로</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Param resolution
// ---------------------------------------------------------------------------

function firstParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? '';
  return value ?? '';
}

/** 라우트 파라미터 → ReaderStep[] + 기본 제목 해석. */
function useResolvedSteps(): { steps: ReaderStep[]; titleKo: string } {
  const params = useLocalSearchParams<{
    source?: string;
    id?: string;
    title?: string;
  }>();
  const source = firstParam(params.source);
  const id = firstParam(params.id);
  const titleParam = firstParam(params.title).trim();

  // 회진 환자 checklist 는 store 구독이 필요 → 항상 hook 호출(조건부 X).
  const getPatient = useRoundsStore((s) => s.getPatient);

  return useMemo(() => {
    if (source === 'handoff' && id) {
      const template = getTemplateById(id);
      return {
        steps: toReaderStepsFromHandoff(template),
        titleKo: titleParam || template?.nameKo || '집중 리더',
      };
    }
    if (source === 'rounds' && id) {
      const patient = getPatient(id);
      return {
        steps: toReaderStepsFromCheckList(patient?.checklist),
        titleKo: titleParam || '회진 체크리스트',
      };
    }
    return { steps: [], titleKo: titleParam || '집중 리더' };
  }, [source, id, titleParam, getPatient]);
}

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------

export default function ChecklistReaderScreen() {
  const onBack = useSafeBack();
  const { steps, titleKo } = useResolvedSteps();
  const total = steps.length;

  const [index, setIndex] = useState(0);
  // "완료" 상태: 사용자가 마지막 단계에서 "완료" 탭 → finished. 자동 진행 아님.
  const [finished, setFinished] = useState(false);

  const safeIndex = clampIndex(index, total);

  if (total === 0) {
    return <ReaderEmpty onBack={onBack} />;
  }

  const current = steps[safeIndex];
  const prevStep = safeIndex > 0 ? steps[safeIndex - 1] : null;
  const nextStep = safeIndex < total - 1 ? steps[safeIndex + 1] : null;
  const onLast = isLastStep(safeIndex, total);
  const pct = Math.round(progress(safeIndex, total) * 100);

  function goNext() {
    if (onLast) {
      setFinished(true);
      return;
    }
    setIndex((i) => nextIndex(i, total));
  }

  function goPrev() {
    if (finished) {
      setFinished(false);
      return;
    }
    setIndex((i) => prevIndex(i));
  }

  function restart() {
    setFinished(false);
    setIndex(0);
  }

  // -------------------------------------------------------------------------
  // 완료 상태
  // -------------------------------------------------------------------------
  if (finished) {
    return (
      <View className="flex-1 bg-bg-primary">
        <Stack.Screen options={{ headerShown: false, animation: 'slide_from_right' }} />
        <SafeAreaView edges={['top']} className="flex-1 bg-bg-primary">
          <ReaderHeader titleKo={titleKo} onBack={onBack} />
          <View className="flex-1 items-center justify-center px-8">
            <View className="w-20 h-20 rounded-3xl bg-accent-50 items-center justify-center mb-5">
              <CheckCircle2 size={40} color="#059669" strokeWidth={2} />
            </View>
            <Text className="text-fg-primary text-3xl font-extrabold tracking-tight">완료</Text>
            <Text className="text-fg-secondary text-base mt-2 text-center leading-6">
              {total}단계 모두 확인했습니다.
            </Text>
            <View className="flex-row gap-3 mt-9">
              <Pressable
                onPress={goPrev}
                accessibilityRole="button"
                accessibilityLabel="이전 단계"
                accessibilityHint="마지막 단계로 돌아갑니다"
                style={{ minHeight: 56 }}
                className="flex-row items-center bg-bg-secondary rounded-2xl px-6 active:opacity-70"
              >
                <Text className="text-fg-primary text-base font-extrabold">이전</Text>
              </Pressable>
              <Pressable
                onPress={restart}
                accessibilityRole="button"
                accessibilityLabel="처음부터 다시"
                accessibilityHint="첫 단계로 돌아갑니다"
                style={{ minHeight: 56 }}
                className="flex-row items-center bg-brand-500 rounded-2xl px-6 active:opacity-80"
              >
                <RotateCcw size={18} color="#FFFFFF" strokeWidth={2.4} />
                <Text className="text-white text-base font-extrabold ml-2">처음</Text>
              </Pressable>
            </View>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  // -------------------------------------------------------------------------
  // 리더 상태
  // -------------------------------------------------------------------------
  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false, animation: 'slide_from_right' }} />
      <SafeAreaView edges={['top']} className="flex-1 bg-bg-primary">
        <ReaderHeader titleKo={titleKo} onBack={onBack} />

        {/* Progress bar + N / M */}
        <View className="px-5 pt-1 pb-3">
          <View className="flex-row items-center justify-between mb-2">
            <Eyebrow color="#0F7575">진행</Eyebrow>
            <Text
              className="text-brand-700 text-base font-extrabold"
              style={{ fontFamily: Fonts.monoBold }}
              accessibilityLabel={`${total}단계 중 ${safeIndex + 1}단계`}
            >
              {safeIndex + 1} / {total}
            </Text>
          </View>
          <View
            className="h-2.5 rounded-full bg-bg-secondary overflow-hidden"
            accessibilityRole="progressbar"
            accessibilityValue={{ min: 0, max: total, now: safeIndex + 1 }}
          >
            <View
              style={{
                width: `${pct}%`,
                height: '100%',
                borderRadius: 999,
                backgroundColor: '#10B981',
              }}
            />
          </View>
        </View>

        {/* Tap-anywhere stage — the whole content area advances (수동 탭만). */}
        <Pressable
          onPress={goNext}
          accessibilityRole="button"
          accessibilityLabel={`${current.labelKo}. ${safeIndex + 1}번째 단계`}
          accessibilityHint="화면을 누르면 다음 단계로 이동합니다"
          className="flex-1 active:opacity-95"
        >
          <ScrollView
            contentContainerStyle={{
              flexGrow: 1,
              justifyContent: 'center',
              paddingHorizontal: 24,
              paddingVertical: 16,
            }}
            showsVerticalScrollIndicator={false}
          >
            {/* Dimmed peek of previous step */}
            {prevStep ? (
              <Text
                className="text-fg-tertiary text-lg font-bold text-center mb-6"
                numberOfLines={2}
                style={{ opacity: 0.4 }}
              >
                {prevStep.labelKo}
              </Text>
            ) : (
              <View className="mb-6" style={{ height: 28 }} />
            )}

            {/* Dominant current step */}
            <Text
              className="text-fg-primary text-center"
              style={{ fontFamily: Fonts.korean, fontSize: 34, fontWeight: '800', lineHeight: 44 }}
              accessibilityRole="header"
            >
              {current.labelKo}
            </Text>
            {current.detailKo ? (
              <Text
                className="text-fg-secondary text-center mt-4"
                style={{ fontSize: 17, lineHeight: 26 }}
              >
                {current.detailKo}
              </Text>
            ) : null}

            {/* Dimmed peek of next step */}
            {nextStep ? (
              <Text
                className="text-fg-tertiary text-lg font-bold text-center mt-6"
                numberOfLines={2}
                style={{ opacity: 0.4 }}
              >
                {nextStep.labelKo}
              </Text>
            ) : (
              <View className="mt-6" style={{ height: 28 }} />
            )}

            {/* Tap hint */}
            <View className="flex-row items-center justify-center mt-10 opacity-50">
              <ChevronUp size={14} color="#8B95A1" strokeWidth={2.4} />
              <Text className="text-fg-tertiary text-xs ml-1">화면 아무 곳이나 눌러 다음</Text>
            </View>
          </ScrollView>
        </Pressable>

        {/* Controls — big targets for gloved hands */}
        <View className="px-5 pt-2 pb-3">
          {/* Big full-width 다음 / 완료 button */}
          <Pressable
            onPress={goNext}
            accessibilityRole="button"
            accessibilityLabel={onLast ? '완료' : '다음 단계'}
            accessibilityHint="다음 단계로 이동합니다"
            style={{ minHeight: 64 }}
            className="bg-brand-500 rounded-2xl items-center justify-center active:opacity-80"
          >
            <Text className="text-white text-xl font-extrabold">{onLast ? '완료' : '다음'}</Text>
          </Pressable>

          {/* Secondary controls: 이전 / 처음 */}
          <View className="flex-row gap-3 mt-3">
            <Pressable
              onPress={goPrev}
              disabled={safeIndex === 0}
              accessibilityRole="button"
              accessibilityLabel="이전 단계"
              accessibilityState={{ disabled: safeIndex === 0 }}
              style={{ minHeight: 52 }}
              className={`flex-1 rounded-2xl items-center justify-center active:opacity-70 bg-bg-secondary ${
                safeIndex === 0 ? 'opacity-40' : ''
              }`}
            >
              <Text className="text-fg-primary text-base font-extrabold">이전</Text>
            </Pressable>
            <Pressable
              onPress={restart}
              disabled={safeIndex === 0}
              accessibilityRole="button"
              accessibilityLabel="처음부터 다시"
              accessibilityState={{ disabled: safeIndex === 0 }}
              style={{ minHeight: 52 }}
              className={`flex-1 flex-row rounded-2xl items-center justify-center active:opacity-70 bg-bg-secondary ${
                safeIndex === 0 ? 'opacity-40' : ''
              }`}
            >
              <RotateCcw size={15} color="#4E5968" strokeWidth={2.4} />
              <Text className="text-fg-primary text-base font-extrabold ml-1.5">처음</Text>
            </Pressable>
          </View>

          {/* Reading-aid disclaimer */}
          <Text className="text-fg-tertiary text-2xs text-center mt-3 leading-4">
            참고용 단계 표시 · 자동 진행 없음 (수동 탭) · 실제 확인은 직접 수행
          </Text>
        </View>
      </SafeAreaView>
    </View>
  );
}
