/**
 * HM01 — Physician Verification screen
 *
 * Camera capture (expo-image-picker) or gallery selection of KMA 면허신고증.
 * Raw image is NEVER stored — only a non-reversible hash is persisted.
 * Status moves to 'pending'; tier stays 'visitor' until admin approves (24h SLA).
 *
 * Route: /profile/license/physician
 * F120 / F350: DisclaimerFooter required.
 */

import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { Stack, useRouter } from 'expo-router';
import {
  Camera,
  ChevronLeft,
  Clock,
  ImageIcon,
  Shield,
  Stethoscope,
  Trash2,
} from 'lucide-react-native';
import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { useAuthStore } from '@/stores/auth';

export default function PhysicianVerificationScreen() {
  const router = useRouter();
  const submitPhysicianVerification = useAuthStore((s) => s.submitPhysicianVerification);

  const [imageUri, setImageUri] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [permissionError, setPermissionError] = useState<string | null>(null);

  async function pickFromCamera() {
    setPermissionError(null);
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      setPermissionError('카메라 권한이 필요합니다. 설정에서 권한을 허용해주세요.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: 'images',
      quality: 0.7,
      base64: true,
      allowsEditing: true,
      aspect: [4, 3],
    });
    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
      setImageBase64(result.assets[0].base64 ?? result.assets[0].uri);
    }
  }

  async function pickFromGallery() {
    setPermissionError(null);
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      setPermissionError('사진 라이브러리 권한이 필요합니다. 설정에서 권한을 허용해주세요.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: 'images',
      quality: 0.7,
      base64: true,
      allowsEditing: true,
      aspect: [4, 3],
    });
    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
      setImageBase64(result.assets[0].base64 ?? result.assets[0].uri);
    }
  }

  function clearImage() {
    setImageUri(null);
    setImageBase64(null);
  }

  async function handleSubmit() {
    if (!imageBase64) return;

    setLoading(true);
    // Simulate brief async work (real upload in Sprint 2B)
    await new Promise((r) => setTimeout(r, 800));

    const result = submitPhysicianVerification({ photoBase64: imageBase64 });
    setLoading(false);

    if (result.success) {
      setSubmitted(true);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setTimeout(() => {
        router.replace('/profile/license');
      }, 1800);
    }
  }

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} className="flex-1">
        <ScrollView contentContainerClassName="pb-28" showsVerticalScrollIndicator={false}>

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
              의사 인증
            </Text>
          </View>

          {/* Icon + title */}
          <View className="px-5 pb-6 items-center">
            <View className="w-16 h-16 rounded-full bg-emerald-50 items-center justify-center mb-4">
              <Stethoscope size={32} color="#059669" strokeWidth={1.8} />
            </View>
            <Text className="text-fg-primary text-xl font-extrabold text-center mb-1.5">
              의사 면허 인증
            </Text>
            <Text className="text-fg-secondary text-sm text-center leading-5 max-w-xs">
              KMA 면허신고증 또는 의사 면허증 사진을 업로드하세요.
              24시간 이내 검수 후 결과를 알려드립니다.
            </Text>
          </View>

          {/* Submitted state */}
          {submitted ? (
            <View className="mx-5 rounded-2xl bg-amber-50 border border-amber-200 px-5 py-6 items-center">
              <Clock size={40} color="#d97706" strokeWidth={1.8} />
              <Text className="text-amber-700 text-base font-extrabold mt-3 mb-1">
                제출 완료 — 검토 중
              </Text>
              <Text className="text-amber-600 text-sm text-center leading-5">
                24시간 이내 이메일로 결과를 알려드립니다.{'\n'}
                잠시 후 이전 화면으로 이동합니다.
              </Text>
            </View>
          ) : (
            <View className="px-5">
              {/* Image preview or picker area */}
              {imageUri ? (
                <View className="mb-4">
                  <Image
                    source={{ uri: imageUri }}
                    style={{ width: '100%', height: 200, borderRadius: 16 }}
                    contentFit="cover"
                    accessibilityLabel="선택된 면허증 사진"
                  />
                  <Pressable
                    onPress={clearImage}
                    className="absolute top-3 right-3 bg-black/60 rounded-full p-2 active:opacity-70"
                    accessibilityRole="button"
                    accessibilityLabel="사진 제거"
                  >
                    <Trash2 size={16} color="#fff" strokeWidth={2} />
                  </Pressable>
                </View>
              ) : (
                <View className="mb-4 border-2 border-dashed border-bg-tertiary rounded-2xl py-10 items-center">
                  <ImageIcon size={32} color="#8b95a1" strokeWidth={1.5} />
                  <Text className="text-fg-tertiary text-sm font-bold mt-2 mb-0.5">
                    면허증 사진을 업로드하세요
                  </Text>
                  <Text className="text-fg-tertiary text-xs">
                    카메라 촬영 또는 갤러리에서 선택
                  </Text>
                </View>
              )}

              {permissionError ? (
                <View className="mb-3 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5">
                  <Text className="text-red-600 text-xs">{permissionError}</Text>
                </View>
              ) : null}

              {/* Image pick buttons */}
              <View className="flex-row gap-3 mb-5">
                <Pressable
                  onPress={pickFromCamera}
                  className="flex-1 bg-white border border-bg-tertiary rounded-2xl py-3.5 items-center flex-row justify-center gap-2 active:opacity-70"
                  accessibilityRole="button"
                  accessibilityLabel="카메라로 촬영"
                >
                  <Camera size={18} color="#4E5968" strokeWidth={2} />
                  <Text className="text-fg-secondary text-sm font-bold">카메라</Text>
                </Pressable>
                <Pressable
                  onPress={pickFromGallery}
                  className="flex-1 bg-white border border-bg-tertiary rounded-2xl py-3.5 items-center flex-row justify-center gap-2 active:opacity-70"
                  accessibilityRole="button"
                  accessibilityLabel="갤러리에서 선택"
                >
                  <ImageIcon size={18} color="#4E5968" strokeWidth={2} />
                  <Text className="text-fg-secondary text-sm font-bold">갤러리</Text>
                </Pressable>
              </View>

              {/* Privacy notice */}
              <View className="mb-5 bg-emerald-50 border border-emerald-100 rounded-2xl px-4 py-3">
                <View className="flex-row items-center gap-2 mb-1.5">
                  <Shield size={14} color="#059669" strokeWidth={2.4} />
                  <Text className="text-emerald-700 text-xs font-extrabold">개인정보 보호 안내</Text>
                </View>
                <Text className="text-emerald-700 text-xs leading-5">
                  이미지는 검증 후 30일 안에 자동 삭제됩니다 (PIPA 23조).{'\n'}
                  원본 이미지는 기기에 저장되지 않습니다.{'\n'}
                  의료법 19조에 따라 정보 보호가 적용됩니다.
                </Text>
              </View>

              {/* Submit button */}
              <Pressable
                onPress={handleSubmit}
                disabled={!imageBase64 || loading}
                className={`rounded-2xl py-4 items-center ${
                  !imageBase64 || loading
                    ? 'bg-bg-tertiary'
                    : 'bg-emerald-600 active:opacity-80'
                }`}
                accessibilityRole="button"
                accessibilityLabel="면허증 제출"
                accessibilityState={{ disabled: !imageBase64 || loading }}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text className={`text-sm font-extrabold ${!imageBase64 ? 'text-fg-tertiary' : 'text-white'}`}>
                    제출
                  </Text>
                )}
              </Pressable>

              <Text className="text-fg-tertiary text-2xs text-center mt-3 leading-4">
                제출 후 24시간 이내 이메일로 결과를 알려드립니다.{'\n'}
                검수 기간 동안 방문자 등급이 유지됩니다.
              </Text>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>

      <DisclaimerFooter lang="ko" />
    </View>
  );
}
