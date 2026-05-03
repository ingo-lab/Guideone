/**
 * ReadingModeToggle — Pattern C
 *
 * Floating bottom-right button that switches the guideline detail screen
 * between 'normal' and 'reading' layout modes.
 *
 * Reading mode behaviour:
 *  - Hides community notes, research section, metadata, and archive sections.
 *  - Body text grows by readingFontScale (default ×1.2) with line-height 1.8.
 *  - Body max-width clamps to 720px (web) with extra top padding.
 *  - Keyboard 'r' toggles (web only, via useEffect).
 *  - 200ms opacity + translateY animation on toggle.
 *  - A floating chip in the top-right corner signals active reading mode
 *    and provides font size +/- controls and an exit button.
 *
 * Server component: no — needs animation and keyboard handler.
 * Client boundary: yes.
 *
 * @example
 *   // In GuidelineDetailScreen, render both pieces:
 *   <ReadingModeToggle />
 *   {isReading && <ReadingModeChip />}
 */

import { useCallback, useEffect, useRef } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  Text,
  View,
} from 'react-native';
import { BookOpen, Minus, Plus, X } from 'lucide-react-native';

import { useSettingsStore } from '@/stores/settings';

// ---------------------------------------------------------------------------
// Main floating toggle button
// ---------------------------------------------------------------------------

/**
 * ReadingModeToggle
 *
 * Floating action button anchored bottom-right.
 * Place inside the SafeAreaView alongside the ScrollView — NOT inside the scroll.
 *
 * @example
 *   <View className="flex-1">
 *     <ScrollView>…</ScrollView>
 *     <ReadingModeToggle />
 *   </View>
 */
export function ReadingModeToggle() {
  const mode = useSettingsStore((s) => s.bodyReadingMode);
  const setMode = useSettingsStore((s) => s.setBodyReadingMode);
  const isReading = mode === 'reading';

  const scaleAnim = useRef(new Animated.Value(1)).current;

  const toggle = useCallback(() => {
    // Brief scale pulse on press
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.88, duration: 80, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 120, useNativeDriver: true }),
    ]).start();
    setMode(isReading ? 'normal' : 'reading');
  }, [isReading, setMode, scaleAnim]);

  // Web keyboard shortcut — 'r' toggles reading mode
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    function onKeyDown(e: KeyboardEvent) {
      // Don't fire when focus is inside an input / textarea
      const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key === 'r' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        toggle();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toggle]);

  return (
    <Animated.View
      style={{
        position: 'absolute',
        bottom: 96,  // above the sticky CTA (~72px) + safe margin
        right: 16,
        transform: [{ scale: scaleAnim }],
        // On web — ensure it's above scrollable content
        ...(Platform.OS === 'web' ? { zIndex: 50 } : {}),
      }}
      pointerEvents="box-none"
    >
      <Pressable
        onPress={toggle}
        accessibilityRole="button"
        accessibilityLabel={isReading ? '독서 모드 끄기' : '독서 모드 켜기 (단축키 r)'}
        accessibilityState={{ selected: isReading }}
        className={`w-11 h-11 rounded-full items-center justify-center shadow-md active:opacity-80 ${
          isReading
            ? 'bg-brand-600'
            : 'bg-white border border-bg-tertiary'
        }`}
        style={{ elevation: 4 }}
      >
        <BookOpen
          size={18}
          color={isReading ? '#FFFFFF' : '#4E5968'}
          strokeWidth={2.2}
        />
      </Pressable>
    </Animated.View>
  );
}

// ---------------------------------------------------------------------------
// Active reading mode chip (top-right, shown when reading=true)
// ---------------------------------------------------------------------------

/**
 * ReadingModeChip
 *
 * Floating chip rendered at the top-right of the screen when reading mode
 * is active. Provides:
 *  - Visual indicator "독서 모드"
 *  - Font size +/- buttons
 *  - Exit (X) button
 *
 * @example
 *   {isReading && <ReadingModeChip />}
 */
export function ReadingModeChip() {
  const setMode = useSettingsStore((s) => s.setBodyReadingMode);
  const fontScale = useSettingsStore((s) => s.readingFontScale);
  const setFontScale = useSettingsStore((s) => s.setReadingFontScale);

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
    return () => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }).start();
    };
  }, [fadeAnim]);

  return (
    <Animated.View
      style={{
        position: 'absolute',
        top: Platform.OS === 'web' ? 56 : 52,
        right: 12,
        opacity: fadeAnim,
        transform: [
          {
            translateY: fadeAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [-8, 0],
            }),
          },
        ],
        zIndex: 60,
      }}
      pointerEvents="box-none"
    >
      <View
        className="bg-brand-600 rounded-2xl flex-row items-center px-2.5 py-1.5 shadow-md"
        style={{ elevation: 4, gap: 6 }}
      >
        {/* Label */}
        <Text className="text-white text-2xs font-extrabold">독서 모드</Text>

        {/* Divider */}
        <View className="w-px h-3 bg-white/30" />

        {/* Font size controls */}
        <Pressable
          onPress={() => setFontScale(fontScale - 0.1)}
          accessibilityRole="button"
          accessibilityLabel="글자 작게"
          disabled={fontScale <= 0.8}
          className="w-5 h-5 rounded-full bg-white/20 items-center justify-center active:bg-white/30"
        >
          <Minus size={10} color="#FFFFFF" strokeWidth={2.4} />
        </Pressable>

        <Text className="text-white text-2xs font-bold tabular-nums" style={{ minWidth: 28, textAlign: 'center' }}>
          {Math.round(fontScale * 100)}%
        </Text>

        <Pressable
          onPress={() => setFontScale(fontScale + 0.1)}
          accessibilityRole="button"
          accessibilityLabel="글자 크게"
          disabled={fontScale >= 2.0}
          className="w-5 h-5 rounded-full bg-white/20 items-center justify-center active:bg-white/30"
        >
          <Plus size={10} color="#FFFFFF" strokeWidth={2.4} />
        </Pressable>

        {/* Divider */}
        <View className="w-px h-3 bg-white/30" />

        {/* Exit button */}
        <Pressable
          onPress={() => setMode('normal')}
          accessibilityRole="button"
          accessibilityLabel="독서 모드 끄기"
          className="flex-row items-center gap-0.5 active:opacity-70"
        >
          <X size={11} color="#FFFFFF" strokeWidth={2.4} />
          <Text className="text-white text-2xs font-bold">끄기</Text>
        </Pressable>
      </View>
    </Animated.View>
  );
}
