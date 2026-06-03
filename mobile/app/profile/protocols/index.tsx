/**
 * Hospital Protocols — list screen (Round 132)
 *
 * Shows all cached 의국 프로토콜 for the user's current hospital.
 * Network-first via useHospitalProtocols; falls back to local cache when
 * offline.
 *
 * F120: DisclaimerFooter present.
 * F250: no action verbs.
 * PHI: no patient data rendered here.
 * Access gate: canAccessProtocols() checked on mount.
 */

import * as Haptics from 'expo-haptics';
import { Stack, useRouter } from 'expo-router';
import { ChevronLeft, FileText, Lock, Plus, RefreshCw } from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DEPARTMENT_PRESETS } from '@/data/departmentPresets';
import { useSafeBack } from '@/lib/useSafeBack';
import { useAuthStore } from '@/stores/auth';
import { useHospitalConfigStore } from '@/stores/hospitalConfig';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import {
  canAccessProtocols,
  useHospitalProtocols,
  visibilityLabel,
} from '@/lib/queries/useHospitalProtocols';
import type { HospitalProtocol } from '@/stores/hospitalProtocols';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatDate(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`;
}

function deptLabel(code: string | null): string {
  if (!code) return '전체';
  const preset = DEPARTMENT_PRESETS[code as keyof typeof DEPARTMENT_PRESETS];
  return preset?.name_ko ?? code;
}

const VISIBILITY_CHIP_STYLE: Record<string, { bg: string; text: string }> = {
  hospital:   { bg: '#EFF6FF', text: '#1D4ED8' },
  department: { bg: '#F0FDF4', text: '#166534' },
  draft:      { bg: '#F9FAFB', text: '#6B7280' },
};

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

interface ProtocolRowProps {
  protocol: HospitalProtocol;
  currentUserId: string;
  onPress: () => void;
}

function ProtocolRow({ protocol, currentUserId, onPress }: ProtocolRowProps) {
  const isOwn = protocol.uploaded_by_user_id === currentUserId;
  const chipStyle =
    VISIBILITY_CHIP_STYLE[protocol.visibility] ?? VISIBILITY_CHIP_STYLE.draft;

  return (
    <Pressable
      onPress={onPress}
      className="px-4 py-4 flex-row items-start active:bg-bg-secondary border-b border-bg-tertiary dark:border-bg-d-tertiary last:border-b-0"
      accessibilityRole="button"
      accessibilityLabel={`${protocol.title} 프로토콜 열기`}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          backgroundColor: '#E6F4F4',
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: 12,
          marginTop: 2,
          flexShrink: 0,
        }}
      >
        <FileText size={16} color="#0F7575" strokeWidth={2.2} />
      </View>

      <View className="flex-1">
        <Text
          className="text-fg-primary dark:text-fg-d-primary text-sm font-bold leading-5"
          numberOfLines={2}
        >
          {protocol.title}
        </Text>

        <View className="flex-row flex-wrap items-center gap-1.5 mt-1.5">
          {/* Dept badge */}
          <View className="bg-bg-secondary dark:bg-bg-d-tertiary px-2 py-0.5 rounded-md">
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-2xs font-semibold">
              {deptLabel(protocol.department_code)}
            </Text>
          </View>

          {/* Visibility chip */}
          <View
            style={{
              backgroundColor: chipStyle.bg,
              paddingHorizontal: 6,
              paddingVertical: 2,
              borderRadius: 6,
            }}
          >
            <Text style={{ color: chipStyle.text, fontSize: 10, fontWeight: '600' }}>
              {visibilityLabel(protocol.visibility)}
            </Text>
          </View>

          {/* Local draft indicator */}
          {protocol.is_local_draft ? (
            <View className="bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
              <Text className="text-amber-700 text-2xs font-semibold">미동기</Text>
            </View>
          ) : null}

          {/* Author indicator */}
          {isOwn ? (
            <Text className="text-brand-600 text-2xs font-semibold">내가 작성</Text>
          ) : null}
        </View>

        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-1">
          최근 수정 {formatDate(protocol.updated_at)}
        </Text>
      </View>
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Gate screen — shown when user cannot access
// ---------------------------------------------------------------------------

function AccessGateScreen({ onBack }: { onBack: () => void }) {
  const router = useRouter();
  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary items-center justify-center px-8">
      <View
        style={{
          width: 64,
          height: 64,
          borderRadius: 20,
          backgroundColor: '#E6F4F4',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 20,
        }}
      >
        <Lock size={28} color="#0F7575" strokeWidth={2} />
      </View>
      <Text className="text-fg-primary dark:text-fg-d-primary text-xl font-extrabold text-center">
        병원 인증 후 사용 가능해요
      </Text>
      <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm text-center mt-3 leading-6">
        의국 프로토콜 기능은{'\n'}대학병원 선택 및 라이선스 인증 후 이용할 수 있습니다.
      </Text>
      <Pressable
        onPress={() => router.push('/profile/license')}
        className="mt-6 bg-brand-700 px-6 py-3.5 rounded-2xl active:opacity-80"
        accessibilityRole="button"
        accessibilityLabel="병원 인증하기"
      >
        <Text className="text-white font-bold text-base">병원 인증하기</Text>
      </Pressable>
      <Pressable
        onPress={onBack}
        className="mt-3 px-6 py-3 active:opacity-60"
        accessibilityRole="button"
        accessibilityLabel="뒤로 가기"
      >
        <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm font-semibold">
          돌아가기
        </Text>
      </Pressable>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------

export default function ProtocolsIndexScreen() {
  const router = useRouter();
  const onBack = useSafeBack();
  const user = useAuthStore((s) => s.user);
  const selection = useHospitalConfigStore((s) => s.selection);
  const config = useHospitalConfigStore((s) => s.config);

  const hospitalCode = selection.hospitalCode ?? null;
  const canAccess = canAccessProtocols(user, selection);

  const { protocols, source, isLoading } = useHospitalProtocols(
    canAccess ? hospitalCode : null,
  );

  const currentUserId = user?.email ?? 'local';
  const hospitalName = config.name_ko;

  function handleAdd() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => null);
    router.push('/profile/protocols/new');
  }

  function handleRowPress(id: string) {
    router.push(`/profile/protocols/${id}`);
  }

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} className="flex-1">

        {/* ---- Header bar ---- */}
        <View
          style={{ backgroundColor: '#0F7575' }}
          className="px-2 pt-1 pb-4"
        >
          <View className="flex-row items-center">
            <Pressable
              onPress={onBack}
              className="p-3 active:opacity-60"
              accessibilityRole="button"
              accessibilityLabel="뒤로"
            >
              <ChevronLeft size={24} color="#FFFFFF" strokeWidth={2.4} />
            </Pressable>
            <Text className="text-white text-base font-extrabold ml-1 flex-1" numberOfLines={1}>
              {hospitalName} 의국 프로토콜
            </Text>
            {canAccess ? (
              <Pressable
                onPress={handleAdd}
                className="p-3 active:opacity-60"
                accessibilityRole="button"
                accessibilityLabel="프로토콜 추가"
              >
                <Plus size={22} color="#FFFFFF" strokeWidth={2.4} />
              </Pressable>
            ) : null}
          </View>
        </View>

        {/* ---- Gate check ---- */}
        {!canAccess ? (
          <AccessGateScreen onBack={onBack} />
        ) : (
          <ScrollView
            contentContainerClassName="pb-28"
            showsVerticalScrollIndicator={false}
          >
            {/* Section eyebrow */}
            <View className="px-5 pt-5 pb-2 flex-row items-center justify-between">
              <View className="px-1">
                <Eyebrow color="#0F7575">
                  {`내 의국 프로토콜 ${protocols.length}건`}
                </Eyebrow>
              </View>

              {/* Offline badge */}
              {source === 'local' ? (
                <View className="flex-row items-center gap-1">
                  <RefreshCw size={11} color="#8B95A1" strokeWidth={2} />
                  <Text className="text-fg-tertiary text-2xs">로컬 캐시</Text>
                </View>
              ) : null}
            </View>

            {/* List */}
            {isLoading ? (
              <View className="py-12 items-center">
                <Text className="text-fg-tertiary text-sm">불러오는 중…</Text>
              </View>
            ) : protocols.length === 0 ? (
              /* Empty state */
              <View className="py-16 px-8 items-center">
                <View
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 18,
                    backgroundColor: '#E6F4F4',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 16,
                  }}
                >
                  <FileText size={24} color="#0F7575" strokeWidth={2} />
                </View>
                <Text className="text-fg-primary dark:text-fg-d-primary text-lg font-extrabold text-center">
                  아직 프로토콜이 없어요
                </Text>
                <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm text-center mt-2 leading-5">
                  의국 프로토콜을 추가하면{'\n'}팀원과 공유할 수 있어요.
                </Text>
                <Pressable
                  onPress={handleAdd}
                  className="mt-6 bg-brand-700 px-6 py-3.5 rounded-2xl active:opacity-80"
                  accessibilityRole="button"
                  accessibilityLabel="프로토콜 추가"
                >
                  <Text className="text-white font-bold text-base">프로토콜 추가</Text>
                </Pressable>
              </View>
            ) : (
              <View className="mx-4 mt-2 bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm">
                {protocols.map((p) => (
                  <ProtocolRow
                    key={p.id}
                    protocol={p}
                    currentUserId={currentUserId}
                    onPress={() => handleRowPress(p.id)}
                  />
                ))}
              </View>
            )}
          </ScrollView>
        )}
      </SafeAreaView>

      {/* F120 */}
      <DisclaimerFooter lang="ko" />
    </View>
  );
}
