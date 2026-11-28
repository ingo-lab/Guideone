/**
 * Community Compose — Round 44 (image picker + extended categories).
 *
 * 기존: 의국 노하우 + 자유게시판.
 * Round 44 추가:
 *  - 이미지 첨부 (expo-image-picker) + PHI 확인 dialog
 *  - 카테고리 확장 (사례공유 / 퀴즈·학습 / 취업·시험 / 익명고민)
 *  - 해시태그 자동 추출
 *  - Phase 0: device-local image URI
 *
 * Client component.
 */

import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import {
  AlertCircle,
  Camera,
  ChevronLeft,
  Image as ImageIcon,
  Save,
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

import {
  ALL_CATEGORIES,
  CATEGORY_META,
  type PostCategory,
} from '@/data/communityCategories';

/** Issue #8: narrow an untrusted ?category= param to a valid PostCategory. */
function asPostCategory(value: unknown): PostCategory | null {
  return typeof value === 'string' && (ALL_CATEGORIES as string[]).includes(value)
    ? (value as PostCategory)
    : null;
}
import {
  HOSPITAL_CATEGORIES,
  KIND_META,
  SEGMENT_LABELS,
  type CommunityNote,
} from '@/data/communityNotes';
import { DEPARTMENTS } from '@/data/communityDepartments';
import { useGuestGuard } from '@/lib/useGuestGuard';
import { looksLikePhi } from '@/stores/caseNotes';
import { useAuthStore } from '@/stores/auth';
import { extractHashtags } from '@/lib/hashtags';
import {
  makeAnonymousHandle,
  newPostId,
  useUserPostsStore,
  type UserPost,
} from '@/stores/userPosts';

export default function ComposeScreen() {
  const router = useRouter();
  // Issue #8: tips → community bridge passes ?category= to preset the composer.
  const params = useLocalSearchParams<{ category?: string }>();
  const presetCategory = asPostCategory(params.category);
  const userSegment = useAuthStore((s) => s.user?.segment ?? 'r1') as CommunityNote['segment'];
  const userHospital = useAuthStore((s) => s.user?.hospital);
  const userSpecialty = useAuthStore((s) => s.user?.specialty);
  const upsertPost = useUserPostsStore((s) => s.upsertPost);
  const { guardWrite } = useGuestGuard();

  const [body, setBody] = useState('');
  const [title, setTitle] = useState('');
  const [kind, setKind] = useState<CommunityNote['kind']>('tip');
  const [department, setDepartment] = useState<string>(userSpecialty || '');
  const [hospitalCategory, setHospitalCategory] = useState<CommunityNote['hospitalCategory']>(
    (userHospital as CommunityNote['hospitalCategory']) || 'university',
  );
  const [visibility, setVisibility] = useState<'hospital' | 'public'>('hospital');
  const [category, setCategory] = useState<PostCategory>(presetCategory ?? 'note');
  // Legacy postType derived from category for backward compat
  const postType = category === 'note' ? 'note' : 'board';

  // Round 44: image attachments
  const [images, setImages] = useState<string[]>([]);

  const phiRisk = looksLikePhi(body);
  const needsTitle = ['board', 'quiz', 'career'].includes(category);
  const canSubmit =
    body.trim().length >= 10 && !phiRisk && (needsTitle ? title.trim().length >= 2 : true);

  async function pickFromLibrary() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('권한 필요', '사진 라이브러리 접근 권한이 필요합니다.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      quality: 0.75,
      selectionLimit: 5,
    });
    if (!result.canceled && result.assets.length > 0) {
      confirmPhiAndAdd(result.assets.map((a) => a.uri));
    }
  }

  async function takePhoto() {
    if (Platform.OS === 'web') {
      Alert.alert('웹에서는 사진 라이브러리를 사용하세요.');
      return;
    }
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('권한 필요', '카메라 접근 권한이 필요합니다.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      quality: 0.75,
      allowsEditing: true,
    });
    if (!result.canceled && result.assets[0]) {
      confirmPhiAndAdd([result.assets[0].uri]);
    }
  }

  function confirmPhiAndAdd(uris: string[]) {
    Alert.alert(
      'PHI 확인 필수',
      '이미지에 환자 얼굴, 명찰, 병록번호, 주민번호가 포함되어 있지 않은지 직접 확인해주세요. 익명화되지 않은 이미지는 업로드하지 마세요.',
      [
        { text: '취소', style: 'cancel' },
        {
          text: '확인 — 추가',
          onPress: () =>
            setImages((prev) => [...prev, ...uris].slice(0, 5)),
        },
      ],
    );
  }

  function removeImage(uri: string) {
    setImages((prev) => prev.filter((u) => u !== uri));
  }

  function submit() {
    if (!canSubmit) return;
    if (guardWrite('커뮤니티 글쓰기')) return;
    const hashtags = extractHashtags(body.trim());
    const post: UserPost = {
      _userPost: true,
      id: newPostId(),
      authorHandle: makeAnonymousHandle(),
      segment: userSegment,
      hospitalAlias: HOSPITAL_CATEGORIES[hospitalCategory].labelKo,
      hospitalCategory,
      department: department || undefined,
      bodyKo: body.trim(),
      upvotes: 0,
      createdAt: new Date().toISOString(),
      kind,
      visibility,
      postType,
      category,
      title: needsTitle ? (title.trim() || undefined) : undefined,
      imageUris: images.length > 0 ? images : undefined,
      hashtags: hashtags.length > 0 ? hashtags : undefined,
    };
    upsertPost(post);
    router.replace({ pathname: '/(tabs)/community/[id]', params: { id: post.id } });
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
            <Text className="text-fg-primary text-base font-extrabold ml-1">새 글 작성</Text>
            <View className="flex-1" />
            <Pressable
              onPress={submit}
              disabled={!canSubmit}
              className={`mr-2 px-3 py-1.5 rounded-full flex-row items-center active:opacity-70 ${
                canSubmit ? 'bg-accent-500' : 'bg-bg-secondary'
              }`}
            >
              <Save size={11} color={canSubmit ? '#FFFFFF' : '#8B95A1'} strokeWidth={2.4} />
              <Text
                className={`text-2xs font-extrabold ml-1 ${
                  canSubmit ? 'text-white' : 'text-fg-tertiary'
                }`}
              >
                게시
              </Text>
            </Pressable>
          </View>

          {/* PHI warning */}
          {phiRisk ? (
            <View className="mx-5 mb-3 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 flex-row items-start">
              <AlertCircle size={12} color="#E11D48" strokeWidth={2.4} />
              <Text className="text-rose-900 text-2xs leading-4 ml-1.5 flex-1">
                개인정보 패턴 감지 — 환자 식별자가 보입니다. 익명화 후 게시하세요.
              </Text>
            </View>
          ) : null}

          {/* Category selection (Round 44 expanded) */}
          <View className="px-5 mb-4">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
              카테고리
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {ALL_CATEGORIES.map((cat) => {
                const meta = CATEGORY_META[cat];
                const active = category === cat;
                return (
                  <Pressable
                    key={cat}
                    onPress={() => setCategory(cat)}
                    className={`px-3 py-2 rounded-2xl active:opacity-80 flex-row items-center gap-1 ${
                      active
                        ? `${meta.badgeColor} border-2 ${meta.borderColor}`
                        : 'bg-white border border-bg-tertiary'
                    }`}
                  >
                    <Text className="text-base">{meta.emoji}</Text>
                    <Text
                      className={`text-xs font-extrabold ${
                        active ? meta.textColor : 'text-fg-secondary'
                      }`}
                    >
                      {meta.labelKo}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <Text className="text-fg-tertiary text-2xs mt-2 px-1">
              {CATEGORY_META[category].desc}
            </Text>
          </View>

          {/* Title for board/quiz/career */}
          {needsTitle ? (
            <View className="px-5 mb-4">
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
                제목
              </Text>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="제목을 입력하세요"
                placeholderTextColor={fg.tertiary}
                className="bg-white border border-bg-tertiary rounded-xl px-4 py-3 text-fg-primary text-sm"
                accessibilityLabel="글 제목"
              />
            </View>
          ) : null}

          {/* Visibility */}
          <View className="px-5 mb-4">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
              공개 범위
            </Text>
            <View className="flex-row gap-2">
              {([
                { v: 'hospital' as const, labelKo: '같은 병원만', sub: `${HOSPITAL_CATEGORIES[hospitalCategory].labelKo} 한정` },
                { v: 'public' as const, labelKo: '전체 공개', sub: '모든 사용자' },
              ]).map(({ v, labelKo, sub }) => {
                const active = visibility === v;
                return (
                  <Pressable
                    key={v}
                    onPress={() => setVisibility(v)}
                    className={`flex-1 px-3 py-3 rounded-2xl active:opacity-80 ${
                      active ? 'bg-brand-50 border border-brand-200' : 'bg-white border border-bg-tertiary'
                    }`}
                  >
                    <Text className={`text-sm font-extrabold ${active ? 'text-brand-700' : 'text-fg-primary'}`}>
                      {labelKo}
                    </Text>
                    <Text className="text-fg-tertiary text-2xs mt-0.5">{sub}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Kind */}
          <View className="px-5 mb-4">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
              유형
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {(Object.entries(KIND_META) as [CommunityNote['kind'], typeof KIND_META.tip][]).map(
                ([k, m]) => {
                  const active = kind === k;
                  return (
                    <Pressable
                      key={k}
                      onPress={() => setKind(k)}
                      className={`px-3 py-1.5 rounded-full active:opacity-80 ${
                        active ? m.tone + ' border-2 border-accent-300' : 'bg-white border border-bg-tertiary'
                      }`}
                    >
                      <Text className="text-2xs font-extrabold">
                        {m.emoji} {m.labelKo}
                      </Text>
                    </Pressable>
                  );
                },
              )}
            </View>
          </View>

          {/* Hospital category */}
          <View className="px-5 mb-4">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
              병원 카테고리
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {(Object.entries(HOSPITAL_CATEGORIES) as [CommunityNote['hospitalCategory'], typeof HOSPITAL_CATEGORIES.university][]).map(
                ([k, m]) => {
                  const active = hospitalCategory === k;
                  return (
                    <Pressable
                      key={k}
                      onPress={() => setHospitalCategory(k)}
                      className={`px-3 py-1.5 rounded-full flex-row items-center active:opacity-80 ${
                        active
                          ? 'bg-accent-50 border border-accent-300'
                          : 'bg-white border border-bg-tertiary'
                      }`}
                    >
                      <Text className="text-base mr-1">{m.emoji}</Text>
                      <Text
                        className={`text-2xs font-extrabold ${
                          active ? 'text-accent-700' : 'text-fg-secondary'
                        }`}
                      >
                        {m.labelKo}
                      </Text>
                    </Pressable>
                  );
                },
              )}
            </View>
          </View>

          {/* Department */}
          <View className="px-5 mb-4">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
              분과
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8 }}
            >
              {DEPARTMENTS.map((d) => {
                const active = department === d;
                return (
                  <Pressable
                    key={d}
                    onPress={() => setDepartment(active ? '' : d)}
                    className={`px-3 py-1.5 rounded-full active:opacity-80 ${
                      active ? 'bg-fg-primary' : 'bg-white border border-bg-tertiary'
                    }`}
                  >
                    <Text
                      className={`text-2xs font-extrabold ${
                        active ? 'text-white' : 'text-fg-secondary'
                      }`}
                    >
                      {d}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          {/* Body */}
          <View className="px-5 mb-3">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
              내용 ({SEGMENT_LABELS[userSegment]} 익명) — #해시태그 지원
            </Text>
            <TextInput
              value={body}
              onChangeText={setBody}
              placeholder={`내용을 입력하세요. #해시태그로 주제를 표시할 수 있어요.\n\n(환자 식별 정보 입력 X — 이름·주민번호·병록번호는 게시 차단됩니다)`}
              placeholderTextColor={fg.tertiary}
              multiline
              textAlignVertical="top"
              className="bg-white border border-bg-tertiary rounded-2xl px-4 py-3 text-fg-primary text-sm leading-6 min-h-[200px]"
              accessibilityLabel="게시물 본문"
            />
            <Text className="text-fg-tertiary text-2xs mt-1.5 px-1">
              {body.length} 글자 · 최소 10자 이상
            </Text>
          </View>

          {/* Image attachment section (Round 44) */}
          {CATEGORY_META[category].allowsImages ? (
            <View className="px-5 mb-4">
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
                이미지 첨부 (최대 5장)
              </Text>

              {/* Image preview */}
              {images.length > 0 ? (
                <View className="flex-row flex-wrap gap-2 mb-3">
                  {images.map((uri) => (
                    <View key={uri} className="relative">
                      <Image
                        source={{ uri }}
                        style={{ width: 80, height: 80, borderRadius: 10 }}
                        contentFit="cover"
                      />
                      <Pressable
                        onPress={() => removeImage(uri)}
                        className="absolute -top-1.5 -right-1.5 bg-rose-500 rounded-full w-5 h-5 items-center justify-center"
                        accessibilityLabel="이미지 삭제"
                      >
                        <X size={11} color="#fff" strokeWidth={2.5} />
                      </Pressable>
                    </View>
                  ))}
                </View>
              ) : null}

              {images.length < 5 ? (
                <View className="flex-row gap-2">
                  <Pressable
                    onPress={pickFromLibrary}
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
              ) : (
                <Text className="text-fg-tertiary text-2xs text-center">
                  최대 5장까지 첨부 가능합니다.
                </Text>
              )}

              <View className="mt-2 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                <Text className="text-amber-800 text-2xs leading-4">
                  PHI 주의: 이미지에 환자 얼굴·명찰·병록번호가 포함되지 않도록 확인하세요.
                </Text>
              </View>
            </View>
          ) : null}

          <View className="mx-5 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3">
            <Text className="text-amber-900 text-2xs font-bold mb-1">
              익명 게시 + 디바이스 저장 (Phase 0)
            </Text>
            <Text className="text-amber-800 text-2xs leading-5">
              현재는 디바이스에만 저장됩니다. 다른 사용자에게 공유 안 됨. Phase 1 에서
              의사 면허 인증 후 클라우드 게시 가능 (TLS 1.3 / AES-256 / RLS).
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>

      <View className="absolute bottom-0 left-0 right-0 bg-white/95 border-t border-bg-tertiary px-5 pt-2.5 pb-3">
        <Text className="text-fg-tertiary text-2xs text-center leading-4">
          교육·참고용 · 진료 판단은 의료진의 책임입니다
        </Text>
      </View>
    </View>
  );
}
