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
import { SafeAreaView } from 'react-native-safe-area-context';

import { Fonts } from '@/constants/theme';
import { isPhiSafeAlias, phiRejectionReason } from '@/features/rounds/aliasGuard';
import { useRoundsStore } from '@/features/rounds/store';
import { useSettingsStore } from '@/stores/settings';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { PatientCard } from '@/ui/molecules/PatientCard';
import { QuickGuidelineLookup } from '@/ui/molecules/QuickGuidelineLookup';
import { RoundsCheckList } from '@/ui/molecules/RoundsCheckList';
import { PhraseChips } from '@/ui/molecules/PhraseChips';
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

  const getPatient = useRoundsStore((s) => s.getPatient);
  const getSession = useRoundsStore((s) => s.getSession);
  const getActiveSession = useRoundsStore((s) => s.getActiveSession);
  const getPatientsForSession = useRoundsStore((s) => s.getPatientsForSession);
  const toggleChecklistItem = useRoundsStore((s) => s.toggleChecklistItem);
  const addNote = useRoundsStore((s) => s.addNote);
  const updatePatientStatus = useRoundsStore((s) => s.updatePatientStatus);
  const endSession = useRoundsStore((s) => s.endSession);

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
              addNote(patient.id, memoText.trim(), 'text');
              setMemoText('');
              setMemoSaved(true);
            },
          },
        ],
      );
      return;
    }
    addNote(patient.id, memoText.trim(), 'text');
    setMemoText('');
    setMemoSaved(true);
  }

  // Navigation: prev / next patient
  function goToPrev() {
    if (currentIndex > 0) {
      const prev = allPatients[currentIndex - 1];
      router.replace({
        pathname: '/rounds/patient/[id]',
        params: { id: prev.id, sessionId: session?.id ?? '' },
      } as never);
    }
  }

  function goToNext() {
    if (currentIndex < allPatients.length - 1) {
      const next = allPatients[currentIndex + 1];
      router.replace({
        pathname: '/rounds/patient/[id]',
        params: { id: next.id, sessionId: session?.id ?? '' },
      } as never);
    }
  }

  // Mark patient as done
  function toggleDone() {
    if (!patient) return;
    updatePatientStatus(
      patient.id,
      patient.status === 'done' ? 'active' : 'done',
    );
  }

  const handleEndSession = useCallback(() => {
    if (!session) return;
    endSession(session.id);
    router.replace({
      pathname: '/rounds/end',
      params: { sessionId: session.id },
    } as never);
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

          {/* Divider */}
          <View className="h-px bg-token-border dark:bg-bg-d-tertiary" />

          {/* Checklist (grid layout for one-handed use) */}
          <View className="py-2">
            <RoundsCheckList
              patientId={patient.id}
              items={patient.checklist}
              onToggle={(itemId, _checked) => toggleChecklistItem(patient.id, itemId)}
              layout="list"
            />
          </View>

          {/* Divider */}
          <View className="h-px bg-token-border dark:bg-bg-d-tertiary" />

          {/* Guideline lookup */}
          <View className="py-2">
            <QuickGuidelineLookup
              diagnosis={patient.diagnosis}
              patientId={patient.id}
              onSearchPress={() => router.push('/search' as never)}
            />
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
                placeholderTextColor="#9CA3AF"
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
    </SafeAreaView>
  );
}
