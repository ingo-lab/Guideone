/**
 * TutorialOverlay — 5-step coach mark system.
 *
 * Rendered at the root layout level so it floats above all tab screens.
 * Each step dims the full screen and shows a speech-bubble card pointing
 * to the target UI element. Navigation to the correct tab is triggered
 * automatically when the step requires it.
 *
 * A11Y:
 *   - Modal announces itself to screen readers via accessibilityViewIsModal.
 *   - Step counter is exposed as accessibilityLabel on the bubble.
 *   - Both buttons have accessibilityRole="button" + descriptive labels.
 *   - Tap-outside is a no-op (user must use buttons) to prevent accidental
 *     dismiss while navigating with a switch or screen reader.
 *
 * F120 / F250 preserved — no clinical action language in any step copy.
 */

import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { X } from 'lucide-react-native';
import { useEffect } from 'react';
import {
  AccessibilityInfo,
  Modal,
  Pressable,
  Text,
  View,
} from 'react-native';

import { useTutorialStore, TUTORIAL_STEP_COUNT } from '@/stores/tutorial';

// ---------------------------------------------------------------------------
// Step content
// ---------------------------------------------------------------------------

interface StepContent {
  /** Short headline inside the speech bubble */
  title: string;
  /** 1–2 sentence description */
  body: string;
  /**
   * Where the bubble's visual "arrow" points:
   *   'top'    = arrow points upward (bubble is below the element)
   *   'bottom' = arrow points downward (bubble is above the element)
   */
  arrowPosition: 'top' | 'bottom';
  /**
   * Tab to navigate to BEFORE showing this step.
   * null = stay on current tab.
   */
  navigateTo: '/(tabs)' | '/(tabs)/guidelines' | '/(tabs)/notes' | '/(tabs)/profile' | null;
}

const STEPS: StepContent[] = [
  {
    title: '통합 검색',
    body: '여기서 가이드라인, 점수, 약물, 학습 내용을 한 번에 검색할 수 있어요.',
    arrowPosition: 'top',
    navigateTo: '/(tabs)',
  },
  {
    title: '회진 모드',
    body: '환자별 카드, 점수 계산기, 메모를 한 곳에 정리할 수 있어요.',
    arrowPosition: 'top',
    navigateTo: null,
  },
  {
    title: '가이드라인 탭',
    body: '24개 분과 + 5가지 type 필터로 필요한 가이드라인을 빠르게 찾아요.',
    arrowPosition: 'bottom',
    navigateTo: '/(tabs)/guidelines',
  },
  {
    title: '메모 · 팔로업',
    body: '이름 없이 익명으로만 기록해요. 모든 메모는 30일 후 자동 삭제됩니다.',
    arrowPosition: 'bottom',
    navigateTo: '/(tabs)/notes',
  },
  {
    title: '내 정보',
    body: '분과·병원을 설정하면 내 역할에 맞는 가이드라인이 먼저 나와요.',
    arrowPosition: 'bottom',
    navigateTo: '/(tabs)/profile',
  },
  {
    title: '의국 프로토콜',
    body: '대학병원 인증 후 의국 자체 프로토콜을 업로드할 수 있어요. 같은 병원 구성원만 열람 — RLS 로 다른 병원과 완전 격리됩니다.',
    arrowPosition: 'bottom',
    navigateTo: '/(tabs)/profile',
  },
];

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

interface ArrowProps {
  direction: 'up' | 'down';
}

function Arrow({ direction }: ArrowProps) {
  const style =
    direction === 'up'
      ? {
          width: 0,
          height: 0,
          borderLeftWidth: 10,
          borderRightWidth: 10,
          borderBottomWidth: 12,
          borderLeftColor: 'transparent',
          borderRightColor: 'transparent',
          borderBottomColor: '#FFFFFF',
          alignSelf: 'center' as const,
          marginBottom: -1,
        }
      : {
          width: 0,
          height: 0,
          borderLeftWidth: 10,
          borderRightWidth: 10,
          borderTopWidth: 12,
          borderLeftColor: 'transparent',
          borderRightColor: 'transparent',
          borderTopColor: '#FFFFFF',
          alignSelf: 'center' as const,
          marginTop: -1,
        };
  return <View style={style} accessibilityElementsHidden />;
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export function TutorialOverlay() {
  const router = useRouter();
  const currentStep = useTutorialStore((s) => s.currentStep);
  const nextStep = useTutorialStore((s) => s.nextStep);
  const skipTutorial = useTutorialStore((s) => s.skipTutorial);

  const isVisible = currentStep !== null;
  const stepData = currentStep !== null ? STEPS[currentStep] : null;
  const humanStep = (currentStep ?? 0) + 1;

  // Announce step change to screen readers
  useEffect(() => {
    if (isVisible && stepData) {
      AccessibilityInfo.announceForAccessibility(
        `튜토리얼 ${humanStep}단계 / ${TUTORIAL_STEP_COUNT}단계: ${stepData.title}`,
      );
    }
  }, [currentStep, isVisible, stepData, humanStep]);

  // Navigate to the correct tab when the step changes
  useEffect(() => {
    if (!isVisible || !stepData?.navigateTo) return;
    // Small delay so the overlay renders before the tab switch animation
    const tid = setTimeout(() => {
      router.replace(stepData.navigateTo as never);
    }, 80);
    return () => clearTimeout(tid);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStep]);

  function handleNext() {
    try { Haptics.selectionAsync(); } catch {}
    nextStep();
  }

  function handleSkip() {
    try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch {}
    skipTutorial();
  }

  if (!isVisible || !stepData) return null;

  const isTop = stepData.arrowPosition === 'top';

  return (
    <Modal
      visible={isVisible}
      transparent
      animationType="fade"
      statusBarTranslucent
      // a11y: treat entire modal as a modal so VoiceOver traps focus
      accessibilityViewIsModal
    >
      {/* Full-screen dimmed backdrop — tap is a no-op */}
      <Pressable
        style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.65)' }}
        onPress={() => { /* intentionally no-op */ }}
        accessibilityLabel="튜토리얼 오버레이 배경"
        accessibilityElementsHidden
      >
        {/* Centre the bubble vertically */}
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: 24,
          }}
        >
          {/* Stop propagation so tapping bubble doesn't close modal */}
          <Pressable
            onPress={(e) => e.stopPropagation()}
            accessibilityLabel={`튜토리얼 ${humanStep}단계 / ${TUTORIAL_STEP_COUNT}단계: ${stepData.title}`}
            accessibilityRole="none"
            style={{ width: '100%', maxWidth: 380 }}
          >
            {/* Arrow above bubble */}
            {isTop && <Arrow direction="up" />}

            {/* Speech bubble card */}
            <View
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 20,
                padding: 22,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.18,
                shadowRadius: 20,
                elevation: 12,
              }}
            >
              {/* Skip button — top-right corner */}
              <Pressable
                onPress={handleSkip}
                style={{
                  position: 'absolute',
                  top: 14,
                  right: 14,
                  width: 30,
                  height: 30,
                  borderRadius: 15,
                  backgroundColor: '#F3F4F6',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                accessibilityRole="button"
                accessibilityLabel="튜토리얼 건너뛰기"
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <X size={16} color="#6B7280" strokeWidth={2.5} />
              </Pressable>

              {/* Step counter */}
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  marginBottom: 10,
                  gap: 6,
                }}
              >
                {Array.from({ length: TUTORIAL_STEP_COUNT }, (_, i) => (
                  <View
                    key={i}
                    style={{
                      height: 4,
                      borderRadius: 9999,
                      width: i === currentStep ? 20 : 8,
                      backgroundColor: i === currentStep ? '#059669' : '#D1D5DB',
                    }}
                    accessibilityElementsHidden
                  />
                ))}
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: '700',
                    color: '#9CA3AF',
                    marginLeft: 4,
                  }}
                >
                  {humanStep}/{TUTORIAL_STEP_COUNT}
                </Text>
              </View>

              {/* Title */}
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: '800',
                  color: '#0F172A',
                  marginBottom: 8,
                  letterSpacing: -0.3,
                  paddingRight: 32, // don't overlap X button
                }}
                accessibilityRole="header"
              >
                {stepData.title}
              </Text>

              {/* Body */}
              <Text
                style={{
                  fontSize: 14,
                  lineHeight: 22,
                  color: '#4B5563',
                  marginBottom: 20,
                }}
              >
                {stepData.body}
              </Text>

              {/* CTA row */}
              <View style={{ flexDirection: 'row', gap: 10 }}>
                {/* Skip / 건너뛰기 text button */}
                <Pressable
                  onPress={handleSkip}
                  style={{
                    flex: 1,
                    paddingVertical: 13,
                    borderRadius: 14,
                    borderWidth: 1.5,
                    borderColor: '#E5E7EB',
                    alignItems: 'center',
                  }}
                  accessibilityRole="button"
                  accessibilityLabel="튜토리얼 건너뛰기"
                >
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: '700',
                      color: '#6B7280',
                    }}
                  >
                    건너뛰기
                  </Text>
                </Pressable>

                {/* Next / 다음 primary button */}
                <Pressable
                  onPress={handleNext}
                  style={{
                    flex: 2,
                    paddingVertical: 13,
                    borderRadius: 14,
                    backgroundColor: '#059669',
                    alignItems: 'center',
                    shadowColor: '#059669',
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.25,
                    shadowRadius: 8,
                    elevation: 4,
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={
                    humanStep < TUTORIAL_STEP_COUNT
                      ? `다음 — ${humanStep + 1}단계로`
                      : '튜토리얼 완료'
                  }
                >
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: '800',
                      color: '#FFFFFF',
                    }}
                  >
                    {humanStep < TUTORIAL_STEP_COUNT
                      ? `다음 (${humanStep}/${TUTORIAL_STEP_COUNT})`
                      : '완료'}
                  </Text>
                </Pressable>
              </View>
            </View>

            {/* Arrow below bubble */}
            {!isTop && <Arrow direction="down" />}
          </Pressable>
        </View>
      </Pressable>
    </Modal>
  );
}
