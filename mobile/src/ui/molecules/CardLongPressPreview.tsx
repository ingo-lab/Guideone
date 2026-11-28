/**
 * CardLongPressPreview — Long-press bottom-sheet preview molecule.
 *
 * Round 129 — Persona friction #2 fix (R3/R4/교수 with 5-min outpatient slots).
 *
 * Problem: Truncated guideline/score rows force an extra detail-screen tap,
 * costing ~10s in time-sensitive clinical contexts.
 *
 * Solution: Long-press any wrapped row → haptic feedback → bottom-sheet preview
 * with full title, body, and key metadata rows, all without leaving the current
 * screen. "자세히 보기" in the sheet navigates to the detail screen on demand.
 *
 * F120: Not applied to the overlay itself (transient, no clinical action).
 *       The underlying list screen retains its DisclaimerFooter.
 * F250: "자세히 보기" is navigation language, NOT an action verb (no 권고/시행/처방).
 *
 * Accessibility:
 *   - Modal has accessible={true} + accessibilityViewIsModal={true}
 *   - Close pressable has accessibilityLabel="미리보기 닫기" + role="button"
 *   - "자세히 보기" has accessibilityRole="button"
 *   - delayLongPress=300ms keeps accidental trigger rate low (R3/R4 fast-scroll)
 */

import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';

import { useReduceMotion } from '@/hooks/useReduceMotion';
import { Eyebrow } from '@/ui/atoms/Eyebrow';

export interface CardLongPressPreviewProps {
  /** The card content rendered as the pressable surface. */
  children: React.ReactNode;
  preview: {
    eyebrow?: string;
    title: string;
    body?: string;
    metaRows?: Array<{ label: string; value: string }>;
  };
  /** Normal tap navigates as before. */
  onTap: () => void;
}

export function CardLongPressPreview({
  children,
  preview,
  onTap,
}: CardLongPressPreviewProps) {
  const [open, setOpen] = useState(false);
  const reduceMotion = useReduceMotion();

  async function handleLongPress() {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {
      // Native haptics may not be available in emulator — silently ignore.
    }
    setOpen(true);
  }

  function handleDetailPress() {
    setOpen(false);
    onTap();
  }

  return (
    <>
      <Pressable
        onPress={onTap}
        onLongPress={handleLongPress}
        delayLongPress={300}
        accessibilityHint="길게 누르면 미리보기"
      >
        {children}
      </Pressable>

      <Modal
        visible={open}
        transparent
        animationType={reduceMotion ? 'fade' : 'slide'}
        onRequestClose={() => setOpen(false)}
        accessible
        accessibilityViewIsModal
      >
        {/* Backdrop — tap to dismiss */}
        <Pressable
          style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.4)',
            justifyContent: 'flex-end',
          }}
          onPress={() => setOpen(false)}
          accessibilityLabel="미리보기 닫기"
          accessibilityRole="button"
        >
          {/* Sheet — stops event propagation so backdrop tap-only closes */}
          <Pressable
            style={{
              backgroundColor: '#FFFFFF',
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              padding: 20,
              paddingBottom: 40,
            }}
            // Prevent backdrop press propagating through the sheet
            onPress={() => {/* no-op: stops propagation */}}
          >
            {/* Drag handle */}
            <View
              style={{
                width: 36,
                height: 4,
                backgroundColor: '#E5E7EB',
                borderRadius: 2,
                alignSelf: 'center',
                marginBottom: 16,
              }}
              accessibilityElementsHidden
            />

            {preview.eyebrow ? (
              <Eyebrow color="#0B5C5C">{preview.eyebrow}</Eyebrow>
            ) : null}

            <Text
              style={{
                fontSize: 18,
                fontWeight: '800',
                color: '#191F28',
                letterSpacing: -0.3,
                marginBottom: 8,
              }}
              accessibilityRole="header"
            >
              {preview.title}
            </Text>

            {preview.body ? (
              <Text
                style={{
                  fontSize: 14,
                  color: '#4E5968',
                  lineHeight: 22,
                  marginBottom: 12,
                }}
              >
                {preview.body}
              </Text>
            ) : null}

            {preview.metaRows?.map((row) => (
              <View
                key={row.label}
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  paddingVertical: 6,
                }}
              >
                <Text style={{ fontSize: 12, color: '#8B95A1' }}>
                  {row.label}
                </Text>
                <Text
                  style={{ fontSize: 12, color: '#191F28', fontWeight: '600' }}
                >
                  {row.value}
                </Text>
              </View>
            ))}

            <Pressable
              onPress={handleDetailPress}
              style={{
                marginTop: 16,
                height: 44,
                borderRadius: 12,
                backgroundColor: '#084848',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              accessibilityRole="button"
              accessibilityLabel="자세히 보기"
            >
              <Text
                style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 14 }}
              >
                자세히 보기
              </Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}
