/**
 * useMcqGenerate — TanStack Query mutation for on-demand MCQ generation.
 *
 * Network-first: POST /api/v1/education/questions/generate
 * Offline fallback: returns the 5 bundled MCQs from questions.tsx Phase 0.
 *
 * Backend shape (MCQGenerateResponse):
 *   { topic: string; difficulty: string; questions: MCQItem[];
 *     disclaimer: string }
 *
 * MCQItem:
 *   { question_id: string; stem: string;
 *     options: { key: 'A'|'B'|'C'|'D'|'E'; text: string }[];
 *     correct_answer: 'A'|'B'|'C'|'D'|'E'; explanation: string;
 *     references: string[] }
 *
 * F120: disclaimer always injected if backend omits it.
 */

import { useMutation } from '@tanstack/react-query';

import { API_URL, getHospitalHeader } from '@/lib/api';

// ---------------------------------------------------------------------------
// Types — aligned with backend MCQItem / MCQGenerateResponse
// ---------------------------------------------------------------------------

export type McqOptionKey = 'A' | 'B' | 'C' | 'D' | 'E';

export interface McqOption {
  key: McqOptionKey;
  text: string;
}

export interface McqItem {
  question_id: string;
  stem: string;
  options: McqOption[];
  correct_answer: McqOptionKey;
  explanation: string;
  references: string[];
}

export interface McqGenerateResponse {
  topic: string;
  difficulty: string;
  questions: McqItem[];
  disclaimer: string;
  source: 'network' | 'fallback';
}

export interface McqGenerateParams {
  topic: string;
  specialty?: string;
  difficulty?: 'student' | 'intern' | 'resident';
  count?: number;
}

// ---------------------------------------------------------------------------
// F120 fallback disclaimer
// ---------------------------------------------------------------------------

const DEFAULT_DISCLAIMER =
  '본 정보는 의학 교육 및 참고용입니다. 진단·치료 결정은 반드시 담당 의료진의 임상 판단을 따르세요.';

// ---------------------------------------------------------------------------
// Bundled fallback MCQs — migrated from mobile/app/learn/questions.tsx
// Exported so questions.tsx can import the bank directly for its specialty
// labels and bundled display without using dynamic require().
// ---------------------------------------------------------------------------

export const FALLBACK_QUESTIONS: McqItem[] = [
  {
    question_id: 'q001',
    stem: '55세 남성, CAP로 응급실 내원. BUN 22 mg/dL, 호흡수 26/분, 수축기 혈압 102 mmHg, 의식 정상. CURB-65 점수는?',
    options: [
      { key: 'A', text: '0점' },
      { key: 'B', text: '1점' },
      { key: 'C', text: '2점' },
      { key: 'D', text: '3점' },
      { key: 'E', text: '4점' },
    ],
    correct_answer: 'C',
    explanation:
      'CURB-65: Confusion(0) + BUN>19 mg/dL(1) + RR≥30(0) + BP<90/60(0) + Age≥65(0) = 2점.\n' +
      '2점 → 단기 입원 또는 외래 긴밀 추적 고려 (사망률 약 9.2%).\n' +
      'BUN 22 mg/dL > 19 mg/dL이므로 1점 부여. RR 26/분 < 30이므로 0점.',
    references: ['ATS/IDSA CAP Guidelines 2019'],
  },
  {
    question_id: 'q002',
    stem: 'qSOFA에 포함되지 않는 항목은?',
    options: [
      { key: 'A', text: '의식 변화 (GCS < 15)' },
      { key: 'B', text: '호흡수 ≥ 22/분' },
      { key: 'C', text: '수축기 혈압 ≤ 100 mmHg' },
      { key: 'D', text: '체온 ≥ 38.3°C' },
      { key: 'E', text: '위 3가지 모두 포함됨' },
    ],
    correct_answer: 'D',
    explanation:
      'qSOFA 3항목: (1) 의식 변화 GCS < 15, (2) 호흡수 ≥ 22/분, (3) 수축기 혈압 ≤ 100 mmHg.\n\n' +
      '체온은 qSOFA에 포함되지 않습니다. 발열/저체온은 전통적인 SIRS 기준에는 포함되나 Sepsis-3의 qSOFA에서는 빠졌습니다.\n\n' +
      'qSOFA ≥ 2 → 패혈증 의심, SOFA 완전 평가 고려.',
    references: ['Sepsis-3 — SCCM/ESICM 2016'],
  },
  {
    question_id: 'q003',
    stem: '60세 DM2 여성, eGFR 28 mL/min/1.73m². 현재 metformin 2,000 mg/일 복용 중. 가장 적절한 처치 방향은?',
    options: [
      { key: 'A', text: 'Metformin 용량 유지' },
      { key: 'B', text: 'Metformin 1,000 mg/일로 감량' },
      { key: 'C', text: 'Metformin 중단' },
      { key: 'D', text: 'Metformin → SGLT-2 억제제로 전환' },
      { key: 'E', text: 'Metformin 500 mg/일로 감량 후 재평가' },
    ],
    correct_answer: 'C',
    explanation:
      'eGFR < 30 mL/min/1.73m²에서는 metformin 사용이 금기입니다.\n' +
      '젖산산증(lactic acidosis) 위험이 신기능 저하 시 크게 증가하기 때문입니다.\n\n' +
      '• eGFR ≥ 45: 정상 사용\n' +
      '• eGFR 30-44: 주의하며 계속 가능 (고용량 피하기)\n' +
      '• eGFR < 30: 중단\n\n' +
      'SGLT-2 억제제도 eGFR < 20-25에서 혈당 효과 감소. 신장 보호 목적으로는 더 낮은 eGFR까지 사용 가능.',
    references: ['ADA Standards of Care 2024', 'KDIGO CKD 2024'],
  },
  {
    question_id: 'q004',
    stem: '75세 여성, 고혈압, 심부전(EF 35%), 당뇨병, 이전 뇌졸중 과거력. CHA₂DS₂-VASc 점수는?',
    options: [
      { key: 'A', text: '5점' },
      { key: 'B', text: '6점' },
      { key: 'C', text: '7점' },
      { key: 'D', text: '8점' },
      { key: 'E', text: '9점' },
    ],
    correct_answer: 'D',
    explanation:
      'CHA₂DS₂-VASc 계산:\n' +
      '• CHF (EF 35%) = 1점\n' +
      '• Hypertension = 1점\n' +
      '• Age ≥ 75세 = 2점\n' +
      '• Diabetes = 1점\n' +
      '• Stroke/TIA 과거력 = 2점\n' +
      '• Vascular disease = 0점\n' +
      '• Sex (여성) = 1점\n\n' +
      '합계 = 8점.',
    references: ['ESC AF Guidelines 2020'],
  },
  {
    question_id: 'q005',
    stem: 'CKD G3b에 해당하는 eGFR 범위는?',
    options: [
      { key: 'A', text: '45-59 mL/min/1.73m²' },
      { key: 'B', text: '30-44 mL/min/1.73m²' },
      { key: 'C', text: '15-29 mL/min/1.73m²' },
      { key: 'D', text: '60-89 mL/min/1.73m²' },
      { key: 'E', text: '< 15 mL/min/1.73m²' },
    ],
    correct_answer: 'B',
    explanation:
      'KDIGO 2024 CKD eGFR 분류:\n' +
      '• G1: ≥ 90 (정상 또는 고)\n' +
      '• G2: 60-89 (경도 감소)\n' +
      '• G3a: 45-59 (경-중등도 감소)\n' +
      '• G3b: 30-44 (중-중등도 감소)\n' +
      '• G4: 15-29 (중증 감소)\n' +
      '• G5: < 15 (신부전)\n\n' +
      'G3b는 투석 준비 교육 시작을 고려하는 시점이며, 신장내과 의뢰가 강력히 권장됩니다.',
    references: ['KDIGO CKD Guidelines 2024'],
  },
];

const FALLBACK_RESPONSE: McqGenerateResponse = {
  topic: '임상 핵심 개념',
  difficulty: 'resident',
  questions: FALLBACK_QUESTIONS,
  disclaimer: DEFAULT_DISCLAIMER,
  source: 'fallback',
};

// ---------------------------------------------------------------------------
// Network call
// ---------------------------------------------------------------------------

async function generateMcq(params: McqGenerateParams): Promise<McqGenerateResponse> {
  try {
    const body: Record<string, unknown> = {
      topic: params.topic,
      difficulty: params.difficulty ?? 'resident',
      count: params.count ?? 5,
    };
    if (params.specialty) {
      body.specialty = params.specialty;
    }

    const res = await fetch(`${API_URL}/education/questions/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getHospitalHeader(),
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const data = await res.json() as Record<string, any>;

    // Normalise backend MCQItem[] → local McqItem[]
    const rawQuestions = Array.isArray(data.questions) ? data.questions : [];
    const questions: McqItem[] = rawQuestions
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .map((q: any): McqItem | null => {
        try {
          return {
            question_id: typeof q.question_id === 'string' ? q.question_id : String(Date.now()),
            stem: typeof q.stem === 'string' ? q.stem : '',
            options: Array.isArray(q.options)
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              ? (q.options as any[]).map((o): McqOption => ({
                  key: o.key as McqOptionKey,
                  text: typeof o.text === 'string' ? o.text : '',
                }))
              : [],
            correct_answer: q.correct_answer as McqOptionKey,
            explanation: typeof q.explanation === 'string' ? q.explanation : '',
            references: Array.isArray(q.references) ? (q.references as string[]) : [],
          };
        } catch {
          return null;
        }
      })
      .filter((q): q is McqItem => q !== null);

    // If backend returned empty questions (dev mode stub), fall back
    if (questions.length === 0) {
      return FALLBACK_RESPONSE;
    }

    return {
      topic: typeof data.topic === 'string' ? data.topic : params.topic,
      difficulty: typeof data.difficulty === 'string' ? data.difficulty : (params.difficulty ?? 'resident'),
      questions,
      disclaimer:
        typeof data.disclaimer === 'string' && data.disclaimer.length > 0
          ? data.disclaimer
          : DEFAULT_DISCLAIMER,
      source: 'network',
    };
  } catch {
    return FALLBACK_RESPONSE;
  }
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

/**
 * Mutation hook for on-demand MCQ generation.
 *
 * Usage:
 * ```tsx
 * const mcq = useMcqGenerate();
 * mcq.mutate({ topic: '심장내과', specialty: 'cardiology' });
 * const { data, isPending } = mcq;
 * if (data?.source === 'fallback') { ... }
 * ```
 */
export function useMcqGenerate() {
  return useMutation<McqGenerateResponse, Error, McqGenerateParams>({
    mutationFn: generateMcq,
  });
}
