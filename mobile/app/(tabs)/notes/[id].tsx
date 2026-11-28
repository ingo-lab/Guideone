import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import {
  AlertCircle,
  Bell,
  Calculator,
  ChevronLeft,
  ChevronUp,
  Link2,
  Save,
  Search,
  Trash2,
} from 'lucide-react-native';
import { useEffect, useMemo, useRef, useState } from 'react';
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

import { isPhiSafeAlias } from '@/features/rounds/aliasGuard';
import { looksLikePhi, useCaseNotesStore, type CaseLink } from '@/stores/caseNotes';
import {
  FOLLOWUP_TYPE_LABELS,
  useFollowupStore,
  type FollowupType,
} from '@/stores/followup';
import type { CalcInsertPayload } from '@/ui/molecules/CalcCompactRunner';
import { CalcPickerSheet } from '@/ui/molecules/CalcPickerSheet';
import { RestorabilityBadge } from '@/ui/molecules/RestorabilityBadge';
import { SymptomSearchSheet, type AttachPayload } from '@/ui/molecules/SymptomSearchSheet';

const SPECIALTY_OPTS = [
  '내과', '순환기', '호흡기', '신장', '내분비', '감염', '소화기', '혈액종양',
  '신경과', '응급', '중환자', '소아', '외과', '정신건강', '재활',
];

export default function NoteDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const note = useCaseNotesStore((s) => (id ? s.byId[id] : undefined));
  const upsert = useCaseNotesStore((s) => s.upsert);
  const remove = useCaseNotesStore((s) => s.remove);

  const [title, setTitle] = useState('');
  const [caseAlias, setCaseAlias] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [body, setBody] = useState('');
  const [dirty, setDirty] = useState(false);
  const [calcSheetOpen, setCalcSheetOpen] = useState(false);
  const [symptomSheetOpen, setSymptomSheetOpen] = useState(false);
  // Track cursor position for insertion at cursor
  const cursorPosRef = useRef<{ start: number; end: number }>({ start: 0, end: 0 });

  // Follow-up panel state
  const byNoteId = useFollowupStore((s) => s.byNoteId);
  const addFollowup = useFollowupStore((s) => s.addFollowup);
  const updateStatus = useFollowupStore((s) => s.updateStatus);
  const removeFollowup = useFollowupStore((s) => s.remove);
  const existingFollowup = id ? byNoteId[id] : undefined;

  const [followupPanelOpen, setFollowupPanelOpen] = useState(false);
  const [followupType, setFollowupType] = useState<FollowupType>('lab_check');
  const [followupDueAt, setFollowupDueAt] = useState('');
  const [followupCustomDate, setFollowupCustomDate] = useState('');

  useEffect(() => {
    if (note) {
      setTitle(note.title);
      setCaseAlias(note.caseAlias ?? '');
      setSpecialty(note.specialty ?? '');
      setBody(note.body);
    }
  }, [note?.id]);

  const phiRisk = useMemo(
    () => looksLikePhi(`${caseAlias} ${body}`),
    [caseAlias, body],
  );

  if (!id || !note) {
    return (
      <View className="flex-1 bg-bg-primary items-center justify-center">
        <Text className="text-fg-tertiary">메모 없음</Text>
        <Pressable
          onPress={() => {
            // Round 150: always replace to notes list (R147 history check
            // unreliable across tab boundaries; see navigateToNotesList docs).
            router.replace('/(tabs)/notes');
          }}
          className="mt-4"
          accessibilityRole="button"
          accessibilityLabel="메모 목록으로"
        >
          <Text className="text-accent-600">돌아가기</Text>
        </Pressable>
      </View>
    );
  }

  function save() {
    if (!id) return;
    upsert({
      id,
      title: title.trim() || '제목 없음',
      body,
      caseAlias: caseAlias.trim() || undefined,
      specialty: specialty.trim() || undefined,
      links: note?.links ?? [],
      // R305 버그 수정 — 이전엔 caseType 이 upsert payload 에서 누락돼
      // (store 의 upsert 가 병합이 아니라 교체이므로) 템플릿 생성 노트(R304)를
      // 열어 저장하면 caseType 이 사라졌다. 기존 값을 보존.
      caseType: note?.caseType,
    });
    setDirty(false);
  }

  function onChange<T>(setter: (v: T) => void) {
    return (v: T) => {
      setter(v);
      setDirty(true);
    };
  }

  function insertSymptomAttachment(payload: AttachPayload) {
    // Insert citation text at cursor position
    const cursor = cursorPosRef.current;
    const before = body.slice(0, cursor.start);
    const after = body.slice(cursor.end);
    const next = before + payload.citationText + after;
    onChange(setBody)(next);
    cursorPosRef.current = {
      start: cursor.start + payload.citationText.length,
      end: cursor.start + payload.citationText.length,
    };

    // Add links (dedupe happens in addLink)
    if (id) {
      for (const link of payload.links) {
        useCaseNotesStore.getState().addLink(id, link);
      }
    }
    setSymptomSheetOpen(false);
  }

  function insertCalcResult(payload: CalcInsertPayload) {
    // Build the insertion text block (no action verbs, no PHI)
    const inputPairs = Object.entries(payload.inputs)
      .filter(([, v]) => v !== '' && v !== undefined)
      .map(([k, v]) => `${k}=${v}`)
      .join(', ');
    const tierLine =
      payload.tierLabelKo || payload.tierSubtitle
        ? `\n- 해석: ${[payload.tierLabelKo, payload.tierSubtitle].filter(Boolean).join(' · ')}`
        : '';
    const block =
      `\n🧮 ${payload.nameKo} = ${payload.formatted} ${payload.unit}` +
      (inputPairs ? `\n- 입력: ${inputPairs}` : '') +
      tierLine +
      '\n';

    const cursor = cursorPosRef.current;
    const before = body.slice(0, cursor.start);
    const after = body.slice(cursor.end);
    const next = before + block + after;
    onChange(setBody)(next);
    // Move logical cursor to after inserted block
    cursorPosRef.current = {
      start: cursor.start + block.length,
      end: cursor.start + block.length,
    };
    setCalcSheetOpen(false);
  }

  /**
   * Round 147 → R150 — 메모 탭으로 안전 복귀.
   *
   * R147 시도: canGoBack() 체크 + back fallback. 그러나 사용자 재보고
   * "메모 탭에서 계속 쓰고 있다가 백하면 메모 탭으로 안 오고 홈으로 바로 바뀜".
   *
   * 원인: tab-navigation + nested stack 환경에서 canGoBack() 이 true 를 반환해도
   * router.back() 이 부모 tab (홈) 으로 떨어지는 경우가 있음. expo-router 의
   * back stack 이 tab 경계를 가로지르는 동작 때문.
   *
   * R150 해결: canGoBack 체크 무시. 메모 디테일에서 back 버튼은 **항상**
   * 메모 탭 index 로 explicit replace. 의도가 명확하므로 불확실한 history 추적
   * 을 신뢰하지 않음.
   */
  function navigateToNotesList() {
    router.replace('/(tabs)/notes');
  }

  function confirmDelete() {
    /**
     * Round 150 — web 호환 confirm.
     *
     * 사용자 보고: "메모 탭에서 아직 제거 버튼 안눌려지네".
     * 원인: React Native Web 의 `Alert.alert` 는 multi-button 미지원 → 호출
     * 자체가 silently no-op 또는 첫 번째 버튼만 표시되어 사용자가 "취소" 만
     * 보고 닫음. 결과적으로 destructive 콜백이 절대 안 불림.
     *
     * 수정: web 일 때 `window.confirm` 으로 fallback. native 는 기존 Alert 유지.
     */
    if (Platform.OS === 'web') {
      // eslint-disable-next-line no-alert
      const ok = typeof window !== 'undefined' && window.confirm('이 메모를 삭제할까요? 되돌릴 수 없어요.');
      if (ok) {
        remove(id!);
        navigateToNotesList();
      }
      return;
    }
    Alert.alert('메모 삭제', '되돌릴 수 없어요. 정말 삭제할까요?', [
      { text: '취소', style: 'cancel' },
      {
        text: '삭제',
        style: 'destructive',
        onPress: () => {
          remove(id!);
          navigateToNotesList();
        },
      },
    ]);
  }

  // ---------------------------------------------------------------------------
  // Follow-up helpers
  // ---------------------------------------------------------------------------

  function getQuickDateIso(daysAhead: number): string {
    const d = new Date();
    d.setDate(d.getDate() + daysAhead);
    return d.toISOString().slice(0, 10);
  }

  function handleSaveFollowup() {
    if (!id) return;
    const dueAt = followupDueAt || followupCustomDate.trim();
    if (!dueAt) {
      Alert.alert('날짜 필요', 'Follow-up 날짜을 선택하거나 직접 입력하세요.');
      return;
    }
    // Validate YYYY-MM-DD format for custom entry
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dueAt)) {
      Alert.alert('날짜 형식 오류', 'YYYY-MM-DD 형식으로 입력하세요 (예: 2026-05-18).');
      return;
    }

    const patientLabel = caseAlias.trim() || title.trim();
    if (!isPhiSafeAlias(patientLabel)) {
      Alert.alert(
        '개인정보 확인',
        '환자 라벨(익명 라벨 또는 제목)에 개인정보 패턴이 감지됩니다. alias 형식으로 수정 후 다시 시도하세요.',
      );
      return;
    }

    const result = addFollowup({
      noteId: id,
      patientLabel,
      followupType,
      followupDueAt: dueAt,
      followupStatus: 'pending',
    });

    if (!result.ok) {
      Alert.alert('저장 실패', result.reason);
      return;
    }

    setFollowupPanelOpen(false);
    setFollowupDueAt('');
    setFollowupCustomDate('');
  }

  function handleRemoveFollowup() {
    if (!id) return;
    // Round 150: web fallback (same Alert.alert multi-button issue as confirmDelete)
    if (Platform.OS === 'web') {
      // eslint-disable-next-line no-alert
      const ok = typeof window !== 'undefined' && window.confirm('이 Follow-up을 제거할까요?');
      if (ok) removeFollowup(id);
      return;
    }
    Alert.alert('Follow-up 제거', '이 Follow-up을 제거할까요?', [
      { text: '취소', style: 'cancel' },
      {
        text: '제거',
        style: 'destructive',
        onPress: () => removeFollowup(id),
      },
    ]);
  }

  function followupStatusLabel(status: string): string {
    if (status === 'done') return '완료';
    if (status === 'dismissed') return '무시';
    return '대기';
  }

  function followupStatusClass(status: string): string {
    if (status === 'done') return 'bg-accent-50 border-accent-200';
    if (status === 'dismissed') return 'bg-bg-secondary border-bg-tertiary';
    return 'bg-orange-50 border-orange-200';
  }

  function followupStatusTextClass(status: string): string {
    if (status === 'done') return 'text-accent-700';
    if (status === 'dismissed') return 'text-fg-tertiary';
    return 'text-orange-700';
  }

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} className="flex-1">
        <ScrollView contentContainerClassName="pb-32" showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View className="flex-row items-center px-2 pt-1 pb-2">
            <Pressable
              onPress={() => {
                if (dirty) save();
                navigateToNotesList();
              }}
              className="p-3 active:opacity-60"
              accessibilityRole="button"
              accessibilityLabel="메모 목록으로"
            >
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <View className="flex-1" />
            <Pressable
              onPress={save}
              disabled={!dirty}
              className={`px-3 py-1.5 rounded-full mr-1 active:opacity-70 flex-row items-center ${
                dirty ? 'bg-accent-500' : 'bg-bg-secondary'
              }`}
            >
              <Save size={12} color={dirty ? '#FFFFFF' : '#8B95A1'} strokeWidth={2.4} />
              <Text
                className={`text-2xs font-extrabold ml-1 ${
                  dirty ? 'text-white' : 'text-fg-tertiary'
                }`}
              >
                {dirty ? '저장' : '저장됨'}
              </Text>
            </Pressable>
            <Pressable onPress={confirmDelete} className="p-3 active:opacity-60">
              <Trash2 size={18} color="#E11D48" strokeWidth={2.2} />
            </Pressable>
          </View>

          {/* PHI warning */}
          {phiRisk ? (
            <View className="mx-5 mb-3 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 flex-row items-start">
              <AlertCircle size={12} color="#E11D48" strokeWidth={2.4} className="mt-0.5" />
              <Text className="text-rose-900 text-2xs leading-4 ml-1.5 flex-1">
                개인정보 패턴 감지 — 이름/주민번호/병록번호 같은 식별자는 지워주세요.
              </Text>
            </View>
          ) : null}

          {/* Title */}
          <View className="px-5">
            <TextInput
              value={title}
              onChangeText={onChange(setTitle)}
              placeholder="예: 70대 AF + STEMI · D2B 결정 흐름"
              placeholderTextColor={fg.tertiary}
              className="text-fg-primary text-2xl font-extrabold py-2"
            />
          </View>

          {/* Case alias */}
          <View className="px-5 mt-2">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-1.5">
              익명 라벨 (식별자 X)
            </Text>
            <TextInput
              value={caseAlias}
              onChangeText={onChange(setCaseAlias)}
              placeholder="익명 라벨 (예: 68F-cad, 침대7-ㅎ)"
              placeholderTextColor={fg.tertiary}
              className="bg-white border border-bg-tertiary rounded-xl px-3 py-2.5 text-fg-primary text-sm"
            />
          </View>

          {/* Specialty */}
          <View className="px-5 mt-3">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-1.5">
              분과
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="gap-2"
            >
              {SPECIALTY_OPTS.map((s) => {
                const active = specialty === s;
                return (
                  <Pressable
                    key={s}
                    onPress={() => onChange(setSpecialty)(active ? '' : s)}
                    className={`px-3 py-1.5 rounded-full active:opacity-80 ${
                      active ? 'bg-fg-primary' : 'bg-white border border-bg-tertiary'
                    }`}
                  >
                    <Text
                      className={`text-2xs font-extrabold ${
                        active ? 'text-white' : 'text-fg-secondary'
                      }`}
                    >
                      {s}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          {/* Body */}
          <View className="px-5 mt-4">
            <View className="flex-row items-center justify-between mb-1.5">
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase">
                메모
              </Text>
              {/* Toolbar buttons row */}
              <View className="flex-row items-center gap-2">
                {/* Symptom search launcher */}
                <Pressable
                  onPress={() => setSymptomSheetOpen(true)}
                  accessibilityRole="button"
                  accessibilityLabel="증상으로 가이드라인 찾기"
                  className="flex-row items-center px-2.5 py-1.5 rounded-full bg-accent-50 border border-accent-200 active:opacity-70"
                >
                  <Search size={13} color="#0F7575" strokeWidth={2.4} />
                  <Text className="text-accent-700 text-2xs font-extrabold ml-1">가이드라인 찾기</Text>
                </Pressable>
                {/* Calculator launcher toolbar button */}
                <Pressable
                  onPress={() => setCalcSheetOpen(true)}
                  accessibilityRole="button"
                  accessibilityLabel="계산기 삽입"
                  className="flex-row items-center px-2.5 py-1.5 rounded-full bg-bg-secondary active:opacity-70"
                >
                  <Calculator size={13} color="#4E5968" strokeWidth={2.4} />
                  <Text className="text-fg-secondary text-2xs font-extrabold ml-1">계산기</Text>
                </Pressable>
              </View>
            </View>
            <TextInput
              value={body}
              onChangeText={onChange(setBody)}
              onSelectionChange={(e) => {
                cursorPosRef.current = e.nativeEvent.selection;
              }}
              placeholder={`환자 만남 · 학습 포인트 · Follow-up

V/S: ...
주요 검사: ...
감별 고려: ...
Plan: ...

## 학습 포인트
1.

## Follow-up
- [ ]

(이름/주민번호 등 PHI 입력 금지)`}
              placeholderTextColor={fg.tertiary}
              multiline
              textAlignVertical="top"
              className="bg-white border border-bg-tertiary rounded-2xl px-4 py-3 text-fg-primary text-sm leading-6 min-h-[260px]"
            />
            <RestorabilityBadge body={body} caseType={note.caseType} />
          </View>

          {/* Follow-up section */}
          <View className="mt-5 px-5">
            <View className="flex-row items-center mb-2">
              <Bell size={12} color="#7A8497" strokeWidth={2.2} />
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                Follow-up
              </Text>
            </View>

            {existingFollowup ? (
              /* Existing followup display */
              <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                <View className="px-4 py-3 flex-row items-center">
                  <View className="flex-1">
                    <Text className="text-fg-tertiary text-2xs font-bold mb-0.5">
                      {FOLLOWUP_TYPE_LABELS[existingFollowup.followupType]}
                    </Text>
                    <Text className="text-fg-primary text-sm font-semibold">
                      {existingFollowup.followupDueAt}
                    </Text>
                  </View>
                  <View
                    className={`px-2.5 py-1 rounded-full border mr-2 ${followupStatusClass(existingFollowup.followupStatus)}`}
                  >
                    <Text className={`text-2xs font-bold ${followupStatusTextClass(existingFollowup.followupStatus)}`}>
                      {followupStatusLabel(existingFollowup.followupStatus)}
                    </Text>
                  </View>
                </View>
                <View className="flex-row border-t border-bg-tertiary">
                  {existingFollowup.followupStatus === 'pending' ? (
                    <Pressable
                      onPress={() => id && updateStatus(id, 'done')}
                      accessibilityRole="button"
                      accessibilityLabel="완료로 표시"
                      className="flex-1 py-2.5 items-center active:bg-accent-50"
                    >
                      <Text className="text-accent-600 text-2xs font-bold">완료</Text>
                    </Pressable>
                  ) : null}
                  {existingFollowup.followupStatus !== 'dismissed' ? (
                    <Pressable
                      onPress={() => id && updateStatus(id, 'dismissed')}
                      accessibilityRole="button"
                      accessibilityLabel="무시"
                      className="flex-1 py-2.5 items-center active:bg-bg-secondary border-l border-bg-tertiary"
                    >
                      <Text className="text-fg-tertiary text-2xs font-bold">무시</Text>
                    </Pressable>
                  ) : null}
                  <Pressable
                    onPress={handleRemoveFollowup}
                    accessibilityRole="button"
                    accessibilityLabel="Follow-up 제거"
                    className="flex-1 py-2.5 items-center active:bg-rose-50 border-l border-bg-tertiary"
                  >
                    <Text className="text-rose-600 text-2xs font-bold">제거</Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              /* No followup yet */
              <View>
                <Pressable
                  onPress={() => setFollowupPanelOpen((v) => !v)}
                  accessibilityRole="button"
                  accessibilityLabel="Follow-up 추가"
                  className="flex-row items-center justify-center py-3 bg-accent-50 border border-accent-200 border-dashed rounded-2xl active:opacity-70"
                >
                  <Bell size={14} color="#0F7575" strokeWidth={2.2} />
                  <Text className="text-accent-700 text-sm font-bold ml-2">
                    + Follow-up 추가
                  </Text>
                  {followupPanelOpen ? (
                    <View style={{ marginLeft: 4 }}>
                      <ChevronUp size={14} color="#0F7575" strokeWidth={2.2} />
                    </View>
                  ) : null}
                </Pressable>

                {/* Inline followup panel */}
                {followupPanelOpen ? (
                  <View className="mt-3 bg-white border border-bg-tertiary rounded-2xl p-4 shadow-sm">
                    {/* Type selection */}
                    <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
                      유형
                    </Text>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={{ gap: 8, marginBottom: 16 }}
                    >
                      {(Object.entries(FOLLOWUP_TYPE_LABELS) as [FollowupType, string][]).map(
                        ([type, label]) => {
                          const active = followupType === type;
                          return (
                            <Pressable
                              key={type}
                              onPress={() => setFollowupType(type)}
                              accessibilityRole="button"
                              accessibilityLabel={label}
                              accessibilityState={{ selected: active }}
                              className={`px-3 py-1.5 rounded-full border active:opacity-80 ${
                                active
                                  ? 'bg-accent-500 border-accent-500'
                                  : 'bg-white border-bg-tertiary'
                              }`}
                            >
                              <Text
                                className={`text-2xs font-bold ${
                                  active ? 'text-white' : 'text-fg-secondary'
                                }`}
                              >
                                {label}
                              </Text>
                            </Pressable>
                          );
                        },
                      )}
                    </ScrollView>

                    {/* Quick date chips */}
                    <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
                      Follow-up 날짜
                    </Text>
                    <View className="flex-row gap-2 mb-3 flex-wrap">
                      {[
                        { label: '오늘', days: 0 },
                        { label: '내일', days: 1 },
                        { label: '3일 후', days: 3 },
                        { label: '7일 후', days: 7 },
                      ].map(({ label, days }) => {
                        const dateVal = getQuickDateIso(days);
                        const active = followupDueAt === dateVal;
                        return (
                          <Pressable
                            key={days}
                            onPress={() => {
                              setFollowupDueAt(active ? '' : dateVal);
                              setFollowupCustomDate('');
                            }}
                            accessibilityRole="button"
                            accessibilityLabel={label}
                            accessibilityState={{ selected: active }}
                            className={`px-3 py-1.5 rounded-full border active:opacity-80 ${
                              active
                                ? 'bg-fg-primary border-fg-primary'
                                : 'bg-white border-bg-tertiary'
                            }`}
                          >
                            <Text
                              className={`text-2xs font-bold ${
                                active ? 'text-white' : 'text-fg-secondary'
                              }`}
                            >
                              {label}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>

                    {/* Custom date input */}
                    <TextInput
                      value={followupCustomDate}
                      onChangeText={(v) => {
                        setFollowupCustomDate(v);
                        if (v.trim()) setFollowupDueAt('');
                      }}
                      placeholder="직접 입력 (YYYY-MM-DD)"
                      placeholderTextColor={fg.tertiary}
                      keyboardType="numbers-and-punctuation"
                      className="bg-bg-secondary border border-bg-tertiary rounded-xl px-3 py-2.5 text-fg-primary text-sm mb-3"
                    />

                    {/* Save / cancel */}
                    <View className="flex-row gap-3">
                      <Pressable
                        onPress={() => {
                          setFollowupPanelOpen(false);
                          setFollowupDueAt('');
                          setFollowupCustomDate('');
                        }}
                        accessibilityRole="button"
                        accessibilityLabel="취소"
                        className="flex-1 py-2.5 bg-bg-secondary rounded-xl items-center active:opacity-70"
                      >
                        <Text className="text-fg-secondary text-sm font-bold">취소</Text>
                      </Pressable>
                      <Pressable
                        onPress={handleSaveFollowup}
                        accessibilityRole="button"
                        accessibilityLabel="Follow-up 저장"
                        className="flex-1 py-2.5 bg-accent-500 rounded-xl items-center active:bg-accent-600"
                      >
                        <Text className="text-white text-sm font-bold">기록</Text>
                      </Pressable>
                    </View>
                  </View>
                ) : null}
              </View>
            )}
          </View>

          {/* Linked items */}
          {note.links.length > 0 ? (
            <View className="mt-5 px-5">
              <View className="flex-row items-center mb-2">
                <Link2 size={12} color="#7A8497" strokeWidth={2.2} />
                <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                  연결 ({note.links.length})
                </Text>
              </View>
              <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                {note.links.map((l, i) => (
                  <Pressable
                    key={`${l.kind}-${l.id}`}
                    onPress={() => navigateToLink(router, l)}
                    className={`px-4 py-3 active:bg-bg-secondary ${
                      i < note.links.length - 1 ? 'border-b border-bg-tertiary' : ''
                    }`}
                  >
                    <Text className="text-fg-tertiary text-2xs font-bold">
                      {kindLabel(l.kind)}
                    </Text>
                    <Text className="text-fg-primary text-sm font-semibold mt-0.5">
                      {l.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          <Text className="text-fg-tertiary text-2xs text-center mt-6 px-8 leading-4">
            메모는 디바이스에만 저장됩니다. Phase 2 에서 클라우드 동기화 (옵션) 추가 예정.
          </Text>
        </ScrollView>
      </SafeAreaView>

      <View className="absolute bottom-0 left-0 right-0 bg-white/95 border-t border-bg-tertiary px-5 pt-2.5 pb-3">
        <Text className="text-fg-tertiary text-2xs text-center leading-4">
          교육·참고용 · 진료 판단은 의료진의 책임입니다
        </Text>
      </View>

      {/* Calculator picker sheet */}
      <CalcPickerSheet
        visible={calcSheetOpen}
        onClose={() => setCalcSheetOpen(false)}
        onInsert={insertCalcResult}
      />

      {/* Symptom search sheet */}
      <SymptomSearchSheet
        visible={symptomSheetOpen}
        memoBody={body}
        onAttach={insertSymptomAttachment}
        onClose={() => setSymptomSheetOpen(false)}
      />
    </View>
  );
}

function kindLabel(k: CaseLink['kind']): string {
  return { card: '카드', guideline: '가이드라인', score: '점수', calc: '계산기' }[k];
}

function navigateToLink(router: ReturnType<typeof useRouter>, l: CaseLink) {
  if (l.kind === 'card') router.push(`/(tabs)/cards/${l.id}`);
  else if (l.kind === 'guideline')
    router.push({ pathname: '/(tabs)/guidelines/[id]', params: { id: l.id } });
  else if (l.kind === 'score') router.push(`/scores/${l.id}`);
  else if (l.kind === 'calc') router.push(`/calc/${l.id}`);
}
