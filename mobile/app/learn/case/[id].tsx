/**
 * Learn — Case Simulation screen.
 *
 * Shows a fictional clinical case (history, vitals, labs).
 * User enters differential considerations and plan.
 * Submit → feedback with teaching points.
 *
 * is_fictional = true enforced — badge always shown.
 * DisclaimerFooter mandatory (F120).
 * No PHI stored — all cases are generated/fictional.
 *
 * Area 1 — EDU03.
 */

import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import {
  AlertTriangle,
  BookOpen,
  ChevronLeft,
  FlaskConical,
  GraduationCap,
  Heart,
  Send,
  Thermometer,
} from 'lucide-react-native';
import { useState } from 'react';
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

import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';

// ---------------------------------------------------------------------------
// Fictional case data (is_fictional = true enforced)
// ---------------------------------------------------------------------------

interface LabItem {
  name: string;
  value: string;
  flagged?: boolean;
}

interface CaseData {
  id: string;
  is_fictional: true; // enforced
  title: string;
  specialty: string;
  presentation: string;
  history: string;
  vitals: {
    bp: string;
    hr: string;
    rr: string;
    temp: string;
    spo2: string;
  };
  labs: LabItem[];
  teachingPoints: string[];
  keyDiagnosis: string;
  keyScore?: { name: string; path: string };
}

const FICTIONAL_CASES: CaseData[] = [
  {
    id: 'case_01',
    is_fictional: true,
    title: '65세 남성, 발열과 기침',
    specialty: '호흡기/감염',
    presentation:
      '65세 남성이 3일간의 발열(38.4°C), 생산성 기침, 우측 흉막성 흉통으로 응급실 내원.',
    history:
      '당뇨병(DM2, metformin 복용 중), 30갑년 흡연력. 최근 독감 예방접종 X. 신체검사: 우측 폐기저부 탁음 및 호흡음 감소.',
    vitals: { bp: '128/78', hr: '102', rr: '24', temp: '38.4°C', spo2: '94% (room air)' },
    labs: [
      { name: 'WBC', value: '14,200 /μL', flagged: true },
      { name: 'CRP', value: '12.4 mg/dL', flagged: true },
      { name: 'BUN', value: '22 mg/dL', flagged: true },
      { name: 'Cr', value: '1.1 mg/dL' },
      { name: 'Na', value: '134 mEq/L', flagged: true },
      { name: 'Glucose', value: '178 mg/dL', flagged: true },
      { name: 'SpO2', value: '94%', flagged: true },
    ],
    keyDiagnosis: '지역사회 획득 폐렴 (CAP)',
    keyScore: { name: 'CURB-65 계산기', path: '/scores/curb65' },
    teachingPoints: [
      'CURB-65: Confusion(0) + BUN>19(1) + RR≥30(0) + BP<90/60(0) + Age≥65(1) = 2점 → 입원 고려.',
      '흉부 X선 및 혈액배양 2세트 채취 후 항생제 시작 (delay < 4시간 목표).',
      '당뇨 환자는 CAP 중증도 과소평가 가능 — CRP/PCT 추가 모니터링.',
      '산소 목표 SpO2 ≥ 92-94% (COPD 기왕력 있으면 88-92%).',
    ],
  },
  {
    id: 'case_02',
    is_fictional: true,
    title: '72세 여성, 갑작스런 두근거림',
    specialty: '심장내과',
    presentation:
      '72세 여성이 4시간 전부터 시작된 두근거림, 경미한 흉부 불편감으로 내원. 실신력 없음.',
    history:
      '고혈압(amlodipine), 고지혈증. 갑상선 질환 없음. 심전도: 불규칙 RR간격, P파 없음, 심박수 110-130회/분.',
    vitals: { bp: '142/88', hr: '118 (불규칙)', rr: '18', temp: '36.8°C', spo2: '97%' },
    labs: [
      { name: 'TSH', value: '1.2 mIU/L' },
      { name: 'K', value: '3.6 mEq/L' },
      { name: 'Cr', value: '0.9 mg/dL' },
      { name: 'Troponin I', value: '< 0.01 ng/mL' },
      { name: 'BNP', value: '145 pg/mL', flagged: true },
      { name: 'INR', value: '1.0' },
    ],
    keyDiagnosis: '새로 발생한 심방세동 (AF with RVR)',
    keyScore: { name: 'CHA₂DS₂-VASc 계산기', path: '/scores/cha2ds2_vasc' },
    teachingPoints: [
      'CHA₂DS₂-VASc: CHF(0)+HT(1)+Age≥75(2)+DM(0)+Stroke(0)+VD(0)+Age65-74(0)+Sx(1) = 4점 → 항응고 치료 강력 고려.',
      '발작 시작 ≤ 48시간: 율동전환 가능. > 48시간 또는 불명: 항응고 시작 후 TEE 또는 3주 항응고 후 전환.',
      '심박수 조절 목표 (rate control): 안정 시 < 80회/분, 운동 시 < 110회/분.',
      'ESC 2020 — 갑상선 기능, K+, 수분 상태 확인이 초기 평가 핵심.',
    ],
  },
  {
    id: 'case_03',
    is_fictional: true,
    title: '45세 남성, 우측 하복부 통증',
    specialty: '응급/외과',
    presentation: '45세 남성이 12시간 전부터 배꼽 주위에서 시작해 우측 하복부로 이동한 통증 내원.',
    history: '오심(+), 구토 1회, 식욕 저하. 발열 미미. 맥버니 포인트 압통 및 반발통 양성. Rovsing sign (+).',
    vitals: { bp: '124/76', hr: '96', rr: '16', temp: '37.8°C', spo2: '99%' },
    labs: [
      { name: 'WBC', value: '13,800 /μL', flagged: true },
      { name: 'Neutrophil', value: '86%', flagged: true },
      { name: 'CRP', value: '5.2 mg/dL', flagged: true },
      { name: 'Lipase', value: '34 U/L' },
      { name: 'UA', value: '정상' },
      { name: 'β-hCG', value: '해당 없음 (남성)' },
    ],
    keyDiagnosis: '급성 충수돌기염',
    teachingPoints: [
      'Alvarado score (MANTRELS): Migration(1)+Anorexia(1)+Nausea(1)+RLQ tenderness(2)+Rebound(1)+Elevated T(1)+Leukocytosis(2)+Left shift(1) = 총 10점 만점.',
      '이 케이스 Alvarado ≥ 7 → 외과 협진 및 CT 또는 초음파 시행.',
      'CT 복부-골반(조영제): 진단 민감도 94-98%. 방사선 노출 고려 시 초음파 우선.',
      '항생제 단독 vs 수술 — 합병증 없는 충수염에서 일부 연구 지지하나 재발률 고려 필요.',
    ],
  },
];

function getCaseById(id: string): CaseData | null {
  return FICTIONAL_CASES.find((c) => c.id === id) ?? FICTIONAL_CASES[0] ?? null;
}

// ---------------------------------------------------------------------------
// Feedback view (post-submit)
// ---------------------------------------------------------------------------

function FeedbackView({
  caseData,
  onReset,
}: {
  caseData: CaseData;
  onReset: () => void;
}) {
  const router = useRouter();
  return (
    <View className="mt-6">
      <View className="bg-accent-50 border border-accent-200 rounded-2xl p-5 mb-4">
        <View className="flex-row items-center mb-3">
          <GraduationCap size={16} color="#059669" strokeWidth={2.4} />
          <Text className="text-accent-700 text-sm font-extrabold ml-2">교육 포인트</Text>
        </View>
        <Text className="text-accent-800 text-sm font-bold mb-2">
          핵심 진단: {caseData.keyDiagnosis}
        </Text>
        {caseData.teachingPoints.map((pt, i) => (
          <View key={i} className="flex-row mt-2">
            <Text className="text-accent-700 text-xs font-bold mr-2">{i + 1}.</Text>
            <Text className="text-fg-secondary text-xs leading-5 flex-1">{pt}</Text>
          </View>
        ))}
      </View>

      {caseData.keyScore ? (
        <Pressable
          onPress={() => router.push(caseData.keyScore!.path as never)}
          className="bg-white border border-bg-tertiary rounded-2xl px-4 py-3.5 flex-row items-center justify-between active:bg-bg-secondary shadow-sm mb-4"
          accessibilityRole="button"
          accessibilityLabel={`${caseData.keyScore.name} 열기`}
        >
          <View className="flex-row items-center flex-1">
            <BookOpen size={16} color="#059669" strokeWidth={2.4} />
            <Text className="text-fg-primary text-sm font-bold ml-2">{caseData.keyScore.name}</Text>
          </View>
          <Text className="text-accent-600 text-sm font-extrabold">→</Text>
        </Pressable>
      ) : null}

      <Pressable
        onPress={onReset}
        className="bg-bg-secondary border border-bg-tertiary rounded-2xl py-4 items-center active:bg-bg-tertiary"
        accessibilityRole="button"
        accessibilityLabel="다시 풀기"
      >
        <Text className="text-fg-secondary text-sm font-bold">다시 풀기</Text>
      </Pressable>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------

export default function CaseScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const caseData = getCaseById(id ?? '');

  const [differential, setDifferential] = useState('');
  const [plan, setPlan] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!caseData) {
    return (
      <View className="flex-1 bg-bg-primary">
        <Stack.Screen options={{ headerShown: false }} />
        <SafeAreaView edges={['top']} className="flex-1 items-center justify-center px-8">
          <AlertTriangle size={32} color="#8B95A1" strokeWidth={2} />
          <Text className="text-fg-primary text-xl font-extrabold mt-4">케이스를 찾을 수 없어요</Text>
        </SafeAreaView>
        <DisclaimerFooter lang="ko" />
      </View>
    );
  }

  function handleSubmit() {
    if (!differential.trim() && !plan.trim()) return;
    setSubmitted(true);
  }

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false, animation: 'slide_from_right' }} />
      <SafeAreaView edges={['top']} className="flex-1">
        <KeyboardAvoidingView
          className="flex-1"
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView
            contentContainerClassName="px-5 pb-32"
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Header */}
            <View className="flex-row items-center pt-1 pb-3">
              <Pressable
                onPress={() => router.back()}
                className="p-3 active:opacity-60"
                accessibilityRole="button"
                accessibilityLabel="뒤로"
              >
                <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
              </Pressable>
              <Text className="text-fg-primary text-base font-extrabold ml-1">케이스 학습</Text>
            </View>

            {/* Fictional badge — is_fictional = true enforced */}
            <View className="flex-row items-center bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 mb-4">
              <GraduationCap size={14} color="#92400E" strokeWidth={2.4} />
              <Text className="text-amber-800 text-xs font-extrabold ml-2">
                학습용 가상 케이스 — 실제 환자 아님
              </Text>
            </View>

            {/* Title */}
            <View className="bg-brand-50 self-start px-2 py-0.5 rounded-md mb-2">
              <Text className="text-brand-700 text-2xs font-extrabold tracking-wide">
                {caseData.specialty}
              </Text>
            </View>
            <Text className="text-fg-primary text-2xl font-extrabold tracking-tight leading-8 mb-1">
              {caseData.title}
            </Text>

            {/* Presentation */}
            <View className="bg-white border border-bg-tertiary rounded-2xl p-4 mt-4 shadow-sm">
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
                주호소 / 현병력
              </Text>
              <Text className="text-fg-primary text-sm leading-6">{caseData.presentation}</Text>
              <View className="h-px bg-bg-tertiary my-3" />
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
                과거력 / 신체검사
              </Text>
              <Text className="text-fg-primary text-sm leading-6">{caseData.history}</Text>
            </View>

            {/* Vitals */}
            <View className="mt-4">
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
                활력징후
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {[
                  { icon: Heart, label: 'BP', value: caseData.vitals.bp },
                  { icon: Heart, label: 'HR', value: caseData.vitals.hr },
                  { icon: Thermometer, label: 'RR', value: caseData.vitals.rr },
                  { icon: Thermometer, label: 'T', value: caseData.vitals.temp },
                  { icon: FlaskConical, label: 'SpO2', value: caseData.vitals.spo2 },
                ].map((v) => (
                  <View
                    key={v.label}
                    className="bg-white border border-bg-tertiary rounded-xl px-3 py-2 items-center min-w-[80px]"
                  >
                    <Text className="text-fg-tertiary text-2xs font-bold">{v.label}</Text>
                    <Text className="text-fg-primary text-sm font-extrabold tabular-nums mt-0.5">
                      {v.value}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Labs */}
            <View className="mt-4">
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
                검사 결과
              </Text>
              <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                {caseData.labs.map((lab, i) => (
                  <View
                    key={i}
                    className={`flex-row items-center px-4 py-2.5 ${
                      i < caseData.labs.length - 1 ? 'border-b border-bg-tertiary' : ''
                    }`}
                  >
                    <Text className="text-fg-secondary text-sm flex-1">{lab.name}</Text>
                    <Text
                      className={`text-sm font-semibold tabular-nums ${
                        lab.flagged ? 'text-warning' : 'text-fg-primary'
                      }`}
                    >
                      {lab.value}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Input section */}
            {!submitted ? (
              <View className="mt-6">
                <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widests uppercase mb-3">
                  감별 진단 고려 사항
                </Text>
                <TextInput
                  value={differential}
                  onChangeText={setDifferential}
                  placeholder="감별 진단을 입력하세요..."
                  placeholderTextColor="#8B95A1"
                  multiline
                  numberOfLines={4}
                  className="bg-white border border-bg-tertiary rounded-2xl px-4 py-3 text-fg-primary text-sm leading-5 min-h-[96px]"
                  style={{ textAlignVertical: 'top' }}
                  accessibilityLabel="감별 진단 입력"
                />

                <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widests uppercase mt-4 mb-3">
                  초기 접근 계획
                </Text>
                <TextInput
                  value={plan}
                  onChangeText={setPlan}
                  placeholder="검사, 모니터링 계획을 입력하세요..."
                  placeholderTextColor="#8B95A1"
                  multiline
                  numberOfLines={4}
                  className="bg-white border border-bg-tertiary rounded-2xl px-4 py-3 text-fg-primary text-sm leading-5 min-h-[96px]"
                  style={{ textAlignVertical: 'top' }}
                  accessibilityLabel="초기 계획 입력"
                />

                <Pressable
                  onPress={handleSubmit}
                  disabled={!differential.trim() && !plan.trim()}
                  className={`mt-5 rounded-2xl py-4 items-center flex-row justify-center shadow-sm ${
                    differential.trim() || plan.trim()
                      ? 'bg-accent-500 active:bg-accent-600'
                      : 'bg-bg-tertiary'
                  }`}
                  accessibilityRole="button"
                  accessibilityLabel="제출하고 교육 포인트 확인"
                >
                  <Send
                    size={16}
                    color={differential.trim() || plan.trim() ? '#FFFFFF' : '#8B95A1'}
                    strokeWidth={2.4}
                  />
                  <Text
                    className={`text-base font-extrabold ml-2 ${
                      differential.trim() || plan.trim() ? 'text-white' : 'text-fg-tertiary'
                    }`}
                  >
                    제출 및 교육 포인트 확인
                  </Text>
                </Pressable>

                <Text className="text-fg-tertiary text-2xs text-center mt-3 leading-4">
                  가상 케이스 · AI 채점 없음 · 자가 학습용
                </Text>
              </View>
            ) : (
              <FeedbackView caseData={caseData} onReset={() => setSubmitted(false)} />
            )}

            {/* Disclaimer inline */}
            <View className="mt-6 bg-warning/5 border border-warning/20 rounded-2xl px-4 py-3">
              <Text className="text-fg-secondary text-2xs leading-5">
                본 케이스는 학습 목적의 가상 사례입니다. 실제 임상 상황에 적용 불가.
                진료 판단은 의료진이 직접 내려야 합니다.
              </Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>

      <DisclaimerFooter lang="ko" />
    </View>
  );
}
