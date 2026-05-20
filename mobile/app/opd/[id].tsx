/**
 * OPD Quick-Card screen — R195 Phase B (F081)
 *
 * Route: /opd/[id]
 * Entry points:
 *   - Search result card long-press → "외래 카드 열기" bottom sheet → this route
 *   - Search result card "→ 외래" button press → this route
 *   - (future) Home quick-action tile "외래 카드" → this route
 *
 * Params:
 *   id   — guideline catalog id (e.g. "C01")
 *   note — optional pre-filled memo text (passed from long-press context)
 *
 * F120: DisclaimerFooter always present on this clinical screen.
 * F250: title "외래 카드" is informational — not an action verb.
 * Accessibility: back button has accessibilityRole + label.
 */

import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useSettingsStore } from '@/stores/settings';
import { t } from '@/i18n/strings';
import { fg } from '@/theme/tokens';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { OpdQuickCard } from '@/ui/organisms/OpdQuickCard';

export default function OpdQuickCardScreen() {
  const router = useRouter();
  const { id, note } = useLocalSearchParams<{ id: string; note?: string }>();
  const lang = useSettingsStore((s) => s.lang);

  if (!id) {
    return (
      <SafeAreaView
        edges={['top', 'bottom']}
        style={{ flex: 1, backgroundColor: '#FFFFFF' }}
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
      style={{ flex: 1, backgroundColor: '#FFFFFF' }}
    >
      <Stack.Screen options={{ headerShown: false }} />

      {/* ── Header ─────────────────────────────────────────── */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 4,
          paddingTop: 4,
          paddingBottom: 8,
          borderBottomWidth: 1,
          borderBottomColor: '#E5E8EB',
          backgroundColor: '#FFFFFF',
        }}
      >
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
      </View>

      {/* ── Content ─────────────────────────────────────────── */}
      <View style={{ flex: 1 }}>
        <OpdQuickCard guidelineId={id} prefilledNote={note ?? undefined} />
      </View>

      {/* ── F120 Disclaimer ──────────────────────────────────── */}
      <DisclaimerFooter lang={lang} />
    </SafeAreaView>
  );
}
