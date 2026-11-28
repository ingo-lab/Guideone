/**
 * 24h 스토리 글 작성 — Round 44.
 *
 * 의국 일상 짧은 메모. expiresAt = now + 24h.
 * 이미지 선택 가능 (선택적).
 * PHI 마스킹 경고 포함.
 *
 * Phase 0: device-local only. 24시간 후 galleryview 에서 숨김.
 * Phase 1: Supabase delete-after trigger.
 *
 * Client component.
 */

import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { Stack, useRouter } from 'expo-router';
import {
  AlertCircle,
  Camera,
  ChevronLeft,
  Clock,
  Image as ImageIcon,
  Send,
  X,
} from 'lucide-react-native';
import { useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { fg } from '@/theme/tokens';
import { SafeAreaView } from 'react-native-safe-area-context';

import { looksLikePhi } from '@/stores/caseNotes';
import { useAuthStore } from '@/stores/auth';
import { extractHashtags } from '@/lib/hashtags';
import {
  makeAnonymousHandle,
  newPostId,
  useUserPostsStore,
} from '@/stores/userPosts';
import { HOSPITAL_CATEGORIES, type CommunityNote } from '@/data/communityNotes';

const STORY_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

export default function StoryComposeScreen() {
  const router = useRouter();
  const userSegment = useAuthStore((s) => s.user?.segment ?? 'r1') as CommunityNote['segment'];
  const userHospital = useAuthStore((s) => s.user?.hospital);
  const upsertPost = useUserPostsStore((s) => s.upsertPost);

  const [body, setBody] = useState('');
  const [images, setImages] = useState<string[]>([]);

  const phiRisk = looksLikePhi(body);
  const canSubmit = body.trim().length >= 1 && body.trim().length <= 280 && !phiRisk;

  async function pickImage() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('권한 필요', '사진 라이브러리 접근 권한이 필요합니다.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: false,
      quality: 0.7,
      allowsEditing: true,
      aspect: [1, 1],
    });
    if (!result.canceled && result.assets[0]) {
      Alert.alert(
        'PHI 확인',
        '이미지에 환자 얼굴, 명찰, 병록번호가 보이지 않는지 확인했나요?\n\n얼굴/명찰이 보이면 업로드 전에 가려주세요.',
        [
          { text: '취소', style: 'cancel' },
          {
            text: '확인 — 추가',
            onPress: () => setImages((prev) => [...prev, result.assets[0].uri]),
          },
        ],
      );
    }
  }

  async function takePhoto() {
    if (Platform.OS === 'web') {
      Alert.alert('웹에서는 파일 선택을 사용하세요.');
      return;
    }
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('권한 필요', '카메라 접근 권한이 필요합니다.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      quality: 0.7,
      allowsEditing: true,
      aspect: [1, 1],
    });
    if (!result.canceled && result.assets[0]) {
      Alert.alert(
        'PHI 확인',
        '촬영 이미지에 환자 얼굴, 명찰, 병록번호가 포함되어 있지 않은지 확인하세요.',
        [
          { text: '취소', style: 'cancel' },
          {
            text: '확인 — 추가',
            onPress: () => setImages((prev) => [...prev, result.assets[0].uri]),
          },
        ],
      );
    }
  }

  function removeImage(uri: string) {
    setImages((prev) => prev.filter((u) => u !== uri));
  }

  function submit() {
    if (!canSubmit) return;
    const expiresAt = new Date(Date.now() + STORY_TTL_MS).toISOString();
    const hashtags = extractHashtags(body.trim());
    const hospitalCategory: CommunityNote['hospitalCategory'] =
      (userHospital as CommunityNote['hospitalCategory']) || 'university';

    upsertPost({
      _userPost: true,
      id: newPostId(),
      authorHandle: makeAnonymousHandle(),
      segment: userSegment,
      hospitalAlias: HOSPITAL_CATEGORIES[hospitalCategory].labelKo,
      hospitalCategory,
      bodyKo: body.trim(),
      upvotes: 0,
      createdAt: new Date().toISOString(),
      kind: 'experience',
      category: 'board',
      imageUris: images.length > 0 ? images : undefined,
      hashtags: hashtags.length > 0 ? hashtags : undefined,
      expiresAt,
      isStory: true,
    });
    router.replace('/(tabs)/community');
  }

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} className="flex-1">
        <ScrollView contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View className="flex-row items-center px-2 pt-1 pb-3">
            <Pressable onPress={() => router.back()} className="p-3 active:opacity-60">
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <Text className="text-fg-primary text-base font-extrabold ml-1">24h 스토리</Text>
            <View className="flex-1" />
            <Pressable
              onPress={submit}
              disabled={!canSubmit}
              className={`mr-2 px-4 py-2 rounded-full flex-row items-center active:opacity-70 ${
                canSubmit ? 'bg-accent-500' : 'bg-bg-secondary'
              }`}
            >
              <Send size={12} color={canSubmit ? '#fff' : '#8B95A1'} strokeWidth={2.4} />
              <Text
                className={`text-xs font-extrabold ml-1.5 ${
                  canSubmit ? 'text-white' : 'text-fg-tertiary'
                }`}
              >
                게시
              </Text>
            </Pressable>
          </View>

          {/* 24h notice */}
          <View className="mx-5 mb-4 bg-brand-50 border border-brand-200 rounded-2xl px-4 py-3 flex-row items-center">
            <Clock size={16} color="#0F7575" strokeWidth={2.2} />
            <Text className="text-brand-700 text-xs font-bold ml-2 flex-1">
              24시간 후 자동으로 사라지는 글입니다. 의국 일상, 짧은 메모에 활용하세요.
            </Text>
          </View>

          {/* PHI warning */}
          {phiRisk ? (
            <View className="mx-5 mb-3 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 flex-row items-start">
              <AlertCircle size={13} color="#E11D48" strokeWidth={2.4} />
              <Text className="text-rose-900 text-2xs leading-4 ml-1.5 flex-1">
                개인정보 패턴 감지 — 환자 식별자가 보입니다. 익명화 후 게시하세요.
              </Text>
            </View>
          ) : null}

          {/* Body */}
          <View className="px-5 mb-4">
            <TextInput
              value={body}
              onChangeText={setBody}
              placeholder={'지금 의국 분위기는? 280자 이내로 짧게. #해시태그 가능.'}
              placeholderTextColor={fg.tertiary}
              multiline
              textAlignVertical="top"
              maxLength={280}
              className="bg-white border border-bg-tertiary rounded-2xl px-4 py-4 text-fg-primary text-base leading-7 min-h-[140px]"
            />
            <Text className="text-fg-tertiary text-2xs mt-1.5 px-1 text-right">
              {body.length} / 280
            </Text>
          </View>

          {/* Images preview */}
          {images.length > 0 ? (
            <View className="px-5 mb-4">
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
                첨부 이미지
              </Text>
              <View className="flex-row flex-wrap gap-3">
                {images.map((uri) => (
                  <View key={uri} className="relative">
                    <Image
                      source={{ uri }}
                      style={{ width: 96, height: 96, borderRadius: 12 }}
                      contentFit="cover"
                    />
                    <Pressable
                      onPress={() => removeImage(uri)}
                      className="absolute -top-2 -right-2 bg-rose-500 rounded-full w-5 h-5 items-center justify-center"
                      accessibilityLabel="이미지 삭제"
                    >
                      <X size={11} color="#fff" strokeWidth={2.5} />
                    </Pressable>
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          {/* Image buttons */}
          <View className="px-5 flex-row gap-3 mb-4">
            <Pressable
              onPress={pickImage}
              className="flex-1 flex-row items-center justify-center gap-2 bg-white border border-bg-tertiary rounded-2xl py-3 active:opacity-70"
              accessibilityRole="button"
              accessibilityLabel="사진 라이브러리에서 선택"
            >
              <ImageIcon size={16} color="#4E5968" strokeWidth={2} />
              <Text className="text-fg-secondary text-xs font-bold">사진 추가</Text>
            </Pressable>
            <Pressable
              onPress={takePhoto}
              className="flex-1 flex-row items-center justify-center gap-2 bg-white border border-bg-tertiary rounded-2xl py-3 active:opacity-70"
              accessibilityRole="button"
              accessibilityLabel="카메라로 촬영"
            >
              <Camera size={16} color="#4E5968" strokeWidth={2} />
              <Text className="text-fg-secondary text-xs font-bold">카메라</Text>
            </Pressable>
          </View>

          <View className="mx-5 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3">
            <Text className="text-amber-900 text-2xs font-bold mb-1">PHI 주의</Text>
            <Text className="text-amber-800 text-2xs leading-5">
              이미지에 환자 얼굴 / 명찰 / 병록번호가 포함되지 않도록 주의하세요.
              업로드 전 직접 확인이 필요합니다.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
