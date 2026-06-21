/**
 * Round 116 — Screen 02: 회진 세션 시작 화면 (network-first sync wired)
 *
 * Route: /rounds/start
 *
 * Flow:
 *   1. Show today's date + current role + department
 *   2. Option to re-use yesterday's patients (alias + diagnosis only, no notes)
 *   3. Add patient via alias input → validates PHI → appends to list
 *   4. "바로 시작" → creates session locally → navigates to /rounds/index
 *      → background: POST /api/v1/rounds/sessions → attachBackendSession
 *      → for each pending patient: POST /sessions/{id}/patients → attachBackendPatient
 *
 * Network sync (Round 116):
 *   - Backend session creation is fire-and-forget (optimistic).
 *   - If network fails, flow proceeds in local-only mode — zero UX regression.
 *   - On success: store flips to 'network-first'; /rounds/index shows "동기화됨" pill.
 *
 * States: default, yesterday-reuse, input-active, loading, error.
 *
 * F120: DisclaimerFooter mounted.
 * F250: No action verbs in button labels / placeholders.
 * PHI guard: isPhiSafeAlias + PhiWarningBanner on reject.
 */

import { useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronLeft, Plus, ScanLine, X } from 'lucide-react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { fg } from '@/theme/tokens';
import { SafeAreaView } from 'react-native-safe-area-context';

import { isPhiSafeAlias, phiRejectionReason } from '@/features/rounds/aliasGuard';
import { decodeScanParams } from '@/features/rounds/scanSuggestion';
import { useRoundsStore } from '@/features/rounds/store';
import {
  useRoundsCreateSession,
  useRoundsAddPatient,
} from '@/lib/queries/useRoundsSync';
import { useAuthStore } from '@/stores/auth';
import { useSettingsStore } from '@/stores/settings';
import {
  PRESETS,
  type DisplayStatusPresetId,
} from '@/data/displayStatusPresets';
import type { DepartmentCode } from '@/data/departmentPresets';
import type { RoleMode } from '@/features/rounds/types';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { PhiWarningBanner } from '@/ui/organisms/PhiWarningBanner';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';

// ---------------------------------------------------------------------------
// Quick-pick diagnoses for IM/internal medicine default
// ---------------------------------------------------------------------------

const QUICK_DIAGNOSES = ['폐렴', '심부전', 'CKD', '당뇨병', 'Stroke', '패혈증', 'AKI'];

// ---------------------------------------------------------------------------
// Demo patients — used when EXPO_PUBLIC_DEMO_MODE=true and no patients entered
// All data is fictitious (age/sex/dx only — no real PHI)
// F250 compliant — no action verbs
// ---------------------------------------------------------------------------

const DEMO_PATIENTS: { alias: string; diagnosis: string; room?: string }[] = [
  { alias: '60대남 ㄱ', diagnosis: 'STEMI s/p PCI' },
  { alias: '70대여 ㄴ', diagnosis: 'AKI · 폐렴' },
  { alias: '50대남 ㄷ', diagnosis: 'CHF 악화' },
];

const DEMO_MODE = process.env.EXPO_PUBLIC_DEMO_MODE === 'true';

// ---------------------------------------------------------------------------
// Screen
// ---------------------------------------------------------------------------

export default function RoundsStartScreen() {
  const router = useRouter();
  const lang = useSettingsStore((s) => s.lang);
  // Round 188 — R152 "시작 호실" 사용자 설정 제거. 환자별 호실 직접 입력 (R159 path).
  // 호실 미입력 patient는 빈 호실로 표시, 순서는 입력 순서 (createdAt) 유지.
  // Round 160: 분야별 displayStatus preset.
  const roundsPreset = useSettingsStore((s) => s.roundsPreset);
  const setRoundsPreset = useSettingsStore((s) => s.setRoundsPreset);
  // Round 215 — chart-scan entry is gated by emrVisionEnabled (default false).
  const emrVisionEnabled = useSettingsStore((s) => s.emrVisionEnabled);
  const user = useAuthStore((s) => s.user);

  // Round 215 — scan handoff: /rounds/scan returns the confirmed suggestion as
  // string params. We consume it once (ref-guarded) and append it to the
  // pending list with the SAME validation as manual add.
  const scanParams = useLocalSearchParams<{
    scannedAlias?: string;
    scannedDiagnosis?: string;
    scannedRoom?: string;
  }>();

  const startSession = useRoundsStore((s) => s.startSession);
  const addPatient = useRoundsStore((s) => s.addPatient);
  const attachBackendSession = useRoundsStore((s) => s.attachBackendSession);
  const attachBackendPatient = useRoundsStore((s) => s.attachBackendPatient);

  // Round 116: backend sync mutations (fire-and-forget, offline-tolerant)
  const createSessionMutation = useRoundsCreateSession();
  const addPatientMutation = useRoundsAddPatient();

  const roleMode = (user?.segment ?? 'intern') as RoleMode;
  const departmentCode = (user?.department ?? null) as DepartmentCode | null;

  // Local state for adding patients before creating the session
  // R159: pendingPatients 에 room 추가 (per-patient 호실 입력)
  const [pendingPatients, setPendingPatients] = useState<{ alias: string; diagnosis: string; room: string }[]>([]);
  const [aliasInput, setAliasInput] = useState('');
  const [diagnosisInput, setDiagnosisInput] = useState('');
  const [roomInput, setRoomInput] = useState(''); // R159
  const [phiWarning, setPhiWarning] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);

  const aliasRef = useRef<TextInput>(null);
  const diagRef = useRef<TextInput>(null);

  // Round 215 — dedupe key so a scan handoff is appended exactly once even if
  // the screen re-renders with the same params still in the URL.
  const lastScanKeyRef = useRef<string | null>(null);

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
      {
        alias,
        diagnosis: diagnosisInput.trim() || '진단 미설정',
        room: roomInput.trim(), // R159: 빈 값이면 sequential auto-derive 적용
      },
    ]);
    setAliasInput('');
    setDiagnosisInput('');
    setRoomInput(''); // R159
    setPhiWarning(null);
    aliasRef.current?.focus();
  }

  function removePending(idx: number) {
    setPendingPatients((prev) => prev.filter((_, i) => i !== idx));
  }

  // Round 215 — consume a scan handoff from /rounds/scan. Same validation as
  // addPending: alias must be PHI-safe, diagnosis falls back to "진단 미설정".
  useEffect(() => {
    const suggestion = decodeScanParams(scanParams);
    if (!suggestion) return;

    // Dedupe: append once per unique handoff payload.
    const key = `${suggestion.alias}|${suggestion.diagnosis}|${suggestion.room}`;
    if (lastScanKeyRef.current === key) return;
    lastScanKeyRef.current = key;

    if (!isPhiSafeAlias(suggestion.alias)) {
      setPhiWarning(phiRejectionReason(suggestion.alias));
      return;
    }
    setPendingPatients((prev) => [
      ...prev,
      {
        alias: suggestion.alias,
        diagnosis: suggestion.diagnosis.trim() || '진단 미설정',
        room: suggestion.room.trim(),
      },
    ]);
    setPhiWarning(null);
  }, [scanParams]);

  const handleStart = useCallback(async () => {
    setStarting(true);

    // 1. Create session locally (synchronous, immediate)
    const localSessionId = startSession({ departmentCode, roleMode });

    // 2. Add pending patients to Zustand immediately
    const localPatientIds: Array<{ localId: string; alias: string; diagnosis: string }> = [];
    if (pendingPatients.length > 0) {
      // User manually added patients — use those
      for (const p of pendingPatients) {
        const localId = addPatient(localSessionId, p.alias, p.diagnosis, p.room);
        if (localId) {
          localPatientIds.push({ localId, alias: p.alias, diagnosis: p.diagnosis });
        }
      }
    } else if (DEMO_MODE) {
      // Demo mode with no manual patients — seed fictional patients so the
      // user sees the real design instead of a blank screen on first launch.
      for (const p of DEMO_PATIENTS) {
        const localId = addPatient(localSessionId, p.alias, p.diagnosis, p.room);
        if (localId) {
          localPatientIds.push({ localId, alias: p.alias, diagnosis: p.diagnosis });
        }
      }
    }

    // 3. Navigate immediately — no waiting for network (offline-tolerant)
    router.replace({
      pathname: '/rounds',
      params: { sessionId: localSessionId },
    });

    // 4. Background: try to create backend session + add patients
    //    Fire-and-forget — failures are silently swallowed; local mode continues.
    const userId = user?.email ?? 'guest';
    void (async () => {
      const backendSession = await createSessionMutation.mutateAsync({
        userId,
        departmentCode: departmentCode ?? null,
        roleMode,
        ward: null,
      });

      if (!backendSession) {
        // Network unavailable — local-only mode continues
        return;
      }

      // Link local session → backend session; flip syncMode to 'network-first'
      attachBackendSession(localSessionId, backendSession.id);

      // Sync each patient to the backend
      for (const pt of localPatientIds) {
        const backendPatient = await addPatientMutation.mutateAsync({
          backendSessionId: backendSession.id,
          alias: pt.alias,
          diagnosis: pt.diagnosis,
          status: 'pending',
        });
        if (backendPatient) {
          attachBackendPatient(pt.localId, backendPatient.id);
        }
      }
    })();
  }, [
    startSession,
    addPatient,
    attachBackendSession,
    attachBackendPatient,
    createSessionMutation,
    addPatientMutation,
    pendingPatients,
    departmentCode,
    roleMode,
    user,
    router,
  ]);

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
            <Eyebrow>환자 추가 (선택)</Eyebrow>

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
                placeholderTextColor={fg.tertiary}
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
                placeholderTextColor={fg.tertiary}
                returnKeyType="next"
                accessibilityLabel="진단 입력"
                className="bg-bg-primary dark:bg-bg-d-primary border border-token-border dark:border-bg-d-tertiary rounded-xl px-4 py-3 text-base text-fg-primary dark:text-fg-d-primary"
              />
            </View>

            {/* R159 — Per-patient 호실 (선택). 빈 값이면 settings 기반 sequential 자동 할당 */}
            <View className="mb-3">
              <Text className="text-xs text-fg-tertiary dark:text-fg-d-tertiary mb-1">
                호실 (선택, 비우면 자동)
              </Text>
              <View className="flex-row items-center bg-bg-primary dark:bg-bg-d-primary border border-token-border dark:border-bg-d-tertiary rounded-xl px-4 py-3">
                <TextInput
                  value={roomInput}
                  onChangeText={(v) => setRoomInput(v.replace(/[^0-9]/g, ''))}
                  keyboardType="number-pad"
                  placeholder="예: 712"
                  placeholderTextColor={fg.tertiary}
                  maxLength={4}
                  returnKeyType="done"
                  onSubmitEditing={addPending}
                  accessibilityLabel="환자 호실 (선택)"
                  className="flex-1 text-base text-fg-primary dark:text-fg-d-primary"
                />
                <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm ml-2">호</Text>
              </View>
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
                    className="px-3 py-1.5 bg-bg-primary dark:bg-bg-d-primary border border-token-border dark:border-bg-d-tertiary rounded-full active:bg-bg-secondary dark:active:bg-bg-d-secondary"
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

            {/* Round 215 — chart-scan entry. Gated by emrVisionEnabled (default
                false). Manual add above always works regardless of this flag. */}
            {emrVisionEnabled ? (
              <Pressable
                onPress={() => router.push('/rounds/scan')}
                accessibilityRole="button"
                accessibilityLabel="차트 스캔으로 추가"
                className="flex-row items-center justify-center py-3 mt-2 bg-token-surface-elevated dark:bg-bg-d-secondary border border-accent-200 dark:border-accent-800 rounded-xl active:bg-accent-50 dark:active:bg-accent-900/20"
              >
                <ScanLine size={18} color="#0B7285" strokeWidth={2.5} />
                <Text className="ml-1.5 text-sm font-semibold text-accent-700 dark:text-accent-300">
                  차트 스캔으로 추가
                </Text>
              </Pressable>
            ) : null}
          </View>

          {/* Round 188 — 시작 호실 설정 제거. 환자별로 호실을 직접 입력. */}

          {/* Round 160 — 분야 preset 선택. 필터 chip 과 분류 picker 의 옵션 세트 결정. */}
          <View className="mx-4 mb-4">
            <View className="px-1 mb-1.5">
              <Eyebrow>분류 체계</Eyebrow>
            </View>
            <View className="flex-row flex-wrap gap-2">
              {(Object.keys(PRESETS) as DisplayStatusPresetId[]).map((id) => {
                const preset = PRESETS[id];
                const active = roundsPreset === id;
                return (
                  <Pressable
                    key={id}
                    onPress={() => setRoundsPreset(id)}
                    accessibilityRole="button"
                    accessibilityLabel={`${preset.label} 분류 체계 선택`}
                    accessibilityState={{ selected: active }}
                    className={`px-3 py-2 rounded-full border ${
                      active
                        ? 'bg-accent-500 border-accent-500'
                        : 'bg-token-surface-elevated dark:bg-bg-d-secondary border-token-border dark:border-bg-d-tertiary'
                    }`}
                  >
                    <Text
                      className={`text-xs font-bold ${
                        active
                          ? 'text-white'
                          : 'text-fg-secondary dark:text-fg-d-secondary'
                      }`}
                    >
                      {preset.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-1.5 px-1">
              {PRESETS[roundsPreset].description}
            </Text>
          </View>

          {/* Pending patient list */}
          {pendingPatients.length > 0 ? (
            <View className="mx-4 mb-4">
              <View className="px-1">
                <Eyebrow>추가된 환자 {pendingPatients.length}명</Eyebrow>
              </View>
              <View className="bg-token-surface-elevated dark:bg-bg-d-secondary rounded-2xl border border-token-border dark:border-bg-d-tertiary overflow-hidden">
                {pendingPatients.map((p, idx) => (
                  <View
                    key={idx}
                    className="flex-row items-center px-4 py-3 border-b border-token-border dark:border-bg-d-tertiary last:border-0"
                  >
                    <View className="flex-1">
                      <View className="flex-row items-center">
                        {p.room ? (
                          <Text className="text-sm font-bold text-brand-700 dark:text-brand-300 mr-2">
                            {p.room}호
                          </Text>
                        ) : null}
                        <Text className="text-sm font-semibold text-fg-primary dark:text-fg-d-primary">
                          {p.alias}
                        </Text>
                      </View>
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
