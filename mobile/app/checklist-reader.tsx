/**
 * /checklist-reader — 집중 리더 (Hands-free Checklist Reader).
 *
 * 기존 체크리스트를 karaoke 스타일로 "한 단계씩" 크게 보여주는 읽기 보조 화면.
 * 한 단계만 큼직하게 + 앞뒤 단계는 흐리게(peek) + 화면 어디든 탭하면 "다음".
 * 장갑 낀 손·젖은 손으로 시술/인수인계 중 시선이 환자↔폰 오갈 때 자리를 잃지 않게.
 *
 * 라우트 파라미터:
 *   - source=handoff & id=<HandoffTemplate.id>     → handoffChecklists 평탄화
 *   - source=rounds  & id=<RoundsPatient.id>       → 회진 환자 checklist
 *   - source=custom  & id=<CustomChecklist.id>     → 사용자 제작 "내 체크리스트"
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
import {
  CheckCircle2,
  ChevronLeft,
  ChevronUp,
  Hand,
  RotateCcw,
  Undo2,
} from 'lucide-react-native';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Fonts } from '@/constants/theme';
import { getTemplateById } from '@/data/handoffChecklists';
import {
  clampIndex,
  isForwardAdvance,
  isLastStep,
  nextIndex,
  prevIndex,
  progress,
  toReaderStepsFromCheckList,
  toReaderStepsFromCustom,
  toReaderStepsFromHandoff,
  type ReaderStep,
} from '@/features/checklistReader/readerState';
import { useRoundsStore } from '@/features/rounds/store';
import { t } from '@/i18n/strings';
import { useSafeBack } from '@/lib/useSafeBack';
import { ICON_HIT_SLOP } from '@/theme/spacing';
import { useCustomChecklistsStore } from '@/stores/customChecklists';
import { useSettingsStore, type Lang } from '@/stores/settings';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';

// ---------------------------------------------------------------------------
// Header
// ---------------------------------------------------------------------------

interface ReaderHeaderProps {
  title: string;
  onBack: () => void;
  lang: Lang;
}

function ReaderHeader({ title, onBack, lang }: ReaderHeaderProps) {
  return (
    <View className="flex-row items-center px-2 pt-1 pb-2">
      <Pressable
        onPress={onBack}
        hitSlop={ICON_HIT_SLOP}
        className="p-3 active:opacity-60"
        accessibilityRole="button"
        accessibilityLabel={t(lang, 'a11y.back')}
      >
        <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
      </Pressable>
      <Text className="text-fg-primary text-base font-extrabold ml-1 flex-1" numberOfLines={1}>
        {title}
      </Text>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Empty / invalid state
// ---------------------------------------------------------------------------

function ReaderEmpty({ onBack, lang }: { onBack: () => void; lang: Lang }) {
  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false, animation: 'slide_from_right' }} />
      <SafeAreaView edges={['top']} className="flex-1 bg-bg-primary">
        <ReaderHeader title={t(lang, 'reader.headerTitle')} onBack={onBack} lang={lang} />
        <View className="flex-1 items-center justify-center px-8">
          <View className="w-14 h-14 rounded-2xl bg-bg-secondary items-center justify-center mb-4">
            <Hand size={26} color="#8B95A1" strokeWidth={1.8} />
          </View>
          <Text className="text-fg-secondary text-base font-extrabold text-center">
            {t(lang, 'reader.emptyTitle')}
          </Text>
          <Text className="text-fg-tertiary text-sm mt-2 text-center leading-5">
            {t(lang, 'reader.emptyBody')}
          </Text>
          <Pressable
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel={t(lang, 'a11y.back')}
            className="mt-7 bg-brand-500 rounded-2xl px-8 py-4 active:opacity-80"
          >
            <Text className="text-white text-base font-extrabold">{t(lang, 'common.back')}</Text>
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

/**
 * 라우트 파라미터 → ReaderStep[] + 기본 제목 해석.
 *
 * 제목 우선순위: 라우트 title 파라미터 → 체크리스트 DATA 이름(nameKo/titleKo,
 * 번역 안 함) → 로컬라이즈된 기본 라벨. 기본 라벨만 lang 에 따라 t() 로 해석.
 */
function useResolvedSteps(lang: Lang): { steps: ReaderStep[]; title: string } {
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
  // "내 체크리스트" 도 store 구독 필요 → 항상 hook 호출(조건부 X).
  // checklists 배열 참조를 구독해 변경 시 리더가 최신 단계를 반영(루프 안전).
  const customChecklists = useCustomChecklistsStore((s) => s.checklists);

  return useMemo(() => {
    if (source === 'handoff' && id) {
      const template = getTemplateById(id);
      return {
        steps: toReaderStepsFromHandoff(template),
        title: titleParam || template?.nameKo || t(lang, 'reader.headerTitle'),
      };
    }
    if (source === 'rounds' && id) {
      const patient = getPatient(id);
      return {
        steps: toReaderStepsFromCheckList(patient?.checklist),
        title: titleParam || t(lang, 'reader.roundsTitle'),
      };
    }
    if (source === 'custom' && id) {
      const checklist = customChecklists.find((cl) => cl.id === id);
      return {
        steps: toReaderStepsFromCustom(checklist?.steps),
        title: titleParam || checklist?.titleKo || t(lang, 'reader.customTitle'),
      };
    }
    return { steps: [], title: titleParam || t(lang, 'reader.headerTitle') };
  }, [source, id, titleParam, getPatient, customChecklists, lang]);
}

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------

export default function ChecklistReaderScreen() {
  const onBack = useSafeBack();
  const lang = useSettingsStore((s) => s.lang);
  const { steps, title } = useResolvedSteps(lang);
  const total = steps.length;

  const [index, setIndex] = useState(0);
  // "완료" 상태: 사용자가 마지막 단계에서 "완료" 탭 → finished. 자동 진행 아님.
  const [finished, setFinished] = useState(false);
  // 되돌리기 affordance: 직전 탭이 "앞으로 한 단계" 였을 때만 노출, ~4초 후 자동 숨김.
  // 사고성 탭(장갑 손 스침)으로 안전 단계가 경고 없이 넘어가는 것을 방어.
  const [undoVisible, setUndoVisible] = useState(false);
  // setTimeout 핸들 — 추가 이동 / 언마운트 시 정리(누수 방지).
  const undoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 되돌리기 자동 숨김 타이머. undoVisible 이 true 로 바뀔 때마다 새로 무장하고,
  // false 가 되거나 언마운트되면 cleanup 에서 해제 → 타이머 누수 없음.
  const UNDO_VISIBLE_MS = 4000;
  useEffect(() => {
    if (!undoVisible) return;
    undoTimerRef.current = setTimeout(() => {
      setUndoVisible(false);
      undoTimerRef.current = null;
    }, UNDO_VISIBLE_MS);
    return () => {
      if (undoTimerRef.current !== null) {
        clearTimeout(undoTimerRef.current);
        undoTimerRef.current = null;
      }
    };
  }, [undoVisible]);

  const safeIndex = clampIndex(index, total);

  if (total === 0) {
    return <ReaderEmpty onBack={onBack} lang={lang} />;
  }

  const current = steps[safeIndex];
  const prevStep = safeIndex > 0 ? steps[safeIndex - 1] : null;
  const nextStep = safeIndex < total - 1 ? steps[safeIndex + 1] : null;
  const onLast = isLastStep(safeIndex, total);
  const pct = Math.round(progress(safeIndex, total) * 100);

  function goNext() {
    if (onLast) {
      setFinished(true);
      setUndoVisible(false);
      return;
    }
    setIndex((i) => {
      const to = nextIndex(i, total);
      // 앞으로 한 단계 전진했을 때만 되돌리기 노출(제자리·뒤로는 제외).
      setUndoVisible(isForwardAdvance(i, to));
      return to;
    });
  }

  function goPrev() {
    setUndoVisible(false);
    if (finished) {
      setFinished(false);
      return;
    }
    setIndex((i) => prevIndex(i));
  }

  function restart() {
    setUndoVisible(false);
    setFinished(false);
    setIndex(0);
  }

  // 되돌리기 탭 → 기존 prev 로직(한 단계 뒤로) 재사용. 사고성 전진 즉시 취소.
  function undoAdvance() {
    setUndoVisible(false);
    setIndex((i) => prevIndex(i));
  }

  // -------------------------------------------------------------------------
  // 완료 상태
  // -------------------------------------------------------------------------
  if (finished) {
    return (
      <View className="flex-1 bg-bg-primary">
        <Stack.Screen options={{ headerShown: false, animation: 'slide_from_right' }} />
        <SafeAreaView edges={['top']} className="flex-1 bg-bg-primary">
          <ReaderHeader title={title} onBack={onBack} lang={lang} />
          <View className="flex-1 items-center justify-center px-8">
            <View className="w-20 h-20 rounded-3xl bg-accent-50 items-center justify-center mb-5">
              <CheckCircle2 size={40} color="#059669" strokeWidth={2} />
            </View>
            <Text className="text-fg-primary text-3xl font-extrabold tracking-tight">
              {t(lang, 'reader.doneTitle')}
            </Text>
            <Text className="text-fg-secondary text-base mt-2 text-center leading-6">
              {t(lang, 'reader.doneBody').replace('{total}', String(total))}
            </Text>
            <View className="flex-row gap-3 mt-9">
              <Pressable
                onPress={goPrev}
                accessibilityRole="button"
                accessibilityLabel={t(lang, 'reader.prevA11y')}
                accessibilityHint={t(lang, 'reader.prevHintToLast')}
                style={{ minHeight: 56 }}
                className="flex-row items-center bg-bg-secondary rounded-2xl px-6 active:opacity-70"
              >
                <Text className="text-fg-primary text-base font-extrabold">
                  {t(lang, 'reader.prev')}
                </Text>
              </Pressable>
              <Pressable
                onPress={restart}
                accessibilityRole="button"
                accessibilityLabel={t(lang, 'reader.restartA11y')}
                accessibilityHint={t(lang, 'reader.restartHint')}
                style={{ minHeight: 56 }}
                className="flex-row items-center bg-brand-500 rounded-2xl px-6 active:opacity-80"
              >
                <RotateCcw size={18} color="#FFFFFF" strokeWidth={2.4} />
                <Text className="text-white text-base font-extrabold ml-2">
                  {t(lang, 'reader.restart')}
                </Text>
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
        <ReaderHeader title={title} onBack={onBack} lang={lang} />

        {/* Progress bar + N / M */}
        <View className="px-5 pt-1 pb-3">
          <View className="flex-row items-center justify-between mb-2">
            <Eyebrow color="#0F7575">{t(lang, 'reader.progress')}</Eyebrow>
            <Text
              className="text-brand-700 text-base font-extrabold"
              style={{ fontFamily: Fonts.monoBold }}
              accessibilityLabel={t(lang, 'reader.stepCounterA11y')
                .replace('{total}', String(total))
                .replace('{current}', String(safeIndex + 1))}
            >
              {t(lang, 'reader.stepCounter')
                .replace('{current}', String(safeIndex + 1))
                .replace('{total}', String(total))}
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
          accessibilityLabel={t(lang, 'reader.tapStageA11y')
            .replace('{label}', current.labelKo)
            .replace('{n}', String(safeIndex + 1))}
          accessibilityHint={t(lang, 'reader.tapStageHint')}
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

            {/* Dominant current step — announce on step change for hands-free use */}
            <Text
              className="text-fg-primary text-center"
              style={{ fontFamily: Fonts.korean, fontSize: 34, fontWeight: '800', lineHeight: 44 }}
              accessibilityRole="header"
              accessibilityLiveRegion="polite"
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
              <Text className="text-fg-tertiary text-xs ml-1">{t(lang, 'reader.tapHint')}</Text>
            </View>
          </ScrollView>
        </Pressable>

        {/* 되돌리기 affordance — 직전 탭이 한 단계 전진했을 때만, ~4초간 노출.
            사고성 탭으로 안전 단계가 경고 없이 넘어가는 것을 즉시 취소할 수 있게.
            Alert 미사용(비방해). */}
        {undoVisible ? (
          <View className="px-5 pb-1">
            <Pressable
              onPress={undoAdvance}
              accessibilityRole="button"
              accessibilityLabel={t(lang, 'reader.undoA11y')}
              accessibilityHint={t(lang, 'reader.undoHint')}
              accessibilityLiveRegion="polite"
              style={{ minHeight: 48 }}
              className="flex-row items-center justify-between rounded-2xl px-4 bg-warning-50 border border-warning-200 active:opacity-70"
            >
              <Text className="text-warning-900 text-sm font-extrabold">
                {t(lang, 'reader.undoJustMoved')}
              </Text>
              <View className="flex-row items-center">
                <Undo2 size={16} color="#92400E" strokeWidth={2.4} />
                <Text className="text-warning-900 text-sm font-extrabold ml-1.5">
                  {t(lang, 'reader.undo')}
                </Text>
              </View>
            </Pressable>
          </View>
        ) : null}

        {/* Controls — big targets for gloved hands */}
        <View className="px-5 pt-2 pb-3">
          {/* Big full-width 다음 / 완료 button */}
          <Pressable
            onPress={goNext}
            accessibilityRole="button"
            accessibilityLabel={onLast ? t(lang, 'reader.doneA11y') : t(lang, 'reader.nextA11y')}
            accessibilityHint={t(lang, 'reader.nextHint')}
            style={{ minHeight: 64 }}
            className="bg-brand-500 rounded-2xl items-center justify-center active:opacity-80"
          >
            <Text className="text-white text-xl font-extrabold">
              {onLast ? t(lang, 'reader.done') : t(lang, 'reader.next')}
            </Text>
          </Pressable>

          {/* Secondary controls: 이전 / 처음 */}
          <View className="flex-row gap-3 mt-3">
            <Pressable
              onPress={goPrev}
              disabled={safeIndex === 0}
              accessibilityRole="button"
              accessibilityLabel={t(lang, 'reader.prevA11y')}
              accessibilityState={{ disabled: safeIndex === 0 }}
              style={{ minHeight: 52 }}
              className={`flex-1 rounded-2xl items-center justify-center active:opacity-70 bg-bg-secondary ${
                safeIndex === 0 ? 'opacity-40' : ''
              }`}
            >
              <Text className="text-fg-primary text-base font-extrabold">
                {t(lang, 'reader.prev')}
              </Text>
            </Pressable>
            <Pressable
              onPress={restart}
              disabled={safeIndex === 0}
              accessibilityRole="button"
              accessibilityLabel={t(lang, 'reader.restartA11y')}
              accessibilityState={{ disabled: safeIndex === 0 }}
              style={{ minHeight: 52 }}
              className={`flex-1 flex-row rounded-2xl items-center justify-center active:opacity-70 bg-bg-secondary ${
                safeIndex === 0 ? 'opacity-40' : ''
              }`}
            >
              <RotateCcw size={15} color="#4E5968" strokeWidth={2.4} />
              <Text className="text-fg-primary text-base font-extrabold ml-1.5">
                {t(lang, 'reader.restart')}
              </Text>
            </Pressable>
          </View>

          {/* Reading-aid disclaimer */}
          <Text className="text-fg-tertiary text-2xs text-center mt-3 leading-4">
            {t(lang, 'reader.boundaryNote')}
          </Text>
          <DisclaimerFooter lang={lang} />
        </View>
      </SafeAreaView>
    </View>
  );
}
