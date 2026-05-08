/**
 * HM01 — License Verification Hub screen
 *
 * Displays the user's current tier + status, explains what each tier unlocks,
 * and routes to the student / physician verification forms.
 *
 * Route: /profile/license
 * F120 / F350: DisclaimerFooter required.
 */

import { Stack, useRouter } from 'expo-router';
import { ChevronLeft, ShieldCheck, ShieldOff, Clock, GraduationCap, Stethoscope, Eye } from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { useAuthStore } from '@/stores/auth';
import type { LicenseTier, LicenseStatus } from '@/stores/auth';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function tierLabel(tier: LicenseTier | undefined): string {
  switch (tier) {
    case 'physician': return '의사 (Physician)';
    case 'student': return '학생 (Student)';
    default: return '방문자 (Visitor)';
  }
}

function statusLabel(status: LicenseStatus | undefined): string {
  switch (status) {
    case 'approved': return '승인됨';
    case 'pending': return '검토 중';
    case 'rejected': return '거부됨';
    default: return '미인증';
  }
}

function tierBadgeStyle(tier: LicenseTier | undefined): string {
  switch (tier) {
    case 'physician': return 'bg-emerald-100 border border-emerald-300';
    case 'student': return 'bg-blue-100 border border-blue-300';
    default: return 'bg-bg-secondary border border-bg-tertiary';
  }
}

function tierTextStyle(tier: LicenseTier | undefined): string {
  switch (tier) {
    case 'physician': return 'text-emerald-700';
    case 'student': return 'text-blue-700';
    default: return 'text-fg-secondary';
  }
}

function statusPillStyle(status: LicenseStatus | undefined): string {
  switch (status) {
    case 'approved': return 'bg-emerald-50 border border-emerald-200';
    case 'pending': return 'bg-amber-50 border border-amber-200';
    case 'rejected': return 'bg-red-50 border border-red-200';
    default: return 'bg-bg-secondary border border-bg-tertiary';
  }
}

function statusTextStyle(status: LicenseStatus | undefined): string {
  switch (status) {
    case 'approved': return 'text-emerald-700';
    case 'pending': return 'text-amber-700';
    case 'rejected': return 'text-red-700';
    default: return 'text-fg-tertiary';
  }
}

function StatusIcon({ status }: { status: LicenseStatus | undefined }) {
  const size = 14;
  const strokeWidth = 2.4;
  switch (status) {
    case 'approved': return <ShieldCheck size={size} color="#059669" strokeWidth={strokeWidth} />;
    case 'pending': return <Clock size={size} color="#d97706" strokeWidth={strokeWidth} />;
    case 'rejected': return <ShieldOff size={size} color="#dc2626" strokeWidth={strokeWidth} />;
    default: return <ShieldOff size={size} color="#8b95a1" strokeWidth={strokeWidth} />;
  }
}

// ---------------------------------------------------------------------------
// Tier permission rows
// ---------------------------------------------------------------------------

interface PermissionRowProps {
  label: string;
  visitor: boolean;
  student: boolean;
  physician: boolean;
}

function PermissionRow({ label, visitor, student, physician }: PermissionRowProps) {
  const dot = (granted: boolean) => (
    <View className="flex-1 items-center">
      <Text className={granted ? 'text-emerald-600 text-base font-bold' : 'text-fg-tertiary text-base'}>
        {granted ? '●' : '○'}
      </Text>
    </View>
  );

  return (
    <View className="flex-row items-center py-2.5 border-b border-bg-tertiary">
      <Text className="flex-2 text-fg-secondary text-xs" style={{ flex: 2 }}>{label}</Text>
      {dot(visitor)}
      {dot(student)}
      {dot(physician)}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Screen
// ---------------------------------------------------------------------------

export default function LicenseScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);

  const tier = user?.licenseTier ?? 'visitor';
  const status = user?.licenseStatus ?? 'unverified';
  const rejectReason = user?.licenseRejectReason;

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
              인증 등급
            </Text>
          </View>

          {/* Current tier card */}
          <View className="mx-5 rounded-3xl bg-white border border-bg-tertiary px-5 py-5 mb-5">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
              현재 등급 / Current Tier
            </Text>
            <View className="flex-row items-center gap-3">
              <View className={`px-4 py-1.5 rounded-full ${tierBadgeStyle(tier)}`}>
                <Text className={`text-sm font-extrabold ${tierTextStyle(tier)}`}>
                  {tierLabel(tier)}
                </Text>
              </View>
              <View className={`flex-row items-center gap-1 px-3 py-1.5 rounded-full ${statusPillStyle(status)}`}>
                <StatusIcon status={status} />
                <Text className={`text-xs font-bold ${statusTextStyle(status)}`}>
                  {statusLabel(status)}
                </Text>
              </View>
            </View>

            {/* Expiry hint */}
            {user?.licenseExpiresAt != null && status === 'approved' ? (
              <Text className="text-fg-tertiary text-2xs mt-2.5">
                만료일:{' '}
                {new Date(user.licenseExpiresAt).toLocaleDateString('ko-KR', {
                  year: 'numeric', month: 'long', day: 'numeric',
                })}
              </Text>
            ) : null}

            {/* Rejection reason */}
            {status === 'rejected' && rejectReason ? (
              <View className="mt-3 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                <Text className="text-red-700 text-xs font-bold mb-0.5">거부 사유</Text>
                <Text className="text-red-600 text-xs">{rejectReason}</Text>
              </View>
            ) : null}

            {/* Pending notice */}
            {status === 'pending' ? (
              <View className="mt-3 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                <Text className="text-amber-700 text-xs leading-5">
                  면허 검수 중입니다. 24시간 이내 이메일로 결과를 알려드립니다.
                </Text>
              </View>
            ) : null}
          </View>

          {/* Action cards */}
          <View className="px-5 mb-6">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-3">
              인증 신청
            </Text>

            {/* Student verification */}
            <Pressable
              onPress={() => router.push('/profile/license/student')}
              className="bg-white border border-bg-tertiary rounded-2xl px-4 py-4 mb-3 flex-row items-center active:opacity-70"
              accessibilityRole="button"
              accessibilityLabel="학생 인증 신청"
            >
              <View className="w-10 h-10 rounded-full bg-blue-50 items-center justify-center mr-3">
                <GraduationCap size={20} color="#2563eb" strokeWidth={2} />
              </View>
              <View className="flex-1">
                <Text className="text-fg-primary text-sm font-extrabold mb-0.5">학생 인증</Text>
                <Text className="text-fg-secondary text-xs leading-4">
                  .ac.kr 이메일 + 학번 입력 → 즉시 승인
                </Text>
              </View>
              <ChevronLeft size={16} color="#8b95a1" strokeWidth={2} style={{ transform: [{ rotate: '180deg' }] }} />
            </Pressable>

            {/* Physician verification */}
            <Pressable
              onPress={() => router.push('/profile/license/physician')}
              className="bg-white border border-bg-tertiary rounded-2xl px-4 py-4 mb-3 flex-row items-center active:opacity-70"
              accessibilityRole="button"
              accessibilityLabel="의사 인증 신청"
            >
              <View className="w-10 h-10 rounded-full bg-emerald-50 items-center justify-center mr-3">
                <Stethoscope size={20} color="#059669" strokeWidth={2} />
              </View>
              <View className="flex-1">
                <Text className="text-fg-primary text-sm font-extrabold mb-0.5">의사 인증</Text>
                <Text className="text-fg-secondary text-xs leading-4">
                  KMA 면허신고증 사진 업로드 → 24h 검수
                </Text>
              </View>
              <ChevronLeft size={16} color="#8b95a1" strokeWidth={2} style={{ transform: [{ rotate: '180deg' }] }} />
            </Pressable>

            {/* Stay visitor */}
            <Pressable
              onPress={() => router.back()}
              className="bg-bg-secondary border border-bg-tertiary rounded-2xl px-4 py-4 flex-row items-center active:opacity-70"
              accessibilityRole="button"
              accessibilityLabel="지금은 방문자로 둘러보기"
            >
              <View className="w-10 h-10 rounded-full bg-bg-tertiary items-center justify-center mr-3">
                <Eye size={20} color="#8b95a1" strokeWidth={2} />
              </View>
              <View className="flex-1">
                <Text className="text-fg-secondary text-sm font-bold mb-0.5">지금은 그냥 둘러보기</Text>
                <Text className="text-fg-tertiary text-xs leading-4">
                  방문자로 검색·카드·계산기 이용 가능
                </Text>
              </View>
            </Pressable>
          </View>

          {/* Tier permissions explainer */}
          <View className="mx-5 mb-4">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-3">
              등급별 권한 / Tier Permissions
            </Text>
            <View className="bg-white border border-bg-tertiary rounded-2xl px-4 py-3">
              {/* Column headers */}
              <View className="flex-row items-center pb-2 border-b border-bg-tertiary">
                <View style={{ flex: 2 }}>
                  <Text className="text-fg-tertiary text-2xs font-extrabold">기능</Text>
                </View>
                <View className="flex-1 items-center">
                  <Text className="text-fg-tertiary text-2xs font-extrabold">방문</Text>
                </View>
                <View className="flex-1 items-center">
                  <Text className="text-blue-600 text-2xs font-extrabold">학생</Text>
                </View>
                <View className="flex-1 items-center">
                  <Text className="text-emerald-600 text-2xs font-extrabold">의사</Text>
                </View>
              </View>

              <PermissionRow label="검색 / 카드 / 계산기" visitor student physician />
              <PermissionRow label="SR 카드" visitor student physician />
              <PermissionRow label="KMLE 콘텐츠" visitor={false} student physician />
              <PermissionRow label="학생 모드" visitor={false} student physician />
              <PermissionRow label="Workspace 채널" visitor={false} student={false} physician />
              <PermissionRow label="1:1 Paging" visitor={false} student={false} physician />
              <PermissionRow label="의국 노하우" visitor={false} student={false} physician />
              <PermissionRow label="인수인계 (Handoff)" visitor={false} student={false} physician />
            </View>
          </View>

          {/* Legal notice */}
          <View className="mx-5 mb-4 bg-bg-secondary border border-bg-tertiary rounded-2xl px-4 py-3">
            <Text className="text-fg-tertiary text-2xs leading-5">
              의료법 19조 (진료기록 누설 금지) · PIPA 23조 (민감정보 처리 제한) 준수.{'\n'}
              제출 자료는 검증 후 30일 이내 자동 삭제됩니다.
            </Text>
          </View>

        </ScrollView>
      </SafeAreaView>

      <DisclaimerFooter lang="ko" />
    </View>
  );
}
