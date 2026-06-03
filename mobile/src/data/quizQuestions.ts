/**
 * 학습 퀴즈 — offline curated MCQ seed bank.
 *
 * ⚠️ AI-DRAFT — clinical sign-off pending.
 * These are factual review items (exam-prep) drafted by AI from
 * already-established, widely-published clinical definitions: validated score
 * point definitions, classification thresholds, and reference lab normals.
 * Each item awaits review by a clinical reviewer before status flips to
 * published (see CLAUDE.md 작업 원칙 §1 — AI draft 는 항상 status="draft").
 *
 * Compliance guards baked in:
 *  • PHI 0 — no patient identifiers, names, chart numbers, or real cases.
 *    Stems reference abstract definitions, never an individual patient.
 *  • F250 — every stem / option / explanation is noun-form and factual.
 *    No action verbs (처방 / 투여 / 권고 / 시행 / 처치). Education only.
 *  • 0byte — no copyrighted guideline body text. Only factual point values
 *    and threshold numbers from public-domain scoring systems / lab normals.
 *  • SaMD-safe — pure exam-prep recall. NOT diagnosis or treatment of any
 *    patient; produces no clinical recommendation.
 */

import type { QuizQuestion } from '@/features/quiz/quizEngine';

/** Lifecycle status — AI draft pending clinical reviewer sign-off. */
export const QUIZ_STATUS = 'draft' as const;

export const QUIZ_QUESTIONS: readonly QuizQuestion[] = [
  {
    id: 'qz-001',
    topic: '점수',
    stem: 'CHA₂DS₂-VASc 점수에서 "75세 이상(Age ≥ 75)" 항목의 배점은?',
    options: ['0점', '1점', '2점', '3점'],
    answerIndex: 2,
    explanation:
      'CHA₂DS₂-VASc에서 75세 이상은 2점입니다. 65–74세는 1점으로, 연령 구간에 따라 배점이 다릅니다. (정의상 사실)',
  },
  {
    id: 'qz-002',
    topic: '점수',
    stem: 'GCS(Glasgow Coma Scale)의 최저 총점은?',
    options: ['0점', '1점', '3점', '5점'],
    answerIndex: 2,
    explanation:
      'GCS는 눈뜨기(1–4) + 언어반응(1–5) + 운동반응(1–6)의 합으로, 각 영역 최저가 1점이므로 총 최저점은 3점입니다.',
  },
  {
    id: 'qz-003',
    topic: '점수',
    stem: 'CURB-65 점수에서 평가하는 연령 기준값은?',
    options: ['55세', '60세', '65세', '70세'],
    answerIndex: 2,
    explanation:
      'CURB-65의 "65"는 연령 65세 이상 항목을 의미하며 해당 시 1점입니다. 나머지는 의식변화·BUN·호흡수·혈압 항목입니다.',
  },
  {
    id: 'qz-004',
    topic: '점수',
    stem: 'APGAR 점수의 만점은?',
    options: ['5점', '8점', '10점', '12점'],
    answerIndex: 2,
    explanation:
      'APGAR는 외모·맥박·반사·근긴장·호흡 5개 항목을 각 0–2점으로 평가하여 만점이 10점입니다.',
  },
  {
    id: 'qz-005',
    topic: '점수',
    stem: 'qSOFA에 포함되지 않는 항목은?',
    options: ['의식 변화', '호흡수 ≥ 22/분', '수축기 혈압 ≤ 100 mmHg', '체온 ≥ 38.3°C'],
    answerIndex: 3,
    explanation:
      'qSOFA는 의식 변화·호흡수 ≥ 22/분·수축기 혈압 ≤ 100 mmHg 3개 항목으로 구성됩니다. 체온은 qSOFA 항목이 아닙니다.',
  },
  {
    id: 'qz-006',
    topic: '검사 수치',
    stem: '성인 공복 혈당의 일반적 정상 상한 참고치는?',
    options: ['100 mg/dL', '126 mg/dL', '140 mg/dL', '200 mg/dL'],
    answerIndex: 0,
    explanation:
      '정상 공복 혈당의 참고 상한은 보통 100 mg/dL 미만입니다. 100–125 mg/dL은 공복혈당장애 구간으로 분류됩니다. (참고 수치)',
  },
  {
    id: 'qz-007',
    topic: '검사 수치',
    stem: '당뇨병 진단 기준으로 사용되는 HbA1c 절단값은?',
    options: ['5.0%', '5.7%', '6.5%', '8.0%'],
    answerIndex: 2,
    explanation:
      'HbA1c 6.5% 이상이 당뇨병 진단 기준값으로 널리 사용됩니다. 5.7–6.4%는 당뇨병 전단계 참고 구간입니다.',
  },
  {
    id: 'qz-008',
    topic: '검사 수치',
    stem: '성인 혈청 칼륨(K⁺)의 일반적 정상 참고범위는?',
    options: [
      '1.5–2.5 mEq/L',
      '3.5–5.0 mEq/L',
      '6.0–7.5 mEq/L',
      '8.0–9.5 mEq/L',
    ],
    answerIndex: 1,
    explanation:
      '혈청 칼륨의 정상 참고범위는 약 3.5–5.0 mEq/L입니다. 범위를 벗어나면 저/고칼륨혈증으로 분류됩니다. (참고 수치)',
  },
  {
    id: 'qz-009',
    topic: '검사 수치',
    stem: 'KDIGO 분류에서 CKD G3b 단계의 eGFR 범위는?',
    options: [
      '45–59 mL/min/1.73㎡',
      '30–44 mL/min/1.73㎡',
      '15–29 mL/min/1.73㎡',
      '< 15 mL/min/1.73㎡',
    ],
    answerIndex: 1,
    explanation:
      'KDIGO CKD eGFR 분류상 G3b는 30–44 mL/min/1.73㎡입니다. G3a는 45–59, G4는 15–29 구간입니다.',
  },
  {
    id: 'qz-010',
    topic: '검사 수치',
    stem: '동맥혈 pH의 정상 참고범위는?',
    options: ['6.8–7.0', '7.10–7.25', '7.35–7.45', '7.60–7.80'],
    answerIndex: 2,
    explanation:
      '동맥혈 pH의 정상 참고범위는 약 7.35–7.45입니다. 7.35 미만은 산증, 7.45 초과는 알칼리증 구간으로 분류됩니다.',
  },
  {
    id: 'qz-011',
    topic: '술기',
    stem: '성인 심폐소생술에서 표준으로 기재된 가슴압박 깊이 참고값은?',
    options: ['1–2 cm', '약 3 cm', '약 5–6 cm', '약 8 cm'],
    answerIndex: 2,
    explanation:
      '성인 가슴압박의 참고 깊이는 약 5–6 cm입니다. 이는 공개된 소생술 표준에 기재된 사실값입니다. (참고 정보)',
  },
  {
    id: 'qz-012',
    topic: '술기',
    stem: '성인 심폐소생술의 표준 가슴압박 속도 참고 구간은?',
    options: [
      '40–60회/분',
      '60–80회/분',
      '100–120회/분',
      '140–160회/분',
    ],
    answerIndex: 2,
    explanation:
      '성인 가슴압박의 참고 속도는 분당 100–120회입니다. 공개된 소생술 표준에 기재된 사실값입니다. (참고 정보)',
  },
];
