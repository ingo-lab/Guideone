/**
 * Learn — MCQ Practice screen.
 *
 * One question at a time with 5 options (A-E).
 * Tap to select → confirm → correct/incorrect with explanation.
 * Progress bar at top (N/M 문제).
 * Topic selector at top (specialty-filtered).
 * Score summary at end.
 *
 * DisclaimerFooter mandatory (F120).
 * Area 1 — EDU05.
 */

import { useRouter } from 'expo-router';
import {
  Award,
  ChevronLeft,
  RefreshCw,
  CheckCircle,
  XCircle,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { Eyebrow } from '@/ui/atoms/Eyebrow';

// ---------------------------------------------------------------------------
// MCQ data
// ---------------------------------------------------------------------------

interface McqOption {
  key: 'A' | 'B' | 'C' | 'D' | 'E';
  text: string;
}

interface McqQuestion {
  id: string;
  specialty: string;
  question: string;
  options: McqOption[];
  correctKey: 'A' | 'B' | 'C' | 'D' | 'E';
  explanation: string;
  reference: string;
}

const MCQ_BANK: McqQuestion[] = [
  {
    id: 'q001',
    specialty: '호흡기',
    question:
      '55세 남성, CAP로 응급실 내원. BUN 22 mg/dL, 호흡수 26/분, 수축기 혈압 102 mmHg, 의식 정상. CURB-65 점수는?',
    options: [
      { key: 'A', text: '0점' },
      { key: 'B', text: '1점' },
      { key: 'C', text: '2점' },
      { key: 'D', text: '3점' },
      { key: 'E', text: '4점' },
    ],
    correctKey: 'C',
    explanation:
      'CURB-65: Confusion(0) + BUN>19 mg/dL(1) + RR≥30(0) + BP<90/60(0) + Age≥65(0) = 2점.\n' +
      '2점 → 단기 입원 또는 외래 긴밀 추적 고려 (사망률 약 9.2%).\n' +
      'BUN 22 mg/dL > 19 mg/dL이므로 1점 부여. RR 26/분 < 30이므로 0점.',
    reference: 'ATS/IDSA CAP Guidelines 2019',
  },
  {
    id: 'q002',
    specialty: '심장내과',
    question:
      'qSOFA에 포함되지 않는 항목은?',
    options: [
      { key: 'A', text: '의식 변화 (GCS < 15)' },
      { key: 'B', text: '호흡수 ≥ 22/분' },
      { key: 'C', text: '수축기 혈압 ≤ 100 mmHg' },
      { key: 'D', text: '체온 ≥ 38.3°C' },
      { key: 'E', text: '위 3가지 모두 포함됨' },
    ],
    correctKey: 'D',
    explanation:
      'qSOFA 3항목: (1) 의식 변화 GCS < 15, (2) 호흡수 ≥ 22/분, (3) 수축기 혈압 ≤ 100 mmHg.\n\n' +
      '체온은 qSOFA에 포함되지 않습니다. 발열/저체온은 전통적인 SIRS 기준에는 포함되나 Sepsis-3의 qSOFA에서는 빠졌습니다.\n\n' +
      'qSOFA ≥ 2 → 패혈증 의심, SOFA 완전 평가 고려.',
    reference: 'Sepsis-3 — SCCM/ESICM 2016',
  },
  {
    id: 'q003',
    specialty: '내분비',
    question:
      '60세 DM2 여성, eGFR 28 mL/min/1.73m². 현재 metformin 2,000 mg/일 복용 중. 가장 적절한 처치 방향은?',
    options: [
      { key: 'A', text: 'Metformin 용량 유지' },
      { key: 'B', text: 'Metformin 1,000 mg/일로 감량' },
      { key: 'C', text: 'Metformin 중단' },
      { key: 'D', text: 'Metformin → SGLT-2 억제제로 전환' },
      { key: 'E', text: 'Metformin 500 mg/일로 감량 후 재평가' },
    ],
    correctKey: 'C',
    explanation:
      'eGFR < 30 mL/min/1.73m²에서는 metformin 사용이 금기입니다.\n' +
      '젖산산증(lactic acidosis) 위험이 신기능 저하 시 크게 증가하기 때문입니다.\n\n' +
      '• eGFR ≥ 45: 정상 사용\n' +
      '• eGFR 30-44: 주의하며 계속 가능 (고용량 피하기)\n' +
      '• eGFR < 30: 중단\n\n' +
      'SGLT-2 억제제도 eGFR < 20-25에서 혈당 효과 감소. 신장 보호 목적으로는 더 낮은 eGFR까지 사용 가능.',
    reference: 'ADA Standards of Care 2024, KDIGO CKD 2024',
  },
  {
    id: 'q004',
    specialty: '심장내과',
    question:
      '75세 여성, 고혈압, 심부전(EF 35%), 당뇨병, 이전 뇌졸중 과거력. CHA₂DS₂-VASc 점수는?',
    options: [
      { key: 'A', text: '5점' },
      { key: 'B', text: '6점' },
      { key: 'C', text: '7점' },
      { key: 'D', text: '8점' },
      { key: 'E', text: '9점' },
    ],
    correctKey: 'C',
    explanation:
      'CHA₂DS₂-VASc 계산:\n' +
      '• CHF (EF 35%) = 1점\n' +
      '• Hypertension = 1점\n' +
      '• Age ≥ 75세 = 2점\n' +
      '• Diabetes = 1점\n' +
      '• Stroke/TIA 과거력 = 2점\n' +
      '• Vascular disease = 0점\n' +
      '• Age 65-74 = 해당 없음 (75세 이상이므로)\n' +
      '• Sex (여성) = 1점\n\n' +
      '합계 = 8점.\n\n' +
      '오답 정정: 여성 1점은 "성별 가산점"으로 다른 위험인자가 있을 때만 추가됩니다. 총 8점.',
    reference: 'ESC AF Guidelines 2020',
  },
  {
    id: 'q005',
    specialty: '신장내과',
    question:
      'CKD G3b에 해당하는 eGFR 범위는?',
    options: [
      { key: 'A', text: '45-59 mL/min/1.73m²' },
      { key: 'B', text: '30-44 mL/min/1.73m²' },
      { key: 'C', text: '15-29 mL/min/1.73m²' },
      { key: 'D', text: '60-89 mL/min/1.73m²' },
      { key: 'E', text: '< 15 mL/min/1.73m²' },
    ],
    correctKey: 'B',
    explanation:
      'KDIGO 2024 CKD eGFR 분류:\n' +
      '• G1: ≥ 90 (정상 또는 고)\n' +
      '• G2: 60-89 (경도 감소)\n' +
      '• G3a: 45-59 (경-중등도 감소)\n' +
      '• G3b: 30-44 (중-중등도 감소)\n' +
      '• G4: 15-29 (중증 감소)\n' +
      '• G5: < 15 (신부전)\n\n' +
      'G3b는 투석 준비 교육 시작을 고려하는 시점이며, 신장내과 의뢰가 강력히 권장됩니다.',
    reference: 'KDIGO CKD Guidelines 2024',
  },
];

const SPECIALTIES = ['전체', ...Array.from(new Set(MCQ_BANK.map((q) => q.specialty)))];

// ---------------------------------------------------------------------------
// Score summary view
// ---------------------------------------------------------------------------

function ScoreSummary({
  total,
  correct,
  onReset,
}: {
  total: number;
  correct: number;
  onReset: () => void;
}) {
  const pct = Math.round((correct / total) * 100);
  const router = useRouter();

  return (
    <View className="flex-1 bg-bg-primary">
      <SafeAreaView edges={['top']} className="flex-1">
        <ScrollView contentContainerClassName="px-5 pb-32" showsVerticalScrollIndicator={false}>
          <View className="flex-row items-center pt-1 pb-3">
            <Pressable
              onPress={() => router.back()}
              className="p-3 active:opacity-60"
              accessibilityRole="button"
              accessibilityLabel="뒤로"
            >
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <Text className="text-fg-primary text-base font-extrabold ml-1">결과</Text>
          </View>

          <View className="items-center mt-6 mb-8">
            <View className="w-20 h-20 rounded-3xl bg-accent-50 items-center justify-center mb-5">
              <Award size={36} color="#059669" strokeWidth={1.8} />
            </View>
            <Text className="text-fg-primary text-3xl font-extrabold tracking-tight">
              {correct} / {total} 정답
            </Text>
            <Text className="text-fg-secondary text-sm mt-2">{pct}% 정확도</Text>
          </View>

          <View className="bg-white border border-bg-tertiary rounded-2xl p-5 shadow-sm mb-5">
            <View className="h-2 bg-bg-tertiary rounded-full overflow-hidden">
              <View
                className="h-full bg-accent-500 rounded-full"
                style={{ width: `${pct}%` }}
              />
            </View>
            <View className="flex-row mt-4">
              <View className="flex-1 items-center">
                <Text className="text-accent-600 text-2xl font-extrabold tabular-nums">
                  {correct}
                </Text>
                <Text className="text-fg-tertiary text-xs mt-1">정답</Text>
              </View>
              <View className="w-px bg-bg-tertiary" />
              <View className="flex-1 items-center">
                <Text className="text-red-500 text-2xl font-extrabold tabular-nums">
                  {total - correct}
                </Text>
                <Text className="text-fg-tertiary text-xs mt-1">오답</Text>
              </View>
            </View>
          </View>

          <Pressable
            onPress={onReset}
            className="bg-accent-500 active:bg-accent-600 rounded-2xl py-4 items-center shadow-sm flex-row justify-center mb-3"
            accessibilityRole="button"
            accessibilityLabel="다시 풀기"
          >
            <RefreshCw size={16} color="#FFFFFF" strokeWidth={2.4} />
            <Text className="text-white text-base font-extrabold ml-2">다시 풀기</Text>
          </Pressable>
          <Pressable
            onPress={() => router.back()}
            className="bg-white border border-bg-tertiary rounded-2xl py-4 items-center active:bg-bg-secondary"
            accessibilityRole="button"
            accessibilityLabel="학습으로 돌아가기"
          >
            <Text className="text-fg-secondary text-base font-bold">학습으로 돌아가기</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
      <DisclaimerFooter lang="ko" />
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------

export default function QuestionsScreen() {
  const router = useRouter();
  const [selectedSpecialty, setSelectedSpecialty] = useState('전체');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedKey, setSelectedKey] = useState<McqOption['key'] | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const filteredQuestions = useMemo(
    () =>
      selectedSpecialty === '전체'
        ? MCQ_BANK
        : MCQ_BANK.filter((q) => q.specialty === selectedSpecialty),
    [selectedSpecialty],
  );

  const question = filteredQuestions[currentIdx] ?? null;
  const total = filteredQuestions.length;
  const progress = total > 0 ? (currentIdx + (confirmed ? 1 : 0)) / total : 0;

  function handleConfirm() {
    if (!selectedKey || confirmed) return;
    setConfirmed(true);
    if (selectedKey === question?.correctKey) {
      setCorrectCount((c) => c + 1);
    }
  }

  function handleNext() {
    if (currentIdx + 1 >= total) {
      setFinished(true);
    } else {
      setCurrentIdx((i) => i + 1);
      setSelectedKey(null);
      setConfirmed(false);
    }
  }

  function handleReset() {
    setCurrentIdx(0);
    setSelectedKey(null);
    setConfirmed(false);
    setCorrectCount(0);
    setFinished(false);
  }

  if (finished) {
    return (
      <ScoreSummary total={total} correct={correctCount} onReset={handleReset} />
    );
  }

  if (!question) {
    return (
      <View className="flex-1 bg-bg-primary items-center justify-center px-8">
        <Text className="text-fg-secondary text-sm text-center">
          해당 분과에 문제가 없습니다. 다른 분과를 선택해주세요.
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-bg-primary">
      <SafeAreaView edges={['top']} className="flex-1">
        <ScrollView contentContainerClassName="px-5 pb-32" showsVerticalScrollIndicator={false}>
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
            <Text className="text-fg-primary text-base font-extrabold ml-1">MCQ 연습</Text>
            <View className="flex-1" />
          </View>

          {/* Progress bar — 4px brand-100 track with brand-600 fill + count label */}
          <View className="mb-4">
            <View
              style={{
                height: 4,
                backgroundColor: '#CDEAEA', // brand-100
                borderRadius: 2,
                overflow: 'hidden',
              }}
            >
              <View
                style={{
                  height: '100%',
                  backgroundColor: '#0B5C5C', // brand-600
                  borderRadius: 2,
                  width: `${Math.max(progress * 100, 3)}%`,
                }}
              />
            </View>
            <Text
              style={{
                marginTop: 6,
                fontSize: 10,
                fontWeight: '800',
                letterSpacing: 1.8,
                textTransform: 'uppercase',
                color: '#0B5C5C',
              }}
            >
              {currentIdx + 1} / {total} 문제
            </Text>
          </View>

          {/* Specialty filter */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8, paddingBottom: 12 }}
          >
            {SPECIALTIES.map((sp) => (
              <Pressable
                key={sp}
                onPress={() => {
                  setSelectedSpecialty(sp);
                  handleReset();
                }}
                className={`px-3 py-1.5 rounded-full border ${
                  selectedSpecialty === sp
                    ? 'bg-accent-500 border-accent-500'
                    : 'bg-white border-bg-tertiary'
                }`}
                accessibilityRole="button"
                accessibilityLabel={`${sp} 분과 선택`}
                accessibilityState={{ selected: selectedSpecialty === sp }}
              >
                <Text
                  className={`text-xs font-bold ${
                    selectedSpecialty === sp ? 'text-white' : 'text-fg-secondary'
                  }`}
                >
                  {sp}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          {/* Specialty badge */}
          <View className="bg-brand-50 self-start px-2 py-0.5 rounded-md mb-3">
            <Text className="text-brand-700 text-2xs font-extrabold tracking-wide">
              {question.specialty}
            </Text>
          </View>

          {/* Question */}
          <View className="bg-white border border-bg-tertiary rounded-2xl p-5 shadow-sm mb-4">
            <Text className="text-fg-primary text-lg font-bold leading-7">
              {question.question}
            </Text>
          </View>

          {/* Options */}
          <View className="gap-2 mb-4">
            {question.options.map((opt) => {
              const isSelected = selectedKey === opt.key;
              const isCorrect = opt.key === question.correctKey;
              // State-driven inline styles (design token colors, not Tailwind utilities)
              let bgColor = '#FFFFFF';
              let borderColor = '#E5E8EB'; // bg-tertiary
              if (confirmed) {
                if (isCorrect) {
                  bgColor = 'rgba(22,163,74,0.10)'; // rec-classI fade
                  borderColor = '#16A34A';
                } else if (isSelected && !isCorrect) {
                  bgColor = 'rgba(220,38,38,0.10)'; // rec-classIII fade
                  borderColor = '#DC2626';
                }
              } else if (isSelected) {
                bgColor = '#F0FAFB'; // accent-50 (using brand-50 equivalent)
                borderColor = '#6EE7B7'; // accent-300
              }

              return (
                <Pressable
                  key={opt.key}
                  onPress={() => !confirmed && setSelectedKey(opt.key)}
                  disabled={confirmed}
                  style={{
                    backgroundColor: bgColor,
                    borderColor,
                    borderWidth: 1,
                    borderRadius: 16,
                    paddingHorizontal: 16,
                    paddingVertical: 14,
                    flexDirection: 'row',
                    alignItems: 'center',
                  }}
                  accessibilityRole="radio"
                  accessibilityLabel={`${opt.key}. ${opt.text}`}
                  accessibilityState={{ checked: isSelected, disabled: confirmed }}
                >
                  <View
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 14,
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginRight: 12,
                      flexShrink: 0,
                      backgroundColor: confirmed
                        ? isCorrect
                          ? '#16A34A'
                          : isSelected && !isCorrect
                          ? '#DC2626'
                          : '#E5E8EB'
                        : isSelected
                        ? '#0B5C5C'
                        : '#F0F2F5',
                    }}
                  >
                    {confirmed && isCorrect ? (
                      <CheckCircle size={14} color="#FFFFFF" strokeWidth={2.4} />
                    ) : confirmed && isSelected && !isCorrect ? (
                      <XCircle size={14} color="#FFFFFF" strokeWidth={2.4} />
                    ) : (
                      <Text
                        style={{
                          fontSize: 12,
                          fontWeight: '800',
                          color: isSelected && !confirmed ? '#FFFFFF' : '#6B7684',
                        }}
                      >
                        {opt.key}
                      </Text>
                    )}
                  </View>
                  <Text
                    style={{
                      fontSize: 14,
                      flex: 1,
                      lineHeight: 20,
                      color: confirmed && isCorrect
                        ? '#15803D'
                        : confirmed && isSelected && !isCorrect
                        ? '#B91C1C'
                        : '#191F28',
                      fontWeight: (confirmed && isCorrect) ? '600' : '400',
                    }}
                  >
                    {opt.text}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Explanation (post-confirm) */}
          {confirmed ? (
            <View className="bg-bg-secondary border border-bg-tertiary rounded-2xl p-4 mb-4">
              <Eyebrow>해설</Eyebrow>
              <Text className="text-fg-primary text-sm leading-6">{question.explanation}</Text>
              <View className="mt-3 pt-3 border-t border-bg-tertiary">
                <Text className="text-brand-700 text-xs font-semibold">
                  출처: {question.reference}
                </Text>
              </View>
            </View>
          ) : null}

          {/* Action button */}
          {!confirmed ? (
            <Pressable
              onPress={handleConfirm}
              disabled={!selectedKey}
              className={`rounded-2xl py-4 items-center shadow-sm ${
                selectedKey ? 'bg-fg-primary active:opacity-90' : 'bg-bg-tertiary'
              }`}
              accessibilityRole="button"
              accessibilityLabel="정답 확인"
            >
              <Text
                className={`text-base font-extrabold ${selectedKey ? 'text-white' : 'text-fg-tertiary'}`}
              >
                정답 확인
              </Text>
            </Pressable>
          ) : (
            <Pressable
              onPress={handleNext}
              className="bg-accent-500 active:bg-accent-600 rounded-2xl py-4 items-center shadow-sm"
              accessibilityRole="button"
              accessibilityLabel={currentIdx + 1 < total ? '다음 문제' : '결과 보기'}
            >
              <Text className="text-white text-base font-extrabold">
                {currentIdx + 1 < total ? '다음 문제' : '결과 보기'}
              </Text>
            </Pressable>
          )}
        </ScrollView>
      </SafeAreaView>

      <DisclaimerFooter lang="ko" />
    </View>
  );
}
