/**
 * Hospital Protocols — detail / edit screen (Round 132)
 *
 * View mode: renders protocol body as plain text (Phase 0 — no markdown lib
 * dependency added; Phase 1 can swap in react-native-markdown-display).
 *
 * Edit mode: only available to the protocol author (uploaded_by_user_id
 * matches current user). Tapping "수정" switches to an inline edit form
 * with PHI live guard and F250 banned-verb check.
 *
 * F120: DisclaimerFooter present on all states.
 * F250: no action verbs.
 * PHI: body live-checked in edit mode.
 */

import * as Haptics from 'expo-haptics';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import {
  AlertTriangle,
  ChevronLeft,
  Clock,
  Edit2,
  FileText,
  Save,
  Trash2,
  User,
} from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
import {
  Alert,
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

import { DEPARTMENT_PRESETS } from '@/data/departmentPresets';
import { looksLikePhi } from '@/stores/caseNotes';
import { useAuthStore } from '@/stores/auth';
import { useHospitalConfigStore } from '@/stores/hospitalConfig';
import { useHospitalProtocolsStore } from '@/stores/hospitalProtocols';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import {
  useUpdateProtocol,
  useDeleteProtocol,
  visibilityLabel,
} from '@/lib/queries/useHospitalProtocols';
import type { ProtocolVisibility } from '@/stores/hospitalProtocols';

// ---------------------------------------------------------------------------
// F250 — banned verbs
// ---------------------------------------------------------------------------

const BANNED_VERBS_RE =
  /\b(권고합니다|시행하세요|처방하세요|투여하세요|권장합니다|지시합니다|처방됩니다)\b/;

function containsBannedVerb(text: string): boolean {
  return BANNED_VERBS_RE.test(text);
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatDate(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function deptLabel(code: string | null): string {
  if (!code) return '전체';
  const preset = DEPARTMENT_PRESETS[code as keyof typeof DEPARTMENT_PRESETS];
  return preset?.name_ko ?? code;
}

const VISIBILITY_COLOR: Record<ProtocolVisibility, { bg: string; text: string }> = {
  hospital:   { bg: '#EFF6FF', text: '#1D4ED8' },
  department: { bg: '#F0FDF4', text: '#166534' },
  draft:      { bg: '#F9FAFB', text: '#6B7280' },
};

// ---------------------------------------------------------------------------
// Inline PHI banner
// ---------------------------------------------------------------------------

function PhiBanner({ reason }: { reason: string }) {
  return (
    <View className="mb-3 px-3 py-2.5 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 flex-row items-start">
      <AlertTriangle size={14} color="#DC2626" strokeWidth={2} style={{ marginTop: 1 }} />
      <Text className="ml-2 text-2xs text-red-600 leading-4 flex-1">{reason}</Text>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Plain text "markdown" renderer (Phase 0)
// Converts headings (# / ## / ###) and bold (**) to styled Text.
// For Phase 1, swap body rendering to react-native-markdown-display.
// ---------------------------------------------------------------------------

function PlainMarkdown({ content }: { content: string }) {
  if (!content.trim()) {
    return (
      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-sm italic">
        (본문 없음)
      </Text>
    );
  }

  const lines = content.split('\n');
  return (
    <View className="gap-1">
      {lines.map((line, i) => {
        // ### heading
        if (line.startsWith('### ')) {
          return (
            <Text key={i} className="text-fg-primary dark:text-fg-d-primary text-sm font-extrabold mt-3 mb-1">
              {line.slice(4)}
            </Text>
          );
        }
        // ## heading
        if (line.startsWith('## ')) {
          return (
            <Text key={i} className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold mt-4 mb-1">
              {line.slice(3)}
            </Text>
          );
        }
        // # heading
        if (line.startsWith('# ')) {
          return (
            <Text key={i} className="text-fg-primary dark:text-fg-d-primary text-lg font-extrabold mt-4 mb-1">
              {line.slice(2)}
            </Text>
          );
        }
        // Bullet
        if (line.startsWith('- ') || line.startsWith('* ')) {
          return (
            <Text key={i} className="text-fg-secondary dark:text-fg-d-secondary text-sm leading-6">
              {'  • '}{line.slice(2)}
            </Text>
          );
        }
        // Empty line
        if (!line.trim()) {
          return <View key={i} style={{ height: 6 }} />;
        }
        // Regular paragraph
        return (
          <Text key={i} className="text-fg-secondary dark:text-fg-d-secondary text-sm leading-6">
            {line}
          </Text>
        );
      })}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------

export default function ProtocolDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const user = useAuthStore((s) => s.user);
  const selection = useHospitalConfigStore((s) => s.selection);

  const protocol = useHospitalProtocolsStore((s) =>
    s.protocols.find((p) => p.id === id),
  );

  const updateMutation = useUpdateProtocol();
  const deleteMutation = useDeleteProtocol();

  const currentUserId = user?.email ?? 'local';
  const isOwn = protocol?.uploaded_by_user_id === currentUserId;

  // Edit state
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(protocol?.title ?? '');
  const [editBody, setEditBody] = useState(protocol?.body_md ?? '');
  const [editVisibility, setEditVisibility] = useState<ProtocolVisibility>(
    protocol?.visibility ?? 'draft',
  );
  const [saving, setSaving] = useState(false);

  // PHI checks
  const titlePhiReason = useMemo(
    () =>
      looksLikePhi(editTitle)
        ? '제목에 개인정보가 감지됐습니다.'
        : null,
    [editTitle],
  );
  const bodyPhiReason = useMemo(() => {
    if (looksLikePhi(editBody)) return '본문에 개인정보가 감지됐습니다.';
    if (containsBannedVerb(editBody)) return '진료 지시 어투는 사용할 수 없습니다. (F250)';
    return null;
  }, [editBody]);

  const hasError = !!titlePhiReason || !!bodyPhiReason;
  const canSave = editTitle.trim().length > 0 && !hasError && !saving;

  // ---------------------------------------------------------------------------
  // Handlers
  // ---------------------------------------------------------------------------

  const handleStartEdit = useCallback(() => {
    if (!protocol) return;
    setEditTitle(protocol.title);
    setEditBody(protocol.body_md);
    setEditVisibility(protocol.visibility);
    setIsEditing(true);
  }, [protocol]);

  async function handleSave() {
    if (!canSave || !protocol) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => null);
    setSaving(true);
    try {
      await updateMutation.mutateAsync({
        id: protocol.id,
        hospital_code: protocol.hospital_code,
        patch: {
          title: editTitle.trim(),
          body_md: editBody.trim(),
          visibility: editVisibility,
        },
      });
      setIsEditing(false);
    } catch {
      Alert.alert('저장 실패', '다시 시도해 주세요.');
    } finally {
      setSaving(false);
    }
  }

  function handleDelete() {
    if (!protocol) return;
    Alert.alert(
      '삭제',
      `"${protocol.title}" 프로토콜을 삭제할까요?`,
      [
        { text: '취소', style: 'cancel' },
        {
          text: '삭제',
          style: 'destructive',
          onPress: async () => {
            await deleteMutation.mutateAsync({
              id: protocol.id,
              hospital_code: protocol.hospital_code,
            });
            router.back();
          },
        },
      ],
    );
  }

  // ---------------------------------------------------------------------------
  // Not found
  // ---------------------------------------------------------------------------

  if (!protocol) {
    return (
      <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary items-center justify-center px-8">
        <Stack.Screen options={{ headerShown: false }} />
        <FileText size={40} color="#8B95A1" strokeWidth={1.5} />
        <Text className="text-fg-primary dark:text-fg-d-primary text-lg font-bold mt-4">
          프로토콜을 찾을 수 없어요
        </Text>
        <Pressable
          onPress={() => router.back()}
          className="mt-6 px-6 py-3 active:opacity-60"
          accessibilityRole="button"
        >
          <Text className="text-brand-700 font-semibold">뒤로 가기</Text>
        </Pressable>
        <DisclaimerFooter lang="ko" />
      </View>
    );
  }

  const chipStyle =
    VISIBILITY_COLOR[protocol.visibility] ?? VISIBILITY_COLOR.draft;

  // ---------------------------------------------------------------------------
  // Render — edit mode
  // ---------------------------------------------------------------------------

  if (isEditing) {
    return (
      <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
        <Stack.Screen options={{ headerShown: false }} />
        <SafeAreaView edges={['top']} className="flex-1">
          <KeyboardAvoidingView
            className="flex-1"
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          >
            {/* Edit header */}
            <View className="flex-row items-center px-2 pt-1 pb-3 border-b border-bg-tertiary dark:border-bg-d-tertiary">
              <Pressable
                onPress={() => setIsEditing(false)}
                className="p-3 active:opacity-60"
                accessibilityRole="button"
                accessibilityLabel="편집 취소"
              >
                <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
              </Pressable>
              <Text className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold ml-1 flex-1">
                프로토콜 수정
              </Text>
              <Pressable
                onPress={handleSave}
                disabled={!canSave}
                className={`mx-2 px-4 py-2 rounded-xl flex-row items-center gap-1 ${
                  canSave ? 'bg-brand-700 active:opacity-80' : 'bg-bg-tertiary'
                }`}
                accessibilityRole="button"
                accessibilityLabel="저장"
              >
                <Save size={14} color={canSave ? '#FFFFFF' : '#8B95A1'} strokeWidth={2.4} />
                <Text
                  className={`text-sm font-bold ${canSave ? 'text-white' : 'text-fg-tertiary'}`}
                >
                  {saving ? '저장 중…' : '저장'}
                </Text>
              </Pressable>
            </View>

            <ScrollView
              contentContainerClassName="px-5 pt-5 pb-28"
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {titlePhiReason ? <PhiBanner reason={titlePhiReason} /> : null}

              {/* Edit title */}
              <TextInput
                value={editTitle}
                onChangeText={(t) => setEditTitle(t.slice(0, 100))}
                className={`bg-white dark:bg-bg-d-secondary border rounded-2xl px-4 py-3 text-fg-primary dark:text-fg-d-primary text-base font-semibold mb-4 ${
                  titlePhiReason ? 'border-red-300' : 'border-bg-tertiary dark:border-bg-d-tertiary'
                }`}
                placeholder="제목"
                placeholderTextColor={fg.tertiary}
                maxLength={100}
                accessibilityLabel="제목 수정"
              />

              {/* Visibility */}
              <Text className="text-fg-tertiary text-2xs font-bold tracking-wider uppercase mb-2">
                공개 범위
              </Text>
              <View className="flex-row flex-wrap gap-2 mb-4">
                {(['hospital', 'department', 'draft'] as ProtocolVisibility[]).map((v) => (
                  <Pressable
                    key={v}
                    onPress={() => setEditVisibility(v)}
                    className={`px-3 py-2 rounded-xl border ${
                      editVisibility === v
                        ? 'bg-brand-50 border-brand-300'
                        : 'bg-white dark:bg-bg-d-secondary border-bg-tertiary dark:border-bg-d-tertiary'
                    }`}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: editVisibility === v }}
                  >
                    <Text
                      className={`text-xs font-bold ${
                        editVisibility === v
                          ? 'text-brand-700'
                          : 'text-fg-secondary dark:text-fg-d-secondary'
                      }`}
                    >
                      {visibilityLabel(v)}
                    </Text>
                  </Pressable>
                ))}
              </View>

              {bodyPhiReason ? <PhiBanner reason={bodyPhiReason} /> : null}

              {/* Edit body */}
              <Text className="text-fg-tertiary text-2xs font-bold tracking-wider uppercase mb-2">
                본문 (Markdown)
              </Text>
              <TextInput
                value={editBody}
                onChangeText={(t) => setEditBody(t.slice(0, 50_000))}
                multiline
                textAlignVertical="top"
                maxLength={50_000}
                className={`bg-white dark:bg-bg-d-secondary border rounded-2xl px-4 py-3 text-fg-primary dark:text-fg-d-primary text-sm min-h-48 ${
                  bodyPhiReason ? 'border-red-300' : 'border-bg-tertiary dark:border-bg-d-tertiary'
                }`}
                placeholder="본문을 입력하세요"
                placeholderTextColor={fg.tertiary}
                accessibilityLabel="본문 수정"
              />

              {/* Delete */}
              {isOwn ? (
                <Pressable
                  onPress={handleDelete}
                  className="mt-8 py-3 flex-row items-center justify-center gap-2 active:opacity-60"
                  accessibilityRole="button"
                  accessibilityLabel="프로토콜 삭제"
                >
                  <Trash2 size={15} color="#DC2626" strokeWidth={2} />
                  <Text className="text-danger text-sm font-semibold">프로토콜 삭제</Text>
                </Pressable>
              ) : null}
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
        <DisclaimerFooter lang="ko" />
      </View>
    );
  }

  // ---------------------------------------------------------------------------
  // Render — view mode
  // ---------------------------------------------------------------------------

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} className="flex-1">
        <ScrollView
          contentContainerClassName="pb-28"
          showsVerticalScrollIndicator={false}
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
            <View className="flex-1" />
            {isOwn ? (
              <Pressable
                onPress={handleStartEdit}
                className="mr-2 px-4 py-2 rounded-xl bg-brand-50 border border-brand-200 active:opacity-80 flex-row items-center gap-1"
                accessibilityRole="button"
                accessibilityLabel="프로토콜 수정"
              >
                <Edit2 size={13} color="#0F766E" strokeWidth={2.4} />
                <Text className="text-brand-700 text-sm font-bold">수정</Text>
              </Pressable>
            ) : null}
          </View>

          {/* Title + badges */}
          <View className="px-5 pt-2 pb-4">
            <Text className="text-fg-primary dark:text-fg-d-primary text-xl font-extrabold tracking-tight leading-7">
              {protocol.title}
            </Text>
            <View className="flex-row flex-wrap items-center gap-2 mt-2">
              {/* Dept badge */}
              <View className="bg-bg-secondary dark:bg-bg-d-tertiary px-2.5 py-1 rounded-lg">
                <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs font-semibold">
                  {deptLabel(protocol.department_code)}
                </Text>
              </View>
              {/* Visibility chip */}
              <View
                style={{
                  backgroundColor: chipStyle.bg,
                  paddingHorizontal: 8,
                  paddingVertical: 4,
                  borderRadius: 8,
                }}
              >
                <Text style={{ color: chipStyle.text, fontSize: 11, fontWeight: '600' }}>
                  {visibilityLabel(protocol.visibility)}
                </Text>
              </View>
              {protocol.is_local_draft ? (
                <View className="bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
                  <Text className="text-amber-700 text-xs font-semibold">미동기</Text>
                </View>
              ) : null}
            </View>
          </View>

          {/* Meta row */}
          <View className="px-5 mb-5">
            <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4 py-4 gap-2.5">
              <View className="px-1 mb-1">
                <Eyebrow>메타</Eyebrow>
              </View>
              <MetaRow
                icon={User}
                label="작성자"
                value={isOwn ? '나' : '의국원'}
              />
              <MetaRow
                icon={Clock}
                label="최근 수정"
                value={formatDate(protocol.updated_at)}
              />
              <MetaRow
                icon={Clock}
                label="최초 작성"
                value={formatDate(protocol.created_at)}
              />
              <MetaRow
                icon={FileText}
                label="버전"
                value={`v${protocol.current_version}`}
              />
            </View>
          </View>

          {/* Body content */}
          <View className="px-5">
            <View className="px-1 mb-3">
              <Eyebrow>본문</Eyebrow>
            </View>
            <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-5 py-5">
              <PlainMarkdown content={protocol.body_md} />
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* F120 */}
      <DisclaimerFooter lang="ko" />
    </View>
  );
}

// ---------------------------------------------------------------------------
// MetaRow sub-component
// ---------------------------------------------------------------------------

interface MetaRowProps {
  icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  label: string;
  value: string;
}

function MetaRow({ icon: Icon, label, value }: MetaRowProps) {
  return (
    <View className="flex-row items-center">
      <Icon size={13} color="#8B95A1" strokeWidth={2} />
      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs font-semibold ml-2 w-16">
        {label}
      </Text>
      <Text className="text-fg-primary dark:text-fg-d-primary text-xs font-semibold flex-1">
        {value}
      </Text>
    </View>
  );
}

// ---------------------------------------------------------------------------
// PlainMarkdown defined above inline
// ---------------------------------------------------------------------------
