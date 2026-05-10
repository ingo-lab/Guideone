/**
 * profile/account/email.tsx — 이메일 변경 (Phase 0 stub)
 *
 * Phase 0: shows a "coming in Phase 1" message + support mailto link.
 * Phase 1: replace body with email re-verification flow (Supabase Auth
 *   updateUser({ email: newEmail }) + confirmation email).
 *
 * F120: DisclaimerFooter at bottom.
 */

import * as Linking from 'expo-linking';
import { Stack, useRouter } from 'expo-router';
import { ChevronLeft, Mail } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { t } from '@/i18n/strings';
import { useAuthStore } from '@/stores/auth';
import { useSettingsStore } from '@/stores/settings';

export default function AccountEmailScreen() {
  const router = useRouter();
  const lang = useSettingsStore((s) => s.lang);
  const user = useAuthStore((s) => s.user);

  const currentEmail = user?.email ?? '';

  return (
    <View style={{ flex: 1, backgroundColor: '#FAFBFC' }}>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        {/* Header */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 8,
            paddingTop: 4,
            paddingBottom: 8,
          }}
        >
          <Pressable
            onPress={() => router.back()}
            style={{ padding: 12 }}
            accessibilityRole="button"
            accessibilityLabel={t(lang, 'a11y.back')}
          >
            <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
          </Pressable>
          <Text
            style={{
              flex: 1,
              fontSize: 18,
              fontWeight: '800',
              color: '#191F28',
              textAlign: 'center',
              marginRight: 48,
            }}
          >
            {t(lang, 'accountEmail.title')}
          </Text>
        </View>

        {/* Body */}
        <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 32 }}>
          {/* Current email display */}
          {currentEmail ? (
            <View
              style={{
                backgroundColor: '#F2F4F6',
                borderRadius: 14,
                paddingHorizontal: 16,
                paddingVertical: 14,
                marginBottom: 24,
              }}
            >
              <Text style={{ fontSize: 12, color: '#8B95A1', fontWeight: '600', marginBottom: 4 }}>
                {t(lang, 'profileEdit.emailLabel').toUpperCase()}
              </Text>
              <Text style={{ fontSize: 16, color: '#191F28', fontWeight: '600' }}>
                {currentEmail}
              </Text>
            </View>
          ) : null}

          {/* Phase 0 info card */}
          <View
            style={{
              backgroundColor: '#E6F4F4',
              borderRadius: 16,
              paddingHorizontal: 20,
              paddingVertical: 20,
              borderWidth: 1,
              borderColor: '#B2DFDF',
            }}
          >
            <Text
              style={{
                fontSize: 16,
                fontWeight: '700',
                color: '#0F7575',
                marginBottom: 8,
              }}
            >
              {t(lang, 'accountEmail.title')}
            </Text>
            <Text
              style={{
                fontSize: 14,
                color: '#4E5968',
                lineHeight: 22,
              }}
            >
              {t(lang, 'accountEmail.body')}
            </Text>
          </View>

          {/* Support mailto */}
          <Pressable
            onPress={() =>
              Linking.openURL(
                'mailto:bokeumi03@gmail.com?subject=GuideOne%20%EC%9D%B4%EB%A9%94%EC%9D%BC%20%EB%B3%80%EA%B2%BD%20%EC%9A%94%EC%B2%AD',
              ).catch(() => {})
            }
            accessibilityRole="link"
            accessibilityLabel={t(lang, 'accountEmail.contactSupport')}
            style={{
              marginTop: 20,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              paddingVertical: 14,
              borderWidth: 1,
              borderColor: '#0F7575',
              borderRadius: 14,
            }}
          >
            <Mail size={18} color="#0F7575" strokeWidth={2} />
            <Text style={{ fontSize: 14, fontWeight: '700', color: '#0F7575' }}>
              {t(lang, 'accountEmail.contactSupport')}
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>

      {/* F120 — sticky disclaimer */}
      <View
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: 'rgba(250,251,252,0.97)',
          borderTopWidth: 1,
          borderTopColor: '#E0E5EB',
          paddingHorizontal: 20,
          paddingTop: 10,
          paddingBottom: 16,
        }}
      >
        <Text style={{ fontSize: 11, color: '#8B95A1', textAlign: 'center', lineHeight: 16 }}>
          {t(lang, 'disclaimer.short')}
        </Text>
      </View>
    </View>
  );
}
