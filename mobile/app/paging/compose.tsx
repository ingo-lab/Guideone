/**
 * PG01 + PG02 — Paging Compose Screen
 *
 * Sends a paging message with 4-tier urgency to a recipient.
 * PG02: recipient list now sourced from on-call schedule (useOncallStore).
 * Time-aware: current shift's on-call entries appear first.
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
import { Calendar, ChevronLeft, Send, Users } from 'lucide-react-native';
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
import { fg } from '@/theme/tokens';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { DepartmentCode } from '@/data/departmentPresets';
import { ALL_DEPARTMENT_CODES, DEPARTMENT_PRESETS } from '@/data/departmentPresets';
import { detectCodeBlue } from '@/lib/codeBlueDetect';
import type { Urgency } from '@/stores/paging';
import { usePagingStore } from '@/stores/paging';
import type { OncallEntry } from '@/stores/oncall';
import { useOncallStore } from '@/stores/oncall';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { PagingBanner } from '@/ui/molecules/PagingBanner';
import { UrgencySelector } from '@/ui/molecules/UrgencySelector';

// ---------------------------------------------------------------------------
// Design tokens (aligned with Modals.jsx ModalShell)
// ---------------------------------------------------------------------------
const BRAND_700 = '#084848';
const MODAL_DRAG_COLOR = '#E5E7EB';

// ---------------------------------------------------------------------------
// PG02 — On-call recipient adapter
// ---------------------------------------------------------------------------

interface Recipient {
  id: string;
  displayName: string;
  role: string;
  department: string;
  /** True when this entry is from the current shift (time-aware) */
  isCurrent?: boolean;
}

/** Convert an OncallEntry to the Recipient shape used by compose UI */
function oncallToRecipient(entry: OncallEntry, deptName: string): Recipient {
  return {
    id: entry.doctorPagingUserId ?? `oncall:${entry.id}`,
    displayName: entry.doctorName,
    role: entry.shift === 'day' ? '주간 당직' : entry.shift === 'night' ? '야간 당직' : '24시간 당직',
    department: deptName,
    isCurrent: true,
  };
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function PagingComposeScreen() {
  const router = useRouter();
  const sendPage = usePagingStore((s) => s.sendPage);

  // PG02 — on-call store selectors
  const oncallCurrent = useOncallStore((s) => s.current);
  const oncallForDate = useOncallStore((s) => s.forDate);
  const oncallEntries = useOncallStore((s) => s.entries);

  const [selectedRecipient, setSelectedRecipient] = useState<Recipient | null>(null);
  const [urgency, setUrgency] = useState<Urgency>('callback');
  const [body, setBody] = useState('');
  const [showRecipientPicker, setShowRecipientPicker] = useState(false);
  const [pickerDepartment, setPickerDepartment] = useState<DepartmentCode>('er');

  // SaMD guard state
  const [samdGateShown, setSamdGateShown] = useState(false);
  const [showSamdGate, setShowSamdGate] = useState(false);
  const [showCodeBlueModal, setShowCodeBlueModal] = useState(false);

  // Track pending send while waiting for gate acknowledgement
  const pendingSend = useRef(false);

  // PG02 — Build recipient list from on-call store (time-aware: current shift first)
  function buildRecipients(department: DepartmentCode): Recipient[] {
    const deptName = DEPARTMENT_PRESETS[department]?.name_ko ?? department;
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    // Current shift entries (time-aware) — shown first
    const currentEntries = oncallCurrent(department);
    const currentIds = new Set(currentEntries.map((e) => e.id));

    // All today's entries
    const todayEntries = oncallForDate(department, todayStr);
    const otherToday = todayEntries.filter((e) => !currentIds.has(e.id));

    const recipients: Recipient[] = [
      ...currentEntries.map((e) => oncallToRecipient(e, deptName)),
      ...otherToday.map((e) => ({ ...oncallToRecipient(e, deptName), isCurrent: false })),
    ];

    return recipients;
  }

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
                : '당직 의료진 선택'}
            </Text>
          </Pressable>
          {/* PG02 — link to full schedule */}
          <Pressable
            onPress={() => router.push('/oncall' as never)}
            className="mt-1.5 flex-row items-center active:opacity-70"
            accessibilityRole="link"
            accessibilityLabel="당직표 보기"
          >
            <Calendar size={11} color="#0F7575" />
            <Text className="text-accent-600 text-2xs font-semibold ml-1">
              당직표 보기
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
            placeholderTextColor={fg.tertiary}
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
          Design ref: Modals.jsx ModalShell lines 4-38 (slide-up sheet,
          drag handle, header row, Eyebrow section labels, brand-700 pill).
      ---------------------------------------------------------------- */}
      <Modal
        visible={showSamdGate}
        transparent
        animationType="slide"
        statusBarTranslucent
        onRequestClose={() => setShowSamdGate(false)}
      >
        <View className="flex-1 bg-black/45 justify-end">
          <View
            style={{
              backgroundColor: '#FFFFFF',
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
            }}
          >
            {/* Drag handle */}
            <View style={{ alignItems: 'center', paddingTop: 8, paddingBottom: 0 }}>
              <View
                style={{
                  width: 36,
                  height: 4,
                  borderRadius: 9999,
                  backgroundColor: MODAL_DRAG_COLOR,
                }}
              />
            </View>

            {/* ModalShell header: cancel left / title center / confirm pill right */}
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
                paddingHorizontal: 12,
                paddingTop: 8,
                paddingBottom: 10,
                borderBottomWidth: 1,
                borderBottomColor: MODAL_DRAG_COLOR,
              }}
            >
              <Pressable
                onPress={() => setShowSamdGate(false)}
                accessibilityRole="button"
                accessibilityLabel="닫기"
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                style={{ width: 36, height: 36, alignItems: 'center', justifyContent: 'center' }}
              >
                <Text style={{ fontSize: 14, fontWeight: '500', color: '#6B7280' }}>닫기</Text>
              </Pressable>

              <Text
                style={{ flex: 1, textAlign: 'center', fontSize: 15, fontWeight: '800', color: '#191F28' }}
                accessibilityRole="header"
              >
                사용 전 안내
              </Text>

              <Pressable
                onPress={handleSamdGateAck}
                accessibilityRole="button"
                accessibilityLabel="확인하고 계속하기"
                style={{
                  paddingHorizontal: 14,
                  paddingVertical: 8,
                  borderRadius: 9999,
                  backgroundColor: BRAND_700,
                }}
              >
                <Text style={{ fontSize: 13, fontWeight: '800', color: '#FFFFFF' }}>확인</Text>
              </Pressable>
            </View>

            {/* Body */}
            <View style={{ paddingHorizontal: 16, paddingTop: 14, paddingBottom: 32, gap: 12 }}>
              {/* Eyebrow section label */}
              <Eyebrow color="#0B5C5C">페이징 도구 안내</Eyebrow>

              <Text style={{ fontSize: 14, lineHeight: 22, color: '#374151' }}>
                이 페이징 도구는{' '}
                <Text style={{ fontWeight: '700' }}>병원 내 의료 통신 보조 수단</Text>입니다.
              </Text>

              <Text style={{ fontSize: 14, lineHeight: 22, color: '#374151' }}>
                응급 상황에서는{' '}
                <Text style={{ fontWeight: '700', color: '#DC2626' }}>
                  119 신고 또는 원내 응급 코드
                </Text>
                를 우선 사용하세요. 이 도구는 119 또는 원내 응급 코드의 대체가 아닙니다.
              </Text>

              {/* Legal notice with Eyebrow */}
              <View
                style={{
                  backgroundColor: '#F9FAFB',
                  borderRadius: 10,
                  padding: 12,
                }}
              >
                <Eyebrow>법적 고지</Eyebrow>
                <Text style={{ fontSize: 11, lineHeight: 16, color: '#6B7280' }}>
                  이용약관 제3조 및 의료기기법 제2조 비해당 확인 조항 참조.
                  진료 판단은 의료진 본인의 책임입니다.
                </Text>
              </View>
            </View>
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

      {/* PG02 — On-call recipient picker modal
          Design ref: Modals.jsx ModalShell lines 4-38 + NoteComposeModal section
          headers lines 157-168 (Eyebrow above grouped lists, brand-700 active pills).
      */}
      <Modal
        visible={showRecipientPicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowRecipientPicker(false)}
      >
        <View className="flex-1 bg-black/40 justify-end">
          <View
            style={{
              backgroundColor: '#FFFFFF',
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              paddingBottom: 40,
            }}
          >
            {/* Drag handle */}
            <View style={{ alignItems: 'center', paddingTop: 8 }}>
              <View
                style={{
                  width: 36,
                  height: 4,
                  borderRadius: 9999,
                  backgroundColor: MODAL_DRAG_COLOR,
                }}
              />
            </View>

            {/* ModalShell header: cancel left / title center / schedule link right */}
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
                paddingHorizontal: 12,
                paddingTop: 8,
                paddingBottom: 10,
                borderBottomWidth: 1,
                borderBottomColor: MODAL_DRAG_COLOR,
              }}
            >
              <Pressable
                onPress={() => setShowRecipientPicker(false)}
                accessibilityRole="button"
                accessibilityLabel="취소"
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                style={{ width: 44, height: 36, alignItems: 'center', justifyContent: 'center' }}
              >
                <Text style={{ fontSize: 14, fontWeight: '500', color: '#6B7280' }}>취소</Text>
              </Pressable>

              <Text
                style={{ flex: 1, textAlign: 'center', fontSize: 15, fontWeight: '800', color: '#191F28' }}
                accessibilityRole="header"
              >
                당직 의료진 선택
              </Text>

              <Pressable
                onPress={() => router.push('/oncall' as never)}
                accessibilityRole="button"
                accessibilityLabel="당직표 보기"
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 4,
                  width: 44,
                  justifyContent: 'flex-end',
                }}
              >
                <Calendar size={13} color="#0F7575" />
                <Text style={{ fontSize: 11, fontWeight: '600', color: '#0F7575' }}>당직표</Text>
              </Pressable>
            </View>

            {/* Department picker chips — brand-700 active (Modals.jsx line 65-67) */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8, paddingHorizontal: 16, paddingVertical: 14 }}
            >
              {ALL_DEPARTMENT_CODES.map((code) => {
                const preset = DEPARTMENT_PRESETS[code];
                const isSelected = pickerDepartment === code;
                return (
                  <Pressable
                    key={code}
                    onPress={() => setPickerDepartment(code)}
                    style={{
                      paddingHorizontal: 12,
                      paddingVertical: 7,
                      borderRadius: 9999,
                      backgroundColor: isSelected ? BRAND_700 : '#F3F4F6',
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={preset.name_ko}
                    accessibilityState={{ selected: isSelected }}
                  >
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: '700',
                        color: isSelected ? '#FFFFFF' : '#6B7280',
                      }}
                    >
                      {preset.emoji} {preset.name_ko}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {/* Recipient list — Eyebrow section headers (Modals.jsx line 157-160) */}
            <View style={{ paddingHorizontal: 16 }}>
              {(() => {
                const recipients = buildRecipients(pickerDepartment);
                if (recipients.length === 0) {
                  return (
                    <View style={{ paddingVertical: 24, alignItems: 'center' }}>
                      <Text style={{ fontSize: 14, color: '#8B95A1', textAlign: 'center' }}>
                        오늘 당직 일정 없음
                      </Text>
                      <Pressable
                        onPress={() => {
                          setShowRecipientPicker(false);
                          router.push('/oncall/import' as never);
                        }}
                        style={{ marginTop: 8 }}
                        accessibilityRole="button"
                        accessibilityLabel="당직표 추가"
                      >
                        <Text style={{ fontSize: 12, fontWeight: '600', color: '#059669' }}>
                          당직표 추가 →
                        </Text>
                      </Pressable>
                    </View>
                  );
                }

                const currentOnes = recipients.filter((r) => r.isCurrent);
                const otherOnes = recipients.filter((r) => !r.isCurrent);

                return (
                  <ScrollView style={{ maxHeight: 280 }} showsVerticalScrollIndicator={false}>
                    {currentOnes.length > 0 ? (
                      <>
                        {/* Eyebrow section label — per Modals.jsx line 157-160 */}
                        <Eyebrow color="#0B5C5C">현재 당직</Eyebrow>
                        {currentOnes.map((r) => (
                          <Pressable
                            key={r.id}
                            onPress={() => {
                              setSelectedRecipient(r);
                              setShowRecipientPicker(false);
                            }}
                            style={{
                              flexDirection: 'row',
                              alignItems: 'center',
                              paddingVertical: 12,
                              borderBottomWidth: 1,
                              borderBottomColor: '#F3F4F6',
                            }}
                            accessibilityRole="button"
                            accessibilityLabel={`${r.displayName}, ${r.role}, ${r.department}`}
                          >
                            <View style={{ flex: 1 }}>
                              <Text style={{ fontSize: 14, fontWeight: '600', color: '#191F28' }}>
                                {r.displayName}
                              </Text>
                              <Text style={{ fontSize: 12, color: '#8B95A1', marginTop: 2 }}>
                                {r.role} · {r.department}
                              </Text>
                            </View>
                            {/* brand-700 active pill (Modals.jsx line 65-67) */}
                            <View
                              style={{
                                paddingHorizontal: 8,
                                paddingVertical: 3,
                                borderRadius: 9999,
                                backgroundColor: `${BRAND_700}1A`,
                              }}
                            >
                              <Text
                                style={{ fontSize: 10, fontWeight: '800', color: BRAND_700 }}
                              >
                                현재
                              </Text>
                            </View>
                          </Pressable>
                        ))}
                      </>
                    ) : null}

                    {otherOnes.length > 0 ? (
                      <>
                        <View style={{ marginTop: currentOnes.length > 0 ? 12 : 0 }}>
                          {/* Eyebrow section label */}
                          <Eyebrow>오늘 다른 당직</Eyebrow>
                        </View>
                        {otherOnes.map((r) => (
                          <Pressable
                            key={r.id}
                            onPress={() => {
                              setSelectedRecipient(r);
                              setShowRecipientPicker(false);
                            }}
                            style={{
                              flexDirection: 'row',
                              alignItems: 'center',
                              paddingVertical: 12,
                              borderBottomWidth: 1,
                              borderBottomColor: '#F3F4F6',
                            }}
                            accessibilityRole="button"
                            accessibilityLabel={`${r.displayName}, ${r.role}, ${r.department}`}
                          >
                            <View style={{ flex: 1 }}>
                              <Text style={{ fontSize: 14, fontWeight: '600', color: '#191F28' }}>
                                {r.displayName}
                              </Text>
                              <Text style={{ fontSize: 12, color: '#8B95A1', marginTop: 2 }}>
                                {r.role} · {r.department}
                              </Text>
                            </View>
                          </Pressable>
                        ))}
                      </>
                    ) : null}
                  </ScrollView>
                );
              })()}
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
