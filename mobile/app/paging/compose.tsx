/**
 * PG01 — Paging Compose Screen
 *
 * Sends a paging message with 4-tier urgency to a recipient.
 *
 * 5-layer SaMD guard implemented here:
 *   Layer 1: DisclaimerGate modal — shown once per session before first send
 *   Layer 2: PagingBanner — permanent top banner
 *   Layer 3: Code-blue modal — blocks send if emergency keywords detected
 *   Layer 4: ToS reference in disclaimer text
 *   Layer 5: No recommendation verbs anywhere (F350 ESLint)
 *
 * F120 DisclaimerFooter required (F350 lint rule).
 */

import { useRouter } from 'expo-router';
import { ChevronLeft, Send, Users } from 'lucide-react-native';
import { useRef, useState } from 'react';
import {
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { detectCodeBlue } from '@/lib/codeBlueDetect';
import type { Urgency } from '@/stores/paging';
import { usePagingStore } from '@/stores/paging';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { PagingBanner } from '@/ui/molecules/PagingBanner';
import { UrgencySelector } from '@/ui/molecules/UrgencySelector';

// ---------------------------------------------------------------------------
// Mock on-call recipients (placeholder until PG02 on-call routing)
// ---------------------------------------------------------------------------

interface Recipient {
  id: string;
  displayName: string;
  role: string;
  department: string;
}

const MOCK_RECIPIENTS: Recipient[] = [
  { id: 'user-002', displayName: '김민준', role: '인턴', department: 'IM' },
  { id: 'user-003', displayName: '이서연', role: 'R2', department: 'ER' },
  { id: 'user-004', displayName: '박지호', role: 'R3', department: 'Sx' },
  { id: 'user-005', displayName: '최유나', role: 'Attending', department: 'IM' },
  { id: 'user-006', displayName: '정다은', role: 'Fellow', department: 'Peds' },
];

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function PagingComposeScreen() {
  const router = useRouter();
  const sendPage = usePagingStore((s) => s.sendPage);

  const [selectedRecipient, setSelectedRecipient] = useState<Recipient | null>(null);
  const [urgency, setUrgency] = useState<Urgency>('callback');
  const [body, setBody] = useState('');
  const [showRecipientPicker, setShowRecipientPicker] = useState(false);

  // SaMD guard state
  const [samdGateShown, setSamdGateShown] = useState(false);
  const [showSamdGate, setShowSamdGate] = useState(false);
  const [showCodeBlueModal, setShowCodeBlueModal] = useState(false);

  // Track pending send while waiting for gate acknowledgement
  const pendingSend = useRef(false);

  function handleSendPress() {
    if (!selectedRecipient) {
      Alert.alert('받는 사람을 선택하세요');
      return;
    }
    if (!body.trim()) {
      Alert.alert('내용을 입력하세요');
      return;
    }

    // Layer 3: code-blue detection
    if (detectCodeBlue(body)) {
      setShowCodeBlueModal(true);
      return;
    }

    // Layer 1: DisclaimerGate (once per session)
    if (!samdGateShown) {
      pendingSend.current = true;
      setShowSamdGate(true);
      return;
    }

    doSend();
  }

  function handleSamdGateAck() {
    setSamdGateShown(true);
    setShowSamdGate(false);
    if (pendingSend.current) {
      pendingSend.current = false;
      doSend();
    }
  }

  function handleCodeBlueAck() {
    setShowCodeBlueModal(false);
    // After code-blue ack, re-run from gate check (not bypass it)
    if (!samdGateShown) {
      pendingSend.current = true;
      setShowSamdGate(true);
    } else {
      doSend();
    }
  }

  function doSend() {
    if (!selectedRecipient) return;

    sendPage({
      toUserId: selectedRecipient.id,
      urgency,
      body: body.trim(),
      fromUserId: 'current-user',
    });

    // Navigate to inbox after send
    router.replace('/paging/inbox');
  }

  const canSend = Boolean(selectedRecipient && body.trim());

  return (
    <SafeAreaView className="flex-1 bg-bg-primary dark:bg-bg-d-primary" edges={['top']}>
      {/* Layer 2: Permanent PagingBanner */}
      <PagingBanner />

      {/* Header */}
      <View className="flex-row items-center px-4 py-3 border-b border-bg-tertiary dark:border-bg-d-tertiary">
        <Pressable
          onPress={() => router.back()}
          className="mr-3 p-1"
          accessibilityRole="button"
          accessibilityLabel="뒤로 가기"
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <ChevronLeft size={24} color="#6B7280" />
        </Pressable>
        <Text className="text-fg-primary dark:text-fg-d-primary text-lg font-bold flex-1">
          페이지 보내기
        </Text>
      </View>

      <ScrollView
        className="flex-1 px-4"
        contentContainerStyle={{ paddingTop: 20, paddingBottom: 120 }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Recipient picker */}
        <View className="mb-5">
          <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm font-semibold mb-2">
            받는 사람
          </Text>
          <Pressable
            onPress={() => setShowRecipientPicker(true)}
            className="flex-row items-center bg-bg-secondary dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-xl px-4 py-3"
            accessibilityRole="button"
            accessibilityLabel={
              selectedRecipient
                ? `받는 사람: ${selectedRecipient.displayName}`
                : '받는 사람 선택'
            }
          >
            <Users size={18} color="#9CA3AF" />
            <Text
              className={[
                'ml-3 flex-1 text-sm',
                selectedRecipient
                  ? 'text-fg-primary dark:text-fg-d-primary font-medium'
                  : 'text-fg-tertiary dark:text-fg-d-tertiary',
              ].join(' ')}
            >
              {selectedRecipient
                ? `${selectedRecipient.displayName} (${selectedRecipient.role} · ${selectedRecipient.department})`
                : '당직 의료진 선택 (PG02 on-call 연동 예정)'}
            </Text>
          </Pressable>
        </View>

        {/* Urgency selector */}
        <View className="mb-5">
          <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm font-semibold mb-2">
            긴급도
          </Text>
          <UrgencySelector value={urgency} onChange={setUrgency} showTooltip />
        </View>

        {/* Body textarea */}
        <View className="mb-5">
          <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm font-semibold mb-2">
            내용
          </Text>
          <TextInput
            className="bg-bg-secondary dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-xl px-4 py-3 text-fg-primary dark:text-fg-d-primary text-sm min-h-32"
            multiline
            numberOfLines={Platform.OS === 'ios' ? undefined : 5}
            placeholder="증상, 검사 결과, 확인 요청 사항 등 (환자 이름·주민번호 입력 주의)"
            placeholderTextColor="#9CA3AF"
            value={body}
            onChangeText={setBody}
            accessibilityLabel="페이지 내용 입력"
            textAlignVertical="top"
          />
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-1.5">
            PHI 자동 마스킹 적용 · 입력 내용은 기기에만 저장
          </Text>
        </View>

        {/* Send button */}
        <Pressable
          onPress={handleSendPress}
          disabled={!canSend}
          className={[
            'flex-row items-center justify-center rounded-2xl py-4 px-6',
            canSend ? 'bg-brand-600 active:bg-brand-700' : 'bg-gray-200 dark:bg-gray-700',
          ].join(' ')}
          accessibilityRole="button"
          accessibilityLabel="페이지 보내기"
          accessibilityState={{ disabled: !canSend }}
        >
          <Send size={18} color={canSend ? '#FFFFFF' : '#9CA3AF'} />
          <Text
            className={[
              'ml-2 text-base font-bold',
              canSend ? 'text-white' : 'text-gray-400',
            ].join(' ')}
          >
            보내기
          </Text>
        </Pressable>
      </ScrollView>

      {/* F120 DisclaimerFooter (Layer 4-5 of SaMD guard) */}
      <DisclaimerFooter lang="ko" />

      {/* ----------------------------------------------------------------
          Layer 1: DisclaimerGate Modal (one-time per session)
      ---------------------------------------------------------------- */}
      <Modal
        visible={showSamdGate}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setShowSamdGate(false)}
      >
        <View className="flex-1 bg-black/50 justify-center items-center px-6">
          <View className="bg-white dark:bg-bg-d-secondary rounded-3xl p-6 w-full max-w-sm">
            <Text
              className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold text-center mb-3"
              accessibilityRole="header"
            >
              사용 전 안내
            </Text>
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm leading-6 mb-2">
              이 페이징 도구는{' '}
              <Text className="font-bold">병원 내 의료 통신 보조 수단</Text>입니다.
            </Text>
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm leading-6 mb-4">
              응급 상황에서는{' '}
              <Text className="font-bold text-red-600">119 신고 또는 원내 응급 코드</Text>를
              우선 사용하세요. 이 도구는 119 또는 원내 응급 코드의 대체가 아닙니다.
            </Text>
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs leading-4 mb-5">
              이용약관 제3조 및 의료기기법 제2조 비해당 확인 조항 참조.
              진료 판단은 의료진 본인의 책임입니다.
            </Text>
            <Pressable
              onPress={handleSamdGateAck}
              className="bg-brand-600 rounded-xl py-3 items-center active:bg-brand-700"
              accessibilityRole="button"
              accessibilityLabel="확인하고 계속하기"
            >
              <Text className="text-white font-bold text-sm">확인했습니다</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* ----------------------------------------------------------------
          Layer 3: Code-Blue Detection Modal
      ---------------------------------------------------------------- */}
      <Modal
        visible={showCodeBlueModal}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setShowCodeBlueModal(false)}
      >
        <View className="flex-1 bg-black/60 justify-center items-center px-6">
          <View className="bg-white dark:bg-bg-d-secondary rounded-3xl p-6 w-full max-w-sm border-2 border-red-500">
            <Text
              className="text-red-600 text-lg font-extrabold text-center mb-3"
              accessibilityRole="header"
            >
              응급 키워드 감지됨
            </Text>
            <Text className="text-fg-primary dark:text-fg-d-primary text-sm leading-6 mb-4 text-center">
              입력 내용에 응급 관련 키워드가 포함되어 있습니다.{'\n\n'}
              <Text className="font-bold text-red-600 text-base">
                119 신고 또는 원내 응급 코드를 먼저 호출하세요.
              </Text>
              {'\n\n'}
              이 도구로만 응급을 대응하지 마세요.
            </Text>
            <View className="flex-row gap-3">
              <Pressable
                onPress={() => setShowCodeBlueModal(false)}
                className="flex-1 border border-gray-300 dark:border-gray-600 rounded-xl py-3 items-center active:bg-gray-100"
                accessibilityRole="button"
                accessibilityLabel="취소"
              >
                <Text className="text-fg-secondary dark:text-fg-d-secondary font-semibold text-sm">
                  취소
                </Text>
              </Pressable>
              <Pressable
                onPress={handleCodeBlueAck}
                className="flex-1 bg-red-600 rounded-xl py-3 items-center active:bg-red-700"
                accessibilityRole="button"
                accessibilityLabel="119 호출 완료, 페이지 계속 보내기"
              >
                <Text className="text-white font-bold text-sm">확인 후 보내기</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Recipient picker modal */}
      <Modal
        visible={showRecipientPicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowRecipientPicker(false)}
      >
        <View className="flex-1 bg-black/40 justify-end">
          <View className="bg-white dark:bg-bg-d-secondary rounded-t-3xl p-5 pb-10">
            <Text className="text-fg-primary dark:text-fg-d-primary text-base font-bold mb-4">
              받는 사람 선택
            </Text>
            {MOCK_RECIPIENTS.map((r) => (
              <Pressable
                key={r.id}
                onPress={() => {
                  setSelectedRecipient(r);
                  setShowRecipientPicker(false);
                }}
                className="flex-row items-center py-3 border-b border-bg-tertiary dark:border-bg-d-tertiary active:bg-bg-secondary"
                accessibilityRole="button"
                accessibilityLabel={`${r.displayName}, ${r.role}, ${r.department}`}
              >
                <View className="flex-1">
                  <Text className="text-fg-primary dark:text-fg-d-primary font-semibold text-sm">
                    {r.displayName}
                  </Text>
                  <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-0.5">
                    {r.role} · {r.department}
                  </Text>
                </View>
              </Pressable>
            ))}
            <Pressable
              onPress={() => setShowRecipientPicker(false)}
              className="mt-4 py-3 items-center"
              accessibilityRole="button"
              accessibilityLabel="취소"
            >
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary font-semibold">취소</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
