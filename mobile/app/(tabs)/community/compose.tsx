/**
 * Community Compose — Round 335 (guideline-anchored CTA wiring).
 *
 * Modes (via useLocalSearchParams):
 *   1. legacy  — no guidelineId → existing userPosts board compose (unchanged).
 *   2. thread  — guidelineId present, type !== 'adaptation'
 *                → new CommunityThread via useCommunityThreadsStore.createThread
 *   3. adaptation — guidelineId present, type === 'adaptation'
 *                → HospitalAdaptation via useAdaptationsStore.create + optional publish
 *
 * Round 44: image picker + extended categories — kept for legacy mode only.
 * F250: no action verbs; disclaimer on every path.
 */

import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import {
  AlertCircle,
  Camera,
  ChevronLeft,
  FilePen,
  Image as ImageIcon,
  Link,
  MessageCircle,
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
import { useCommunityThreadsStore } from '@/stores/communityThreads';
import { useAdaptationsStore } from '@/stores/adaptations';
import { useLicenseGate } from '@/lib/useLicenseGate';
import { useSettingsStore } from '@/stores/settings';
import { t } from '@/i18n/strings';
import {
  CAVEAT_AXES,
  DIVERGENCE_OPTIONS,
  parseComposeMode,
} from '@/features/communityHospital/composeParams';
import type { DivergenceKind, ThreadKind } from '@/features/communityHospital/types';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const THREAD_KIND_LABELS: Record<ThreadKind, string> = {
  discussion: 'cm.compose.kind.discussion',
  caveat: 'cm.compose.kind.caveat',
  case: 'cm.compose.kind.case',
  focus: 'cm.compose.kind.focus',
};

const CONFIDENCE_OPTIONS = [
  { key: 'personal' as const, i18nKey: 'cm.compose.caveat.confidence.personal' },
  { key: 'department_practice' as const, i18nKey: 'cm.compose.caveat.confidence.department' },
  { key: 'literature_backed' as const, i18nKey: 'cm.compose.caveat.confidence.literature' },
];

/** Physician required for caveat / case / adaptation; student for discussion / focus. */
function requiredTierForKind(kind: ThreadKind | 'adaptation'): 'student' | 'physician' {
  return kind === 'caveat' || kind === 'case' || kind === 'adaptation'
    ? 'physician'
    : 'student';
}

// ---------------------------------------------------------------------------
// Screen
// ---------------------------------------------------------------------------

export default function ComposeScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    category?: string;
    guidelineId?: string;
    pointKey?: string;
    type?: string;
    kind?: string;
  }>();

  const lang = useSettingsStore((s) => s.lang);
  const presetCategory = asPostCategory(params.category);
  const userSegment = useAuthStore((s) => s.user?.segment ?? 'r1') as CommunityNote['segment'];
  const userHospital = useAuthStore((s) => s.user?.hospital);
  const userSpecialty = useAuthStore((s) => s.user?.specialty);
  const supabaseUserId = useAuthStore((s) => s.supabaseUserId);
  const upsertPost = useUserPostsStore((s) => s.upsertPost);
  const createThread = useCommunityThreadsStore((s) => s.createThread);
  const createAdaptation = useAdaptationsStore((s) => s.create);
  const publishAdaptation = useAdaptationsStore((s) => s.publish);
  const { guardWrite } = useGuestGuard();

  // Resolve compose mode once from params (stable)
  const composeMode = parseComposeMode(params);

  // ---------------------------------------------------------------------------
  // Shared state
  // ---------------------------------------------------------------------------
  const [body, setBody] = useState('');
  const phiRisk = looksLikePhi(body);

  // ---------------------------------------------------------------------------
  // Adaptation state
  // ---------------------------------------------------------------------------
  const [adaptTitle, setAdaptTitle] = useState('');
  const [divergence, setDivergence] = useState<DivergenceKind>('unspecified');
  const [shouldPublish, setShouldPublish] = useState(false);

  // ---------------------------------------------------------------------------
  // Thread state
  // ---------------------------------------------------------------------------
  const [threadKind, setThreadKind] = useState<ThreadKind>(
    composeMode.mode === 'thread' ? composeMode.threadKind : 'discussion',
  );
  const [selectedAxes, setSelectedAxes] = useState<string[]>([]);
  const [confidence, setConfidence] = useState<
    'personal' | 'department_practice' | 'literature_backed'
  >('personal');
  const [evidenceLinks, setEvidenceLinks] = useState<string[]>(['', '', '']);

  // ---------------------------------------------------------------------------
  // License gate — derived from mode + kind
  // ---------------------------------------------------------------------------
  const gateSubject: ThreadKind | 'adaptation' =
    composeMode.mode === 'adaptation' ? 'adaptation' : threadKind;
  const requiredTier = requiredTierForKind(gateSubject);
  const { hasAccess, upgradeUrl } = useLicenseGate(requiredTier);

  // ---------------------------------------------------------------------------
  // Legacy state (unchanged)
  // ---------------------------------------------------------------------------
  const [kind, setKind] = useState<CommunityNote['kind']>('tip');
  const [department, setDepartment] = useState<string>(userSpecialty || '');
  const [hospitalCategory, setHospitalCategory] = useState<CommunityNote['hospitalCategory']>(
    (userHospital as CommunityNote['hospitalCategory']) || 'university',
  );
  const [visibility, setVisibility] = useState<'hospital' | 'public'>('hospital');
  const [category, setCategory] = useState<PostCategory>(presetCategory ?? 'note');
  const postType = category === 'note' ? 'note' : 'board';
  const [images, setImages] = useState<string[]>([]);

  const needsTitle = ['board', 'quiz', 'career'].includes(category);
  const [legacyTitle, setLegacyTitle] = useState('');

  // ---------------------------------------------------------------------------
  // Validity helpers
  // ---------------------------------------------------------------------------

  const bodyMinLength = composeMode.mode === 'legacy' ? 10 : 5;

  function isAdaptationValid(): boolean {
    return (
      adaptTitle.trim().length >= 2 &&
      body.trim().length >= bodyMinLength &&
      !phiRisk
    );
  }

  function isThreadValid(): boolean {
    if (body.trim().length < bodyMinLength || phiRisk) return false;
    if (threadKind === 'caveat' && selectedAxes.length === 0) return false;
    const validLinks = evidenceLinks.filter((l) => l.trim().length > 0);
    if (validLinks.length > 3) return false;
    return true;
  }

  const legacyCanSubmit =
    body.trim().length >= 10 &&
    !phiRisk &&
    (needsTitle ? legacyTitle.trim().length >= 2 : true);

  const anchoredCanSubmit =
    composeMode.mode === 'adaptation'
      ? isAdaptationValid()
      : isThreadValid();

  const canSubmit =
    composeMode.mode === 'legacy' ? legacyCanSubmit : anchoredCanSubmit;

  // ---------------------------------------------------------------------------
  // Image helpers (legacy mode only)
  // ---------------------------------------------------------------------------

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
          onPress: () => setImages((prev) => [...prev, ...uris].slice(0, 5)),
        },
      ],
    );
  }

  function removeImage(uri: string) {
    setImages((prev) => prev.filter((u) => u !== uri));
  }

  // ---------------------------------------------------------------------------
  // Submit handlers
  // ---------------------------------------------------------------------------

  function submitLegacy() {
    if (!legacyCanSubmit) return;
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
      title: needsTitle ? (legacyTitle.trim() || undefined) : undefined,
      imageUris: images.length > 0 ? images : undefined,
      hashtags: hashtags.length > 0 ? hashtags : undefined,
    };
    upsertPost(post);
    router.replace({ pathname: '/(tabs)/community/[id]', params: { id: post.id } });
  }

  function submitThread() {
    if (!isThreadValid()) return;
    if (composeMode.mode !== 'thread') return;

    const cleanLinks = evidenceLinks.filter((l) => l.trim().length > 0);

    const result = createThread({
      kind: threadKind,
      guidelineId: composeMode.guidelineId,
      pointKey: composeMode.pointKey,
      hospitalCode: userHospital ?? null,
      specialty: userSpecialty ?? null,
      visibility: 'hospital',
      identityMode: 'segment_only',
      authorHandle: makeAnonymousHandle(),
      authorSegment: userSegment,
      authorUserId: supabaseUserId ?? 'local',
      bodyMd: body.trim(),
      ...(threadKind === 'caveat'
        ? {
            caveat: {
              contextAxes: selectedAxes,
              confidence,
              evidenceLinks: cleanLinks,
            },
          }
        : {}),
    });

    if (result === null) {
      Alert.alert(
        '입력 오류',
        t(lang, 'cm.compose.error.guard'),
      );
      return;
    }

    try {
      router.replace({
        pathname: '/(tabs)/community',
        params: { guidelineId: composeMode.guidelineId, pointKey: composeMode.pointKey ?? '' },
      } as never);
    } catch {
      router.replace('/(tabs)/community' as never);
    }
  }

  function submitAdaptation() {
    if (!isAdaptationValid()) return;
    if (composeMode.mode !== 'adaptation') return;

    const result = createAdaptation({
      hospitalCode: userHospital ?? 'unknown',
      baseGuidelineId: composeMode.guidelineId,
      pointKey: composeMode.pointKey,
      title: adaptTitle.trim(),
      bodyMd: body.trim(),
      createdBy: supabaseUserId ?? 'local',
      divergence,
      visibility: 'private',
    });

    if (result === null) {
      Alert.alert(
        '입력 오류',
        t(lang, 'cm.compose.error.guard'),
      );
      return;
    }

    if (shouldPublish) {
      publishAdaptation(result.id);
    }

    try {
      router.replace({
        pathname: '/(tabs)/community',
        params: { guidelineId: composeMode.guidelineId },
      } as never);
    } catch {
      router.replace('/(tabs)/community' as never);
    }
  }

  function handleSubmit() {
    if (composeMode.mode === 'legacy') {
      submitLegacy();
    } else if (composeMode.mode === 'thread') {
      submitThread();
    } else {
      submitAdaptation();
    }
  }

  // ---------------------------------------------------------------------------
  // Header title
  // ---------------------------------------------------------------------------

  const headerTitle =
    composeMode.mode === 'adaptation'
      ? t(lang, 'hp.compose.header')
      : composeMode.mode === 'thread'
        ? t(lang, 'cm.compose.header')
        : '새 글 작성';

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} className="flex-1">
        <ScrollView
          contentContainerStyle={{ paddingBottom: 120 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View className="flex-row items-center px-2 pt-1 pb-3">
            <Pressable onPress={() => router.back()} className="p-3 active:opacity-60">
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <Text className="text-fg-primary text-base font-extrabold ml-1">
              {headerTitle}
            </Text>
            <View className="flex-1" />
            <Pressable
              onPress={handleSubmit}
              disabled={!canSubmit || (composeMode.mode !== 'legacy' && !hasAccess)}
              className={`mr-2 px-3 py-1.5 rounded-full flex-row items-center active:opacity-70 ${
                canSubmit && (composeMode.mode === 'legacy' || hasAccess)
                  ? 'bg-accent-500'
                  : 'bg-bg-secondary'
              }`}
            >
              <Save
                size={11}
                color={
                  canSubmit && (composeMode.mode === 'legacy' || hasAccess)
                    ? '#FFFFFF'
                    : '#8B95A1'
                }
                strokeWidth={2.4}
              />
              <Text
                className={`text-2xs font-extrabold ml-1 ${
                  canSubmit && (composeMode.mode === 'legacy' || hasAccess)
                    ? 'text-white'
                    : 'text-fg-tertiary'
                }`}
              >
                {composeMode.mode === 'adaptation'
                  ? t(lang, 'hp.compose.submit')
                  : t(lang, 'cm.compose.submit')}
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

          {/* ────────────────────────────────────────────── */}
          {/* ADAPTATION MODE                               */}
          {/* ────────────────────────────────────────────── */}
          {composeMode.mode === 'adaptation' ? (
            <>
              {/* Anchor badge */}
              <View className="mx-5 mb-4 flex-row items-center gap-2 bg-brand-50 border border-brand-200 rounded-xl px-3 py-2">
                <FilePen size={12} color="#1a56db" strokeWidth={2.2} />
                <Text className="text-brand-700 text-2xs font-semibold flex-1">
                  {t(lang, 'hp.compose.anchor.label')} · {composeMode.guidelineId}
                  {composeMode.pointKey ? ` · ${composeMode.pointKey}` : ''}
                </Text>
              </View>

              {/* License gate banner */}
              {!hasAccess ? (
                <View className="mx-5 mb-4 bg-amber-50 border border-amber-300 rounded-xl px-4 py-3">
                  <Text className="text-amber-900 text-xs font-bold mb-2">
                    {t(lang, 'hp.compose.gate.physician')}
                  </Text>
                  <Pressable
                    onPress={() => router.push(upgradeUrl as never)}
                    className="bg-accent-500 rounded-xl px-3 py-2 self-start active:opacity-70"
                    accessibilityRole="button"
                  >
                    <Text className="text-white text-xs font-extrabold">
                      의사 인증
                    </Text>
                  </Pressable>
                </View>
              ) : null}

              {/* Title */}
              <View className="px-5 mb-4">
                <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
                  {t(lang, 'hp.compose.title.label')}
                </Text>
                <TextInput
                  value={adaptTitle}
                  onChangeText={setAdaptTitle}
                  placeholder={t(lang, 'hp.compose.title.placeholder')}
                  placeholderTextColor="#B0B8C1"
                  editable={hasAccess}
                  className="bg-white border border-bg-tertiary rounded-xl px-4 py-3 text-fg-primary text-sm"
                  accessibilityLabel={t(lang, 'hp.compose.title.label')}
                />
              </View>

              {/* Body */}
              <View className="px-5 mb-4">
                <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
                  {t(lang, 'hp.compose.body.label')}
                </Text>
                <TextInput
                  value={body}
                  onChangeText={setBody}
                  placeholder={t(lang, 'hp.compose.body.placeholder')}
                  placeholderTextColor="#B0B8C1"
                  multiline
                  textAlignVertical="top"
                  editable={hasAccess}
                  className="bg-white border border-bg-tertiary rounded-2xl px-4 py-3 text-fg-primary text-sm leading-6 min-h-[160px]"
                  accessibilityLabel={t(lang, 'hp.compose.body.label')}
                />
                <Text className="text-fg-tertiary text-2xs mt-1.5 px-1">
                  {body.length} 글자 · 최소 5자 이상
                </Text>
              </View>

              {/* Divergence chips */}
              <View className="px-5 mb-4">
                <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
                  {t(lang, 'hp.compose.divergence.label')}
                </Text>
                <View className="flex-row flex-wrap gap-2">
                  {DIVERGENCE_OPTIONS.map((opt) => {
                    const active = divergence === opt.key;
                    return (
                      <Pressable
                        key={opt.key}
                        onPress={() => hasAccess && setDivergence(opt.key)}
                        className={`px-3 py-1.5 rounded-full active:opacity-80 ${
                          active
                            ? 'bg-accent-50 border border-accent-300'
                            : 'bg-white border border-bg-tertiary'
                        }`}
                      >
                        <Text
                          className={`text-2xs font-extrabold ${
                            active ? 'text-accent-700' : 'text-fg-secondary'
                          }`}
                        >
                          {lang === 'en' ? opt.labelEn : opt.labelKo}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Publish toggle */}
              <View className="px-5 mb-4">
                <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
                  게시 여부
                </Text>
                <View className="flex-row gap-2">
                  {[
                    { v: false, labelKo: t(lang, 'hp.compose.publish.draft') },
                    { v: true, labelKo: t(lang, 'hp.compose.publish.publish') },
                  ].map(({ v, labelKo }) => {
                    const active = shouldPublish === v;
                    return (
                      <Pressable
                        key={String(v)}
                        onPress={() => hasAccess && setShouldPublish(v)}
                        className={`flex-1 px-3 py-2.5 rounded-2xl active:opacity-80 ${
                          active ? 'bg-brand-50 border border-brand-200' : 'bg-white border border-bg-tertiary'
                        }`}
                      >
                        <Text
                          className={`text-sm font-extrabold text-center ${
                            active ? 'text-brand-700' : 'text-fg-primary'
                          }`}
                        >
                          {labelKo}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Phase 0 notice */}
              <View className="mx-5 mb-4 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3">
                <Text className="text-amber-900 text-2xs leading-5">
                  {t(lang, 'hp.compose.phase0')}
                </Text>
              </View>
            </>
          ) : composeMode.mode === 'thread' ? (
            /* ────────────────────────────────────────────── */
            /* THREAD MODE                                    */
            /* ────────────────────────────────────────────── */
            <>
              {/* Anchor badge */}
              <View className="mx-5 mb-4 flex-row items-center gap-2 bg-bg-secondary border border-border rounded-xl px-3 py-2">
                <MessageCircle size={12} color="#4E5968" strokeWidth={2.2} />
                <Text className="text-fg-secondary text-2xs font-semibold flex-1">
                  {t(lang, 'cm.compose.anchor.label')} · {composeMode.guidelineId}
                  {composeMode.pointKey ? ` · ${composeMode.pointKey}` : ''}
                </Text>
              </View>

              {/* License gate banner */}
              {!hasAccess ? (
                <View className="mx-5 mb-4 bg-amber-50 border border-amber-300 rounded-xl px-4 py-3">
                  <Text className="text-amber-900 text-xs font-bold mb-2">
                    {t(
                      lang,
                      requiredTier === 'physician'
                        ? 'cm.compose.gate.physician'
                        : 'cm.compose.gate.student',
                    )}
                  </Text>
                  <Pressable
                    onPress={() => router.push(upgradeUrl as never)}
                    className="bg-accent-500 rounded-xl px-3 py-2 self-start active:opacity-70"
                    accessibilityRole="button"
                  >
                    <Text className="text-white text-xs font-extrabold">
                      {requiredTier === 'physician' ? '의사 인증' : '로그인'}
                    </Text>
                  </Pressable>
                </View>
              ) : null}

              {/* Thread kind chips */}
              <View className="px-5 mb-4">
                <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
                  {t(lang, 'cm.compose.kind.label')}
                </Text>
                <View className="flex-row flex-wrap gap-2">
                  {(['discussion', 'caveat', 'case', 'focus'] as ThreadKind[]).map((k) => {
                    const active = threadKind === k;
                    return (
                      <Pressable
                        key={k}
                        onPress={() => setThreadKind(k)}
                        className={`px-3 py-1.5 rounded-full active:opacity-80 ${
                          active
                            ? 'bg-accent-50 border border-accent-300'
                            : 'bg-white border border-bg-tertiary'
                        }`}
                      >
                        <Text
                          className={`text-2xs font-extrabold ${
                            active ? 'text-accent-700' : 'text-fg-secondary'
                          }`}
                        >
                          {t(lang, THREAD_KIND_LABELS[k])}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Caveat context axes (CM03) — only when kind=caveat */}
              {threadKind === 'caveat' ? (
                <>
                  <View className="px-5 mb-4">
                    <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
                      {t(lang, 'cm.compose.caveat.axes.label')}
                    </Text>
                    <View className="flex-row flex-wrap gap-2">
                      {CAVEAT_AXES.map((axis) => {
                        const active = selectedAxes.includes(axis.key);
                        return (
                          <Pressable
                            key={axis.key}
                            onPress={() =>
                              setSelectedAxes((prev) =>
                                active
                                  ? prev.filter((k) => k !== axis.key)
                                  : [...prev, axis.key],
                              )
                            }
                            className={`px-3 py-1.5 rounded-full active:opacity-80 ${
                              active
                                ? 'bg-rose-50 border border-rose-300'
                                : 'bg-white border border-bg-tertiary'
                            }`}
                          >
                            <Text
                              className={`text-2xs font-extrabold ${
                                active ? 'text-rose-700' : 'text-fg-secondary'
                              }`}
                            >
                              {lang === 'en' ? axis.labelEn : axis.labelKo}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                    {selectedAxes.length === 0 ? (
                      <Text className="text-rose-600 text-2xs mt-1 px-1">
                        맥락 축을 하나 이상 선택해 주세요.
                      </Text>
                    ) : null}
                  </View>

                  {/* Confidence */}
                  <View className="px-5 mb-4">
                    <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
                      {t(lang, 'cm.compose.caveat.confidence.label')}
                    </Text>
                    <View className="flex-row gap-2">
                      {CONFIDENCE_OPTIONS.map(({ key, i18nKey }) => {
                        const active = confidence === key;
                        return (
                          <Pressable
                            key={key}
                            onPress={() => setConfidence(key)}
                            className={`flex-1 px-2 py-2 rounded-xl active:opacity-80 ${
                              active ? 'bg-accent-50 border border-accent-300' : 'bg-white border border-bg-tertiary'
                            }`}
                          >
                            <Text
                              className={`text-2xs font-extrabold text-center ${
                                active ? 'text-accent-700' : 'text-fg-secondary'
                              }`}
                            >
                              {t(lang, i18nKey)}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>

                  {/* Evidence links (0-3) */}
                  <View className="px-5 mb-4">
                    <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
                      {t(lang, 'cm.compose.caveat.links.label')}
                    </Text>
                    {evidenceLinks.map((link, idx) => (
                      <View key={idx} className="flex-row items-center gap-2 mb-2">
                        <Link size={12} color="#8B95A1" strokeWidth={2} />
                        <TextInput
                          value={link}
                          onChangeText={(v) =>
                            setEvidenceLinks((prev) =>
                              prev.map((l, i) => (i === idx ? v : l)),
                            )
                          }
                          placeholder={t(lang, 'cm.compose.caveat.links.placeholder')}
                          placeholderTextColor="#B0B8C1"
                          keyboardType="url"
                          autoCapitalize="none"
                          autoCorrect={false}
                          className="flex-1 bg-white border border-bg-tertiary rounded-xl px-3 py-2 text-fg-primary text-sm"
                          accessibilityLabel={`근거 링크 ${idx + 1}`}
                        />
                      </View>
                    ))}
                  </View>
                </>
              ) : null}

              {/* Body */}
              <View className="px-5 mb-3">
                <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
                  {t(lang, 'cm.compose.body.label')}
                </Text>
                <TextInput
                  value={body}
                  onChangeText={setBody}
                  placeholder={t(lang, 'cm.compose.body.placeholder')}
                  placeholderTextColor="#B0B8C1"
                  multiline
                  textAlignVertical="top"
                  editable={hasAccess}
                  className="bg-white border border-bg-tertiary rounded-2xl px-4 py-3 text-fg-primary text-sm leading-6 min-h-[180px]"
                  accessibilityLabel={t(lang, 'cm.compose.body.label')}
                />
                <Text className="text-fg-tertiary text-2xs mt-1.5 px-1">
                  {body.length} 글자 · 최소 5자 이상
                </Text>
              </View>

              {/* Phase 0 notice */}
              <View className="mx-5 mb-4 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3">
                <Text className="text-amber-900 text-2xs font-bold mb-1">
                  익명 게시 + 디바이스 저장 (데모 모드)
                </Text>
                <Text className="text-amber-800 text-2xs leading-5">
                  {t(lang, 'hp.compose.phase0')}
                </Text>
              </View>
            </>
          ) : (
            /* ────────────────────────────────────────────── */
            /* LEGACY MODE (unchanged from Round 44)         */
            /* ────────────────────────────────────────────── */
            <>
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
                    value={legacyTitle}
                    onChangeText={setLegacyTitle}
                    placeholder="제목을 입력하세요"
                    placeholderTextColor="#B0B8C1"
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
                    {
                      v: 'hospital' as const,
                      labelKo: '같은 병원만',
                      sub: `${HOSPITAL_CATEGORIES[hospitalCategory].labelKo} 한정`,
                    },
                    { v: 'public' as const, labelKo: '전체 공개', sub: '모든 사용자' },
                  ]).map(({ v, labelKo, sub }) => {
                    const active = visibility === v;
                    return (
                      <Pressable
                        key={v}
                        onPress={() => setVisibility(v)}
                        className={`flex-1 px-3 py-3 rounded-2xl active:opacity-80 ${
                          active
                            ? 'bg-brand-50 border border-brand-200'
                            : 'bg-white border border-bg-tertiary'
                        }`}
                      >
                        <Text
                          className={`text-sm font-extrabold ${
                            active ? 'text-brand-700' : 'text-fg-primary'
                          }`}
                        >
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
                  {(Object.entries(KIND_META) as [
                    CommunityNote['kind'],
                    (typeof KIND_META)[keyof typeof KIND_META],
                  ][]).map(([k, m]) => {
                    const active = kind === k;
                    return (
                      <Pressable
                        key={k}
                        onPress={() => setKind(k)}
                        className={`px-3 py-1.5 rounded-full active:opacity-80 ${
                          active
                            ? m.tone + ' border-2 border-accent-300'
                            : 'bg-white border border-bg-tertiary'
                        }`}
                      >
                        <Text className="text-2xs font-extrabold">
                          {m.emoji} {m.labelKo}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Hospital category */}
              <View className="px-5 mb-4">
                <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
                  병원 카테고리
                </Text>
                <View className="flex-row flex-wrap gap-2">
                  {(Object.entries(HOSPITAL_CATEGORIES) as [
                    CommunityNote['hospitalCategory'],
                    (typeof HOSPITAL_CATEGORIES)[keyof typeof HOSPITAL_CATEGORIES],
                  ][]).map(([k, m]) => {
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
                  })}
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
                  placeholderTextColor="#B0B8C1"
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
                  익명 게시 + 디바이스 저장 (데모 모드)
                </Text>
                <Text className="text-amber-800 text-2xs leading-5">
                  현재는 디바이스에만 저장됩니다. 다른 사용자에게 공유 안 됨. Phase 1 에서
                  의사 면허 인증 후 클라우드 게시 가능 (TLS 1.3 / AES-256 / RLS).
                </Text>
              </View>
            </>
          )}
        </ScrollView>
      </SafeAreaView>

      <View className="absolute bottom-0 left-0 right-0 bg-white/95 border-t border-bg-tertiary px-5 pt-2.5 pb-3">
        <Text className="text-fg-tertiary text-2xs text-center leading-4">
          {t(lang, 'cm.compose.disclaimer')}
        </Text>
      </View>
    </View>
  );
}
