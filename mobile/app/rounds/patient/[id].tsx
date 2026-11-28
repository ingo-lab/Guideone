/**
 * Round 114 — Screen 04: 환자 카드 화면 (핵심 화면)
 * Round 116 polish — Eyebrow labels, Fonts.monoSemiBold on nav, accent-500 CTAs.
 *
 * Route: /rounds/patient/[id]
 *
 * Layout (한 손 조작 설계, 18pt typography):
 *   - Patient header: alias + diagnosis + completion progress
 *   - Checklist: 2-col grid (toggle items)
 *   - Guideline lookup: expandable section (top 3, metadata + deep link only)
 *   - Memo section: text input + PhraseChips + VoiceMemo placeholder
 *   - Navigation: prev/next patient swipe hints
 *
 * States: loading, no-patient, default, fully-checked.
 *
 * F120: DisclaimerFooter required.
 * F250: All labels/placeholders noun-form only.
 * PHI guard: real-time on memo input.
 */

import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Circle,
  Pencil,
  ScanLine,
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

import { getPreset } from '@/data/displayStatusPresets';
import { Fonts } from '@/constants/theme';
import { isPhiSafeAlias, phiRejectionReason } from '@/features/rounds/aliasGuard';
import { useRoundsStore } from '@/features/rounds/store';
import { useRoundsUpdatePatient } from '@/lib/queries/useRoundsSync';
import { useSettingsStore } from '@/stores/settings';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { CaddieCard } from '@/ui/molecules/CaddieCard';
import { PatientCard } from '@/ui/molecules/PatientCard';
import { PatientQuickFlags } from '@/ui/molecules/PatientQuickFlags';
import { PatientQuickFlagsSheet } from '@/ui/molecules/PatientQuickFlagsSheet';
import { QuickGuidelineLookup } from '@/ui/molecules/QuickGuidelineLookup';
import { RoundsCheckList } from '@/ui/molecules/RoundsCheckList';
import { PhraseChips } from '@/ui/molecules/PhraseChips';
import { DosePanel } from '@/ui/molecules/DosePanel';
import { ScorePanel } from '@/ui/molecules/ScorePanel';
import { SymptomGuidelineCard } from '@/ui/molecules/SymptomGuidelineCard';
import { matchSymptom } from '@/lib/symptomMatcher';
import { VoiceMemo } from '@/ui/molecules/VoiceMemo';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { PhiWarningBanner } from '@/ui/organisms/PhiWarningBanner';
import { RoundsSessionHeader } from '@/ui/organisms/RoundsSessionHeader';

// ---------------------------------------------------------------------------
// Screen
// ---------------------------------------------------------------------------

export default function PatientDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string; sessionId?: string }>();
  const lang = useSettingsStore((s) => s.lang);
  // Round 160: preset-driven edit modal chip options.
  const roundsPreset = useSettingsStore((s) => s.roundsPreset);
  const activePreset = getPreset(roundsPreset);

  // Round 149: subscribe to the `patients` array slice so checklist toggles
  // re-render this screen immediately. Previously only function refs were
  // subscribed (stable across updates), so the user had to navigate away and
  // back for state changes to surface. Re-running getPatient(patientId) below
  // now reads from the freshly-pushed array because Zustand fires on `patients`
  // mutation.
  useRoundsStore((s) => s.patients);
  const getPatient = useRoundsStore((s) => s.getPatient);
  const getSession = useRoundsStore((s) => s.getSession);
  const getActiveSession = useRoundsStore((s) => s.getActiveSession);
  const getPatientsForSession = useRoundsStore((s) => s.getPatientsForSession);
  const toggleChecklistItem = useRoundsStore((s) => s.toggleChecklistItem);
  const addNote = useRoundsStore((s) => s.addNote);
  const updatePatientStatus = useRoundsStore((s) => s.updatePatientStatus);
  const endSession = useRoundsStore((s) => s.endSession);
  // Round 154 — 환자 alias/diagnosis 수정 (사용자 오타/누락 수정)
  const updatePatient = useRoundsStore((s) => s.updatePatient);
  // Round 183 — Feature 1: PatientQuickFlags toggle action
  const togglePatientFlag = useRoundsStore((s) => s.togglePatientFlag);
  // Round 116: sync state
  const syncMode = useRoundsStore((s) => s.syncMode);
  const backendSessionId = useRoundsStore((s) => s.backendSessionId);
  const getBackendPatientId = useRoundsStore((s) => s.getBackendPatientId);
  // updatePatientVitals wired in store — called from Phase 1 vitals input sheet

  // Round 116: PATCH mutation (fire-and-forget, offline-tolerant)
  const updatePatientMutation = useRoundsUpdatePatient();

  const patientId = params.id;
  const patient = getPatient(patientId);

  const sessionId = params.sessionId ?? patient?.sessionId ?? getActiveSession()?.id ?? null;
  const session = sessionId ? getSession(sessionId) : getActiveSession();

  // Memoize patient list to avoid exhaustive-deps warning
  const allPatients = useMemo(
    () => (session ? getPatientsForSession(session.id) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [session?.id],
  );

  // Current patient index in session
  const currentIndex = useMemo(
    () => allPatients.findIndex((p) => p.id === patientId),
    [allPatients, patientId],
  );

  // Memo state
  const [memoText, setMemoText] = useState('');
  const [phiWarning, setPhiWarning] = useState<string | null>(null);
  const [memoSaved, setMemoSaved] = useState(false);
  // Round 183 — Feature 1: PatientQuickFlags edit sheet
  const [flagsSheetOpen, setFlagsSheetOpen] = useState(false);
  // Round 154 → R155 → R157 — 환자 정보 수정 sheet 상태
  const [editOpen, setEditOpen] = useState(false);
  const [editAlias, setEditAlias] = useState('');
  const [editDiagnosis, setEditDiagnosis] = useState('');
  // Round 160: widened from PatientDisplayStatus union to string — preset options vary.
  const [editDisplayStatus, setEditDisplayStatus] = useState<string>('TODO');
  const [editRoom, setEditRoom] = useState(''); // R157: per-patient 호실
  const [editPhiWarning, setEditPhiWarning] = useState<string | null>(null);
  // Round 167: 체중 + eGFR
  const [editWeightKg, setEditWeightKg] = useState('');
  const [editEGFR, setEditEGFR] = useState('');
  const [weightError, setWeightError] = useState<string | null>(null);
  const [eGFRError, setEGFRError] = useState<string | null>(null);
  // Round 165: 분류 chip 옆 점수 참고 panel
  const [scorePanelOption, setScorePanelOption] = useState<string>('');
  const [scorePanelOpen, setScorePanelOpen] = useState(false);
  // Round 167 Track C: 약물 dose 참고 panel
  const [dosePanelOpen, setDosePanelOpen] = useState(false);
  // Round 170: 증상/진단 → 가이드라인 자동 매칭
  const [symptomGuideOpen, setSymptomGuideOpen] = useState(false);
  const symptomMatches = useMemo(
    () => (patient ? matchSymptom(patient.diagnosis) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [patient?.diagnosis],
  );

  // Live PHI check on memo
  function handleMemoChange(text: string) {
    setMemoText(text);
    setMemoSaved(false);
    if (text.length > 2 && !isPhiSafeAlias(text)) {
      setPhiWarning(phiRejectionReason(text));
    } else {
      setPhiWarning(null);
    }
  }

  function handlePhraseSelect(phrase: string) {
    setMemoText((prev) => (prev ? `${prev} ${phrase}` : phrase));
    setMemoSaved(false);
  }

  function handleSaveMemo() {
    if (!memoText.trim() || !patient) return;
    if (!isPhiSafeAlias(memoText.trim())) {
      Alert.alert(
        '개인정보 감지',
        '메모에 개인정보가 포함될 수 있습니다. 그래도 저장하시겠습니까?',
        [
          { text: '다시 확인', style: 'cancel' },
          {
            text: '저장',
            onPress: () => {
              const planText = memoText.trim();
              addNote(patient.id, planText, 'text');
              setMemoText('');
              setMemoSaved(true);
              // Round 116: background PATCH plan to backend
              syncPlanToBackend(patient.id, planText);
            },
          },
        ],
      );
      return;
    }
    const planText = memoText.trim();
    addNote(patient.id, planText, 'text');
    setMemoText('');
    setMemoSaved(true);
    // Round 116: background PATCH plan to backend
    syncPlanToBackend(patient.id, planText);
  }

  /** Background PATCH of plan text to backend (offline-tolerant). */
  function syncPlanToBackend(localPatientId: string, planText: string) {
    if (syncMode !== 'network-first' || !backendSessionId) return;
    const bpid = getBackendPatientId(localPatientId);
    if (!bpid) return;
    void updatePatientMutation.mutateAsync({
      backendSessionId,
      backendPatientId: bpid,
      plan: planText,
    });
  }

  // Navigation: prev / next patient
  function goToPrev() {
    if (currentIndex > 0) {
      const prev = allPatients[currentIndex - 1];
      router.replace({
        pathname: '/rounds/patient/[id]',
        params: { id: prev.id, sessionId: session?.id ?? '' },
      });
    }
  }

  function goToNext() {
    if (currentIndex < allPatients.length - 1) {
      const next = allPatients[currentIndex + 1];
      router.replace({
        pathname: '/rounds/patient/[id]',
        params: { id: next.id, sessionId: session?.id ?? '' },
      });
    }
  }

  // Mark patient as done
  // Round 116: also fires background PATCH if synced (optimistic — no rollback on failure).
  function toggleDone() {
    if (!patient) return;
    const newStatus = patient.status === 'done' ? 'active' : 'done';
    // 1. Local update (immediate)
    updatePatientStatus(patient.id, newStatus);
    // 2. Background PATCH to backend if synced
    if (syncMode === 'network-first' && backendSessionId) {
      const bpid = getBackendPatientId(patient.id);
      if (bpid) {
        void updatePatientMutation.mutateAsync({
          backendSessionId,
          backendPatientId: bpid,
          status: newStatus,
        });
      }
    }
  }

  /**
   * Round 154 — 환자 정보 수정.
   *
   * 사용자 보고: "환자 정보 잘 못 입력하거나 빠뜨린거 수정할 수 있도록 해줘야지".
   * 흐름: Pencil 버튼 → openEditSheet → TextInput 으로 alias/diagnosis 수정 →
   *      saveEdit → store.updatePatient (PHI guard) → 실패 시 banner 표시.
   */
  function openEditSheet() {
    if (!patient) return;
    setEditAlias(patient.alias);
    setEditDiagnosis(patient.diagnosis);
    setEditDisplayStatus(patient.displayStatus ?? 'TODO');
    setEditRoom(patient.room ?? ''); // R157: 빈 문자열 = auto-derive
    setEditPhiWarning(null);
    // R167: pre-populate weight / eGFR from stored values
    setEditWeightKg(patient.weightKg != null ? String(patient.weightKg) : '');
    setEditEGFR(patient.eGFR != null ? String(patient.eGFR) : '');
    setWeightError(null);
    setEGFRError(null);
    setEditOpen(true);
  }

  /** R167: validate a decimal field, return parsed number, '' (clear), or null on error. */
  function validateNumericField(
    raw: string,
    min: number,
    max: number,
    label: string,
    setError: (msg: string | null) => void,
  ): number | '' | null {
    const trimmed = raw.trim();
    if (trimmed === '') {
      setError(null);
      return ''; // signals "clear stored value"
    }
    const n = parseFloat(trimmed);
    if (isNaN(n) || n < min || n > max) {
      setError(`${label} 유효 범위: ${min}–${max}`);
      return null; // invalid
    }
    setError(null);
    return n;
  }

  function saveEdit() {
    if (!patient) return;

    // R167: validate weight + eGFR before attempting store update
    const weightVal = validateNumericField(editWeightKg, 0.1, 300, '체중 (kg)', setWeightError);
    const eGFRVal = validateNumericField(editEGFR, 0, 200, 'eGFR (ml/min/1.73㎡)', setEGFRError);
    if (weightVal === null || eGFRVal === null) return; // validation failed

    // Empty-string fields: 기존 값 유지 (store action 의 no-op 분기)
    // R157: editRoom 은 빈 문자열을 명시적으로 전달 → store 가 undefined 로 변환 → auto-derive
    const ok = updatePatient(patient.id, {
      alias: editAlias.trim() || undefined,
      diagnosis: editDiagnosis.trim() || undefined,
      displayStatus: editDisplayStatus,
      room: editRoom, // 빈 문자열 그대로 보내 store action 에서 undefined 처리
      // R167: '' means clear, number means set, undefined means no-op
      weightKg: weightVal === '' ? '' : weightVal,
      eGFR: eGFRVal === '' ? '' : eGFRVal,
    });
    if (!ok) {
      // PHI 거부 또는 비어있음 — banner 표시
      const failed = !isPhiSafeAlias(editAlias) ? editAlias : editDiagnosis;
      setEditPhiWarning(phiRejectionReason(failed) ?? '입력에 PHI 가 포함되어 있습니다.');
      return;
    }
    setEditOpen(false);
  }

  const handleEndSession = useCallback(() => {
    if (!session) return;
    endSession(session.id);
    router.replace({
      pathname: '/rounds/end',
      params: { sessionId: session.id },
    });
  }, [session, endSession, router]);

  if (!patient || !session) {
    return (
      <SafeAreaView edges={['top']} className="flex-1 bg-bg-primary dark:bg-bg-d-primary items-center justify-center">
        <Text className="text-fg-secondary dark:text-fg-d-secondary">환자 정보를 찾을 수 없습니다.</Text>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="뒤로"
          className="mt-4 px-5 py-3 bg-accent-500 rounded-xl active:bg-accent-600"
        >
          <Text className="text-white font-bold">돌아가기</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const isDone = patient.status === 'done';
  const navLabel =
    allPatients.length > 0
      ? `환자 ${currentIndex + 1}/${allPatients.length}`
      : '';

  return (
    <SafeAreaView edges={['top', 'left', 'right']} className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      {/* Session header */}
      <RoundsSessionHeader
        session={session}
        totalPatients={allPatients.length}
        donePatients={allPatients.filter((p) => p.status === 'done').length}
        onEndSession={handleEndSession}
        onBack={() => router.back()}
      />

      {/* Patient nav bar — mono font on position label (numeric context) */}
      <View className="flex-row items-center px-4 py-2 bg-bg-secondary dark:bg-bg-d-secondary border-b border-token-border dark:border-bg-d-tertiary">
        <Pressable
          onPress={goToPrev}
          disabled={currentIndex <= 0}
          accessibilityRole="button"
          accessibilityLabel="이전 환자"
          className="p-2 -ml-2 active:opacity-60 disabled:opacity-30"
        >
          <ChevronLeft size={20} color="#4B5563" strokeWidth={2.5} />
        </Pressable>

        <Text
          className="flex-1 text-center text-sm text-fg-secondary dark:text-fg-d-secondary"
          style={{ fontFamily: Fonts.monoSemiBold }}
        >
          {navLabel}
        </Text>

        {/* Round 154 — 환자 정보 수정 버튼 */}
        <Pressable
          onPress={openEditSheet}
          accessibilityRole="button"
          accessibilityLabel="환자 정보 수정"
          className="p-2 active:opacity-60"
        >
          <Pencil size={18} color="#4B5563" strokeWidth={2.2} />
        </Pressable>

        {/* Done toggle */}
        <Pressable
          onPress={toggleDone}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: isDone }}
          accessibilityLabel={isDone ? '완료 취소' : '완료 표시'}
          className="flex-row items-center active:opacity-60 mr-2"
        >
          {isDone ? (
            <CheckCircle2 size={22} color="#10B981" strokeWidth={2} />
          ) : (
            <Circle size={22} color="#9CA3AF" strokeWidth={1.8} />
          )}
          <Text className={`ml-1.5 text-sm font-semibold ${isDone ? 'text-emerald-600 dark:text-emerald-400' : 'text-fg-tertiary dark:text-fg-d-tertiary'}`}>
            {isDone ? '완료됨' : '완료'}
          </Text>
        </Pressable>

        <Pressable
          onPress={goToNext}
          disabled={currentIndex >= allPatients.length - 1}
          accessibilityRole="button"
          accessibilityLabel="다음 환자"
          className="p-2 -mr-2 active:opacity-60 disabled:opacity-30"
        >
          <ChevronRight size={20} color="#4B5563" strokeWidth={2.5} />
        </Pressable>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
        keyboardVerticalOffset={0}
      >
        <ScrollView
          contentContainerClassName="pb-20"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Patient card header */}
          <PatientCard patient={patient} variant="detail" />

          {/* Vitals strip — 5-column (BP · HR · RR · T · SpO₂)
              Matches design handoff: RoundsScreen.jsx PatientDetailScreen lines 120-133.
              Informational only — clinician enters from chart. No clinical logic derived. */}
          <View
            style={{
              marginHorizontal: 16,
              marginTop: 12,
              backgroundColor: '#fff',
              borderRadius: 14,
              padding: 12,
              flexDirection: 'row',
              gap: 4,
              shadowColor: 'rgba(15,25,40,1)',
              shadowOpacity: 0.04,
              shadowRadius: 3,
              shadowOffset: { width: 0, height: 1 },
              elevation: 1,
            }}
            accessibilityLabel="활력징후 요약"
          >
            {([
              { label: 'BP',   value: patient.vitals?.bp    ?? '—',   unit: '' },
              { label: 'HR',   value: patient.vitals?.hr != null ? String(patient.vitals.hr)    : '—', unit: '' },
              { label: 'RR',   value: patient.vitals?.rr != null ? String(patient.vitals.rr)    : '—', unit: '' },
              { label: 'T',    value: patient.vitals?.t  != null ? `${patient.vitals.t}°`       : '—', unit: '' },
              { label: 'SpO₂', value: patient.vitals?.spo2 != null ? `${patient.vitals.spo2}%`  : '—', unit: '' },
            ] as { label: string; value: string; unit: string }[]).map((v) => (
              <View key={v.label} style={{ flex: 1, alignItems: 'center' }}
                accessibilityLabel={`${v.label}: ${v.value}`}
              >
                <Text
                  style={{
                    fontFamily: Fonts.displayExtraBold,
                    fontSize: 10,
                    color: '#8B95A1',
                    letterSpacing: 0.6,
                  }}
                >
                  {v.label}
                </Text>
                <Text
                  style={{
                    fontFamily: Fonts.monoSemiBold,
                    fontSize: 14,
                    color: '#191F28',
                    fontVariant: ['tabular-nums'],
                    marginTop: 2,
                  }}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                >
                  {v.value}
                </Text>
              </View>
            ))}
          </View>

          {/* Round 167 — 체중 / eGFR 보조 행 (값이 있을 때만 표시) */}
          {(patient.weightKg != null || patient.eGFR != null) ? (
            <View
              style={{
                marginHorizontal: 16,
                marginTop: 6,
                backgroundColor: '#F0FDF4',
                borderRadius: 10,
                paddingHorizontal: 14,
                paddingVertical: 8,
                flexDirection: 'row',
                gap: 16,
              }}
              accessibilityLabel="체중 및 신기능 정보"
            >
              {patient.weightKg != null ? (
                <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 3 }}>
                  <Text
                    style={{
                      fontFamily: Fonts.displayExtraBold,
                      fontSize: 10,
                      color: '#6B7280',
                      letterSpacing: 0.5,
                    }}
                  >
                    체중
                  </Text>
                  <Text
                    style={{
                      fontFamily: Fonts.monoSemiBold,
                      fontSize: 13,
                      color: '#191F28',
                    }}
                    accessibilityLabel={`체중 ${patient.weightKg} kg`}
                  >
                    {patient.weightKg} kg
                  </Text>
                </View>
              ) : null}
              {patient.eGFR != null ? (
                <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 3 }}>
                  <Text
                    style={{
                      fontFamily: Fonts.displayExtraBold,
                      fontSize: 10,
                      color: '#6B7280',
                      letterSpacing: 0.5,
                    }}
                  >
                    eGFR
                  </Text>
                  <Text
                    style={{
                      fontFamily: Fonts.monoSemiBold,
                      fontSize: 13,
                      color: '#191F28',
                    }}
                    accessibilityLabel={`eGFR ${patient.eGFR} ml/min/1.73㎡`}
                  >
                    {patient.eGFR} ml/min
                  </Text>
                </View>
              ) : null}
            </View>
          ) : null}

          {/* Vitals disclaimer — not for clinical decision making */}
          <Text
            style={{
              fontFamily: Fonts.sansMedium,
              fontSize: 10,
              color: '#9CA3AF',
              textAlign: 'center',
              marginTop: 4,
              marginBottom: 4,
            }}
          >
            활력징후는 참고용 — 직접 확인 필요
          </Text>

          {/* Round 183 — Feature 1: PatientQuickFlags inline strip
              Tap any active flag to toggle (instant). Long-press or tap "주의 항목" header → edit sheet. */}
          <View style={{ paddingHorizontal: 16, paddingTop: 4 }}>
            <Pressable
              onPress={() => setFlagsSheetOpen(true)}
              onLongPress={() => setFlagsSheetOpen(true)}
              accessibilityRole="button"
              accessibilityLabel="주의 항목 편집 시트 열기"
              style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}
            >
              <Text
                style={{
                  fontFamily: Fonts.sansSemiBold,
                  fontSize: 11,
                  color: '#6B7280',
                  letterSpacing: 0.4,
                }}
              >
                주의 항목 · 탭하여 편집
              </Text>
            </Pressable>
            <PatientQuickFlags
              flags={patient.flags}
              onToggleFlag={(flag) => togglePatientFlag(patient.id, flag)}
            />
          </View>

          {/* Divider */}
          <View className="h-px bg-token-border dark:bg-bg-d-tertiary" />

          {/* Checklist (grid layout for one-handed use) */}
          <View className="py-2">
            {patient.checklist.length > 0 ? (
              <Pressable
                onPress={() =>
                  router.push(
                    `/checklist-reader?source=rounds&id=${encodeURIComponent(
                      patient.id,
                    )}&title=${encodeURIComponent('회진 체크리스트')}` as never,
                  )
                }
                accessibilityRole="button"
                accessibilityLabel="집중 리더로 한 단계씩 보기"
                accessibilityHint="체크리스트를 한 단계씩 크게 표시합니다"
                className="flex-row items-center self-start bg-brand-50 rounded-full px-3 py-2 mb-2 active:opacity-70"
                style={{ marginHorizontal: 16 }}
              >
                <ScanLine size={14} color="#0F7575" strokeWidth={2.2} />
                <Text className="text-brand-700 text-xs font-extrabold ml-1.5">
                  집중 리더 · 한 단계씩 보기
                </Text>
              </Pressable>
            ) : null}
            <RoundsCheckList
              patientId={patient.id}
              items={patient.checklist}
              onToggle={(itemId, _checked) => {
                // 1. Local toggle (immediate — also auto-updates patient.status)
                toggleChecklistItem(patient.id, itemId);
                // 2. Background PATCH status to backend if synced.
                //    Read the post-toggle status from store (the store updates
                //    synchronously so the next microtask sees the new value).
                if (syncMode === 'network-first' && backendSessionId) {
                  const bpid = getBackendPatientId(patient.id);
                  if (bpid) {
                    // Defer to next tick so Zustand has flushed the new status.
                    void Promise.resolve().then(() => {
                      const updatedPatient = getPatient(patient.id);
                      if (updatedPatient) {
                        void updatePatientMutation.mutateAsync({
                          backendSessionId,
                          backendPatientId: bpid,
                          status: updatedPatient.status,
                        });
                      }
                    });
                  }
                }
              }}
              layout="list"
            />
          </View>

          {/* Divider */}
          <View className="h-px bg-token-border dark:bg-bg-d-tertiary" />

          {/* 캐디 카드 — 이 진단에서 자주 여는 도구 (navigation only, SaMD/F250 safe).
              Renders null when no tool matches the diagnosis. */}
          <View className="py-2">
            <CaddieCard diagnosis={patient.diagnosis} />
          </View>

          {/* Guideline lookup */}
          <View className="py-2">
            <QuickGuidelineLookup
              diagnosis={patient.diagnosis}
              patientId={patient.id}
              onSearchPress={() => router.push('/search')}
            />
          </View>

          {/* Divider */}
          <View className="h-px bg-token-border dark:bg-bg-d-tertiary" />

          {/* Round 170 — 증상 가이드라인 자동 매칭 */}
          {symptomMatches.length > 0 ? (
            <View className="py-2">
              <Pressable
                onPress={() => setSymptomGuideOpen((v) => !v)}
                accessibilityRole="button"
                accessibilityLabel={
                  symptomGuideOpen
                    ? '관련 가이드라인 닫기'
                    : `관련 가이드라인 ${symptomMatches.length}건 — 놓치기 쉬운 항목 포함`
                }
                accessibilityState={{ expanded: symptomGuideOpen }}
                className="mx-4 flex-row items-center justify-between bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 active:opacity-70"
              >
                <View className="flex-row items-center gap-2">
                  <Text
                    style={{
                      fontFamily: Fonts.displayExtraBold,
                      fontSize: 16,
                    }}
                  >
                    🗂
                  </Text>
                  <View>
                    <Text
                      style={{
                        fontFamily: Fonts.sansSemiBold,
                        fontSize: 14,
                        color: '#92400E',
                      }}
                    >
                      관련 가이드라인 참고
                    </Text>
                    <Text
                      style={{
                        fontFamily: Fonts.sansRegular,
                        fontSize: 11,
                        color: '#B45309',
                        marginTop: 1,
                      }}
                    >
                      {symptomMatches[0].symptomKo} 등 {symptomMatches.length}건 — 확인 항목 포함
                    </Text>
                  </View>
                </View>
                <Text
                  style={{
                    fontFamily: Fonts.sansSemiBold,
                    fontSize: 13,
                    color: '#92400E',
                  }}
                >
                  {symptomGuideOpen ? '닫기' : '보기'}
                </Text>
              </Pressable>

              {symptomGuideOpen ? (
                <View className="mt-2">
                  {symptomMatches.map((entry) => (
                    <SymptomGuidelineCard
                      key={entry.id}
                      symptom={entry}
                      onScorePress={(scoreId) => {
                        setScorePanelOption(scoreId);
                        setScorePanelOpen(true);
                      }}
                      onGuidelinePress={() => router.push('/search')}
                    />
                  ))}
                </View>
              ) : null}
            </View>
          ) : null}

          {/* Divider */}
          <View className="h-px bg-token-border dark:bg-bg-d-tertiary" />

          {/* Round 167 Track C — 약물 dose 참고 진입점 */}
          <View className="px-4 py-3">
            <Eyebrow>약물 dose 참고</Eyebrow>
            <Pressable
              onPress={() => setDosePanelOpen(true)}
              accessibilityRole="button"
              accessibilityLabel="약물 dose 참고 정보 열기"
              className="mt-2 flex-row items-center gap-2 bg-bg-secondary dark:bg-bg-d-secondary border border-token-border dark:border-bg-d-tertiary rounded-2xl px-4 py-3 active:opacity-70"
            >
              <Text
                style={{
                  fontFamily: Fonts.displayExtraBold,
                  fontSize: 18,
                }}
              >
                💊
              </Text>
              <View className="flex-1">
                <Text
                  style={{
                    fontFamily: Fonts.sansSemiBold,
                    fontSize: 14,
                    color: '#191F28',
                  }}
                >
                  약물 dose 참고
                </Text>
                {patient.weightKg != null || patient.eGFR != null ? (
                  <Text
                    style={{
                      fontFamily: Fonts.monoRegular,
                      fontSize: 11,
                      color: '#6B7280',
                      marginTop: 1,
                      fontVariant: ['tabular-nums'],
                    }}
                  >
                    {patient.weightKg != null ? `체중 ${patient.weightKg} kg` : ''}
                    {patient.weightKg != null && patient.eGFR != null ? ' · ' : ''}
                    {patient.eGFR != null ? `eGFR ${patient.eGFR}` : ''}
                  </Text>
                ) : (
                  <Text
                    style={{
                      fontFamily: Fonts.sansRegular,
                      fontSize: 11,
                      color: '#9CA3AF',
                      marginTop: 1,
                    }}
                  >
                    체중·eGFR 미입력 — 기준 범위 출력
                  </Text>
                )}
              </View>
              <Text
                style={{
                  fontFamily: Fonts.sansSemiBold,
                  fontSize: 13,
                  color: '#084848',
                }}
              >
                열기 →
              </Text>
            </Pressable>
          </View>

          {/* Divider */}
          <View className="h-px bg-token-border dark:bg-bg-d-tertiary" />

          {/* Memo section */}
          <View className="pt-3 pb-2">
            {/* PHI static reminder */}
            <PhiWarningBanner variant="static" />

            {/* PHI warning on input */}
            {phiWarning ? (
              <PhiWarningBanner
                variant="warning"
                reason={phiWarning}
                onDismiss={() => setPhiWarning(null)}
              />
            ) : null}

            {/* Existing notes */}
            {patient.notes.length > 0 ? (
              <View className="px-4 mb-3">
                <Eyebrow>메모 {patient.notes.length}건</Eyebrow>
                {patient.notes.map((note) => (
                  <View
                    key={note.id}
                    className="flex-row mb-2"
                  >
                    <Text className="text-xs text-fg-tertiary dark:text-fg-d-tertiary w-14 shrink-0">
                      {new Date(note.createdAt).toLocaleTimeString('ko-KR', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </Text>
                    <Text className="text-sm text-fg-primary dark:text-fg-d-primary flex-1 leading-5">
                      {note.content}
                    </Text>
                  </View>
                ))}
              </View>
            ) : null}

            {/* Memo input */}
            <View className="px-4 mb-2">
              <View className="flex-row items-center mb-2">
                <View className="flex-1">
                  <Eyebrow>메모</Eyebrow>
                </View>
                <VoiceMemo patientId={patient.id} disabled />
              </View>
              <TextInput
                value={memoText}
                onChangeText={handleMemoChange}
                placeholder="오늘 소견 입력… (이름·주민번호 입력 금지)"
                placeholderTextColor={fg.tertiary}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
                accessibilityLabel="메모 입력 — 개인정보 입력 금지"
                className="bg-token-surface-elevated dark:bg-bg-d-secondary border border-token-border dark:border-bg-d-tertiary rounded-xl px-4 py-3 text-base text-fg-primary dark:text-fg-d-primary min-h-[80px]"
              />
              {memoText.trim() ? (
                <Pressable
                  onPress={handleSaveMemo}
                  accessibilityRole="button"
                  accessibilityLabel="메모 저장"
                  className="mt-2 py-2.5 bg-accent-500 active:bg-accent-600 rounded-xl items-center"
                >
                  <Text className="text-white font-bold text-sm">
                    {memoSaved ? '저장됨' : '저장'}
                  </Text>
                </Pressable>
              ) : null}
            </View>

            {/* Phrase chips */}
            <PhraseChips onPhraseSelect={handlePhraseSelect} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <DisclaimerFooter lang={lang} />

      {/* Round 167 Track C — 약물 dose 참고 panel */}
      <DosePanel
        visible={dosePanelOpen}
        weightKg={patient.weightKg}
        eGFR={patient.eGFR}
        departmentFilter={patient.department ?? undefined}
        onClose={() => setDosePanelOpen(false)}
        onRequestPatientEdit={() => {
          setDosePanelOpen(false);
          openEditSheet();
        }}
      />

      {/* Round 165 — 점수 참고 panel (edit modal 내 chip 옆 아이콘 진입) */}
      <ScorePanel
        visible={scorePanelOpen}
        presetOption={scorePanelOption}
        presetId={roundsPreset as import('@/data/displayStatusPresets').DisplayStatusPresetId}
        onClose={() => setScorePanelOpen(false)}
      />

      {/* Round 154 — 환자 정보 수정 sheet */}
      <Modal
        visible={editOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setEditOpen(false)}
      >
        <View className="flex-1 justify-end bg-black/40">
          <View className="bg-bg-primary dark:bg-bg-d-primary rounded-t-3xl px-5 pt-5 pb-8">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-fg-primary dark:text-fg-d-primary text-lg font-extrabold">
                환자 정보 수정
              </Text>
              <Pressable
                onPress={() => setEditOpen(false)}
                accessibilityRole="button"
                accessibilityLabel="닫기"
                className="p-2 active:opacity-60"
              >
                <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm">닫기</Text>
              </Pressable>
            </View>

            {editPhiWarning ? (
              <View className="mb-3">
                <PhiWarningBanner variant="warning" reason={editPhiWarning} onDismiss={() => setEditPhiWarning(null)} />
              </View>
            ) : null}

            {/* Round 157 — per-patient 호실 (비워두면 자동 할당) */}
            <View className="mb-3">
              <Eyebrow>호실</Eyebrow>
              <View className="flex-row items-center mt-1.5 bg-token-surface-elevated dark:bg-bg-d-secondary rounded-2xl border border-token-border dark:border-bg-d-tertiary px-4 py-3">
                <TextInput
                  value={editRoom}
                  onChangeText={(v) => setEditRoom(v.replace(/[^0-9]/g, ''))}
                  keyboardType="number-pad"
                  placeholder="비워두면 자동 할당"
                  placeholderTextColor={fg.tertiary}
                  maxLength={4}
                  className="flex-1 text-sm text-fg-primary dark:text-fg-d-primary"
                  accessibilityLabel="환자 호실 번호"
                />
                <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm ml-2">호</Text>
              </View>
            </View>

            <View className="mb-3">
              <Eyebrow>익명 라벨</Eyebrow>
              <TextInput
                value={editAlias}
                onChangeText={(v) => {
                  setEditAlias(v);
                  setEditPhiWarning(null);
                }}
                placeholder="예: M/61, 흉통"
                placeholderTextColor={fg.tertiary}
                className="mt-1.5 bg-token-surface-elevated dark:bg-bg-d-secondary rounded-2xl border border-token-border dark:border-bg-d-tertiary px-4 py-3 text-sm text-fg-primary dark:text-fg-d-primary"
                accessibilityLabel="환자 익명 라벨"
              />
            </View>

            <View className="mb-3">
              <Eyebrow>진단</Eyebrow>
              <TextInput
                value={editDiagnosis}
                onChangeText={(v) => {
                  setEditDiagnosis(v);
                  setEditPhiWarning(null);
                }}
                placeholder="예: 폐렴 / 심부전"
                placeholderTextColor={fg.tertiary}
                className="mt-1.5 bg-token-surface-elevated dark:bg-bg-d-secondary rounded-2xl border border-token-border dark:border-bg-d-tertiary px-4 py-3 text-sm text-fg-primary dark:text-fg-d-primary"
                accessibilityLabel="환자 진단"
              />
            </View>

            {/* Round 160 — 분류 chip picker: preset-driven options */}
            {/* Round 165 — chip 옆 점수 아이콘 버튼 추가 */}
            <View className="mb-5">
              <Eyebrow>분류</Eyebrow>
              <View className="flex-row flex-wrap gap-2 mt-1.5">
                {activePreset.options.map((opt) => {
                  const active = editDisplayStatus === opt;
                  const hasMappedScores =
                    (activePreset.scoresByOption?.[opt]?.length ?? 0) > 0;
                  return (
                    <View
                      key={opt}
                      style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
                    >
                      <Pressable
                        onPress={() => setEditDisplayStatus(opt)}
                        accessibilityRole="button"
                        accessibilityLabel={`${opt} 분류`}
                        accessibilityState={{ selected: active }}
                        className={`px-4 py-2 rounded-full border ${
                          active
                            ? 'bg-accent-500 border-accent-500'
                            : 'bg-bg-secondary dark:bg-bg-d-secondary border-token-border dark:border-bg-d-tertiary'
                        }`}
                      >
                        <Text
                          className={`text-sm font-bold ${
                            active ? 'text-white' : 'text-fg-secondary dark:text-fg-d-secondary'
                          }`}
                        >
                          {opt}
                        </Text>
                      </Pressable>
                      {/* R165: 매핑된 점수가 있는 옵션에만 아이콘 표시 */}
                      {hasMappedScores ? (
                        <Pressable
                          onPress={() => {
                            setScorePanelOption(opt);
                            setScorePanelOpen(true);
                          }}
                          accessibilityRole="button"
                          accessibilityLabel={`${opt} 점수 참고 정보`}
                          style={{
                            width: 26,
                            height: 26,
                            borderRadius: 13,
                            backgroundColor: '#EEF2FF',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <Text
                            style={{
                              fontFamily: Fonts.monoSemiBold,
                              fontSize: 11,
                              color: '#4338CA',
                            }}
                          >
                            점
                          </Text>
                        </Pressable>
                      ) : null}
                    </View>
                  );
                })}
              </View>
            </View>

            {/* Round 167 — 체중 + eGFR 입력 */}
            <View className="mb-3">
              <Eyebrow>체중 (kg)</Eyebrow>
              <TextInput
                value={editWeightKg}
                onChangeText={(v) => {
                  setEditWeightKg(v);
                  setWeightError(null);
                }}
                keyboardType="decimal-pad"
                placeholder="예: 68.5 (0.1–300)"
                placeholderTextColor={fg.tertiary}
                className="mt-1.5 bg-token-surface-elevated dark:bg-bg-d-secondary rounded-2xl border border-token-border dark:border-bg-d-tertiary px-4 py-3 text-sm text-fg-primary dark:text-fg-d-primary"
                accessibilityLabel="환자 체중 (킬로그램)"
              />
              {weightError ? (
                <Text style={{ color: '#E11D48', fontSize: 11, marginTop: 4, marginLeft: 4 }}>
                  {weightError}
                </Text>
              ) : null}
            </View>

            <View className="mb-4">
              <Eyebrow>eGFR (ml/min/1.73㎡)</Eyebrow>
              <TextInput
                value={editEGFR}
                onChangeText={(v) => {
                  setEditEGFR(v);
                  setEGFRError(null);
                }}
                keyboardType="decimal-pad"
                placeholder="예: 45 (0–200)"
                placeholderTextColor={fg.tertiary}
                className="mt-1.5 bg-token-surface-elevated dark:bg-bg-d-secondary rounded-2xl border border-token-border dark:border-bg-d-tertiary px-4 py-3 text-sm text-fg-primary dark:text-fg-d-primary"
                accessibilityLabel="환자 사구체 여과율 (eGFR)"
              />
              {eGFRError ? (
                <Text style={{ color: '#E11D48', fontSize: 11, marginTop: 4, marginLeft: 4 }}>
                  {eGFRError}
                </Text>
              ) : null}
            </View>

            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mb-4 leading-4">
              PHI(이름·주민번호·차트번호) 입력 금지. 익명 라벨만 사용하세요.
            </Text>

            <Pressable
              onPress={saveEdit}
              disabled={weightError !== null || eGFRError !== null}
              accessibilityRole="button"
              accessibilityLabel="환자 정보 저장"
              accessibilityState={{ disabled: weightError !== null || eGFRError !== null }}
              className="bg-accent-500 active:bg-accent-600 rounded-2xl items-center justify-center"
              style={{
                height: 52,
                opacity: weightError !== null || eGFRError !== null ? 0.4 : 1,
              }}
            >
              <Text className="text-white font-extrabold text-base">저장</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Round 183 — Feature 1: PatientQuickFlags edit sheet (modal). */}
      <PatientQuickFlagsSheet
        visible={flagsSheetOpen}
        patient={patient}
        onToggleFlag={(flag) => togglePatientFlag(patient.id, flag)}
        onClose={() => setFlagsSheetOpen(false)}
      />
    </SafeAreaView>
  );
}
