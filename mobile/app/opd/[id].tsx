/**
 * OPD Quick-Card screen — R195 Phase B / B.5 (F081)
 *
 * Route: /opd/[id]
 * Entry points:
 *   - Search result card long-press → "외래 카드 열기" → this route (sheet mode)
 *   - Search result card "→ 외래" button press → this route (sheet mode)
 *   - Guideline detail "외래 카드로 보기" CTA → ?mode=fullscreen (fullscreen mode)
 *   - (future) Home quick-action tile "외래 카드" → this route
 *
 * Params:
 *   id   — guideline catalog id (e.g. "C01")
 *   note — optional pre-filled memo text (passed from long-press context)
 *   mode — optional 'fullscreen' | 'sheet'; overrides useSettingsStore.opdCardMode
 *
 * Presentation modes:
 *   sheet      — compact header + back chevron (default)
 *   fullscreen — larger title (18sp), close X button, no visible bottom margin
 *                optimised for 60대+ 교수 페르소나 who prefer big readable layout
 *
 * F120: DisclaimerFooter always present on this clinical screen.
 * F250: title "외래 카드" is informational — not an action verb.
 * Accessibility: close/back button has accessibilityRole + label.
 */

import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronLeft, X } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useSettingsStore } from '@/stores/settings';
import { t } from '@/i18n/strings';
import { fg, bg } from '@/theme/tokens';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { OpdQuickCard } from '@/ui/organisms/OpdQuickCard';

export default function OpdQuickCardScreen() {
  const router = useRouter();
  const { id, note, mode } = useLocalSearchParams<{
    id: string;
    note?: string;
    mode?: string;
  }>();
  const lang = useSettingsStore((s) => s.lang);
  const storedOpdCardMode = useSettingsStore((s) => s.opdCardMode);

  // Query param takes priority; fall back to persisted setting
  const resolvedMode: 'sheet' | 'fullscreen' =
    mode === 'fullscreen' || mode === 'sheet'
      ? mode
      : storedOpdCardMode;

  const isFullscreen = resolvedMode === 'fullscreen';

  if (!id) {
    return (
      <SafeAreaView
        edges={['top', 'bottom']}
        style={{ flex: 1, backgroundColor: bg.primary }}
      >
        <Stack.Screen options={{ headerShown: false }} />
        <View
          style={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            padding: 32,
          }}
        >
          <Text
            style={{ fontSize: 15, color: fg.secondary, textAlign: 'center' }}
          >
            가이드라인 ID 가 없어요.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={{ flex: 1, backgroundColor: bg.primary }}
    >
      <Stack.Screen options={{ headerShown: false }} />

      {/* ── Header ─────────────────────────────────────────── */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 4,
          paddingTop: isFullscreen ? 8 : 4,
          paddingBottom: isFullscreen ? 12 : 8,
          borderBottomWidth: 1,
          borderBottomColor: '#E5E8EB',
          backgroundColor: bg.primary,
        }}
      >
        {isFullscreen ? (
          /* Fullscreen: close X on the right for natural dismissal gesture */
          <>
            <View style={{ width: 48 }} />
            <Text
              style={{
                flex: 1,
                fontSize: 18,
                fontWeight: '800',
                color: fg.primary,
                letterSpacing: -0.3,
                textAlign: 'center',
              }}
              numberOfLines={1}
              accessibilityRole="header"
            >
              {t(lang, 'opd.title')}
            </Text>
            <Pressable
              onPress={() => router.back()}
              style={{ padding: 12 }}
              accessibilityRole="button"
              accessibilityLabel="닫기"
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <X size={22} color={fg.primary} strokeWidth={2.2} />
            </Pressable>
          </>
        ) : (
          /* Sheet: back chevron on the left */
          <>
            <Pressable
              onPress={() => router.back()}
              style={{ padding: 12 }}
              accessibilityRole="button"
              accessibilityLabel="뒤로"
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <ChevronLeft size={24} color={fg.primary} strokeWidth={2.4} />
            </Pressable>
            <Text
              style={{
                flex: 1,
                fontSize: 17,
                fontWeight: '800',
                color: fg.primary,
                letterSpacing: -0.2,
                textAlign: 'center',
                marginRight: 48, // balance back button width
              }}
              numberOfLines={1}
              accessibilityRole="header"
            >
              {t(lang, 'opd.title')}
            </Text>
          </>
        )}
      </View>

      {/* ── Content ─────────────────────────────────────────── */}
      <View style={{ flex: 1 }}>
        <OpdQuickCard
          guidelineId={id}
          prefilledNote={note ?? undefined}
          fullscreen={isFullscreen}
        />
      </View>

      {/* ── F120 Disclaimer ──────────────────────────────────── */}
      <DisclaimerFooter lang={lang} />
    </SafeAreaView>
  );
}
