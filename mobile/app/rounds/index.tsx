/**
 * Round 121 — Screen 03: 회진 환자 리스트 화면 (full redesign)
 *
 * Matches design handoff: RoundsScreen.jsx
 *
 * Route: /rounds/index (params: sessionId)
 *
 * Layout:
 *   1. Brand-700 RoundsSessionHeader (progress bar, eyebrow, title, privacy note)
 *   2. Filter chip row: 전체 / 신환 / TODO / 중환자 / 퇴원
 *   3. Patient card list (FlashList) — room-tile + name/dx/tasks layout
 *   4. Bottom sticky CTA: "다음 환자 N호로" / "회진 종료"
 *   5. DisclaimerFooter (F120 — required on all clinical screens)
 *
 * States: loading, empty, has-patients, all-done.
 *
 * Room numbers: Phase-0 placeholder — derived from patient index (600 + i + 1).
 * TODO: replace with EMR-integration room field when EMR API available.
 *
 * F120: DisclaimerFooter present.
 * F250: No action verbs ("처방하세요", "권고합니다" etc.).
 * A11Y: accessibilityLabel, accessibilityRole on all interactive elements.
 */

import { useLocalSearchParams, useRouter } from 'expo-router';
import { Plus } from 'lucide-react-native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  FlatList,
  KeyboardAvoidingView,
  Modal,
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
import { useRoundsTimerStore } from '@/stores/roundsTimer';
import {
  useRoundsAddPatient,
  useRoundsRemovePatient,
} from '@/lib/queries/useRoundsSync';
import {
  PATIENT_TONE_COLORS,
  type RoundsPatient,
} from '@/features/rounds/types';
import {
  getPreset,
  getStatusPriority,
} from '@/data/displayStatusPresets';
import { Fonts } from '@/constants/theme';
import { useSettingsStore } from '@/stores/settings';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { CriticalLabsAlert } from '@/ui/molecules/CriticalLabsAlert';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { RoundsTimerDisplay } from '@/ui/molecules/RoundsTimerDisplay';
import { ScorePanel } from '@/ui/molecules/ScorePanel';
import { PhiWarningBanner } from '@/ui/organisms/PhiWarningBanner';
import { RoundsSessionHeader } from '@/ui/organisms/RoundsSessionHeader';

// ---------------------------------------------------------------------------
// Design tokens (inline — single source from design handoff)
// ---------------------------------------------------------------------------

const BRAND_700 = '#084848';
/** brand-tinted shadow for the bottom CTA */
const CTA_SHADOW_COLOR = 'rgba(15,117,117,0.25)';

// ---------------------------------------------------------------------------
// Filter chips
// ---------------------------------------------------------------------------
// Round 160: filter chips are now preset-driven — built at render time from
// PRESETS[roundsPreset].options. The static FILTER_CHIPS array is replaced by
// a per-render ['전체', ...preset.options] array inside the screen component.
// FilterChip type kept as string to accommodate all preset option labels.

// ---------------------------------------------------------------------------
// Phase-0 room number helper
// TODO: remove when EMR integration supplies patient.room
//
// Round 152: 시작 호실을 settings 에서 읽기. 빈 값/비숫자 fallback '601'.
// 사용자 보고: "왜 601호부터 무조건 시작하는지 이것도 설정해둘 수 있도록 해주고"
// ---------------------------------------------------------------------------

function deriveRoomNumber(index: number, startRoom: string = '601'): string {
  const base = parseInt(startRoom, 10);
  if (Number.isNaN(base)) return String(601 + index);
  return String(base + index);
}

// ---------------------------------------------------------------------------
// Tone color helper
// ---------------------------------------------------------------------------

function getTone(patient: RoundsPatient): string {
  if (patient.tone) return patient.tone;
  const ds = patient.displayStatus ?? 'TODO';
  // PATIENT_TONE_COLORS covers general preset values. Non-general preset values
  // (ESI 1-5, pre-op, HD day etc.) fall back to the '전체' sky-blue tone.
  return PATIENT_TONE_COLORS[ds as keyof typeof PATIENT_TONE_COLORS] ?? PATIENT_TONE_COLORS['전체'];
}

// ---------------------------------------------------------------------------
// Task chips helper — up to 3 tags derived from checklist if tasks absent
// ---------------------------------------------------------------------------

function getTaskChips(patient: RoundsPatient): string[] {
  if (patient.tasks && patient.tasks.length > 0) {
    return patient.tasks.slice(0, 3);
  }
  return patient.checklist.slice(0, 3).map((item) => item.labelKo);
}

// ---------------------------------------------------------------------------
// Done predicate for progress bar
// ---------------------------------------------------------------------------

function isPatientDone(patient: RoundsPatient): boolean {
  if (patient.displayStatus === '퇴원') return true;
  if (patient.status === 'done') return true;
  if (patient.checklist.length > 0 && patient.checklist.every((i) => i.checked)) return true;
  return false;
}

// ---------------------------------------------------------------------------
// PatientCard — new design (60×60 room tile + name/dx/tasks)
// ---------------------------------------------------------------------------

interface NewPatientCardProps {
  patient: RoundsPatient;
  roomNumber: string;
  onPress: () => void;
  /** Round 157: long-press → 빠른 분류 sheet */
  onLongPress?: () => void;
}

function NewPatientCard({ patient, roomNumber, onPress, onLongPress }: NewPatientCardProps) {
  const scale = useRef(new Animated.Value(1)).current;
  const tone  = getTone(patient);
  const tasks = getTaskChips(patient);
  const displayStatus = patient.displayStatus ?? 'TODO';

  function handlePressIn() {
    Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 80, bounciness: 0 }).start();
  }
  function handlePressOut() {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 40, bounciness: 2 }).start();
  }

  const a11yLabel = `${roomNumber}호 · ${patient.alias} · ${patient.diagnosis} · ${displayStatus}`;

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={onPress}
        onLongPress={onLongPress}
        delayLongPress={500}
        accessibilityRole="button"
        accessibilityLabel={a11yLabel}
        accessibilityHint="길게 누르면 분류 변경"
        style={{
          backgroundColor: '#fff',
          borderRadius: 14,
          padding: 14,
          flexDirection: 'row',
          alignItems: 'flex-start',
          gap: 12,
          shadowColor: 'rgba(15,25,40,1)',
          shadowOpacity: 0.05,
          shadowRadius: 3,
          shadowOffset: { width: 0, height: 1 },
          elevation: 2,
        }}
      >
        {/* Room number tile — 60×60, tone-tinted bg */}
        <View
          style={{
            width: 60,
            height: 60,
            borderRadius: 12,
            backgroundColor: `${tone}22`,
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Text
            style={{
              fontFamily: Fonts.monoSemiBold,
              fontSize: 18,
              letterSpacing: -0.36,
              color: tone,
            }}
          >
            {roomNumber}
          </Text>
          <Text
            style={{
              fontFamily: Fonts.monoBold,
              fontSize: 9,
              letterSpacing: 0.9,
              color: tone,
              opacity: 0.85,
            }}
          >
            호
          </Text>
        </View>

        {/* Right content */}
        <View style={{ flex: 1, minWidth: 0 }}>
          {/* Name + sex/age row + status pill */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <Text
              style={{
                fontFamily: Fonts.displayExtraBold,
                fontSize: 15,
                color: '#191F28',
                flexShrink: 1,
              }}
              numberOfLines={1}
            >
              {patient.alias}
            </Text>
            {/* Status pill — top-right, auto margin left */}
            <View style={{ marginLeft: 'auto' }}>
              <View
                style={{
                  paddingHorizontal: 7,
                  paddingVertical: 2,
                  borderRadius: 9999,
                  backgroundColor: `${tone}22`,
                }}
              >
                <Text
                  style={{
                    fontFamily: Fonts.displayExtraBold,
                    fontSize: 10,
                    color: tone,
                  }}
                >
                  {displayStatus}
                </Text>
              </View>
            </View>
          </View>

          {/* Diagnosis */}
          <Text
            style={{
              fontFamily: Fonts.sansSemiBold,
              fontSize: 13,
              color: '#4B5563',
              marginBottom: 6,
            }}
            numberOfLines={1}
          >
            {patient.diagnosis}
          </Text>

          {/* Task chips */}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 5 }}>
            {tasks.map((task, i) => (
              <View
                key={i}
                style={{
                  paddingHorizontal: 8,
                  paddingVertical: 2,
                  borderRadius: 6,
                  backgroundColor: '#F3F4F6',
                }}
              >
                <Text
                  style={{
                    fontFamily: Fonts.sansMedium,
                    fontSize: 11,
                    color: '#6B7280',
                  }}
                >
                  {task}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

// ---------------------------------------------------------------------------
// Quick-add modal (inline — preserved from Round 116)
// ---------------------------------------------------------------------------

interface QuickAddPanelProps {
  sessionId: string;
  /** Backend session ID — non-null when syncMode === 'network-first'. */
  backendSessionId: string | null;
  onAdded: (localPatientId: string) => void;
  onCancel: () => void;
}

function QuickAddPanel({ sessionId, backendSessionId, onAdded, onCancel }: QuickAddPanelProps) {
  const addPatient = useRoundsStore((s) => s.addPatient);
  const attachBackendPatient = useRoundsStore((s) => s.attachBackendPatient);
  const addPatientMutation = useRoundsAddPatient();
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
    const safeAlias = alias.trim();
    const safeDx = diagnosis.trim() || '진단 미설정';
    const localId = addPatient(sessionId, safeAlias, safeDx);
    if (localId === null) {
      setPhiWarning('입력에 개인정보가 포함되어 추가할 수 없습니다');
      return;
    }
    onAdded(localId);
    // Round 116: background sync to backend if active
    if (backendSessionId) {
      void addPatientMutation.mutateAsync({
        backendSessionId,
        alias: safeAlias,
        diagnosis: safeDx,
        status: 'pending',
      }).then((bp) => {
        if (bp) attachBackendPatient(localId, bp.id);
      });
    }
  }

  return (
    <View className="mx-4 mb-3 bg-token-surface-elevated dark:bg-bg-d-secondary rounded-2xl overflow-hidden border border-emerald-300 dark:border-emerald-700 shadow-md">
      {/* ModalShell-style header: cancel left / title center / submit pill right */}
      <View
        style={{ borderBottomWidth: 1, borderBottomColor: '#E5E7EB' }}
        className="flex-row items-center px-3 pt-2 pb-2.5 dark:border-bg-d-tertiary"
      >
        {/* Drag handle — centered above header row */}
        <View style={{ position: 'absolute', top: 8, left: 0, right: 0, alignItems: 'center' }}>
          <View style={{ width: 36, height: 4, borderRadius: 9999, backgroundColor: '#E5E7EB' }} />
        </View>

        <Pressable
          onPress={onCancel}
          accessibilityRole="button"
          accessibilityLabel="취소"
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          style={{ width: 36, height: 36, alignItems: 'center', justifyContent: 'center' }}
        >
          <Text
            style={{
              fontFamily: Fonts.sansSemiBold,
              fontSize: 14,
              color: '#6B7280',
            }}
          >
            취소
          </Text>
        </Pressable>

        <Text
          style={{
            flex: 1,
            textAlign: 'center',
            fontFamily: Fonts.displayExtraBold,
            fontSize: 15,
            color: '#191F28',
          }}
          accessibilityRole="header"
        >
          환자 추가
        </Text>

        <Pressable
          onPress={handleAdd}
          disabled={!alias.trim()}
          accessibilityRole="button"
          accessibilityLabel="환자 추가 확인"
          style={{
            paddingHorizontal: 14,
            paddingVertical: 8,
            borderRadius: 9999,
            backgroundColor: alias.trim() ? BRAND_700 : '#E5E7EB',
          }}
        >
          <Text
            style={{
              fontFamily: Fonts.displayExtraBold,
              fontSize: 13,
              color: alias.trim() ? '#FFFFFF' : '#9CA3AF',
            }}
          >
            추가
          </Text>
        </Pressable>
      </View>

      {/* Body */}
      <View style={{ padding: 16, gap: 12 }}>
        {phiWarning ? (
          <PhiWarningBanner
            variant="warning"
            reason={phiWarning}
            onDismiss={() => setPhiWarning(null)}
          />
        ) : null}

        {/* Alias field with Eyebrow label */}
        <View>
          <Eyebrow>침대 번호 · 별칭</Eyebrow>
          <TextInput
            value={alias}
            onChangeText={handleAliasChange}
            placeholder="예: 침대7 ㅎ (이름 입력 금지)"
            placeholderTextColor="#9CA3AF"
            autoFocus
            returnKeyType="next"
            accessibilityLabel="환자 별칭 입력"
            style={{
              height: 48,
              paddingHorizontal: 14,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: '#E5E7EB',
              fontFamily: Fonts.sansRegular,
              fontSize: 15,
              color: '#191F28',
              backgroundColor: '#FFFFFF',
            }}
          />
        </View>

        {/* Diagnosis field with Eyebrow label */}
        <View>
          <Eyebrow>진단</Eyebrow>
          <TextInput
            value={diagnosis}
            onChangeText={setDiagnosis}
            placeholder="예: 폐렴"
            placeholderTextColor="#9CA3AF"
            returnKeyType="done"
            onSubmitEditing={handleAdd}
            accessibilityLabel="진단 입력"
            style={{
              height: 48,
              paddingHorizontal: 14,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: '#E5E7EB',
              fontFamily: Fonts.sansRegular,
              fontSize: 15,
              color: '#191F28',
              backgroundColor: '#FFFFFF',
            }}
          />
        </View>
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
  const lang   = useSettingsStore((s) => s.lang);
  // Round 152: 시작 호실 사용자 설정 (default '601'). 빈 값/비숫자는 helper 가 fallback.
  const roundsStartingRoom = useSettingsStore((s) => s.roundsStartingRoom);
  // Round 160: 분야별 displayStatus preset (general/er/surgery/dialysis).
  const roundsPreset = useSettingsStore((s) => s.roundsPreset);
  const activePreset = getPreset(roundsPreset);
  // Round 183 — Feature 3: 회진 timer target (분/환자).
  const roundsTimerTarget = useSettingsStore((s) => s.roundsTimerTargetMinPerPatient);
  const timerStart = useRoundsTimerStore((s) => s.start);
  const timerSessionId = useRoundsTimerStore((s) => s.sessionId);

  const getActiveSession      = useRoundsStore((s) => s.getActiveSession);
  const getSession            = useRoundsStore((s) => s.getSession);
  const getPatientsForSession = useRoundsStore((s) => s.getPatientsForSession);
  const removePatient         = useRoundsStore((s) => s.removePatient);
  const endSession            = useRoundsStore((s) => s.endSession);
  // Round 116: read sync state to show "동기화됨" pill
  const syncMode              = useRoundsStore((s) => s.syncMode);
  const backendSessionId      = useRoundsStore((s) => s.backendSessionId);
  const attachBackendPatient  = useRoundsStore((s) => s.attachBackendPatient);
  const getBackendPatientId   = useRoundsStore((s) => s.getBackendPatientId);

  // Round 116: sync mutations for patient remove (fire-and-forget)
  const addPatientMutation    = useRoundsAddPatient();
  const removePatientMutation = useRoundsRemovePatient();

  const isSynced = syncMode === 'network-first' && !!backendSessionId;

  const [showAddPanel, setShowAddPanel]   = useState(false);
  // R157 — long-press 시 빠른 분류 sheet (patient.id null = closed)
  const [categorySheetPatientId, setCategorySheetPatientId] = useState<string | null>(null);
  // R165 — 점수 panel (option 선택 후 아이콘 클릭)
  const [scorePanelOption, setScorePanelOption] = useState<string>('');
  const [scorePanelOpen, setScorePanelOpen] = useState(false);
  const updatePatient = useRoundsStore((s) => s.updatePatient);
  const [refreshKey,   setRefreshKey]     = useState(0);
  const [activeFilter, setActiveFilter]   = useState<string>('전체');
  // Index of current patient in the filtered list (for bottom CTA "next" logic)
  const [currentIdx,   setCurrentIdx]     = useState(0);

  // Resolve session
  const sessionId = params.sessionId ?? getActiveSession()?.id ?? null;
  const session   = sessionId ? getSession(sessionId) : null;
  const patients  = sessionId ? getPatientsForSession(sessionId) : [];

  // Progress bar values
  const doneCount = useMemo(() => patients.filter(isPatientDone).length, [patients]);

  // Round 183 — Feature 3: auto-start round timer when session begins.
  // Only starts if timer is not already running for this session (idempotent).
  useEffect(() => {
    if (sessionId && timerSessionId !== sessionId) {
      timerStart(sessionId, roundsTimerTarget);
    }
  }, [sessionId, timerSessionId, timerStart, roundsTimerTarget]);

  // Round 160 — reset filter when preset changes so a stale chip label is never active.
  useEffect(() => {
    setActiveFilter('전체');
  }, [roundsPreset]);

  // Round 160 — preset-driven priority sort (replaces R159 hard-coded DISPLAY_PRIORITY).
  //
  // activePreset.priority 에서 sort 우선순위를 읽음. preset 에 없는 legacy 값
  // (예: general 환자가 er preset 으로 보면 '신환' → FALLBACK_PRIORITY) 은 리스트 하단.
  // Graceful degradation: legacy status string 은 그대로 표시하되 sort 만 하단.

  // Filtered list for display
  const filteredPatients = useMemo(() => {
    const source =
      activeFilter === '전체'
        ? patients
        : patients.filter((p) => (p.displayStatus ?? activePreset.options[0]) === activeFilter);
    // Priority sort — activePreset.priority 기준. 동일 priority 내 추가 순서 보존.
    return [...source].sort((a, b) => {
      const ap = getStatusPriority(a.displayStatus, activePreset);
      const bp = getStatusPriority(b.displayStatus, activePreset);
      return ap - bp;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patients, activeFilter, activePreset]);

  // Room numbers for Phase-0 — keyed by patient.id → stable across re-renders.
  //
  // Round 153: roundsStartingRoom 을 deps 배열에 추가 (closure stale dep fix).
  // Round 157: patient.room (per-patient override) 우선. 사용자가 자기 환자에
  //            특정 호실 지정한 경우 (예: 712호) sequential 무시. 사용자 보고:
  //            "호실 설정이 아직 미흡하네 ... 연동이 자유롭게 이루어 질 수 있도록"
  const roomMap = useMemo(() => {
    const map = new Map<string, string>();
    patients.forEach((p, i) => {
      const room = p.room?.trim() || deriveRoomNumber(i, roundsStartingRoom);
      map.set(p.id, room);
    });
    return map;
  }, [patients, roundsStartingRoom]);

  // Bottom CTA: "다음 환자 N호로" / "회진 종료"
  const safeIdx        = Math.min(currentIdx, filteredPatients.length - 1);
  const nextIdx        = safeIdx + 1;
  const isLastPatient  = nextIdx >= filteredPatients.length;
  const nextPatient    = !isLastPatient ? filteredPatients[nextIdx] : null;
  const nextRoom       = nextPatient ? (roomMap.get(nextPatient.id) ?? '') : '';
  const ctaLabel       = isLastPatient ? '회진 종료' : `다음 환자 ${nextRoom}호로`;

  const handleEndSession = useCallback(() => {
    if (!sessionId) return;
    endSession(sessionId);
    router.replace({
      pathname: '/rounds/end',
      params: { sessionId },
    });
  }, [sessionId, endSession, router]);

  function handleBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)');
    }
  }

  function handlePatientPress(patient: RoundsPatient, listIdx: number) {
    setCurrentIdx(listIdx);
    router.push({
      pathname: '/rounds/patient/[id]',
      params: { id: patient.id, sessionId: sessionId ?? '' },
    });
  }

  function handleCtaPress() {
    if (isLastPatient) {
      handleEndSession();
    } else {
      const next = filteredPatients[nextIdx];
      if (next) {
        handlePatientPress(next, nextIdx);
      }
    }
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
            if (sessionId) {
              // Local delete (immediate, synchronous)
              removePatient(sessionId, patient.id);
              // Background: sync delete to backend if linked
              if (isSynced && backendSessionId) {
                const bpid = getBackendPatientId(patient.id);
                if (bpid) {
                  void removePatientMutation.mutateAsync({
                    backendSessionId,
                    backendPatientId: bpid,
                  });
                }
              }
            }
            setRefreshKey((k) => k + 1);
          },
        },
      ],
    );
  }

  if (!session) return null;

  // DisclaimerFooter height clearance: ~36px, plus bottom CTA ~80px = 116px padding
  const listContentPaddingBottom = 128;

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={{ flex: 1, backgroundColor: '#F9FAFB' }}
    >
      {/* Brand-700 header with progress bar */}
      <RoundsSessionHeader
        session={session}
        totalPatients={patients.length}
        donePatients={doneCount}
        onEndSession={handleEndSession}
        onBack={handleBack}
      />

      {/* Round 116: sync indicator pill — shown when backend session is active */}
      {isSynced ? (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'flex-end',
            paddingHorizontal: 16,
            paddingVertical: 4,
            backgroundColor: BRAND_700,
          }}
          accessibilityLabel="백엔드 동기화 완료"
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: 'rgba(255,255,255,0.12)',
              borderRadius: 9999,
              paddingHorizontal: 8,
              paddingVertical: 3,
            }}
          >
            <View
              style={{
                width: 6,
                height: 6,
                borderRadius: 3,
                backgroundColor: '#34D399',
                marginRight: 5,
              }}
            />
            <Text
              style={{
                fontFamily: Fonts.sansMedium,
                fontSize: 11,
                color: 'rgba(255,255,255,0.85)',
              }}
            >
              동기화됨
            </Text>
          </View>
        </View>
      ) : null}

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        {/* Round 183 — Feature 4: Critical Labs Alert
            Aggregates critical lab values across all patients in the session.
            Auto-expanded when any patient has criticalLabs; renders null otherwise. */}
        <CriticalLabsAlert
          patients={patients}
          onSelectPatient={(patientId) =>
            router.push({ pathname: '/rounds/patient/[id]', params: { id: patientId } })
          }
        />

        {/* Quick-add panel */}
        {showAddPanel ? (
          <QuickAddPanel
            sessionId={session.id}
            backendSessionId={isSynced ? backendSessionId : null}
            onAdded={(_localId) => { setShowAddPanel(false); setRefreshKey((k) => k + 1); }}
            onCancel={() => setShowAddPanel(false)}
          />
        ) : null}

        {/* Filter chip row */}
        {!showAddPanel ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            // Round 140: flexGrow:0 — KeyboardAvoidingView (flex:1) 부모 안에서
            // ScrollView 가 전체 세로 높이 차지하는 문제 fix. chip 자연 높이만 차지.
            style={{ flexGrow: 0 }}
            contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 14, paddingBottom: 4, gap: 6, alignItems: 'center' }}
            accessibilityRole="none"
          >
            {(['전체', ...activePreset.options] as string[]).map((chip) => {
              const isActive = activeFilter === chip;
              return (
                <Pressable
                  key={chip}
                  onPress={() => setActiveFilter(chip)}
                  accessibilityRole="button"
                  accessibilityLabel={`${chip} 필터`}
                  accessibilityState={{ selected: isActive }}
                  style={{
                    paddingHorizontal: 12,
                    paddingVertical: 7,
                    borderRadius: 9999,
                    backgroundColor: isActive ? BRAND_700 : '#fff',
                    borderWidth: isActive ? 0 : 1,
                    borderColor: '#E5E7EB',
                  }}
                >
                  <Text
                    style={{
                      fontFamily: Fonts.displayBold,
                      fontSize: 12,
                      color: isActive ? '#fff' : '#6B7280',
                      whiteSpace: 'nowrap',
                    } as never}
                  >
                    {chip}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        ) : null}

        {/* Patient list */}
        {patients.length === 0 ? (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 }}>
            <View
              style={{
                width: 72,
                height: 72,
                borderRadius: 20,
                backgroundColor: '#E6F4F4',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 16,
              }}
            >
              <Plus size={36} color="#084848" strokeWidth={2.2} />
            </View>
            <Text
              style={{
                fontFamily: Fonts.displayExtraBold,
                fontSize: 18,
                color: '#191F28',
                textAlign: 'center',
                marginBottom: 8,
              }}
            >
              환자를 추가해서 회진을 시작해요
            </Text>
            <Text
              style={{
                fontFamily: Fonts.sansMedium,
                fontSize: 14,
                color: '#6B7280',
                textAlign: 'center',
                marginBottom: 24,
                lineHeight: 21,
              }}
            >
              호실 번호·별칭과 진단을 입력하면{'\n'}이 세션에 환자가 추가됩니다.
            </Text>
            <Pressable
              onPress={() => setShowAddPanel(true)}
              accessibilityRole="button"
              accessibilityLabel="환자 추가 패널 열기"
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingHorizontal: 24,
                paddingVertical: 14,
                borderRadius: 14,
                backgroundColor: '#084848',
                shadowColor: 'rgba(15,117,117,0.25)',
                shadowOpacity: 1,
                shadowRadius: 16,
                shadowOffset: { width: 0, height: 6 },
                elevation: 6,
              }}
            >
              <Plus size={18} color="#fff" strokeWidth={2.5} />
              <Text
                style={{
                  fontFamily: Fonts.displayExtraBold,
                  fontSize: 15,
                  color: '#fff',
                  marginLeft: 8,
                }}
              >
                환자 추가
              </Text>
            </Pressable>
          </View>
        ) : filteredPatients.length === 0 ? (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 }}>
            <Text
              style={{
                fontFamily: Fonts.displayBold,
                fontSize: 15,
                color: '#6B7280',
                textAlign: 'center',
              }}
            >
              "{activeFilter}" 상태 환자가 없습니다
            </Text>
          </View>
        ) : (
          <FlatList
            key={refreshKey}
            data={filteredPatients}
            keyExtractor={(p) => p.id}
            contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: listContentPaddingBottom }}
            showsVerticalScrollIndicator={false}
            renderItem={({ item, index }) => (
              <NewPatientCard
                patient={item}
                roomNumber={roomMap.get(item.id) ?? deriveRoomNumber(index, roundsStartingRoom)}
                onPress={() => handlePatientPress(item, index)}
                onLongPress={() => setCategorySheetPatientId(item.id)}
              />
            )}
            onScrollEndDrag={({ nativeEvent }) => {
              // Long-press delete via context menu is Phase 1 scope.
              // For now, keep Alert-based delete accessible via patient detail.
              void nativeEvent;
            }}
          />
        )}
      </KeyboardAvoidingView>

      {/* FAB — add patient (only when ≥1 patient already in list; empty state has its own CTA)
          Round 155: bottom 96 → 130 으로 raise. 이전 위치는 하단 sticky CTA
          ("다음 환자 N호로", bottom 36 + height 68 ≈ 104) 와 겹쳐서 사용자가
          + 버튼을 누르기 어려웠음. 사용자 보고: "+ 버튼 조금 올려주고". */}
      {!showAddPanel && patients.length > 0 ? (
        <View style={{ position: 'absolute', bottom: 130, right: 20 }}>
          <Pressable
            onPress={() => setShowAddPanel(true)}
            accessibilityRole="button"
            accessibilityLabel="환자 추가"
            style={{
              width: 56,
              height: 56,
              borderRadius: 28,
              backgroundColor: '#10B981',
              alignItems: 'center',
              justifyContent: 'center',
              shadowColor: '#000',
              shadowOpacity: 0.2,
              shadowRadius: 6,
              shadowOffset: { width: 0, height: 3 },
              elevation: 6,
            }}
          >
            <Plus size={26} color="white" strokeWidth={2.5} />
          </Pressable>
        </View>
      ) : null}

      {/* Bottom sticky CTA — "다음 환자 N호로" / "회진 종료" */}
      {patients.length > 0 && !showAddPanel ? (
        <View
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            // Sit just above DisclaimerFooter (~36px tall)
            bottom: 36,
            paddingHorizontal: 16,
            paddingVertical: 10,
          }}
        >
          <Pressable
            onPress={handleCtaPress}
            accessibilityRole="button"
            accessibilityLabel={ctaLabel}
            style={{
              height: 48,
              borderRadius: 12,
              backgroundColor: BRAND_700,
              alignItems: 'center',
              justifyContent: 'center',
              shadowColor: CTA_SHADOW_COLOR,
              shadowOpacity: 1,
              shadowRadius: 20,
              shadowOffset: { width: 0, height: 8 },
              elevation: 8,
            }}
          >
            <Text
              style={{
                fontFamily: Fonts.displayExtraBold,
                fontSize: 15,
                color: '#fff',
              }}
            >
              {ctaLabel}
            </Text>
          </Pressable>
        </View>
      ) : null}

      {/* Round 157 — Long-press 빠른 분류 sheet (신환/TODO/중환자/퇴원) */}
      <Modal
        visible={categorySheetPatientId !== null}
        animationType="slide"
        transparent
        onRequestClose={() => setCategorySheetPatientId(null)}
      >
        <Pressable
          className="flex-1 justify-end bg-black/40"
          onPress={() => setCategorySheetPatientId(null)}
        >
          <Pressable
            // inner stops the dismiss-on-tap
            onPress={(e) => e.stopPropagation()}
            className="bg-bg-primary dark:bg-bg-d-primary rounded-t-3xl px-5 pt-5 pb-8"
          >
            <Text className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold mb-4">
              분류 변경
            </Text>
            {/* Round 160: options driven by activePreset — no hard-coded list */}
            {/* Round 165: 각 chip 행 = chip 버튼 + 점수 아이콘 버튼 */}
            <View className="flex-row flex-wrap gap-2">
              {activePreset.options.map((opt) => {
                const targetPatient =
                  categorySheetPatientId !== null
                    ? patients.find((p) => p.id === categorySheetPatientId)
                    : undefined;
                const active = targetPatient?.displayStatus === opt;
                const hasMappedScores =
                  (activePreset.scoresByOption?.[opt]?.length ?? 0) > 0;
                return (
                  <View
                    key={opt}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
                  >
                    <Pressable
                      onPress={() => {
                        if (!categorySheetPatientId) return;
                        updatePatient(categorySheetPatientId, { displayStatus: opt });
                        setCategorySheetPatientId(null);
                      }}
                      accessibilityRole="button"
                      accessibilityLabel={`${opt} 분류`}
                      accessibilityState={{ selected: active }}
                      className={`px-4 py-3 rounded-full border ${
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
                    {/* R165: 점수 아이콘 — 매핑된 점수가 있는 옵션만 표시 */}
                    {hasMappedScores ? (
                      <Pressable
                        onPress={() => {
                          setScorePanelOption(opt);
                          setScorePanelOpen(true);
                        }}
                        accessibilityRole="button"
                        accessibilityLabel={`${opt} 점수 참고 정보`}
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: 14,
                          backgroundColor: '#EEF2FF',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Text
                          style={{
                            fontFamily: Fonts.monoSemiBold,
                            fontSize: 12,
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
            <Pressable
              onPress={() => setCategorySheetPatientId(null)}
              className="mt-5 items-center"
              accessibilityRole="button"
              accessibilityLabel="닫기"
            >
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-sm">닫기</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      {/* R165 — 점수 참고 panel */}
      <ScorePanel
        visible={scorePanelOpen}
        presetOption={scorePanelOption}
        presetId={roundsPreset as import('@/data/displayStatusPresets').DisplayStatusPresetId}
        onClose={() => setScorePanelOpen(false)}
      />

      {/* Round 183 — Feature 3: floating round timer (top-right, auto-collapses).
          Positioned absolute to avoid disrupting list scrolling. */}
      <View
        pointerEvents="box-none"
        style={{
          position: 'absolute',
          top: 90,
          right: 12,
          zIndex: 50,
        }}
      >
        <RoundsTimerDisplay
          patientsCompleted={doneCount}
          totalPatients={patients.length}
        />
      </View>

      {/* F120 — DisclaimerFooter must be visible on all clinical screens */}
      <DisclaimerFooter lang={lang} />
    </SafeAreaView>
  );
}
