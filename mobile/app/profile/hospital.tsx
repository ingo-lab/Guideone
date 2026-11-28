/**
 * HM02 — Hospital Picker Screen (v2)
 *
 * Two-level picker:
 *   1. Hospital MODE — 대학병원 | 종합병원 | 권역응급의료센터 | 전문병원
 *   2. Specific 대학병원 — searchable, region-filtered list of ~45 hospitals
 *
 * Then:
 *   3. Protocol summary — resolved timer baselines always visible
 *   4. Community category — unchanged from Round 27
 *
 * Note: 병원별 timer 는 학회 발표·QI 보고서 기반 추정값.
 * 정확한 protocol 은 의국 공식 자료 우선.
 * Source URLs: https://www.kosc.or.kr/ · https://www.ksccm.org/
 */

import * as Haptics from 'expo-haptics';
import { Stack, useRouter } from 'expo-router';
import { Building2, Check, ChevronLeft, Clock, ScrollText, Search, X } from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { fg } from '@/theme/tokens';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  KOREAN_UNIVERSITY_HOSPITALS,
  searchHospitals,
  type UniversityHospital,
} from '@/data/koreanUniversityHospitals';
import { HOSPITAL_CATEGORIES } from '@/data/communityNotes';
import { useAuthStore } from '@/stores/auth';
import {
  type HospitalMode,
  useHospitalConfigStore,
} from '@/stores/hospitalConfig';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';

// ---------------------------------------------------------------------------
// Mode metadata
// ---------------------------------------------------------------------------

interface ModeConfig {
  mode: HospitalMode;
  icon: string;
  label: string;
  desc: string;
}

const MODE_CONFIGS: ModeConfig[] = [
  {
    mode: '대학병원',
    icon: '🏥',
    label: '대학병원',
    desc: '상급종합병원 — 병원별 QI 목표치 적용 가능',
  },
  {
    mode: '종합병원',
    icon: '🏨',
    label: '종합병원',
    desc: '일반 종합병원 — 전국 표준 protocol 적용',
  },
  {
    mode: '권역응급의료센터',
    icon: '🚨',
    label: '권역응급의료센터',
    desc: '응급 중심 — D2B 60분 · 패혈증 1h 기준',
  },
  {
    mode: '전문병원',
    icon: '🔬',
    label: '전문병원',
    desc: '전문병원 — 분과별 protocol 기준',
  },
];

// ---------------------------------------------------------------------------
// Region filter list
// ---------------------------------------------------------------------------

const REGIONS = ['전체', '서울', '경기', '인천', '부산', '대구', '광주', '대전', '강원', '충청', '전라', '경상', '제주'] as const;

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------

export default function HospitalPickerScreen() {
  const router = useRouter();

  // Community category (Round 27)
  const user = useAuthStore((s) => s.user);
  const setHospital = useAuthStore((s) => s.setHospital);
  const currentCategory = user?.hospital || '';

  // Protocol config store (v2)
  const selection = useHospitalConfigStore((s) => s.selection);
  const config = useHospitalConfigStore((s) => s.config);
  const selectMode = useHospitalConfigStore((s) => s.selectMode);
  const selectHospital = useHospitalConfigStore((s) => s.selectHospital);

  const currentMode = selection.mode;
  const currentHospitalCode = selection.hospitalCode;

  // Search + region filter state (Section 2 only)
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<string>('전체');

  // ---------------------------------------------------------------------------
  // Handlers
  // ---------------------------------------------------------------------------

  function handleModePress(mode: HospitalMode) {
    Haptics.selectionAsync().catch(() => null);
    selectMode(mode);
    // Reset filters when mode changes
    setSearchQuery('');
    setSelectedRegion('전체');
  }

  function handleHospitalPress(hospital: UniversityHospital) {
    Haptics.selectionAsync().catch(() => null);
    selectHospital(hospital.code);
  }

  function handleClearHospital() {
    // Stay in 대학병원 mode but clear specific hospital
    if (currentMode === '대학병원') {
      selectMode('대학병원');
    }
    setSearchQuery('');
  }

  function pickCategory(key: string) {
    setHospital(key === currentCategory ? undefined : key);
  }

  function clearCategory() {
    setHospital(undefined);
  }

  // ---------------------------------------------------------------------------
  // Filtered hospital list
  // ---------------------------------------------------------------------------

  const filteredHospitals = useMemo(() => {
    const bySearch = searchQuery ? searchHospitals(searchQuery) : KOREAN_UNIVERSITY_HOSPITALS;
    if (selectedRegion === '전체') return bySearch;
    return bySearch.filter((h) => h.region === selectedRegion);
  }, [searchQuery, selectedRegion]);

  const clearSearch = useCallback(() => setSearchQuery(''), []);

  // ---------------------------------------------------------------------------
  // Render helpers
  // ---------------------------------------------------------------------------

  function renderModeSection() {
    return (
      <View className="px-5 gap-2">
        {MODE_CONFIGS.map((mc) => {
          const active = currentMode === mc.mode;
          return (
            <Pressable
              key={mc.mode}
              onPress={() => handleModePress(mc.mode)}
              className={`px-4 py-3.5 rounded-2xl flex-row items-center active:opacity-80 ${
                active
                  ? 'bg-brand-50 border border-brand-300'
                  : 'bg-white border border-bg-tertiary'
              }`}
              accessibilityRole="radio"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`${mc.label} 모드 선택`}
            >
              <Text className="text-2xl mr-3">{mc.icon}</Text>
              <View className="flex-1">
                <Text
                  className={`text-base font-extrabold ${
                    active ? 'text-brand-700' : 'text-fg-primary'
                  }`}
                >
                  {mc.label}
                </Text>
                <Text className="text-fg-tertiary text-2xs mt-0.5 leading-4">
                  {mc.desc}
                </Text>
              </View>
              {active ? (
                <Check size={16} color="#0F766E" strokeWidth={2.6} />
              ) : null}
            </Pressable>
          );
        })}
      </View>
    );
  }

  function renderHospitalSection() {
    if (currentMode !== '대학병원') return null;

    return (
      <View className="mt-6">
        {/* Sub-header */}
        <View className="px-5 pb-3 flex-row items-center justify-between">
          <Text className="text-fg-primary text-base font-extrabold">
            병원 선택 (선택 사항)
          </Text>
          {currentHospitalCode ? (
            <Pressable
              onPress={handleClearHospital}
              className="px-3 py-1.5 rounded-full bg-bg-secondary active:opacity-70 flex-row items-center"
              accessibilityRole="button"
              accessibilityLabel="병원 선택 해제"
            >
              <X size={11} color="#4E5968" strokeWidth={2.4} />
              <Text className="text-fg-secondary text-2xs font-bold ml-1">해제</Text>
            </Pressable>
          ) : null}
        </View>
        <Text className="text-fg-tertiary text-xs px-5 mb-3 leading-4">
          미선택 시 대학병원 기본 기준값 적용 — 병원별 목표치가 있으면 override
        </Text>

        {/* Search bar */}
        <View className="mx-5 mb-3 flex-row items-center bg-bg-secondary rounded-xl px-3 py-2.5">
          <Search size={16} color="#8B95A1" strokeWidth={2} />
          <TextInput
            className="flex-1 ml-2 text-sm text-fg-primary"
            placeholder="병원 이름으로 검색"
            placeholderTextColor={fg.tertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
            accessibilityLabel="병원 이름 검색"
          />
          {searchQuery ? (
            <Pressable onPress={clearSearch} hitSlop={8}>
              <X size={14} color="#8B95A1" strokeWidth={2.2} />
            </Pressable>
          ) : null}
        </View>

        {/* Region filter chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="px-5 gap-2 pb-3"
        >
          {REGIONS.map((region) => {
            const active = selectedRegion === region;
            return (
              <Pressable
                key={region}
                onPress={() => setSelectedRegion(region)}
                className={`px-3 py-1.5 rounded-full border active:opacity-70 ${
                  active
                    ? 'bg-brand-100 border-brand-300'
                    : 'bg-white border-bg-tertiary'
                }`}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                accessibilityLabel={`${region} 지역 필터`}
              >
                <Text
                  className={`text-xs font-bold ${
                    active ? 'text-brand-700' : 'text-fg-secondary'
                  }`}
                >
                  {region}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Hospital list */}
        <View className="px-5 gap-2">
          {filteredHospitals.length === 0 ? (
            <View className="py-8 items-center">
              <Text className="text-fg-tertiary text-sm">검색 결과 없음</Text>
            </View>
          ) : (
            filteredHospitals.map((hospital) => {
              const active = currentHospitalCode === hospital.code;
              const hasOverride = !!hospital.protocol_overrides;
              return (
                <Pressable
                  key={hospital.code}
                  onPress={() => handleHospitalPress(hospital)}
                  className={`px-4 py-3 rounded-2xl flex-row items-center active:opacity-80 ${
                    active
                      ? 'bg-brand-50 border border-brand-300'
                      : 'bg-white border border-bg-tertiary'
                  }`}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={`${hospital.name_ko} 선택`}
                >
                  <View className="flex-1">
                    <Text
                      className={`text-sm font-extrabold ${
                        active ? 'text-brand-700' : 'text-fg-primary'
                      }`}
                    >
                      {hospital.name_ko}
                    </Text>
                    <View className="flex-row items-center gap-1.5 mt-0.5 flex-wrap">
                      {hospital.affiliated_school ? (
                        <Text className="text-fg-tertiary text-2xs">
                          {hospital.affiliated_school}
                        </Text>
                      ) : null}
                      {hasOverride ? (
                        <View className="bg-green-50 border border-green-200 px-1.5 py-0.5 rounded-md">
                          <Text className="text-green-700 text-2xs font-bold">
                            QI 기준값 있음
                          </Text>
                        </View>
                      ) : null}
                    </View>
                  </View>
                  {active ? (
                    <Check size={16} color="#0F766E" strokeWidth={2.6} />
                  ) : null}
                </Pressable>
              );
            })
          )}
        </View>
      </View>
    );
  }

  function renderProtocolSummary() {
    const hasSelection = currentMode !== null;
    if (!hasSelection) return null;

    const hospitalLabel =
      currentMode === '대학병원' && currentHospitalCode
        ? config.name_ko
        : currentMode === '대학병원'
          ? '대학병원 기준 (병원 미선택)'
          : config.name_ko;

    return (
      <View className="mx-5 mt-6 bg-token-surface-elevated dark:bg-bg-d-secondary border border-token-border dark:border-bg-d-tertiary rounded-2xl px-4 py-4">
        <View className="flex-row items-center mb-3">
          <Building2 size={13} color="#0F766E" strokeWidth={2.2} />
          <Text className="text-fg-tertiary text-2xs font-extrabold tracking-wide ml-1.5 uppercase">
            현재 적용 중인 timer 기준
          </Text>
        </View>
        <Text className="text-fg-primary text-sm font-bold mb-3">{hospitalLabel}</Text>
        <View className="gap-1.5">
          <ProtocolRow label="STEMI D2B" value={`${config.stemi_d2b_target_min}분`} />
          <ProtocolRow label="패혈증 bundle" value={`${config.sepsis_bundle_target_h}시간`} />
          <ProtocolRow label="AMI 약물치료" value={`${config.ami_door_to_drug_min}분`} />
          <ProtocolRow label="Stroke tPA" value={`${config.stroke_door_to_needle_min}분`} />
          <ProtocolRow label="Code blue" value={`${config.code_blue_response_target_sec}초`} />
        </View>
        <Text className="text-fg-tertiary text-2xs mt-2.5">
          추정값 — 의국 공식 자료 우선
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} className="flex-1">
        <ScrollView
          contentContainerClassName="pb-28"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* ---- Header ---- */}
          <View className="flex-row items-center px-2 pt-1 pb-3">
            <Pressable onPress={() => router.back()} className="p-3 active:opacity-60">
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <Text className="text-fg-primary text-base font-extrabold ml-1">내 병원 설정</Text>
          </View>

          {/* ====================================================
              SECTION 1 — Mode picker
              ==================================================== */}
          <View className="px-5 pb-4">
            <Text className="text-fg-primary text-2xl font-extrabold tracking-tight">
              병원 유형 선택
            </Text>
            <Text className="text-fg-secondary text-sm mt-1.5 leading-5">
              임상 카드의 timer 기준값이 선택한 유형의 목표치로 표시됩니다.
            </Text>
            <Text className="text-fg-tertiary text-xs mt-1 leading-4">
              timer 는 발표·QI 보고서 추정값 — 의국 공식 자료 우선
            </Text>
          </View>

          {renderModeSection()}

          {/* ====================================================
              SECTION 2 — University hospital picker (conditional)
              ==================================================== */}
          {renderHospitalSection()}

          {/* ====================================================
              SECTION 3 — Protocol summary
              ==================================================== */}
          {renderProtocolSummary()}

          {/* ====================================================
              SECTION 3b — 의국 프로토콜 banner (Round 132)
              Only shown when mode === '대학병원' AND hospitalCode set.
              ==================================================== */}
          {currentMode === '대학병원' && currentHospitalCode ? (
            <View className="mx-5 mt-4">
              <View className="bg-brand-50 border border-brand-200 rounded-2xl px-4 py-4 flex-row items-start">
                <View
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 10,
                    backgroundColor: '#E6F4F4',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: 12,
                    flexShrink: 0,
                  }}
                >
                  <ScrollText size={16} color="#0F7575" strokeWidth={2.2} />
                </View>
                <View className="flex-1">
                  <Text className="text-brand-700 text-sm font-bold leading-5">
                    이 병원의 의국 프로토콜을 업로드/조회 할 수 있어요
                  </Text>
                  <Text className="text-brand-600 text-xs mt-1 leading-4">
                    팀원이 작성한 프로토콜을 함께 관리하세요.
                  </Text>
                  <Pressable
                    onPress={() => router.push('/profile/protocols')}
                    className="mt-2.5 self-start px-3 py-1.5 bg-brand-700 rounded-xl active:opacity-80"
                    accessibilityRole="button"
                    accessibilityLabel="의국 프로토콜 보기"
                  >
                    <Text className="text-white text-xs font-bold">프로토콜 보기</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          ) : null}

          {/* ====================================================
              SECTION 4 — Community Category (Round 27, unchanged)
              ==================================================== */}
          <View className="px-5 mt-8 pb-4">
            <View className="flex-row items-center justify-between">
              <Text className="text-fg-primary text-lg font-extrabold tracking-tight">
                커뮤니티 소속
              </Text>
              {currentCategory ? (
                <Pressable
                  onPress={clearCategory}
                  className="px-3 py-1.5 rounded-full bg-bg-secondary active:opacity-70 flex-row items-center"
                >
                  <X size={11} color="#4E5968" strokeWidth={2.4} />
                  <Text className="text-fg-secondary text-2xs font-bold ml-1">해제</Text>
                </Pressable>
              ) : null}
            </View>
            <Text className="text-fg-secondary text-sm mt-1.5 leading-5">
              병원명은 저장되지 않습니다 — 카테고리만. 커뮤니티에서 같은 카테고리 노하우가 우선 노출됩니다.
            </Text>
          </View>

          <View className="px-5 gap-2">
            {(
              Object.entries(HOSPITAL_CATEGORIES) as [
                string,
                { labelKo: string; emoji: string; desc: string },
              ][]
            ).map(([key, meta]) => {
              const active = currentCategory === key;
              return (
                <Pressable
                  key={key}
                  onPress={() => pickCategory(key)}
                  className={`px-4 py-3.5 rounded-2xl flex-row items-center active:opacity-80 ${
                    active
                      ? 'bg-accent-50 border border-accent-300'
                      : 'bg-white border border-bg-tertiary'
                  }`}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                >
                  <Text className="text-2xl mr-3">{meta.emoji}</Text>
                  <View className="flex-1">
                    <Text
                      className={`text-base font-extrabold ${
                        active ? 'text-accent-700' : 'text-fg-primary'
                      }`}
                    >
                      {meta.labelKo}
                    </Text>
                    <Text className="text-fg-tertiary text-2xs mt-0.5">{meta.desc}</Text>
                  </View>
                  {active ? (
                    <Check size={16} color="#059669" strokeWidth={2.6} />
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* F120 — sticky disclaimer footer */}
      <DisclaimerFooter lang="ko" />
    </View>
  );
}

// ---------------------------------------------------------------------------
// Protocol row sub-component
// ---------------------------------------------------------------------------

function ProtocolRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row items-center">
      <Clock size={11} color="#0F766E" strokeWidth={2.2} />
      <Text className="text-fg-secondary text-xs font-bold ml-1.5 flex-1">{label}</Text>
      <Text className="text-fg-primary text-xs font-extrabold">{value}</Text>
    </View>
  );
}
