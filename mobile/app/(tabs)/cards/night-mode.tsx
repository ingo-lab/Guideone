/**
 * Round 196 — DR01 당직 모드 화면
 *
 * 강제 다크 UI, 초대형 터치 타겟, 실시간 시계.
 * F250: 액션 동사 없음. F120: DisclaimerFooter 포함.
 */

import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import {
  AlertTriangle,
  Calculator,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  Moon,
  Pill,
  Shield,
  X,
} from 'lucide-react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  NIGHT_SHIFT_DEPT_CONFIGS,
  NIGHT_SHIFT_DEPT_ORDER,
  getNightShiftConfig,
  type NightShiftDeptCode,
} from '@/data/nightShiftMode';
import { DRUG_DOSE_CATALOG } from '@/data/drugDoseCatalog';
import { getProtocolById } from '@/data/nightShiftKit';
import { useNightShiftModeStore } from '@/stores/nightShiftMode';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatTime(date: Date): string {
  const h = date.getHours().toString().padStart(2, '0');
  const m = date.getMinutes().toString().padStart(2, '0');
  const s = date.getSeconds().toString().padStart(2, '0');
  return `${h}:${m}:${s}`;
}

// ---------------------------------------------------------------------------
// CollapsibleSection
// ---------------------------------------------------------------------------

interface CollapsibleSectionProps {
  title: string;
  icon: React.ReactNode;
  accentColor: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

function CollapsibleSection({
  title,
  icon,
  accentColor,
  defaultOpen = false,
  children,
}: CollapsibleSectionProps) {
  const [open, setOpen] = useState(defaultOpen);

  const toggle = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
    setOpen((v) => !v);
  }, []);

  return (
    <View className="mb-3">
      <Pressable
        onPress={toggle}
        accessibilityRole="button"
        accessibilityLabel={`${title} 섹션 ${open ? '닫기' : '열기'}`}
        accessibilityState={{ expanded: open }}
        className="flex-row items-center px-4 py-4 rounded-2xl bg-gray-800 active:bg-gray-700"
        style={{ minHeight: 56 }}
      >
        <View
          className="w-9 h-9 rounded-full items-center justify-center mr-3"
          style={{ backgroundColor: `${accentColor}22` }}
        >
          {icon}
        </View>
        <Text
          className="flex-1 text-gray-50 text-lg font-bold"
          accessibilityRole="header"
        >
          {title}
        </Text>
        {open ? (
          <ChevronUp size={20} color="#9CA3AF" strokeWidth={2} />
        ) : (
          <ChevronDown size={20} color="#9CA3AF" strokeWidth={2} />
        )}
      </Pressable>
      {open ? (
        <View className="mt-1 rounded-2xl bg-gray-800/60 px-4 py-3">
          {children}
        </View>
      ) : null}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main Screen
// ---------------------------------------------------------------------------

export default function NightModeScreen() {
  const router = useRouter();
  const { isActive, selectedDepartment, activeSince, activate, deactivate, setDepartment } =
    useNightShiftModeStore();

  const [now, setNow] = useState(new Date());
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Live clock
  useEffect(() => {
    timerRef.current = setInterval(() => setNow(new Date()), 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const config = getNightShiftConfig(selectedDepartment);

  const handleActivate = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    activate(selectedDepartment);
  }, [activate, selectedDepartment]);

  const handleDeactivate = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => undefined);
    deactivate();
  }, [deactivate]);

  const handleDeptSelect = useCallback(
    (code: NightShiftDeptCode) => {
      Haptics.selectionAsync().catch(() => undefined);
      setDepartment(code);
    },
    [setDepartment],
  );

  const elapsed = activeSince
    ? Math.floor((Date.now() - activeSince) / 60000)
    : null;

  return (
    <View className="flex-1 bg-gray-950">
      <SafeAreaView edges={['top']} className="flex-1 bg-gray-950">
        <ScrollView
          contentContainerClassName="pb-32"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View className="flex-row items-center px-5 pt-4 pb-3">
            <Pressable
              onPress={() => router.back()}
              accessibilityRole="button"
              accessibilityLabel="뒤로 가기"
              className="w-10 h-10 items-center justify-center mr-3 rounded-full bg-gray-800 active:bg-gray-700"
            >
              <X size={20} color="#9CA3AF" strokeWidth={2.2} />
            </Pressable>
            <View className="flex-row items-center flex-1">
              <Moon size={22} color="#A78BFA" strokeWidth={2} />
              <Text className="text-gray-50 text-2xl font-extrabold ml-2">
                당직 모드
              </Text>
            </View>
            <View className="flex-row items-center" accessibilityLabel={`현재 시각 ${formatTime(now)}`}>
              <Clock size={14} color="#6B7280" strokeWidth={2} />
              <Text className="text-gray-400 text-base font-bold ml-1 tabular-nums">
                {formatTime(now)}
              </Text>
            </View>
          </View>

          {/* Active status banner */}
          {isActive ? (
            <View className="mx-5 mb-4 rounded-2xl border border-violet-700/60 px-4 py-3 flex-row items-center"
              style={{ backgroundColor: 'rgba(76,29,149,0.3)' }}>
              <View className="w-2.5 h-2.5 rounded-full bg-violet-400 mr-2" />
              <Text className="text-violet-200 text-sm font-bold flex-1">
                당직 모드 활성 중{elapsed !== null ? ` · ${elapsed}분 경과` : ''}
              </Text>
              <Pressable
                onPress={handleDeactivate}
                accessibilityRole="button"
                accessibilityLabel="당직 모드 종료"
                className="bg-gray-700 rounded-full px-3 py-1.5 active:bg-gray-600"
              >
                <Text className="text-gray-200 text-xs font-bold">종료</Text>
              </Pressable>
            </View>
          ) : null}

          {/* Department selector */}
          <View className="px-5 mb-4">
            <Text className="text-gray-400 text-xs font-extrabold tracking-widest uppercase mb-3">
              분과 선택
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="gap-2 pb-1"
            >
              {NIGHT_SHIFT_DEPT_ORDER.map((code) => {
                const dept = NIGHT_SHIFT_DEPT_CONFIGS[code];
                const selected = selectedDepartment === code;
                return (
                  <Pressable
                    key={code}
                    onPress={() => handleDeptSelect(code)}
                    accessibilityRole="button"
                    accessibilityLabel={dept.nameKo}
                    accessibilityState={{ selected }}
                    className={`px-4 rounded-full border ${
                      selected
                        ? 'bg-violet-600 border-violet-500'
                        : 'bg-gray-800 border-gray-700 active:bg-gray-700'
                    }`}
                    style={{ minHeight: 44, justifyContent: 'center' }}
                  >
                    <Text className={`text-sm font-bold ${selected ? 'text-white' : 'text-gray-300'}`}>
                      {dept.nameKo}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          {/* Activate button */}
          {!isActive ? (
            <View className="px-5 mb-5">
              <Pressable
                onPress={handleActivate}
                accessibilityRole="button"
                accessibilityLabel={`${config.nameKo} 당직 모드 시작`}
                className="bg-violet-600 rounded-2xl items-center justify-center active:bg-violet-700"
                style={{ minHeight: 56 }}
              >
                <Text className="text-white text-base font-extrabold">
                  {config.nameKo} 당직 모드 시작
                </Text>
              </Pressable>
            </View>
          ) : null}

          {/* Section 1: 응급 약물 */}
          <View className="px-5">
            <CollapsibleSection
              title="응급 약물"
              icon={<Pill size={18} color="#F87171" strokeWidth={2} />}
              accentColor="#F87171"
              defaultOpen
            >
              {config.emergencyDrugs.map((drugId, idx) => {
                const drug = DRUG_DOSE_CATALOG[drugId];
                if (!drug) return null;
                return (
                  <Pressable
                    key={drugId}
                    onPress={() => {}}
                    accessibilityRole="button"
                    accessibilityLabel={`${drug.nameKo} 약물 정보`}
                    className={`flex-row items-start py-3 active:bg-gray-700/50 rounded-xl px-1 ${
                      idx < config.emergencyDrugs.length - 1 ? 'border-b border-gray-700/50' : ''
                    }`}
                    style={{ minHeight: 56 }}
                  >
                    <View className="w-7 h-7 rounded-full items-center justify-center mr-3 mt-0.5"
                      style={{ backgroundColor: 'rgba(127,29,29,0.5)' }}>
                      <Text className="text-danger-400 text-xs font-extrabold">{idx + 1}</Text>
                    </View>
                    <View className="flex-1">
                      <Text className="text-gray-50 text-base font-bold leading-5">{drug.nameKo}</Text>
                      <Text className="text-gray-400 text-xs mt-0.5" numberOfLines={2}>{drug.categoryKo}</Text>
                    </View>
                    <ChevronRight size={16} color="#4B5563" strokeWidth={2} />
                  </Pressable>
                );
              })}
            </CollapsibleSection>

            {/* Section 2: 핵심 프로토콜 */}
            <CollapsibleSection
              title="핵심 프로토콜"
              icon={<Shield size={18} color="#34D399" strokeWidth={2} />}
              accentColor="#34D399"
              defaultOpen
            >
              {config.criticalProtocols.map((protocolId, idx) => {
                const protocol = getProtocolById(protocolId);
                if (!protocol) return null;
                const urgencyColor =
                  protocol.urgency === 'critical' ? '#F87171'
                  : protocol.urgency === 'high' ? '#FBBF24'
                  : '#6EE7B7';
                return (
                  <Pressable
                    key={protocolId}
                    onPress={() => {}}
                    accessibilityRole="button"
                    accessibilityLabel={`${protocol.title} 프로토콜`}
                    className={`flex-row items-start py-3 active:bg-gray-700/50 rounded-xl px-1 ${
                      idx < config.criticalProtocols.length - 1 ? 'border-b border-gray-700/50' : ''
                    }`}
                    style={{ minHeight: 56 }}
                  >
                    <View className="w-2 h-2 rounded-full mt-2 mr-3 ml-1" style={{ backgroundColor: urgencyColor }} />
                    <View className="flex-1">
                      <Text className="text-gray-50 text-base font-bold leading-5">{protocol.title}</Text>
                      <Text className="text-gray-400 text-xs mt-0.5" numberOfLines={2}>{protocol.when}</Text>
                    </View>
                    <ChevronRight size={16} color="#4B5563" strokeWidth={2} />
                  </Pressable>
                );
              })}
            </CollapsibleSection>

            {/* Section 3: 빠른 계산기 */}
            <CollapsibleSection
              title="빠른 계산기"
              icon={<Calculator size={18} color="#60A5FA" strokeWidth={2} />}
              accentColor="#60A5FA"
            >
              {config.quickCalcs.map((calcId, idx) => (
                <Pressable
                  key={calcId}
                  onPress={() => {}}
                  accessibilityRole="button"
                  accessibilityLabel={`${calcId} 계산기`}
                  className={`flex-row items-center py-3 active:bg-gray-700/50 rounded-xl px-1 ${
                    idx < config.quickCalcs.length - 1 ? 'border-b border-gray-700/50' : ''
                  }`}
                  style={{ minHeight: 56 }}
                >
                  <View className="w-7 h-7 rounded-full items-center justify-center mr-3"
                    style={{ backgroundColor: 'rgba(30,58,138,0.5)' }}>
                    <Calculator size={14} color="#60A5FA" strokeWidth={2} />
                  </View>
                  <Text className="flex-1 text-gray-50 text-base font-bold">{calcId.toUpperCase()}</Text>
                  <ChevronRight size={16} color="#4B5563" strokeWidth={2} />
                </Pressable>
              ))}
            </CollapsibleSection>
          </View>

          {/* Escalation triggers */}
          <View className="px-5 mt-2">
            <View className="rounded-2xl border border-warning-700/50 px-4 py-4"
              style={{ backgroundColor: 'rgba(120,53,15,0.2)' }}>
              <View className="flex-row items-center mb-3">
                <AlertTriangle size={18} color="#FCD34D" strokeWidth={2} />
                <Text className="text-warning-300 text-sm font-extrabold tracking-wide ml-2 uppercase">
                  시니어 연락 기준
                </Text>
              </View>
              {config.escalationTriggers.map((trigger, idx) => (
                <View
                  key={`trigger-${idx}`}
                  className={`flex-row items-start py-2.5 ${
                    idx < config.escalationTriggers.length - 1 ? 'border-b border-warning-800/40' : ''
                  }`}
                >
                  <View className="w-1.5 h-1.5 rounded-full bg-warning-400 mt-2 mr-3" />
                  <Text className="flex-1 text-warning-100 leading-5" style={{ fontSize: 15 }}>
                    {trigger}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* Disclaimer footer */}
      <View
        className="absolute bottom-0 left-0 right-0 border-t border-gray-800 px-5 pt-2.5 pb-3"
        style={{ backgroundColor: 'rgba(3,7,18,0.96)' }}
        accessibilityLabel="교육·참고용 · 진료 판단은 의료진의 책임입니다"
        accessibilityRole="text"
      >
        <Text className="text-gray-500 text-2xs text-center leading-4">
          교육·참고용 · 진료 판단은 의료진의 책임입니다
        </Text>
      </View>
    </View>
  );
}
