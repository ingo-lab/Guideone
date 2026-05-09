/**
 * HO01 — 전원·이송 허브 화면
 *
 * Entry point for the referral form wizard.
 *   - 응급 의뢰서: emergency=1 query param → 빨간 배너 + 즉시 송부 안내
 *   - 일반 의뢰서: standard flow
 *
 * 의료법 21조의2 (2025-06-21 시행): 응급환자 즉시 송부 의무 고지.
 * F120 DisclaimerFooter 필수 (F350 lint).
 * ACTION VERB FREE: 확인/작성/검토 명사형만 사용.
 */

import { useRouter } from 'expo-router';
import { AlertCircle, FileText, Inbox } from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useHandoffReceivedStore } from '@/stores/handoffReceived';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';

export default function HandoffIndexScreen() {
  const router = useRouter();
  const inboxStats = useHandoffReceivedStore((s) => s.count());

  function goEmergency() {
    router.push('/handoff/pdf-wizard?emergency=1' as never);
  }

  function goRoutine() {
    router.push('/handoff/pdf-wizard' as never);
  }

  function goReceive() {
    router.push('/handoff/receive' as never);
  }

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <SafeAreaView edges={['top']} className="flex-1">
        <ScrollView contentContainerClassName="pb-24" showsVerticalScrollIndicator={false}>

          {/* Header */}
          <View className="px-5 pt-4 pb-3">
            <Text
              className="text-fg-primary dark:text-fg-d-primary text-3xl font-extrabold tracking-tight"
              accessibilityRole="header"
            >
              전원·이송
            </Text>
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-sm mt-1">
              요양급여의뢰서 (별지 제4호) 작성 보조
            </Text>
          </View>

          {/* 의료법 21조의2 알림 배너 */}
          <View className="mx-5 mb-5 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl px-4 py-3.5">
            <View className="flex-row items-start gap-2.5">
              <AlertCircle size={16} color="#dc2626" strokeWidth={2.2} className="mt-0.5 flex-shrink-0" />
              <View className="flex-1">
                <Text className="text-red-700 dark:text-red-400 text-xs font-extrabold mb-0.5">
                  의료법 제21조의2 (2025-06-21 시행)
                </Text>
                <Text className="text-red-600 dark:text-red-300 text-xs leading-4.5">
                  응급환자 의뢰 시 진료의뢰서 즉시 송부 의무. 응급 환자는 반드시 응급 의뢰서 경로를 선택하세요.
                </Text>
              </View>
            </View>
          </View>

          {/* 응급 의뢰서 카드 */}
          <View className="mx-5 mb-3">
            <Pressable
              onPress={goEmergency}
              className="bg-red-500 rounded-2xl px-5 py-5 active:opacity-85"
              accessibilityRole="button"
              accessibilityLabel="응급 의뢰서 작성 — 의료법 21조의2 즉시 송부 필수"
            >
              <View className="flex-row items-center gap-3 mb-2">
                <View className="w-9 h-9 bg-white/20 rounded-xl items-center justify-center">
                  <AlertCircle size={20} color="#fff" strokeWidth={2.4} />
                </View>
                <View className="flex-1">
                  <Text className="text-white text-base font-extrabold leading-tight">
                    응급 의뢰서
                  </Text>
                  <Text className="text-red-100 text-2xs font-bold mt-0.5">
                    의료법 21조의2 — 즉시 송부 필수
                  </Text>
                </View>
              </View>
              <Text className="text-red-100 text-xs leading-4.5">
                응급환자 전원 시 법적 의무에 따른 즉시 송부를 위한 의뢰서 작성 경로입니다.
                작성 완료 후 즉시 인쇄·팩스·전자전송을 진행하세요.
              </Text>
              <View className="mt-3 flex-row justify-end">
                <View className="bg-white/20 rounded-full px-3 py-1">
                  <Text className="text-white text-2xs font-extrabold">
                    응급 양식 작성
                  </Text>
                </View>
              </View>
            </Pressable>
          </View>

          {/* 일반 의뢰서 카드 */}
          <View className="mx-5">
            <Pressable
              onPress={goRoutine}
              className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-5 py-5 active:opacity-80 shadow-sm"
              accessibilityRole="button"
              accessibilityLabel="일반 의뢰서 작성"
            >
              <View className="flex-row items-center gap-3 mb-2">
                <View className="w-9 h-9 bg-accent-50 dark:bg-accent-900/30 rounded-xl items-center justify-center">
                  <FileText size={20} color="#2563EB" strokeWidth={2.2} />
                </View>
                <View className="flex-1">
                  <Text className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold leading-tight">
                    일반 의뢰서
                  </Text>
                  <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold mt-0.5">
                    별지 제4호 요양급여의뢰서
                  </Text>
                </View>
              </View>
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs leading-4.5">
                비응급 전원·의뢰를 위한 표준 의뢰서 작성 경로입니다.
                AI 보조 기능으로 의뢰 사유를 의료 문서 문체로 정리할 수 있습니다.
              </Text>
              <View className="mt-3 flex-row justify-end">
                <View className="bg-accent-500 rounded-full px-3 py-1">
                  <Text className="text-white text-2xs font-extrabold">
                    양식 작성
                  </Text>
                </View>
              </View>
            </Pressable>
          </View>

          {/* 받은 의뢰서 inbox 카드 (HO04) */}
          <View className="mx-5 mt-3">
            <Pressable
              onPress={goReceive}
              className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-5 py-5 active:opacity-80 shadow-sm"
              accessibilityRole="button"
              accessibilityLabel={`받은 의뢰서 ${inboxStats.total}건${inboxStats.needsAttention > 0 ? `, 검토 필요 ${inboxStats.needsAttention}건` : ''}`}
            >
              <View className="flex-row items-center gap-3 mb-2">
                <View className="w-9 h-9 bg-emerald-50 dark:bg-emerald-900/30 rounded-xl items-center justify-center">
                  <Inbox size={20} color="#059669" strokeWidth={2.2} />
                </View>
                <View className="flex-1">
                  <Text className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold leading-tight">
                    받은 의뢰서
                  </Text>
                  <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold mt-0.5">
                    전원·타과 이전 환자 데이터 + 가이드라인 매칭
                  </Text>
                </View>
                {inboxStats.needsAttention > 0 ? (
                  <View className="bg-blue-500 rounded-full px-2 py-0.5">
                    <Text className="text-white text-2xs font-extrabold">
                      {inboxStats.needsAttention}
                    </Text>
                  </View>
                ) : null}
              </View>
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs leading-4.5">
                받은 의뢰서를 검토하고 증상에 맞는 가이드라인을 자동으로 매칭하여
                요약 표시합니다. 환자 정보는 송신측에서 익명화되어 도착합니다.
              </Text>
              <View className="mt-3 flex-row justify-end">
                <View className="bg-emerald-500 rounded-full px-3 py-1">
                  <Text className="text-white text-2xs font-extrabold">
                    inbox 열기 ({inboxStats.total})
                  </Text>
                </View>
              </View>
            </Pressable>
          </View>

          {/* 안내 섹션 */}
          <View className="mx-5 mt-6 bg-bg-secondary dark:bg-bg-d-secondary rounded-2xl px-4 py-4">
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
              사용 안내
            </Text>
            <View className="gap-2">
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs leading-5">
                · 별지 제4호는 공공자료 (public domain) 로 저작권 제한 없음
              </Text>
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs leading-5">
                · 입력된 환자 정보는 기기에만 저장 — 서버 전송 0건
              </Text>
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs leading-5">
                · PHI (성명·생년월일·주민번호) 입력 시 익명화 옵션 제공
              </Text>
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs leading-5">
                · AI 보조: 의뢰 사유 텍스트를 의료 문서 문체로 정리
              </Text>
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs leading-5">
                · 출력: 브라우저 인쇄 기능 (PDF 저장 포함) 활용
              </Text>
            </View>
          </View>

        </ScrollView>
      </SafeAreaView>

      {/* F120: DisclaimerFooter (required by F350 lint) */}
      <DisclaimerFooter lang="ko" />
    </View>
  );
}
