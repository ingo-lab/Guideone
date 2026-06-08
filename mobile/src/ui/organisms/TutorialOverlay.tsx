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

import { t } from '@/i18n/strings';
import { useSettingsStore } from '@/stores/settings';
import { useTutorialStore, TUTORIAL_STEP_COUNT } from '@/stores/tutorial';

// ---------------------------------------------------------------------------
// Step content
//
// Step copy (title/body) is onboarding chrome → lives in STRINGS and is
// resolved via t(lang, …) at render time. Each step references a STRINGS
// key BASE (e.g. 'tutorial.step1') and the structural arrow/navigation
// metadata stays here.
// ---------------------------------------------------------------------------

interface StepContent {
  /** STRINGS key base — `${key}.title` / `${key}.body`. */
  key: string;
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
  { key: 'tutorial.step1', arrowPosition: 'top', navigateTo: '/(tabs)' },
  { key: 'tutorial.step2', arrowPosition: 'top', navigateTo: null },
  { key: 'tutorial.step3', arrowPosition: 'bottom', navigateTo: '/(tabs)/guidelines' },
  { key: 'tutorial.step4', arrowPosition: 'bottom', navigateTo: '/(tabs)/notes' },
  { key: 'tutorial.step5', arrowPosition: 'bottom', navigateTo: '/(tabs)/profile' },
  { key: 'tutorial.step6', arrowPosition: 'bottom', navigateTo: '/(tabs)/profile' },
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
  const lang = useSettingsStore((s) => s.lang);
  const currentStep = useTutorialStore((s) => s.currentStep);
  const nextStep = useTutorialStore((s) => s.nextStep);
  const skipTutorial = useTutorialStore((s) => s.skipTutorial);

  const isVisible = currentStep !== null;
  const stepData = currentStep !== null ? STEPS[currentStep] : null;
  const humanStep = (currentStep ?? 0) + 1;

  const stepTitle = stepData ? t(lang, `${stepData.key}.title`) : '';
  const stepBody = stepData ? t(lang, `${stepData.key}.body`) : '';

  // Announce step change to screen readers
  useEffect(() => {
    if (isVisible && stepData) {
      AccessibilityInfo.announceForAccessibility(
        t(lang, 'tutorial.a11yAnnounce')
          .replace('{step}', String(humanStep))
          .replace('{total}', String(TUTORIAL_STEP_COUNT))
          .replace('{title}', stepTitle),
      );
    }
  }, [currentStep, isVisible, stepData, humanStep, lang, stepTitle]);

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
        accessibilityLabel={t(lang, 'tutorial.a11yBackdrop')}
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
            accessibilityLabel={t(lang, 'tutorial.a11yBubble')
              .replace('{step}', String(humanStep))
              .replace('{total}', String(TUTORIAL_STEP_COUNT))
              .replace('{title}', stepTitle)}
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
                accessibilityLabel={t(lang, 'tutorial.a11ySkip')}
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
                {stepTitle}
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
                {stepBody}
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
                  accessibilityLabel={t(lang, 'tutorial.a11ySkip')}
                >
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: '700',
                      color: '#6B7280',
                    }}
                  >
                    {t(lang, 'tutorial.skip')}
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
                      ? t(lang, 'tutorial.a11yNext').replace(
                          '{step}',
                          String(humanStep + 1),
                        )
                      : t(lang, 'tutorial.a11yDone')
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
                      ? t(lang, 'tutorial.next')
                          .replace('{step}', String(humanStep))
                          .replace('{total}', String(TUTORIAL_STEP_COUNT))
                      : t(lang, 'tutorial.done')}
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
