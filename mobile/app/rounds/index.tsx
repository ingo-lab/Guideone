/**
 * Round 114 — Screen 03: 환자 리스트 화면
 * Round 116 polish — Eyebrow section labels, accent-500 CTAs, RoundsModeBadge chip.
 *
 * Route: /rounds/index (params: sessionId)
 *
 * Shows all patients in the current session as a scrollable list.
 * Swipe actions: complete (right→left) / delete (left→right).
 * FAB: add patient.
 * Header: RoundsSessionHeader with timer + end button.
 *
 * States: loading, empty, has-patients, all-done.
 *
 * F120: DisclaimerFooter.
 * F250: No action verbs.
 */

import { useLocalSearchParams, useRouter } from 'expo-router';
import { Plus } from 'lucide-react-native';
import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { isPhiSafeAlias, phiRejectionReason } from '@/features/rounds/aliasGuard';
import { useRoundsStore } from '@/features/rounds/store';
import type { RoundsPatient } from '@/features/rounds/types';
import { useSettingsStore } from '@/stores/settings';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { PatientCard } from '@/ui/molecules/PatientCard';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { PhiWarningBanner } from '@/ui/organisms/PhiWarningBanner';
import { RoundsSessionHeader } from '@/ui/organisms/RoundsSessionHeader';

// ---------------------------------------------------------------------------
// Quick-add modal (inline)
// ---------------------------------------------------------------------------

interface QuickAddPanelProps {
  sessionId: string;
  onAdded: () => void;
  onCancel: () => void;
}

function QuickAddPanel({ sessionId, onAdded, onCancel }: QuickAddPanelProps) {
  const addPatient = useRoundsStore((s) => s.addPatient);
  const [alias, setAlias] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [phiWarning, setPhiWarning] = useState<string | null>(null);

  function handleAliasChange(text: string) {
    setAlias(text);
    if (text.length > 2 && !isPhiSafeAlias(text)) {
      setPhiWarning(phiRejectionReason(text));
    } else {
      setPhiWarning(null);
    }
  }

  function handleAdd() {
    if (!alias.trim()) return;
    if (!isPhiSafeAlias(alias.trim())) {
      setPhiWarning(phiRejectionReason(alias.trim()));
      return;
    }
    const result = addPatient(sessionId, alias.trim(), diagnosis.trim() || '진단 미설정');
    if (result === null) {
      setPhiWarning('입력에 개인정보가 포함되어 추가할 수 없습니다');
      return;
    }
    onAdded();
  }

  return (
    <View className="mx-4 mb-3 bg-token-surface-elevated dark:bg-bg-d-secondary rounded-2xl px-4 py-4 border border-emerald-300 dark:border-emerald-700 shadow-md">
      {phiWarning ? (
        <PhiWarningBanner
          variant="warning"
          reason={phiWarning}
          onDismiss={() => setPhiWarning(null)}
        />
      ) : null}
      <Text className="text-sm font-semibold text-fg-secondary dark:text-fg-d-secondary mb-2">
        환자 추가
      </Text>
      <TextInput
        value={alias}
        onChangeText={handleAliasChange}
        placeholder="침대 번호 · 별칭 (예: 침대7 ㅎ)"
        placeholderTextColor="#9CA3AF"
        autoFocus
        returnKeyType="next"
        accessibilityLabel="환자 별칭 입력"
        className="bg-bg-primary dark:bg-bg-d-primary border border-token-border dark:border-bg-d-tertiary rounded-xl px-4 py-3 text-base text-fg-primary dark:text-fg-d-primary mb-2"
      />
      <TextInput
        value={diagnosis}
        onChangeText={setDiagnosis}
        placeholder="진단 (예: 폐렴)"
        placeholderTextColor="#9CA3AF"
        returnKeyType="done"
        onSubmitEditing={handleAdd}
        accessibilityLabel="진단 입력"
        className="bg-bg-primary dark:bg-bg-d-primary border border-token-border dark:border-bg-d-tertiary rounded-xl px-4 py-3 text-base text-fg-primary dark:text-fg-d-primary mb-3"
      />
      <View className="flex-row gap-x-3">
        <Pressable
          onPress={onCancel}
          accessibilityRole="button"
          accessibilityLabel="취소"
          className="flex-1 py-3 bg-bg-secondary dark:bg-bg-d-secondary rounded-xl items-center active:opacity-70"
        >
          <Text className="text-sm font-semibold text-fg-secondary dark:text-fg-d-secondary">
            취소
          </Text>
        </Pressable>
        <Pressable
          onPress={handleAdd}
          disabled={!alias.trim()}
          accessibilityRole="button"
          accessibilityLabel="환자 추가 확인"
          className="flex-1 py-3 bg-accent-500 active:bg-accent-600 disabled:opacity-40 rounded-xl items-center"
        >
          <Text className="text-sm font-bold text-white">추가</Text>
        </Pressable>
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Screen
// ---------------------------------------------------------------------------

export default function RoundsIndexScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ sessionId?: string }>();
  const lang = useSettingsStore((s) => s.lang);

  const getActiveSession = useRoundsStore((s) => s.getActiveSession);
  const getSession = useRoundsStore((s) => s.getSession);
  const getPatientsForSession = useRoundsStore((s) => s.getPatientsForSession);
  const updatePatientStatus = useRoundsStore((s) => s.updatePatientStatus);
  const removePatient = useRoundsStore((s) => s.removePatient);
  const endSession = useRoundsStore((s) => s.endSession);

  const [showAddPanel, setShowAddPanel] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  // Resolve session: from params or active session
  const sessionId = params.sessionId ?? getActiveSession()?.id ?? null;
  const session = sessionId ? getSession(sessionId) : null;
  const patients = sessionId ? getPatientsForSession(sessionId) : [];

  useEffect(() => {
    if (!session && !params.sessionId) {
      // No active session — go home
      router.replace('/(tabs)' as never);
    }
  }, [session, params.sessionId, router]);

  const handleEndSession = useCallback(() => {
    if (!sessionId) return;
    endSession(sessionId);
    router.replace({
      pathname: '/rounds/end',
      params: { sessionId },
    } as never);
  }, [sessionId, endSession, router]);

  function handlePatientPress(patient: RoundsPatient) {
    router.push({
      pathname: '/rounds/patient/[id]',
      params: { id: patient.id, sessionId: sessionId ?? '' },
    } as never);
  }

  function handleCompletePatient(patient: RoundsPatient) {
    updatePatientStatus(patient.id, patient.status === 'done' ? 'pending' : 'done');
    setRefreshKey((k) => k + 1);
  }

  function handleDeletePatient(patient: RoundsPatient) {
    Alert.alert(
      '환자 삭제',
      `${patient.alias}을(를) 이번 세션에서 삭제하시겠습니까?`,
      [
        { text: '취소', style: 'cancel' },
        {
          text: '삭제',
          style: 'destructive',
          onPress: () => {
            if (sessionId) removePatient(sessionId, patient.id);
            setRefreshKey((k) => k + 1);
          },
        },
      ],
    );
  }

  const allDone = patients.length > 0 && patients.every((p) => p.status === 'done');

  if (!session) return null;

  return (
    <SafeAreaView edges={['top', 'left', 'right']} className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      {/* Session header */}
      <RoundsSessionHeader
        session={session}
        totalPatients={patients.length}
        onEndSession={handleEndSession}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        {/* Quick-add panel */}
        {showAddPanel ? (
          <QuickAddPanel
            sessionId={session.id}
            onAdded={() => { setShowAddPanel(false); setRefreshKey((k) => k + 1); }}
            onCancel={() => setShowAddPanel(false)}
          />
        ) : null}

        {/* Patient list */}
        {patients.length === 0 ? (
          <View className="flex-1 items-center justify-center px-8">
            <Text className="text-5xl mb-4">🏥</Text>
            <Text className="text-lg font-bold text-fg-primary dark:text-fg-d-primary text-center mb-2">
              환자를 추가하세요
            </Text>
            <Text className="text-sm text-fg-secondary dark:text-fg-d-secondary text-center">
              아래 + 버튼을 눌러 환자를 추가하거나,{'\n'}바로 회진을 시작할 수 있습니다.
            </Text>
          </View>
        ) : (
          <FlatList
            key={refreshKey}
            data={patients}
            keyExtractor={(p) => p.id}
            contentContainerClassName="pb-32"
            showsVerticalScrollIndicator={false}
            ListHeaderComponent={
              <View className="px-4 pt-4 pb-1">
                <Eyebrow>
                  환자 {patients.length}명 · {patients.filter((p) => p.status === 'done').length}명 완료
                </Eyebrow>
              </View>
            }
            renderItem={({ item }) => (
              <PatientCard
                patient={item}
                variant="list"
                onPress={() => handlePatientPress(item)}
                onSwipeComplete={() => handleCompletePatient(item)}
                onSwipeDelete={() => handleDeletePatient(item)}
              />
            )}
            ListFooterComponent={
              allDone ? (
                <View className="mx-4 mt-6 py-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl items-center border border-emerald-200 dark:border-emerald-800">
                  <Text className="text-emerald-700 dark:text-emerald-300 font-bold text-base">
                    모든 환자 완료
                  </Text>
                  <Pressable
                    onPress={handleEndSession}
                    accessibilityRole="button"
                    accessibilityLabel="회진 종료"
                    className="mt-3 px-6 py-2.5 bg-accent-500 active:bg-accent-600 rounded-xl"
                  >
                    <Text className="text-white font-bold">회진 종료</Text>
                  </Pressable>
                </View>
              ) : null
            }
          />
        )}
      </KeyboardAvoidingView>

      {/* FAB — add patient (accent-500 = action-available per design system) */}
      {!showAddPanel ? (
        <View className="absolute bottom-20 right-5">
          <Pressable
            onPress={() => setShowAddPanel(true)}
            accessibilityRole="button"
            accessibilityLabel="환자 추가"
            style={{ width: 56, height: 56 }}
            className="bg-accent-500 active:bg-accent-600 rounded-full items-center justify-center shadow-lg"
          >
            <Plus size={26} color="white" strokeWidth={2.5} />
          </Pressable>
        </View>
      ) : null}

      <DisclaimerFooter lang={lang} />
    </SafeAreaView>
  );
}
