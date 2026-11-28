/**
 * Hospital Protocols — create screen (Round 132)
 *
 * Form fields: title, department picker, visibility, body (markdown).
 * PHI live guard: title + body are checked on every keystroke.
 * Banned verb check (F250) applied before save.
 *
 * Saves locally immediately; attempts network sync in background.
 *
 * F120: DisclaimerFooter present.
 * F250: no action verbs in this file.
 */

import * as Haptics from 'expo-haptics';
import { Stack, useRouter } from 'expo-router';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronLeft,
  X,
} from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { fg } from '@/theme/tokens';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DEPARTMENT_PRESETS } from '@/data/departmentPresets';
import { looksLikePhi } from '@/stores/caseNotes';
import { useAuthStore } from '@/stores/auth';
import { useHospitalConfigStore } from '@/stores/hospitalConfig';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { useCreateProtocol } from '@/lib/queries/useHospitalProtocols';
import type { ProtocolVisibility } from '@/stores/hospitalProtocols';

// ---------------------------------------------------------------------------
// F250 — banned verbs that cannot appear in protocol body
// (mirrors the app-level banned verb list)
// ---------------------------------------------------------------------------

const BANNED_VERBS_RE =
  /\b(권고합니다|시행하세요|처방하세요|투여하세요|권장합니다|지시합니다|처방됩니다)\b/;

function containsBannedVerb(text: string): boolean {
  return BANNED_VERBS_RE.test(text);
}

// ---------------------------------------------------------------------------
// Department options for picker
// ---------------------------------------------------------------------------

const DEPT_OPTIONS: Array<{ code: string | null; label: string }> = [
  { code: null, label: '전체 (병원 전체)' },
  ...Object.values(DEPARTMENT_PRESETS).map((d) => ({
    code: d.code,
    label: d.name_ko,
  })),
];

// ---------------------------------------------------------------------------
// Visibility options
// ---------------------------------------------------------------------------

const VISIBILITY_OPTIONS: Array<{ value: ProtocolVisibility; label: string; desc: string }> = [
  { value: 'hospital', label: '병원 전체', desc: '같은 병원 모든 구성원이 조회 가능' },
  { value: 'department', label: '분과 한정', desc: '같은 분과 구성원만 조회 가능' },
  { value: 'draft', label: '저장만', desc: '본인만 조회 가능 (미공개)' },
];

// ---------------------------------------------------------------------------
// PHI warning banner (inline — no import needed)
// ---------------------------------------------------------------------------

function PhiBanner({ reason }: { reason: string }) {
  return (
    <View className="mx-4 mb-2 px-3 py-2.5 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800 flex-row items-start">
      <AlertTriangle size={15} color="#DC2626" strokeWidth={2} style={{ marginTop: 1 }} />
      <View className="ml-2 flex-1">
        <Text className="text-xs font-semibold text-red-700 dark:text-red-300">
          개인정보 입력 감지
        </Text>
        <Text className="text-2xs text-red-600 dark:text-red-400 leading-4 mt-0.5">
          {reason}
        </Text>
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------

export default function NewProtocolScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const selection = useHospitalConfigStore((s) => s.selection);

  const createMutation = useCreateProtocol();

  // Form state
  const [title, setTitle] = useState('');
  const [deptCode, setDeptCode] = useState<string | null>(null);
  const [visibility, setVisibility] = useState<ProtocolVisibility>('draft');
  const [body, setBody] = useState('');

  // UI state
  const [deptPickerOpen, setDeptPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  // PHI live checks
  const titlePhiReason = useMemo(() => {
    if (looksLikePhi(title)) return '제목에 환자 정보가 포함된 것 같습니다. 환자 이름·주민번호는 입력하지 마세요.';
    return null;
  }, [title]);

  const bodyPhiReason = useMemo(() => {
    if (looksLikePhi(body)) return '본문에 환자 정보가 포함된 것 같습니다. 환자 이름·주민번호는 입력하지 마세요.';
    if (containsBannedVerb(body)) return '진료 지시 어투("권고합니다" 등)는 사용할 수 없습니다.';
    return null;
  }, [body]);

  const hasPhiError = titlePhiReason !== null || bodyPhiReason !== null;
  const canSave = title.trim().length > 0 && !hasPhiError && !saving;

  // ---------------------------------------------------------------------------
  // Handlers
  // ---------------------------------------------------------------------------

  const handleTitleChange = useCallback((text: string) => {
    setTitle(text.slice(0, 100));
  }, []);

  const handleBodyChange = useCallback((text: string) => {
    setBody(text.slice(0, 50_000));
  }, []);

  async function handleSave() {
    if (!canSave) return;
    if (!selection.hospitalCode || selection.mode !== '대학병원') {
      Alert.alert('오류', '병원 선택 후 이용해 주세요.');
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => null);
    setSaving(true);
    try {
      await createMutation.mutateAsync({
        input: {
          hospital_code: selection.hospitalCode,
          hospital_mode: '대학병원',
          department_code: deptCode,
          title: title.trim(),
          body_md: body.trim(),
          visibility,
          uploaded_by_user_id: user?.email ?? 'local',
          is_local_draft: true,
        },
      });
      router.back();
    } catch {
      Alert.alert('저장 실패', '다시 시도해 주세요.');
    } finally {
      setSaving(false);
    }
  }

  function handleCancel() {
    if (title.trim() || body.trim()) {
      Alert.alert(
        '작성 중인 내용이 있어요',
        '나가면 내용이 사라집니다.',
        [
          { text: '계속 작성', style: 'cancel' },
          { text: '나가기', style: 'destructive', onPress: () => router.back() },
        ],
      );
    } else {
      router.back();
    }
  }

  const deptLabel = useMemo(
    () =>
      DEPT_OPTIONS.find((d) => d.code === deptCode)?.label ?? '전체 (병원 전체)',
    [deptCode],
  );

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} className="flex-1">
        <KeyboardAvoidingView
          className="flex-1"
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={0}
        >
          {/* Header */}
          <View className="flex-row items-center px-2 pt-1 pb-3 border-b border-bg-tertiary dark:border-bg-d-tertiary">
            <Pressable
              onPress={handleCancel}
              className="p-3 active:opacity-60"
              accessibilityRole="button"
              accessibilityLabel="취소"
            >
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <Text className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold ml-1 flex-1">
              새 프로토콜
            </Text>
            <Pressable
              onPress={handleSave}
              disabled={!canSave}
              className={`mx-2 px-4 py-2 rounded-xl active:opacity-80 ${
                canSave ? 'bg-brand-700' : 'bg-bg-tertiary dark:bg-bg-d-tertiary'
              }`}
              accessibilityRole="button"
              accessibilityLabel="저장"
            >
              <Text
                className={`text-sm font-bold ${
                  canSave ? 'text-white' : 'text-fg-tertiary dark:text-fg-d-tertiary'
                }`}
              >
                {saving ? '저장 중…' : '저장'}
              </Text>
            </Pressable>
          </View>

          <ScrollView
            contentContainerClassName="pb-28"
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* PHI warning — title */}
            {titlePhiReason ? <PhiBanner reason={titlePhiReason} /> : null}

            {/* Title field */}
            <View className="px-5 pt-5 pb-4">
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold tracking-wider uppercase mb-2">
                제목 *
              </Text>
              <TextInput
                value={title}
                onChangeText={handleTitleChange}
                placeholder="프로토콜 제목을 입력하세요"
                placeholderTextColor={fg.tertiary}
                maxLength={100}
                className={`bg-white dark:bg-bg-d-secondary border rounded-2xl px-4 py-3 text-fg-primary dark:text-fg-d-primary text-base font-semibold ${
                  titlePhiReason
                    ? 'border-red-300 dark:border-red-700'
                    : 'border-bg-tertiary dark:border-bg-d-tertiary'
                }`}
                accessibilityLabel="프로토콜 제목"
              />
              <Text className="text-fg-tertiary text-2xs mt-1.5 text-right">
                {title.length}/100
              </Text>
            </View>

            {/* Department picker */}
            <View className="px-5 pb-4">
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold tracking-wider uppercase mb-2">
                분과
              </Text>
              <Pressable
                onPress={() => setDeptPickerOpen(true)}
                className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4 py-3 flex-row items-center"
                accessibilityRole="button"
                accessibilityLabel={`분과 선택: ${deptLabel}`}
              >
                <Text className="text-fg-primary dark:text-fg-d-primary text-base font-semibold flex-1">
                  {deptLabel}
                </Text>
                <ChevronDown size={16} color="#8B95A1" strokeWidth={2} />
              </Pressable>
            </View>

            {/* Visibility picker */}
            <View className="px-5 pb-4">
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold tracking-wider uppercase mb-2">
                공개 범위
              </Text>
              <View className="gap-2">
                {VISIBILITY_OPTIONS.map((opt) => {
                  const active = visibility === opt.value;
                  return (
                    <Pressable
                      key={opt.value}
                      onPress={() => setVisibility(opt.value)}
                      className={`px-4 py-3 rounded-2xl flex-row items-center border active:opacity-80 ${
                        active
                          ? 'bg-brand-50 border-brand-300'
                          : 'bg-white dark:bg-bg-d-secondary border-bg-tertiary dark:border-bg-d-tertiary'
                      }`}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: active }}
                      accessibilityLabel={`공개 범위: ${opt.label}`}
                    >
                      <View className="flex-1">
                        <Text
                          className={`text-sm font-bold ${
                            active ? 'text-brand-700' : 'text-fg-primary dark:text-fg-d-primary'
                          }`}
                        >
                          {opt.label}
                        </Text>
                        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-0.5">
                          {opt.desc}
                        </Text>
                      </View>
                      {active ? (
                        <Check size={16} color="#0F766E" strokeWidth={2.6} />
                      ) : null}
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* PHI warning — body */}
            {bodyPhiReason ? <PhiBanner reason={bodyPhiReason} /> : null}

            {/* Body field */}
            <View className="px-5 pb-4">
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold tracking-wider uppercase mb-2">
                본문 (Markdown 지원)
              </Text>
              <TextInput
                value={body}
                onChangeText={handleBodyChange}
                placeholder={'프로토콜 내용을 입력하세요.\n\n환자 이름·주민번호는 절대 입력하지 마세요.'}
                placeholderTextColor={fg.tertiary}
                multiline
                textAlignVertical="top"
                maxLength={50_000}
                className={`bg-white dark:bg-bg-d-secondary border rounded-2xl px-4 py-3 text-fg-primary dark:text-fg-d-primary text-sm min-h-48 ${
                  bodyPhiReason
                    ? 'border-red-300 dark:border-red-700'
                    : 'border-bg-tertiary dark:border-bg-d-tertiary'
                }`}
                accessibilityLabel="프로토콜 본문"
              />
              <Text className="text-fg-tertiary text-2xs mt-1.5 text-right">
                {body.length.toLocaleString()}/50,000
              </Text>
            </View>

            {/* Cancel link */}
            <View className="px-5 pb-4 items-center">
              <Pressable
                onPress={handleCancel}
                className="px-6 py-3 active:opacity-60"
                accessibilityRole="button"
                accessibilityLabel="취소하고 돌아가기"
              >
                <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm font-semibold">
                  취소
                </Text>
              </Pressable>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>

      {/* Department picker modal */}
      <Modal
        visible={deptPickerOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setDeptPickerOpen(false)}
      >
        <Pressable
          className="flex-1 bg-black/40"
          onPress={() => setDeptPickerOpen(false)}
        >
          <View className="absolute bottom-0 left-0 right-0 bg-white dark:bg-bg-d-secondary rounded-t-3xl pb-10">
            <View className="flex-row items-center px-5 pt-5 pb-3 border-b border-bg-tertiary dark:border-bg-d-tertiary">
              <Text className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold flex-1">
                분과 선택
              </Text>
              <Pressable
                onPress={() => setDeptPickerOpen(false)}
                className="p-1 active:opacity-60"
                accessibilityRole="button"
                accessibilityLabel="닫기"
              >
                <X size={20} color="#4E5968" strokeWidth={2} />
              </Pressable>
            </View>
            <ScrollView className="max-h-96" showsVerticalScrollIndicator={false}>
              {DEPT_OPTIONS.map((opt) => {
                const active = deptCode === opt.code;
                return (
                  <Pressable
                    key={String(opt.code)}
                    onPress={() => {
                      setDeptCode(opt.code);
                      setDeptPickerOpen(false);
                    }}
                    className={`px-5 py-4 flex-row items-center border-b border-bg-tertiary dark:border-bg-d-tertiary active:bg-bg-secondary ${
                      active ? 'bg-brand-50 dark:bg-brand-900/20' : ''
                    }`}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: active }}
                    accessibilityLabel={opt.label}
                  >
                    <Text
                      className={`text-base font-semibold flex-1 ${
                        active
                          ? 'text-brand-700 dark:text-brand-300'
                          : 'text-fg-primary dark:text-fg-d-primary'
                      }`}
                    >
                      {opt.label}
                    </Text>
                    {active ? (
                      <Check size={16} color="#0F766E" strokeWidth={2.6} />
                    ) : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>

      {/* F120 */}
      <DisclaimerFooter lang="ko" />
    </View>
  );
}
