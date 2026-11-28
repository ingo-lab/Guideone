/**
 * Learn — Case Simulation screen.
 *
 * Shows a fictional clinical case (history, vitals, labs, imaging).
 * User enters differential considerations and plan.
 * Submit → feedback with teaching points.
 * Related guidelines + scores + textbook references shown as chips.
 *
 * is_fictional = true enforced — badge always shown.
 * DisclaimerFooter mandatory (F120).
 * F250: "considerations" not "diagnosis".
 * No PHI stored — all cases are fictional teaching material.
 *
 * Data layer: mockCases.ts (27 cases across 9 specialties).
 *
 * Area 1 — EDU03.
 */

import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import {
  AlertTriangle,
  BookOpen,
  Calculator,
  ChevronLeft,
  ClipboardList,
  ExternalLink,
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
import { fg } from '@/theme/tokens';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  ALL_MOCK_CASES,
  getCaseById,
  getCasesBySpecialtyOrParent,
  type MockCase,
} from '@/data/mockCases';
import { useAuthStore } from '@/stores/auth';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';

// ---------------------------------------------------------------------------
// Difficulty → display label
// ---------------------------------------------------------------------------

const DIFFICULTY_LABEL: Record<MockCase['difficulty'], string> = {
  student: '실습생',
  intern: '인턴',
  resident: '레지던트',
};

// ---------------------------------------------------------------------------
// Specialty code → display label
// ---------------------------------------------------------------------------

const SPECIALTY_DISPLAY: Record<string, string> = {
  internal_medicine: '내과',
  general_surgery: '외과',
  pediatrics: '소아과',
  obstetrics_gynecology: '산부인과',
  psychiatry: '정신과',
  emergency: '응급의학과',
  neurology: '신경과',
  orthopedics: '정형외과',
  family_medicine: '가정의학과',
  // Match specialtyModes keys as fallback
  cardiology: '순환기내과',
  pulmonology: '호흡기내과',
  gastroenterology: '소화기내과',
  nephrology: '신장내과',
  endocrinology: '내분비내과',
  infectious_disease: '감염내과',
  hematology_oncology: '혈액종양내과',
  rheumatology: '류마티스내과',
  dermatology: '피부과',
  ophthalmology: '안과',
  ent: '이비인후과',
  urology: '비뇨의학과',
  cardiac_surgery: '흉부외과',
  neurosurgery: '신경외과',
  critical_care: '중환자의학과',
  preventive_medicine: '예방의학과',
};

// ---------------------------------------------------------------------------
// Chip component for related items
// ---------------------------------------------------------------------------

function Chip({
  label,
  variant,
  onPress,
}: {
  label: string;
  variant: 'guideline' | 'score' | 'textbook';
  onPress?: () => void;
}) {
  const styles = {
    guideline: {
      bg: 'bg-brand-50',
      border: 'border-brand-200',
      text: 'text-brand-700',
    },
    score: {
      bg: 'bg-accent-50',
      border: 'border-accent-200',
      text: 'text-accent-700',
    },
    textbook: {
      bg: 'bg-bg-secondary',
      border: 'border-bg-tertiary',
      text: 'text-fg-secondary',
    },
  };
  const s = styles[variant];

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        className={`flex-row items-center ${s.bg} border ${s.border} rounded-full px-2.5 py-1 mr-1.5 mb-1.5 active:opacity-70`}
        accessibilityRole="button"
        accessibilityLabel={label}
      >
        <ExternalLink size={9} color={variant === 'guideline' ? '#0F7575' : '#059669'} strokeWidth={2.4} />
        <Text className={`${s.text} text-2xs font-semibold ml-1`}>{label}</Text>
      </Pressable>
    );
  }
  return (
    <View className={`flex-row items-center ${s.bg} border ${s.border} rounded-full px-2.5 py-1 mr-1.5 mb-1.5`}>
      <Text className={`${s.text} text-2xs font-medium`}>{label}</Text>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Feedback view (post-submit)
// ---------------------------------------------------------------------------

function FeedbackView({
  caseData,
  onReset,
}: {
  caseData: MockCase;
  onReset: () => void;
}) {
  const router = useRouter();
  return (
    <View className="mt-6">
      {/* Teaching points */}
      <View className="bg-accent-50 border border-accent-200 rounded-2xl p-5 mb-4">
        <View className="flex-row items-center mb-3">
          <GraduationCap size={16} color="#059669" strokeWidth={2.4} />
          <Text className="text-accent-700 text-sm font-extrabold ml-2">교육 포인트</Text>
        </View>
        {caseData.teachingPoints.map((pt, i) => (
          <View key={i} className="flex-row mt-2">
            <Text className="text-accent-700 text-xs font-bold mr-2">{i + 1}.</Text>
            <Text className="text-fg-secondary text-xs leading-5 flex-1">{pt}</Text>
          </View>
        ))}
      </View>

      {/* Related guideline chips */}
      {caseData.relatedGuidelines.length > 0 ? (
        <View className="mb-4">
          <View className="flex-row items-center mb-2">
            <ClipboardList size={13} color="#8B95A1" strokeWidth={2} />
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widests uppercase ml-1.5">
              관련 가이드라인
            </Text>
          </View>
          <View className="flex-row flex-wrap">
            {caseData.relatedGuidelines.map((tag) => (
              <Chip
                key={tag}
                label={tag.toUpperCase()}
                variant="guideline"
                onPress={() =>
                  router.push({ pathname: '/search', params: { q: tag } } as never)
                }
              />
            ))}
          </View>
        </View>
      ) : null}

      {/* Related score chips */}
      {caseData.relatedScores.length > 0 ? (
        <View className="mb-4">
          <View className="flex-row items-center mb-2">
            <Calculator size={13} color="#8B95A1" strokeWidth={2} />
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widests uppercase ml-1.5">
              관련 계산기
            </Text>
          </View>
          <View className="flex-row flex-wrap">
            {caseData.relatedScores.map((code) => (
              <Chip
                key={code}
                label={code.toUpperCase()}
                variant="score"
                onPress={() => router.push(`/scores/${code}` as never)}
              />
            ))}
          </View>
        </View>
      ) : null}

      {/* Textbook reference chips */}
      {caseData.textbookReferences.length > 0 ? (
        <View className="mb-4">
          <View className="flex-row items-center mb-2">
            <BookOpen size={13} color="#8B95A1" strokeWidth={2} />
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widests uppercase ml-1.5">
              교과서 참고
            </Text>
          </View>
          <View className="flex-row flex-wrap">
            {caseData.textbookReferences.map((ref) => (
              <Chip
                key={ref}
                label={ref}
                variant="textbook"
                onPress={() =>
                  router.push({ pathname: '/learn/textbook' } as never)
                }
              />
            ))}
          </View>
        </View>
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
// Case list view — shown when id is absent or invalid
// ---------------------------------------------------------------------------

function CaseListView({ specialty }: { specialty: string | undefined }) {
  const router = useRouter();

  const cases = specialty
    ? getCasesBySpecialtyOrParent(specialty)
    : ALL_MOCK_CASES.slice(0, 9); // show first 9 across all specialties

  const displaySpecialty = specialty
    ? (SPECIALTY_DISPLAY[specialty] ?? specialty)
    : '전체';

  if (cases.length === 0) {
    return (
      <View className="px-5 mt-6">
        <View className="bg-bg-secondary rounded-2xl p-5 items-center">
          <AlertTriangle size={24} color="#8B95A1" strokeWidth={1.8} />
          <Text className="text-fg-secondary text-sm font-semibold mt-3 text-center">
            해당 분과 케이스가 아직 없어요
          </Text>
          <Pressable
            onPress={() => router.push({ pathname: '/learn/case/im-001' } as never)}
            className="mt-3 bg-brand-600 px-4 py-2 rounded-xl active:opacity-80"
            accessibilityRole="button"
          >
            <Text className="text-white text-sm font-extrabold">전체 케이스 보기</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View className="px-5 mt-4">
      <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widests uppercase mb-3">
        {displaySpecialty} · {cases.length}개 케이스
      </Text>
      <View className="gap-2">
        {cases.map((c) => (
          <Pressable
            key={c.id}
            onPress={() =>
              router.push({ pathname: '/learn/case/[id]', params: { id: c.id } } as never)
            }
            className="bg-white border border-bg-tertiary rounded-2xl px-4 py-3.5 active:bg-bg-secondary shadow-sm"
            accessibilityRole="button"
            accessibilityLabel={c.titleKo}
          >
            <View className="flex-row items-center justify-between mb-1">
              <View className="bg-brand-50 px-2 py-0.5 rounded-md">
                <Text className="text-brand-700 text-2xs font-extrabold">
                  {SPECIALTY_DISPLAY[c.specialty] ?? c.specialty}
                </Text>
              </View>
              <View className="bg-amber-50 px-2 py-0.5 rounded-md">
                <Text className="text-amber-700 text-2xs font-extrabold">
                  {DIFFICULTY_LABEL[c.difficulty]}
                </Text>
              </View>
            </View>
            <Text className="text-fg-primary text-base font-bold leading-5 mt-1">
              {c.titleKo}
            </Text>
            <Text className="text-fg-tertiary text-xs mt-0.5" numberOfLines={1}>
              {c.titleEn}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main case detail screen
// ---------------------------------------------------------------------------

export default function CaseScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const specialty = useAuthStore((s) => s.user?.specialty);

  const caseData = id ? getCaseById(id) : undefined;

  const [considerations, setConsiderations] = useState('');
  const [plan, setPlan] = useState('');
  const [submitted, setSubmitted] = useState(false);

  // When no valid id, show the list view
  if (!id || !caseData) {
    return (
      <View className="flex-1 bg-bg-primary">
        <Stack.Screen options={{ headerShown: false }} />
        <SafeAreaView edges={['top']} className="flex-1">
          <ScrollView
            contentContainerClassName="pb-32"
            showsVerticalScrollIndicator={false}
          >
            {/* Header */}
            <View className="flex-row items-center px-2 pt-1 pb-3">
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

            {/* Fictional badge */}
            <View className="mx-5 flex-row items-center bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 mb-2">
              <GraduationCap size={14} color="#92400E" strokeWidth={2.4} />
              <Text className="text-amber-800 text-xs font-extrabold ml-2">
                학습용 가상 케이스 — 실제 환자 아님
              </Text>
            </View>

            <CaseListView specialty={specialty} />
          </ScrollView>
        </SafeAreaView>
        <DisclaimerFooter lang="ko" />
      </View>
    );
  }

  function handleSubmit() {
    if (!considerations.trim() && !plan.trim()) return;
    setSubmitted(true);
  }

  const specialtyLabel =
    SPECIALTY_DISPLAY[caseData.specialty] ?? caseData.specialty;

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

            {/* Title block */}
            <View className="flex-row items-center gap-2 mb-2">
              <View className="bg-brand-50 px-2 py-0.5 rounded-md">
                <Text className="text-brand-700 text-2xs font-extrabold tracking-wide">
                  {specialtyLabel}
                </Text>
              </View>
              <View className="bg-amber-50 px-2 py-0.5 rounded-md">
                <Text className="text-amber-700 text-2xs font-extrabold">
                  {DIFFICULTY_LABEL[caseData.difficulty]}
                </Text>
              </View>
            </View>
            <Text className="text-fg-primary text-2xl font-extrabold tracking-tight leading-8 mb-1">
              {caseData.titleKo}
            </Text>
            <Text className="text-fg-tertiary text-xs mb-1">{caseData.titleEn}</Text>

            {/* Presentation */}
            <View className="bg-white border border-bg-tertiary rounded-2xl p-4 mt-4 shadow-sm">
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widests uppercase mb-2">
                주호소
              </Text>
              <Text className="text-fg-primary text-sm font-semibold leading-5">
                {caseData.presentation.chiefComplaint}
              </Text>
              <View className="h-px bg-bg-tertiary my-3" />

              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widests uppercase mb-2">
                현병력
              </Text>
              <Text className="text-fg-primary text-sm leading-6">
                {caseData.presentation.hpiKo}
              </Text>

              {caseData.presentation.pastHistory.length > 0 ? (
                <>
                  <View className="h-px bg-bg-tertiary my-3" />
                  <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widests uppercase mb-2">
                    과거력
                  </Text>
                  {caseData.presentation.pastHistory.map((h, i) => (
                    <Text key={i} className="text-fg-primary text-sm leading-6">
                      · {h}
                    </Text>
                  ))}
                </>
              ) : null}

              {caseData.presentation.medications.length > 0 ? (
                <>
                  <View className="h-px bg-bg-tertiary my-3" />
                  <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widests uppercase mb-2">
                    복용 약물
                  </Text>
                  {caseData.presentation.medications.map((m, i) => (
                    <Text key={i} className="text-fg-primary text-sm leading-6">
                      · {m}
                    </Text>
                  ))}
                </>
              ) : null}

              {caseData.presentation.physicalExam.length > 0 ? (
                <>
                  <View className="h-px bg-bg-tertiary my-3" />
                  <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widests uppercase mb-2">
                    신체 검사
                  </Text>
                  {caseData.presentation.physicalExam.map((pe, i) => (
                    <Text key={i} className="text-fg-primary text-sm leading-6">
                      · {pe}
                    </Text>
                  ))}
                </>
              ) : null}
            </View>

            {/* Vitals */}
            <View className="mt-4">
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widests uppercase mb-2">
                활력징후
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {[
                  { icon: Heart, label: 'BP', value: caseData.presentation.vitals.bp },
                  { icon: Heart, label: 'HR', value: caseData.presentation.vitals.hr },
                  { icon: Thermometer, label: 'RR', value: caseData.presentation.vitals.rr },
                  { icon: Thermometer, label: 'T', value: caseData.presentation.vitals.temp },
                  { icon: FlaskConical, label: 'SpO2', value: caseData.presentation.vitals.spo2 },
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
            {caseData.presentation.labs ? (
              <View className="mt-4">
                <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widests uppercase mb-2">
                  검사 결과
                </Text>
                <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                  {Object.entries(caseData.presentation.labs).map(
                    ([name, value], i, arr) => (
                      <View
                        key={name}
                        className={`flex-row items-center px-4 py-2.5 ${
                          i < arr.length - 1 ? 'border-b border-bg-tertiary' : ''
                        }`}
                      >
                        <Text className="text-fg-secondary text-sm flex-1">{name}</Text>
                        <Text className="text-fg-primary text-sm font-semibold tabular-nums">
                          {value}
                        </Text>
                      </View>
                    ),
                  )}
                </View>
              </View>
            ) : null}

            {/* Imaging */}
            {caseData.presentation.imaging && caseData.presentation.imaging.length > 0 ? (
              <View className="mt-4">
                <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widests uppercase mb-2">
                  영상 / 검사 소견
                </Text>
                <View className="bg-white border border-bg-tertiary rounded-2xl p-4 shadow-sm gap-2">
                  {caseData.presentation.imaging.map((img, i) => (
                    <Text key={i} className="text-fg-primary text-sm leading-6">
                      · {img}
                    </Text>
                  ))}
                </View>
              </View>
            ) : null}

            {/* Input section — considerations (F250: never "diagnosis") */}
            {!submitted ? (
              <View className="mt-6">
                <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widests uppercase mb-3">
                  감별 고려 사항 (Differential Considerations)
                </Text>
                <TextInput
                  value={considerations}
                  onChangeText={setConsiderations}
                  placeholder="고려해야 할 감별을 입력하세요..."
                  placeholderTextColor={fg.tertiary}
                  multiline
                  numberOfLines={4}
                  className="bg-white border border-bg-tertiary rounded-2xl px-4 py-3 text-fg-primary text-sm leading-5 min-h-[96px]"
                  style={{ textAlignVertical: 'top' }}
                  accessibilityLabel="감별 고려사항 입력"
                />

                <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widests uppercase mt-4 mb-3">
                  초기 접근 계획
                </Text>
                <TextInput
                  value={plan}
                  onChangeText={setPlan}
                  placeholder="검사, 모니터링 계획을 입력하세요..."
                  placeholderTextColor={fg.tertiary}
                  multiline
                  numberOfLines={4}
                  className="bg-white border border-bg-tertiary rounded-2xl px-4 py-3 text-fg-primary text-sm leading-5 min-h-[96px]"
                  style={{ textAlignVertical: 'top' }}
                  accessibilityLabel="초기 계획 입력"
                />

                <Pressable
                  onPress={handleSubmit}
                  disabled={!considerations.trim() && !plan.trim()}
                  className={`mt-5 rounded-2xl py-4 items-center flex-row justify-center shadow-sm ${
                    considerations.trim() || plan.trim()
                      ? 'bg-accent-500 active:bg-accent-600'
                      : 'bg-bg-tertiary'
                  }`}
                  accessibilityRole="button"
                  accessibilityLabel="제출하고 교육 포인트 확인"
                >
                  <Send
                    size={16}
                    color={considerations.trim() || plan.trim() ? '#FFFFFF' : '#8B95A1'}
                    strokeWidth={2.4}
                  />
                  <Text
                    className={`text-base font-extrabold ml-2 ${
                      considerations.trim() || plan.trim() ? 'text-white' : 'text-fg-tertiary'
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
              <FeedbackView
                caseData={caseData}
                onReset={() => {
                  setSubmitted(false);
                  setConsiderations('');
                  setPlan('');
                }}
              />
            )}

            {/* Disclaimer inline (F120) */}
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
