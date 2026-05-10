import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import {
  AlertCircle,
  Bell,
  Bookmark,
  BookmarkPlus,
  BookOpen,
  Building2,
  ChevronRight,
  ClipboardList,
  Download,
  FileText,
  Globe,
  HeartPulse,
  KeyRound,
  Lock,
  LogIn,
  LogOut,
  Moon,
  ScanEye,
  Shield,
  Sparkles,
  Star,
  Type,
  UserMinus,
} from 'lucide-react-native';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GUIDELINE_UPDATES } from '@/data/guidelineUpdates';
import { useGuidelinesIndex } from '@/lib/queries/useGuidelinesIndex';
import { useResponsive } from '@/lib/useResponsive';
import { useAuthStore } from '@/stores/auth';
import { useBookmarksStore } from '@/stores/bookmarks';
import { useNotificationsStore } from '@/stores/notifications';
import { useReadLaterStore } from '@/stores/readLater';
import { useRecentSearchesStore } from '@/stores/recentSearches';
import { useSettingsStore } from '@/stores/settings';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { ResponsiveContainer } from '@/ui/atoms/ResponsiveContainer';

/**
 * 내 정보 — Profile / MyPage
 *
 * 첫 슬라이스 단계 — settingsStore (T05) 와 화면이 처음 만나는 자리.
 * 시험 후 Auth 화면 연결되면 user.email/segment 가 mock 이 아니게 됨.
 */

const SEGMENT_LABEL: Record<string, string> = {
  student: '본과생', intern: '인턴',
  r1: 'R1 전공의', r2: 'R2 전공의', r3: 'R3 전공의', r4: 'R4 전공의',
  fellow: 'Fellow', attending: '전문의/교수', researcher: '연구자',
};

const LANG_LABEL: Record<string, string> = { ko: '한국어', en: 'English' };
const THEME_LABEL: Record<string, string> = { light: '라이트', dark: '다크', system: '시스템 따라가기' };

/** Icon square color variants — mirrors QuickActionTile.VARIANT_COLORS */
const ICON_BG: Record<string, { bg: string; fg: string }> = {
  brand:   { bg: '#E6F4F4', fg: '#0F7575' },
  sky:     { bg: '#E0F2FE', fg: '#0369A1' },
  amber:   { bg: '#FEF3C7', fg: '#B45309' },
  violet:  { bg: '#EDE9FE', fg: '#7C3AED' },
  emerald: { bg: '#D1FAE5', fg: '#047857' },
  rose:    { bg: '#FFE4E6', fg: '#BE123C' },
};

interface SettingRowProps {
  icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  label: string;
  value?: string;
  chevron?: boolean;
  destructive?: boolean;
  isLast?: boolean;
  /** When set, renders a 32×32 rounded-xl colored square instead of the plain circle */
  iconVariant?: keyof typeof ICON_BG;
  onPress?: () => void;
}

function SettingRow({ icon: Icon, label, value, chevron = true, destructive = false, isLast = false, iconVariant, onPress }: SettingRowProps) {
  const iconColors = iconVariant ? ICON_BG[iconVariant] : null;
  return (
    <Pressable
      onPress={onPress}
      className={`px-4 py-3.5 flex-row items-center active:bg-bg-secondary dark:active:bg-bg-d-elevated ${
        !isLast ? 'border-b border-bg-tertiary dark:border-bg-d-tertiary' : ''
      }`}
    >
      {iconColors ? (
        <View
          style={{
            width: 32,
            height: 32,
            borderRadius: 10,
            backgroundColor: iconColors.bg,
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: 12,
          }}
        >
          <Icon size={16} color={iconColors.fg} strokeWidth={2.2} />
        </View>
      ) : (
        <View className="w-9 h-9 rounded-full bg-bg-secondary dark:bg-bg-d-tertiary items-center justify-center mr-3">
          <Icon size={16} color={destructive ? '#DC2626' : '#4E5968'} strokeWidth={2} />
        </View>
      )}
      <Text className={`text-base font-semibold flex-1 ${destructive ? 'text-danger' : 'text-fg-primary dark:text-fg-d-primary'}`}>
        {label}
      </Text>
      {value ? (
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-sm mr-1">{value}</Text>
      ) : null}
      {chevron ? (
        <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
      ) : null}
    </Pressable>
  );
}

function SectionLabel({ children }: { children: string }) {
  return (
    <View className="px-1">
      <Eyebrow>{children}</Eyebrow>
    </View>
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);
  const lang = useSettingsStore((s) => s.lang);
  const theme = useSettingsStore((s) => s.theme);
  const fontScale = useSettingsStore((s) => s.fontScale);
  const emrVisionEnabled = useSettingsStore((s) => s.emrVisionEnabled);
  const setEmrVisionEnabled = useSettingsStore((s) => s.setEmrVisionEnabled);
  const aiSummaryEnabled = useSettingsStore((s) => s.aiSummaryEnabled);

  // Round 33+: real counts (was hard-coded "25개"/"0개")
  const guidelinesQ = useGuidelinesIndex();
  const guidelinesTotal = guidelinesQ.data?.guidelines.length ?? 0;
  const bookmarkCount = useBookmarksStore((s) => Object.keys(s.entriesById).length);
  const readLaterCount = useReadLaterStore((s) => Object.keys(s.byId).length);
  const recentCount = useRecentSearchesStore((s) => s.queries.length);
  const notifCount = useNotificationsStore((s) => Object.keys(s.subscriptions).length);
  const unreadUpdates = useNotificationsStore((s) => s.unreadCount(GUIDELINE_UPDATES));
  const { isTablet, isWide } = useResponsive();
  const isTwoCol = isTablet || isWide;

  // Demo user fallback
  const displayName = user?.displayName ?? 'Darren';
  const segmentLabel = user ? SEGMENT_LABEL[user.segment] : '본과생';
  const university = user?.university ?? 'CNU';
  const email = user?.email ?? 'demo@local';

  // Round 33 fix — 탭 → toggle 즉시 변경 X. detail 화면 진입 → 옵션 선택.

  function confirmSignOut() {
    Alert.alert('로그아웃', '데모 사용자에서 로그아웃할까요?', [
      { text: '취소', style: 'cancel' },
      { text: '로그아웃', style: 'destructive', onPress: signOut },
    ]);
  }

  function comingSoon(feature: string) {
    Alert.alert(feature, '시험 후 활성됩니다.');
  }

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <SafeAreaView edges={['top']} className="bg-bg-primary dark:bg-bg-d-primary flex-1">
        <ResponsiveContainer>
        <ScrollView
          contentContainerClassName="pb-32"
          showsVerticalScrollIndicator={false}
        >
          {/* Top row: DEMO badge + bell */}
          <View className="px-5 pt-3 pb-2 flex-row items-center justify-between">
            <View className="bg-accent-50 border border-accent-100 px-2.5 py-1 rounded-full flex-row items-center">
              <View className="w-1.5 h-1.5 rounded-full bg-accent-500 mr-1.5" />
              <Text className="text-accent-700 text-2xs font-bold tracking-wide">
                DEMO · 로컬 데이터
              </Text>
            </View>
            <Pressable
              onPress={() => router.push('/profile/subscriptions')}
              accessibilityRole="button"
              accessibilityLabel="가이드라인 개정 알림"
              className="active:opacity-60"
            >
              <Bell size={22} color="#4E5968" strokeWidth={1.8} />
            </Pressable>
          </View>

          {/* User identity card */}
          <View className="px-5 pt-4 pb-1">
            <View className="flex-row items-center">
              <View className="w-16 h-16 rounded-full bg-brand-100 items-center justify-center mr-4">
                <Text className="text-brand-700 text-3xl font-extrabold">
                  {displayName[0]}
                </Text>
              </View>
              <View className="flex-1">
                <Text className="text-fg-primary dark:text-fg-d-primary text-2xl font-extrabold tracking-tight">
                  {displayName}님
                </Text>
                <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-1">
                  {segmentLabel} · {university}
                </Text>
                <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-0.5">{email}</Text>
              </View>
            </View>
          </View>

          {/* Hero — 누적 활동 (accent stats card, mirror of Home but cumulative) */}
          <View className="mt-6 px-5">
            <View className="bg-accent-500 rounded-3xl p-6 overflow-hidden">
              <View className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-accent-400 opacity-50" />
              <View className="absolute -right-2 -bottom-10 w-24 h-24 rounded-full bg-accent-600 opacity-30" />

              <Text className="text-accent-50 text-2xs font-extrabold tracking-widest uppercase">
                누적 활동
              </Text>
              <Text className="text-white text-sm mt-1 font-semibold">
                지금까지 이만큼 봤어요
              </Text>

              <View className="flex-row mt-6">
                <View className="flex-1">
                  <Text className="text-white text-3xl font-extrabold tabular-nums">47</Text>
                  <Text className="text-accent-50 text-2xs mt-1 font-semibold">검색</Text>
                </View>
                <View className="flex-1">
                  <Text className="text-white text-3xl font-extrabold tabular-nums">23</Text>
                  <Text className="text-accent-50 text-2xs mt-1 font-semibold">카드 열람</Text>
                </View>
                <View className="flex-1">
                  <Text className="text-white text-3xl font-extrabold tabular-nums">8</Text>
                  <Text className="text-accent-50 text-2xs mt-1 font-semibold">즐겨찾기</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Settings body — 2-col side-by-side on tablet+
              Left col: 계정 / 내 분과·병원 / 앱 설정
              Right col: 콘텐츠 / 알림 / 실험실 / 약관 */}
          <View
            style={
              isTwoCol
                ? { flexDirection: 'row', alignItems: 'flex-start', gap: 16, paddingHorizontal: 20, marginTop: 24 }
                : undefined
            }
          >
            {/* LEFT column */}
            <View style={isTwoCol ? { flex: 1 } : undefined}>
              {/* 계정 */}
              <View className={isTwoCol ? '' : 'mt-7 px-5'}>
                <SectionLabel>계정</SectionLabel>
                <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm">
                  <SettingRow
                    icon={LogIn}
                    label={user ? '계정 정보' : '로그인 · 회원가입'}
                    value={user ? undefined : '데모 모드'}
                    isLast
                    onPress={() => router.push('/auth')}
                  />
                </View>
                {!user ? (
                  <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-2 px-1">
                    지금은 로컬 데모 — Supabase 연결은 시험 후.
                  </Text>
                ) : null}
              </View>

              {/* 내 분과 / 병원 */}
              <View className={isTwoCol ? 'mt-6' : 'mt-6 px-5'}>
                <SectionLabel>내 분과 · 병원</SectionLabel>
                <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm">
                  <SettingRow
                    icon={HeartPulse}
                    label="관심 분과"
                    value={user?.specialty || '미설정'}
                    iconVariant="brand"
                    onPress={() => router.push('/profile/specialty')}
                  />
                  <SettingRow
                    icon={Building2}
                    label="소속 병원 카테고리"
                    value={user?.hospital || '미설정'}
                    iconVariant="sky"
                    isLast
                    onPress={() => router.push('/profile/hospital')}
                  />
                </View>
                <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-2 px-1">
                  설정 시 가이드라인 / 커뮤니티 화면에 내 분과 · 병원 노트가 우선 노출됩니다.
                </Text>
              </View>

              {/* 앱 설정 */}
              <View className={isTwoCol ? 'mt-6' : 'mt-6 px-5'}>
                <SectionLabel>앱 설정</SectionLabel>
                <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm">
                  <SettingRow icon={Globe} label="언어" value={LANG_LABEL[lang]} onPress={() => router.push('/profile/language')} />
                  <SettingRow icon={Moon} label="테마" value={THEME_LABEL[theme]} onPress={() => router.push('/profile/theme')} />
                  <SettingRow
                    icon={Type}
                    label="글자 크기"
                    value={`${fontScale.toFixed(1)}x`}
                    isLast
                    onPress={() => router.push('/profile/font-scale')}
                  />
                </View>
                <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-2 px-1">
                  각 항목 탭 → 옵션 선택 화면 (Round 33).
                </Text>
              </View>
            </View>

            {/* RIGHT column */}
            <View style={isTwoCol ? { flex: 1 } : undefined}>
              {/* 콘텐츠 */}
              <View className={isTwoCol ? '' : 'mt-6 px-5'}>
                <SectionLabel>콘텐츠</SectionLabel>
                <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm">
                  <SettingRow
                    icon={ClipboardList}
                    label="재진 체크리스트"
                    value="5개 만성질환"
                    onPress={() => router.push('/checklist')}
                  />
                  <SettingRow
                    icon={BookOpen}
                    label="전체 가이드라인 보기"
                    value={guidelinesQ.isLoading ? '…' : `${guidelinesTotal}개`}
                    onPress={() => router.push('/guidelines')}
                  />
                  <SettingRow
                    icon={Star}
                    label="즐겨찾기"
                    value={`${bookmarkCount}개`}
                    onPress={() => router.push('/bookmarks')}
                  />
                  <SettingRow
                    icon={Bookmark}
                    label="나중에 보기"
                    value={readLaterCount > 0 ? `${readLaterCount}개` : '없음'}
                    onPress={() => router.push('/read-later' as never)}
                  />
                  <SettingRow
                    icon={BookmarkPlus}
                    label="검색 history"
                    value={recentCount > 0 ? `${recentCount}개` : '없음'}
                    onPress={() => router.push('/profile/search-history')}
                  />
                  <SettingRow icon={Download} label="데이터 내보내기 (PIPA)" isLast onPress={() => router.push('/data-export')} />
                </View>
              </View>

              {/* 알림 */}
              <View className={isTwoCol ? 'mt-6' : 'mt-6 px-5'}>
                <SectionLabel>알림</SectionLabel>
                <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm">
                  <SettingRow
                    icon={Bell}
                    label="가이드라인 개정 알림"
                    value={
                      unreadUpdates > 0
                        ? `${unreadUpdates}건 새 글`
                        : notifCount > 0
                          ? `${notifCount}개 구독`
                          : '끔'
                    }
                    isLast
                    onPress={() => router.push('/profile/subscriptions')}
                  />
                </View>
                <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-2 px-1">
                  구독한 가이드라인 개정 시 알림 — 가이드라인 detail 화면에서 구독 가능.
                </Text>
              </View>

              {/* 보안 */}
              <View className={isTwoCol ? 'mt-6' : 'mt-6 px-5'}>
                <SectionLabel>보안</SectionLabel>
                <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm">
                  <SettingRow
                    icon={Lock}
                    label="자동 잠금"
                    value="설정"
                    onPress={() => router.push('/profile/security' as never)}
                  />
                  <SettingRow
                    icon={Shield}
                    label="PIN + 생체인증"
                    value="Phase 1"
                    isLast
                    onPress={() => Alert.alert('PIN 인증', '시험 후 활성됩니다 (Phase 1).')}
                  />
                </View>
              </View>

              {/* 실험실 (Labs) */}
              <View className={isTwoCol ? 'mt-6' : 'mt-6 px-5'}>
                <SectionLabel>실험실 (베타)</SectionLabel>
                <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm">
                  <SettingRow
                    icon={ScanEye}
                    label="EMR Vision (촬영 → 분석)"
                    value={emrVisionEnabled ? '켜짐' : '꺼짐'}
                    onPress={() => {
                      if (emrVisionEnabled) {
                        router.push('/emr/capture');
                      } else {
                        Alert.alert(
                          'EMR Vision 베타 활성',
                          '사진은 디바이스에서 마스킹된 뒤에만 분석에 사용되며 저장 / 업로드되지 않습니다. 활성화하시겠습니까?',
                          [
                            { text: '취소', style: 'cancel' },
                            {
                              text: '활성',
                              onPress: () => {
                                setEmrVisionEnabled(true);
                                router.push('/emr/capture');
                              },
                            },
                          ],
                        );
                      }
                    }}
                  />
                  <SettingRow
                    icon={Sparkles}
                    label="AI 요약 (Pattern E)"
                    value={aiSummaryEnabled ? '켜짐' : '꺼짐'}
                    onPress={() => router.push('/profile/ai-features')}
                  />
                  <SettingRow
                    icon={KeyRound}
                    label="Claude API 키"
                    value="설정"
                    isLast
                    onPress={() => router.push('/profile/anthropic-key')}
                  />
                </View>
                <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-2 px-1">
                  옵트인 베타 · PHI는 디바이스에서만 마스킹 후 처리됩니다. AI
                  요약은 본문 텍스트만 Claude API 로 전송 (PHI 없음).
                </Text>
              </View>

              {/* 약관 · 면책 */}
              <View className={isTwoCol ? 'mt-6' : 'mt-6 px-5'}>
                <SectionLabel>약관 · 면책</SectionLabel>
                <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm">
                  <SettingRow icon={FileText} label="Privacy Policy" onPress={() => router.push('/legal/privacy')} />
                  <SettingRow icon={FileText} label="Terms of Service" onPress={() => router.push('/legal/terms')} />
                  <SettingRow icon={AlertCircle} label="의료 면책" isLast onPress={() => router.push('/legal/disclaimer')} />
                </View>
              </View>
            </View>
          </View>{/* end 2-col settings grid */}

          {/* 위험 영역 — user 가 있을 때만 노출 */}
          {user ? (
            <View className="mt-6 px-5">
              <SectionLabel>위험 영역</SectionLabel>
              <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                <SettingRow icon={LogOut} label="로그아웃" destructive onPress={confirmSignOut} />
                <SettingRow icon={UserMinus} label="계정 탈퇴 (PIPA)" destructive isLast onPress={() => comingSoon('계정 탈퇴')} />
              </View>
            </View>
          ) : null}

          {/* Version footer */}
          <View className="mt-8 px-5">
            <View className="items-center">
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold tracking-wide">
                GuideOne · v0.1.0
              </Text>
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-1">
                Phase 0 · 시험 후 v1 출시 예정
              </Text>
              <View className="flex-row gap-3 mt-3">
                <Pressable onPress={() => router.push('/updates')}>
                  <Text className="text-accent-600 text-2xs font-bold">변경 내역</Text>
                </Pressable>
                <Text className="text-bg-tertiary">·</Text>
                <Pressable onPress={() => Linking.openURL('https://github.com/ingo-lab/Guideone').catch(() => {})}>
                  <Text className="text-accent-600 text-2xs font-bold">소스 코드</Text>
                </Pressable>
                <Text className="text-bg-tertiary">·</Text>
                <Pressable onPress={() => Linking.openURL('mailto:bokeumi03@gmail.com?subject=GuideOne%20feedback').catch(() => {})}>
                  <Text className="text-accent-600 text-2xs font-bold">피드백 보내기</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </ScrollView>
        </ResponsiveContainer>
      </SafeAreaView>

      {/* Sticky disclaimer (F120) */}
      <View className="absolute bottom-0 left-0 right-0 bg-white/95 dark:bg-bg-d-secondary/95 border-t border-bg-tertiary dark:border-bg-d-tertiary px-5 pt-2.5 pb-3">
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs text-center leading-4">
          교육·참고용 · 진료 판단은 의료진의 책임입니다
        </Text>
      </View>
    </View>
  );
}
