/**
 * Round 114 — Screen 02: 회진 세션 시작 화면
 *
 * Route: /rounds/start
 *
 * Flow:
 *   1. Show today's date + current role + department
 *   2. Option to re-use yesterday's patients (alias + diagnosis only, no notes)
 *   3. Add patient via alias input → validates PHI → appends to list
 *   4. "바로 시작" → creates session → navigates to /rounds/index
 *
 * States: default, yesterday-reuse, input-active, loading, error.
 *
 * F120: DisclaimerFooter mounted.
 * F250: No action verbs in button labels / placeholders.
 * PHI guard: isPhiSafeAlias + PhiWarningBanner on reject.
 */

import { useRouter } from 'expo-router';
import { ChevronLeft, Plus, X } from 'lucide-react-native';
import { useCallback, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { isPhiSafeAlias, phiRejectionReason } from '@/features/rounds/aliasGuard';
import { useRoundsStore } from '@/features/rounds/store';
import { useAuthStore } from '@/stores/auth';
import { useSettingsStore } from '@/stores/settings';
import type { DepartmentCode } from '@/data/departmentPresets';
import type { RoleMode } from '@/features/rounds/types';
import { PhiWarningBanner } from '@/ui/organisms/PhiWarningBanner';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';

// ---------------------------------------------------------------------------
// Quick-pick diagnoses for IM/internal medicine default
// ---------------------------------------------------------------------------

const QUICK_DIAGNOSES = ['폐렴', '심부전', 'CKD', '당뇨병', 'Stroke', '패혈증', 'AKI'];

// ---------------------------------------------------------------------------
// Screen
// ---------------------------------------------------------------------------

export default function RoundsStartScreen() {
  const router = useRouter();
  const lang = useSettingsStore((s) => s.lang);
  const user = useAuthStore((s) => s.user);

  const startSession = useRoundsStore((s) => s.startSession);
  const addPatient = useRoundsStore((s) => s.addPatient);

  const roleMode = (user?.segment ?? 'intern') as RoleMode;
  const departmentCode = (user?.department ?? null) as DepartmentCode | null;

  // Local state for adding patients before creating the session
  const [pendingPatients, setPendingPatients] = useState<{ alias: string; diagnosis: string }[]>([]);
  const [aliasInput, setAliasInput] = useState('');
  const [diagnosisInput, setDiagnosisInput] = useState('');
  const [phiWarning, setPhiWarning] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);

  const aliasRef = useRef<TextInput>(null);
  const diagRef = useRef<TextInput>(null);

  // Live PHI check on alias input
  function handleAliasChange(text: string) {
    setAliasInput(text);
    if (text.length > 2 && !isPhiSafeAlias(text)) {
      setPhiWarning(phiRejectionReason(text));
    } else {
      setPhiWarning(null);
    }
  }

  function addPending() {
    const alias = aliasInput.trim();
    if (!alias) {
      diagRef.current?.focus();
      return;
    }
    if (!isPhiSafeAlias(alias)) {
      setPhiWarning(phiRejectionReason(alias));
      return;
    }
    setPendingPatients((prev) => [
      ...prev,
      { alias, diagnosis: diagnosisInput.trim() || '진단 미설정' },
    ]);
    setAliasInput('');
    setDiagnosisInput('');
    setPhiWarning(null);
    aliasRef.current?.focus();
  }

  function removePending(idx: number) {
    setPendingPatients((prev) => prev.filter((_, i) => i !== idx));
  }

  const handleStart = useCallback(() => {
    setStarting(true);
    const sessionId = startSession({ departmentCode, roleMode });
    // Add pending patients to the newly created session
    for (const p of pendingPatients) {
      addPatient(sessionId, p.alias, p.diagnosis);
    }
    router.replace({
      pathname: '/rounds/index',
      params: { sessionId },
    } as never);
  }, [startSession, addPatient, pendingPatients, departmentCode, roleMode, router]);

  const today = new Date().toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'short',
  });

  return (
    <SafeAreaView edges={['top', 'left', 'right']} className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        {/* Navigation bar */}
        <View className="flex-row items-center px-4 py-3">
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="뒤로"
            className="p-2 -ml-2 active:opacity-60"
          >
            <ChevronLeft size={24} color="#374151" strokeWidth={2.5} />
          </Pressable>
          <Text className="flex-1 text-center text-base font-bold text-fg-primary dark:text-fg-d-primary">
            회진 시작
          </Text>
          <View className="w-10" />
        </View>

        <ScrollView
          contentContainerClassName="pb-32"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Date + context header */}
          <View className="px-5 pt-2 pb-4">
            <Text className="text-2xl font-extrabold text-fg-primary dark:text-fg-d-primary tracking-tight">
              {today}
            </Text>
            <Text className="text-sm text-fg-secondary dark:text-fg-d-secondary mt-1">
              {departmentCode?.toUpperCase() ?? '미설정'} · {roleMode}
            </Text>
          </View>

          {/* PHI static reminder */}
          <PhiWarningBanner variant="static" />

          {/* PHI dynamic warning */}
          {phiWarning ? (
            <PhiWarningBanner
              variant="warning"
              reason={phiWarning}
              onDismiss={() => setPhiWarning(null)}
            />
          ) : null}

          {/* Patient input area */}
          <View className="mx-4 bg-token-surface-elevated dark:bg-bg-d-secondary rounded-2xl px-4 py-4 mb-4 border border-token-border dark:border-bg-d-tertiary">
            <Text className="text-sm font-semibold text-fg-secondary dark:text-fg-d-secondary mb-3">
              환자 추가 (선택)
            </Text>

            {/* Alias input */}
            <View className="mb-2">
              <Text className="text-xs text-fg-tertiary dark:text-fg-d-tertiary mb-1">
                침대 번호 · 별칭 (이름 입력 금지)
              </Text>
              <TextInput
                ref={aliasRef}
                value={aliasInput}
                onChangeText={handleAliasChange}
                placeholder="예: 침대7 ㅎ"
                placeholderTextColor="#9CA3AF"
                returnKeyType="next"
                onSubmitEditing={() => diagRef.current?.focus()}
                accessibilityLabel="환자 별칭 입력 — 침대번호와 초성만 입력하세요"
                className="bg-bg-primary dark:bg-bg-d-primary border border-token-border dark:border-bg-d-tertiary rounded-xl px-4 py-3 text-base text-fg-primary dark:text-fg-d-primary"
              />
            </View>

            {/* Diagnosis input */}
            <View className="mb-3">
              <Text className="text-xs text-fg-tertiary dark:text-fg-d-tertiary mb-1">
                진단
              </Text>
              <TextInput
                ref={diagRef}
                value={diagnosisInput}
                onChangeText={setDiagnosisInput}
                placeholder="예: 폐렴, 심부전"
                placeholderTextColor="#9CA3AF"
                returnKeyType="done"
                onSubmitEditing={addPending}
                accessibilityLabel="진단 입력"
                className="bg-bg-primary dark:bg-bg-d-primary border border-token-border dark:border-bg-d-tertiary rounded-xl px-4 py-3 text-base text-fg-primary dark:text-fg-d-primary"
              />
            </View>

            {/* Quick diagnosis chips */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3">
              <View className="flex-row gap-x-2">
                {QUICK_DIAGNOSES.map((dx) => (
                  <Pressable
                    key={dx}
                    onPress={() => setDiagnosisInput(dx)}
                    accessibilityRole="button"
                    accessibilityLabel={`진단 ${dx} 선택`}
                    className="px-3 py-1.5 bg-bg-primary dark:bg-bg-d-primary border border-token-border dark:border-bg-d-tertiary rounded-full active:bg-emerald-50 dark:active:bg-emerald-900/20"
                  >
                    <Text className="text-sm text-fg-secondary dark:text-fg-d-secondary">
                      {dx}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>

            {/* Add button */}
            <Pressable
              onPress={addPending}
              disabled={!aliasInput.trim()}
              accessibilityRole="button"
              accessibilityLabel="환자 목록에 추가"
              className="flex-row items-center justify-center py-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl active:bg-emerald-100 dark:active:bg-emerald-900/40 disabled:opacity-40"
            >
              <Plus size={18} color="#059669" strokeWidth={2.5} />
              <Text className="ml-1.5 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                목록에 추가
              </Text>
            </Pressable>
          </View>

          {/* Pending patient list */}
          {pendingPatients.length > 0 ? (
            <View className="mx-4 mb-4">
              <Text className="text-sm font-semibold text-fg-secondary dark:text-fg-d-secondary mb-2 px-1">
                추가된 환자 ({pendingPatients.length}명)
              </Text>
              <View className="bg-token-surface-elevated dark:bg-bg-d-secondary rounded-2xl border border-token-border dark:border-bg-d-tertiary overflow-hidden">
                {pendingPatients.map((p, idx) => (
                  <View
                    key={idx}
                    className="flex-row items-center px-4 py-3 border-b border-token-border dark:border-bg-d-tertiary last:border-0"
                  >
                    <View className="flex-1">
                      <Text className="text-sm font-semibold text-fg-primary dark:text-fg-d-primary">
                        {p.alias}
                      </Text>
                      <Text className="text-xs text-fg-secondary dark:text-fg-d-secondary mt-0.5">
                        {p.diagnosis}
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => removePending(idx)}
                      accessibilityRole="button"
                      accessibilityLabel={`${p.alias} 삭제`}
                      className="p-2 active:opacity-60"
                    >
                      <X size={16} color="#9CA3AF" strokeWidth={2} />
                    </Pressable>
                  </View>
                ))}
              </View>
            </View>
          ) : null}
        </ScrollView>

        {/*
          Bottom CTA — Round 120 fix:
          - Removed border-t (was creating visual line stack with DisclaimerFooter)
          - Removed direct bg-emerald-500 utility → bg-accent-500 (design token)
          - Bottom padding accounts for DisclaimerFooter height (≈48px) + safe area
        */}
        <View
          className="absolute left-0 right-0 px-4 pt-4 bg-bg-primary dark:bg-bg-d-primary"
          style={{ bottom: 56 }}
        >
          <Pressable
            onPress={handleStart}
            disabled={starting}
            accessibilityRole="button"
            accessibilityLabel={`바로 시작${pendingPatients.length > 0 ? `, 환자 ${pendingPatients.length}명 포함` : ''}`}
            style={{ height: 56 }}
            className="bg-accent-500 active:bg-accent-600 disabled:opacity-60 rounded-2xl items-center justify-center shadow-md"
          >
            <Text className="text-white font-extrabold text-lg">
              {starting ? '시작 중…' : pendingPatients.length > 0 ? `회진 시작 (${pendingPatients.length}명)` : '바로 시작'}
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      <DisclaimerFooter lang={lang} />
    </SafeAreaView>
  );
}
