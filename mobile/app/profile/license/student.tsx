/**
 * HM01 — Student Verification screen
 *
 * Form: .ac.kr email + 학교명 + 학번
 * On success → tier='student', status='approved', navigate back to /profile/license.
 *
 * Route: /profile/license/student
 * F120 / F350: DisclaimerFooter required.
 */

import * as Haptics from 'expo-haptics';
import { Stack, useRouter } from 'expo-router';
import { ChevronLeft, GraduationCap, CheckCircle, AlertCircle } from 'lucide-react-native';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { fg } from '@/theme/tokens';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { useAuthStore } from '@/stores/auth';

export default function StudentVerificationScreen() {
  const router = useRouter();
  const submitStudentVerification = useAuthStore((s) => s.submitStudentVerification);

  const [email, setEmail] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [studentNumber, setStudentNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [numberError, setNumberError] = useState<string | null>(null);

  function validate(): boolean {
    let ok = true;
    setEmailError(null);
    setNumberError(null);

    if (!/^[\w.-]+@[\w.-]+\.ac\.kr$/i.test(email.trim())) {
      setEmailError('.ac.kr 이메일 주소만 허용됩니다 (예: user@snu.ac.kr)');
      ok = false;
    }
    if (!/^\d{4}-?\d{4,8}$/.test(studentNumber.trim())) {
      setNumberError('올바른 학번을 입력하세요 (예: 2021-12345)');
      ok = false;
    }
    return ok;
  }

  async function handleSubmit() {
    if (!validate()) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    setLoading(true);
    // Simulate brief async work (real API call in Sprint 2B)
    await new Promise((r) => setTimeout(r, 600));

    const result = submitStudentVerification({ email: email.trim(), studentNumber: studentNumber.trim() });
    setLoading(false);

    if (result.success) {
      setSuccess(true);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      // Navigate back after a short delay so the success state is visible
      setTimeout(() => {
        router.replace('/profile/license');
      }, 1400);
    } else {
      setEmailError('인증에 실패했습니다. 이메일과 학번을 다시 확인해주세요.');
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  }

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} className="flex-1">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="flex-1"
        >
          <ScrollView
            contentContainerClassName="pb-28"
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Header */}
            <View className="flex-row items-center px-2 pt-1 pb-3">
              <Pressable
                onPress={() => router.back()}
                className="p-3 active:opacity-60"
                accessibilityRole="button"
                accessibilityLabel="뒤로"
              >
                <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
              </Pressable>
              <Text className="text-fg-primary text-base font-extrabold ml-1">
                학생 인증
              </Text>
            </View>

            {/* Icon + title */}
            <View className="px-5 pb-6 items-center">
              <View className="w-16 h-16 rounded-full bg-blue-50 items-center justify-center mb-4">
                <GraduationCap size={32} color="#2563eb" strokeWidth={1.8} />
              </View>
              <Text className="text-fg-primary text-xl font-extrabold text-center mb-1.5">
                학생 계정 인증
              </Text>
              <Text className="text-fg-secondary text-sm text-center leading-5 max-w-xs">
                학교 이메일(.ac.kr)과 학번을 입력하면 즉시 학생 등급으로 전환됩니다.
              </Text>
            </View>

            {/* Success state */}
            {success ? (
              <View className="mx-5 rounded-2xl bg-emerald-50 border border-emerald-200 px-5 py-6 items-center">
                <CheckCircle size={40} color="#059669" strokeWidth={1.8} />
                <Text className="text-emerald-700 text-base font-extrabold mt-3 mb-1">
                  인증 완료!
                </Text>
                <Text className="text-emerald-600 text-sm text-center">
                  학생 계정으로 전환되었습니다. 잠시 후 이전 화면으로 이동합니다.
                </Text>
              </View>
            ) : (
              /* Form */
              <View className="px-5">
                {/* Email field */}
                <View className="mb-4">
                  <Text className="text-fg-primary text-sm font-bold mb-1.5">
                    학교 이메일
                    <Text className="text-red-500"> *</Text>
                  </Text>
                  <TextInput
                    value={email}
                    onChangeText={(v) => { setEmail(v); setEmailError(null); }}
                    placeholder="user@snu.ac.kr"
                    placeholderTextColor={fg.tertiary}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                    autoCorrect={false}
                    className={`bg-white border rounded-xl px-4 py-3.5 text-fg-primary text-sm ${
                      emailError ? 'border-red-400' : 'border-bg-tertiary'
                    }`}
                    accessibilityLabel="학교 이메일 입력"
                  />
                  {emailError ? (
                    <View className="flex-row items-center mt-1.5 gap-1">
                      <AlertCircle size={12} color="#dc2626" strokeWidth={2.4} />
                      <Text className="text-red-500 text-xs">{emailError}</Text>
                    </View>
                  ) : null}
                </View>

                {/* School name */}
                <View className="mb-4">
                  <Text className="text-fg-primary text-sm font-bold mb-1.5">
                    학교명
                  </Text>
                  <TextInput
                    value={schoolName}
                    onChangeText={setSchoolName}
                    placeholder="서울대학교"
                    placeholderTextColor={fg.tertiary}
                    autoCorrect={false}
                    className="bg-white border border-bg-tertiary rounded-xl px-4 py-3.5 text-fg-primary text-sm"
                    accessibilityLabel="학교명 입력"
                  />
                </View>

                {/* Student number */}
                <View className="mb-6">
                  <Text className="text-fg-primary text-sm font-bold mb-1.5">
                    학번
                    <Text className="text-red-500"> *</Text>
                  </Text>
                  <TextInput
                    value={studentNumber}
                    onChangeText={(v) => { setStudentNumber(v); setNumberError(null); }}
                    placeholder="2021-12345"
                    placeholderTextColor={fg.tertiary}
                    keyboardType="numbers-and-punctuation"
                    autoCorrect={false}
                    className={`bg-white border rounded-xl px-4 py-3.5 text-fg-primary text-sm ${
                      numberError ? 'border-red-400' : 'border-bg-tertiary'
                    }`}
                    accessibilityLabel="학번 입력"
                  />
                  {numberError ? (
                    <View className="flex-row items-center mt-1.5 gap-1">
                      <AlertCircle size={12} color="#dc2626" strokeWidth={2.4} />
                      <Text className="text-red-500 text-xs">{numberError}</Text>
                    </View>
                  ) : null}
                  <Text className="text-fg-tertiary text-2xs mt-1.5">
                    8–12자리 숫자. 예: 20211234 또는 2021-12345
                  </Text>
                </View>

                {/* Submit button */}
                <Pressable
                  onPress={handleSubmit}
                  disabled={loading}
                  className={`rounded-2xl py-4 items-center ${
                    loading ? 'bg-accent-300' : 'bg-accent-500 active:opacity-80'
                  }`}
                  accessibilityRole="button"
                  accessibilityLabel="검증 시작"
                  accessibilityState={{ disabled: loading }}
                >
                  {loading ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text className="text-white text-sm font-extrabold">검증 시작</Text>
                  )}
                </Pressable>

                {/* Info notice */}
                <View className="mt-4 bg-blue-50 border border-blue-100 rounded-2xl px-4 py-3">
                  <Text className="text-blue-700 text-xs leading-5">
                    입력된 이메일 도메인이 .ac.kr 형식이어야 하며, 학번 형식이 올바르면 즉시 학생 등급으로 전환됩니다.{'\n'}
                    제출 자료는 검증 후 30일 이내 자동 삭제됩니다 (PIPA 23조).
                  </Text>
                </View>
              </View>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>

      <DisclaimerFooter lang="ko" />
    </View>
  );
}
