/**
 * Round 182 — /calc/drug/[drugId]
 *
 * 약물별 직접 deep-link 가능한 dose 계산기 화면.
 * DRUG_DOSE_CATALOG 에서 drugId 로 약물 조회 → calculateDose() 로 실시간 계산.
 *
 * 입력: 체중(kg), eGFR(mL/min/1.73m²)
 * 출력: displayDose, safeRange, warnings, safetyLabel
 *
 * 간기능 advisory: notesKo 에 "간" 포함 시 Phase 1 안내 노트 표시.
 *
 * F250 준수: 명사형 라벨만 — "참고 용량", "조정 참고", "주의 항목"
 *           "처방/투여/시행/권고/처치" 절대 X.
 * F120 DisclaimerFooter 필수.
 */

import * as Linking from 'expo-linking';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import {
  AlertTriangle,
  ChevronLeft,
  ExternalLink,
  FlaskConical,
  Info,
  RotateCcw,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { fg } from '@/theme/tokens';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  calculateDose,
  type DoseCalcResult,
} from '@/data/drugDoseCalculator';
import { DRUG_DOSE_CATALOG, type DrugDose } from '@/data/drugDoseCatalog';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';

// ---------------------------------------------------------------------------
// 안전 라벨 → 색상
// ---------------------------------------------------------------------------

const SAFETY_TONE = {
  reference:       { bg: '#F0FAF9', border: '#A7DDD9', dot: '#059669', text: '#065F46' },
  caution:         { bg: '#FFF9E6', border: '#FFD966', dot: '#D97706', text: '#92400E' },
  contraindicated: { bg: '#FEF2F2', border: '#FECACA', dot: '#DC2626', text: '#991B1B' },
} as const;

const SAFETY_LABEL_KO: Record<DoseCalcResult['safetyLabel'], string> = {
  reference:       '참고 용량',
  caution:         '조정 참고',
  contraindicated: '금기 참고',
};

// ---------------------------------------------------------------------------
// 입력 행
// ---------------------------------------------------------------------------

interface InputRowProps {
  label: string;
  unit: string;
  placeholder: string;
  value: string;
  onChangeText: (v: string) => void;
  isLast?: boolean;
}

function InputRow({ label, unit, placeholder, value, onChangeText, isLast }: InputRowProps) {
  return (
    <View className={`px-4 py-3 ${!isLast ? 'border-b border-bg-tertiary' : ''}`}>
      <Text className="text-fg-tertiary text-2xs font-bold mb-1">{label}</Text>
      <View className="flex-row items-center">
        <TextInput
          value={value}
          onChangeText={(t) => onChangeText(t.replace(/[^0-9.]/g, ''))}
          placeholder={placeholder}
          placeholderTextColor={fg.tertiary}
          keyboardType="decimal-pad"
          inputMode="decimal"
          className="flex-1 text-fg-primary text-xl font-extrabold py-1"
          accessibilityLabel={`${label} 숫자 입력`}
        />
        <Text className="text-fg-tertiary text-sm ml-2">{unit}</Text>
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// 결과 패널
// ---------------------------------------------------------------------------

function ResultPanel({ result }: { result: DoseCalcResult | null }) {
  if (!result) {
    return (
      <View className="bg-bg-secondary rounded-3xl p-5 mt-6 mx-5">
        <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
          결과
        </Text>
        <Text className="text-fg-tertiary text-base">
          값을 입력하면 결과가 즉시 계산돼요.
        </Text>
      </View>
    );
  }

  const tone = SAFETY_TONE[result.safetyLabel];
  const labelKo = SAFETY_LABEL_KO[result.safetyLabel];

  return (
    <View
      style={{
        backgroundColor: tone.bg,
        borderWidth: 1,
        borderColor: tone.border,
        borderRadius: 24,
        padding: 20,
        marginTop: 24,
        marginHorizontal: 20,
      }}
    >
      {/* 상태 배지 */}
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
        <View
          style={{
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: tone.dot,
            marginRight: 6,
          }}
        />
        <Text
          style={{
            color: tone.text,
            fontSize: 10,
            fontWeight: '800',
            letterSpacing: 1,
            textTransform: 'uppercase',
          }}
        >
          {labelKo}
        </Text>
      </View>

      {/* 참고 용량 */}
      <Eyebrow>참고 용량</Eyebrow>
      <Text
        style={{
          fontSize: 17,
          fontWeight: '700',
          color: '#191F28',
          lineHeight: 24,
          marginTop: 4,
          marginBottom: result.safeRange ? 8 : 0,
        }}
      >
        {result.displayDose}
      </Text>

      {/* 안전 범위 */}
      {result.safeRange ? (
        <View
          style={{
            backgroundColor: 'rgba(0,0,0,0.04)',
            borderRadius: 8,
            paddingHorizontal: 10,
            paddingVertical: 6,
            marginBottom: 4,
          }}
        >
          <Text style={{ color: '#4E5968', fontSize: 12, lineHeight: 16 }}>
            {result.safeRange}
          </Text>
        </View>
      ) : null}

      {/* 경고 목록 */}
      {result.warnings.length > 0 ? (
        <View style={{ marginTop: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
            <AlertTriangle size={11} color="#D97706" strokeWidth={2.4} />
            <View style={{ marginLeft: 5 }}>
              <Eyebrow>주의 항목</Eyebrow>
            </View>
          </View>
          {result.warnings.map((w, i) => (
            <View key={i} style={{ flexDirection: 'row', marginTop: 4 }}>
              <Text style={{ color: '#D97706', fontSize: 11, marginRight: 5, marginTop: 1 }}>•</Text>
              <Text style={{ color: '#191F28', fontSize: 12, lineHeight: 17, flex: 1 }}>{w}</Text>
            </View>
          ))}
        </View>
      ) : null}

      <Text style={{ color: '#8B95A1', fontSize: 10, marginTop: 14, lineHeight: 14 }}>
        공식 결과만 표시. 임상 판단은 의료진의 책임입니다.
      </Text>
    </View>
  );
}

// ---------------------------------------------------------------------------
// 간기능 advisory (Phase 1 안내)
// ---------------------------------------------------------------------------

function HepaticAdvisory({ drug }: { drug: DrugDose }) {
  const needsAdvisory =
    drug.notesKo.includes('간') ||
    drug.notesKo.toLowerCase().includes('hepatic') ||
    drug.notesKo.toLowerCase().includes('liver');

  if (!needsAdvisory) return null;

  return (
    <View
      style={{
        backgroundColor: '#F0F4FF',
        borderWidth: 1,
        borderColor: '#C7D2FE',
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 10,
        marginTop: 12,
        marginHorizontal: 20,
        flexDirection: 'row',
        alignItems: 'flex-start',
      }}
    >
      <Info
        size={13}
        color="#4F46E5"
        strokeWidth={2.2}
        style={{ marginTop: 1, marginRight: 8 }}
      />
      <Text style={{ color: '#3730A3', fontSize: 11, lineHeight: 16, flex: 1 }}>
        간 기능 조정은 학회 가이드 참고 — Phase 1 자동 계산 추가 예정입니다.
      </Text>
    </View>
  );
}

// ---------------------------------------------------------------------------
// 404 화면
// ---------------------------------------------------------------------------

function NotFoundScreen() {
  const router = useRouter();
  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} className="flex-1">
        <View className="flex-row items-center px-2 pt-1 pb-3">
          <Pressable
            onPress={() => router.back()}
            className="p-3 active:opacity-60"
            accessibilityRole="button"
            accessibilityLabel="뒤로"
          >
            <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
          </Pressable>
        </View>
        <View className="items-center pt-16 px-8">
          <View className="w-16 h-16 rounded-full bg-bg-secondary items-center justify-center mb-5">
            <AlertTriangle size={28} color="#8B95A1" strokeWidth={2} />
          </View>
          <Text className="text-fg-primary text-xl font-extrabold tracking-tight">
            약물을 찾을 수 없어요
          </Text>
          <Text className="text-fg-secondary text-sm mt-2 text-center leading-5">
            약물 목록에서 다시 검색해 보세요.
          </Text>
          <Pressable
            onPress={() => router.back()}
            className="mt-6 bg-accent-500 rounded-2xl px-6 py-3 active:opacity-80"
            accessibilityRole="button"
            accessibilityLabel="목록으로 돌아가기"
          >
            <Text className="text-white font-bold text-sm">목록으로 돌아가기</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

// ---------------------------------------------------------------------------
// 메인 화면
// ---------------------------------------------------------------------------

export default function DrugDoseDetailScreen() {
  const router = useRouter();
  const { drugId } = useLocalSearchParams<{ drugId: string }>();

  const drug = drugId ? DRUG_DOSE_CATALOG[drugId] : undefined;

  const [weightKg, setWeightKg] = useState('');
  const [eGFR, setEGFR] = useState('');

  const result = useMemo<DoseCalcResult | null>(() => {
    if (!drug) return null;
    const wKg = parseFloat(weightKg);
    const egfr = parseFloat(eGFR);
    return calculateDose({
      drugId: drug.id,
      weightKg: Number.isFinite(wKg) && wKg > 0 ? wKg : undefined,
      eGFR: Number.isFinite(egfr) && egfr >= 0 ? egfr : undefined,
    });
  }, [drug, weightKg, eGFR]);

  const anyTouched = weightKg.length > 0 || eGFR.length > 0;

  function reset() {
    setWeightKg('');
    setEGFR('');
  }

  async function openSource() {
    if (!drug?.sourceUrl) return;
    if (await Linking.canOpenURL(drug.sourceUrl)) {
      await Linking.openURL(drug.sourceUrl);
    } else {
      Alert.alert('열 수 없음', `브라우저에서 열어주세요:\n${drug.sourceUrl}`);
    }
  }

  if (!drug) return <NotFoundScreen />;

  const needsWeight =
    drug.formulaType === 'weight-mg-per-kg' || drug.formulaType === 'weight-eGFR';
  const needsEGFR =
    drug.formulaType === 'eGFR-stage' || drug.formulaType === 'weight-eGFR';

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false, animation: 'slide_from_right' }} />
      <SafeAreaView edges={['top']} className="flex-1">
        <ScrollView
          contentContainerClassName="pb-44"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* 헤더 */}
          <View className="flex-row items-center justify-between px-2 pt-1 pb-2">
            <Pressable
              onPress={() => router.back()}
              className="p-3 active:opacity-60"
              accessibilityRole="button"
              accessibilityLabel="뒤로"
            >
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            {anyTouched ? (
              <Pressable
                onPress={reset}
                className="flex-row items-center px-3 py-2 rounded-full bg-bg-secondary active:opacity-70 mr-2"
                accessibilityRole="button"
                accessibilityLabel="입력 초기화"
              >
                <RotateCcw size={14} color="#4E5968" strokeWidth={2.2} />
                <Text className="text-fg-secondary text-xs font-bold ml-1">초기화</Text>
              </Pressable>
            ) : null}
          </View>

          {/* 타이틀 블록 */}
          <View className="px-5 pt-2 pb-4">
            {/* 카테고리 배지 */}
            <View
              style={{
                alignSelf: 'flex-start',
                backgroundColor: '#BFE3E3',
                borderRadius: 8,
                paddingHorizontal: 10,
                paddingVertical: 4,
                marginBottom: 10,
              }}
            >
              <Text style={{ color: '#084848', fontSize: 11, fontWeight: '800', letterSpacing: 0.3 }}>
                {drug.categoryKo}
              </Text>
            </View>

            {/* 약물명 */}
            <Text
              style={{
                fontSize: 26,
                fontWeight: '800',
                color: '#191F28',
                letterSpacing: -0.6,
                lineHeight: 32,
              }}
            >
              {drug.nameKo}
            </Text>
            <Text className="text-fg-secondary text-sm mt-1">{drug.nameEn}</Text>

            {/* 분과 chips */}
            <View className="flex-row flex-wrap gap-1.5 mt-3">
              {drug.departments.map((dept) => (
                <View key={dept} className="bg-bg-secondary rounded-lg px-2.5 py-1">
                  <Text className="text-fg-secondary text-xs font-bold">{dept}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* 참고 안내 */}
          <View className="px-5 mb-2">
            <View className="flex-row items-center">
              <FlaskConical size={11} color="#0F7575" strokeWidth={2.4} />
              <Text className="text-brand-700 text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                참고 용량 계산 — 진료 판단 대체 X
              </Text>
            </View>
          </View>

          {/* 입력 폼 */}
          <View className="mx-5 mt-3">
            <Eyebrow>입력</Eyebrow>
            <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm mt-2">
              {needsWeight ? (
                <InputRow
                  label="체중"
                  unit="kg"
                  placeholder="70"
                  value={weightKg}
                  onChangeText={setWeightKg}
                  isLast={!needsEGFR}
                />
              ) : null}
              {needsEGFR ? (
                <InputRow
                  label="eGFR"
                  unit="mL/min/1.73m²"
                  placeholder="60"
                  value={eGFR}
                  onChangeText={setEGFR}
                  isLast
                />
              ) : null}
              {!needsWeight && !needsEGFR ? (
                <View className="px-4 py-4">
                  <Text className="text-fg-tertiary text-sm">
                    고정 용량 — 입력 불필요
                  </Text>
                </View>
              ) : null}
            </View>
          </View>

          {/* 결과 패널 */}
          <ResultPanel result={result} />

          {/* 간기능 advisory */}
          <HepaticAdvisory drug={drug} />

          {/* 약물 참고 안내 */}
          <View className="mx-5 mt-4 bg-bg-secondary rounded-2xl p-4">
            <Eyebrow>약물 참고</Eyebrow>
            <Text className="text-fg-primary text-sm leading-5 mt-1">{drug.notesKo}</Text>
          </View>

          {/* 출처 링크 */}
          <View className="mx-5 mt-3">
            <Pressable
              onPress={openSource}
              className="bg-white border border-bg-tertiary rounded-2xl px-4 py-3.5 flex-row items-center justify-between active:bg-bg-secondary shadow-sm"
              accessibilityRole="link"
              accessibilityLabel="출처 가이드라인 외부 페이지에서 보기"
            >
              <View className="flex-row items-center flex-1">
                <ExternalLink size={15} color="#059669" strokeWidth={2.4} />
                <Text className="text-fg-primary text-sm font-bold ml-2">
                  출처 가이드라인 보기
                </Text>
              </View>
              <Text className="text-fg-tertiary text-xs ml-2" numberOfLines={1}>
                학회 · KFDA
              </Text>
            </Pressable>
          </View>

          {/* 의료기기 면책 */}
          <View className="mt-5 mx-5 bg-warning/5 border border-warning/30 rounded-2xl px-4 py-3">
            <Text className="text-fg-secondary text-2xs leading-5">
              본 계산기는 공식 결과만 제공합니다. 약물 용량은 환자 상황에 맞춰
              의료인이 직접 확인해야 합니다.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>

      <DisclaimerFooter lang="ko" />
    </View>
  );
}
