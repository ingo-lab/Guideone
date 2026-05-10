/**
 * useTutorAsk — TanStack Query mutation for the AI Tutor endpoint.
 *
 * Network-first with keyword-matched fallback to bundled stub content.
 * Returns a `source` field so screens can badge offline responses.
 *
 * Backend shape (POST /api/v1/education/tutor/ask):
 *   { answer: string; chapter_references: string[]; disclaimer: string;
 *     important_note: string }
 *
 * F120: disclaimer is always present — if the backend omits it we inject
 * the canonical Korean text before returning to the caller.
 */

import { useMutation } from '@tanstack/react-query';

import { API_URL, getHospitalHeader } from '@/lib/api';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface TutorResponse {
  answer: string;
  /** Plain strings e.g. "Harrison Ch.246 참고" — matches backend list[str] */
  chapter_references: string[];
  disclaimer: string;
  /** 'network' when the API responded; 'fallback' when offline/error. */
  source: 'network' | 'fallback';
}

// ---------------------------------------------------------------------------
// F120 canonical fallback disclaimer text
// ---------------------------------------------------------------------------

const DEFAULT_DISCLAIMER =
  '본 정보는 의학 교육 및 참고용입니다. 진단·치료 결정은 반드시 담당 의료진의 임상 판단을 따르세요.';

// ---------------------------------------------------------------------------
// Stub responses — migrated from mobile/app/learn/tutor.tsx Phase 0
// Keys are primary keyword strings for matching.
// ---------------------------------------------------------------------------

const STUB_RESPONSES: Array<{
  keywords: string[];
  answer: string;
  chapter_references: string[];
}> = [
  {
    keywords: ['curb', 'curb65', '폐렴', 'cap', 'curb-65'],
    answer:
      'CURB-65는 지역사회 획득 폐렴(CAP)의 중증도를 평가하는 5-항목 점수입니다.\n\n' +
      '• C — Confusion (의식 변화)\n' +
      '• U — BUN > 7 mmol/L (19 mg/dL)\n' +
      '• R — Respiratory rate ≥ 30회/분\n' +
      '• B — Blood pressure: 수축기 < 90 mmHg 또는 이완기 ≤ 60 mmHg\n' +
      '• 65 — 나이 ≥ 65세\n\n' +
      '점수 해석: 0-1 = 외래(사망률 < 3%), 2 = 단기 입원 고려, 3-5 = 입원/중환자실 고려.\n\n' +
      'ATS/IDSA 2019 가이드라인에서 권장하며, PSI와 함께 임상적 판단을 보완합니다.',
    chapter_references: ["Harrison's Principles of Internal Medicine 22판 Ch.121 참고"],
  },
  {
    keywords: ['qsofa', '패혈증', 'sepsis'],
    answer:
      'qSOFA(quick SOFA)는 병원 밖 또는 비-ICU 환경에서 패혈증 위험 환자를 빠르게 식별하는 3-항목 bedside 도구입니다.\n\n' +
      '• 의식 변화 (GCS < 15) — 1점\n' +
      '• 호흡수 ≥ 22회/분 — 1점\n' +
      '• 수축기 혈압 ≤ 100 mmHg — 1점\n\n' +
      'qSOFA ≥ 2 → 패혈증 의심, 추가 평가 및 장기 기능 검사(SOFA 완전판) 고려.\n\n' +
      'Sepsis-3 정의(SCCM/ESICM 2016)에서 도입되었으며, 선별(screening) 용도로만 활용합니다.',
    chapter_references: ['Critical Care Medicine 5판 Ch.45 — Sepsis & Septic Shock 참고'],
  },
  {
    keywords: ['심방세동', 'af', '심방 세동', 'cha2ds2', 'atrial fibrillation'],
    answer:
      '심방세동(Atrial Fibrillation, AF)은 가장 흔한 지속성 부정맥으로, 뇌졸중 위험이 정상인의 5배 이상입니다.\n\n' +
      '항응고 치료 결정 도구: CHA₂DS₂-VASc\n' +
      '• C — 심부전(1점)\n' +
      '• H — 고혈압(1점)\n' +
      '• A₂ — 나이 ≥ 75세(2점)\n' +
      '• D — 당뇨(1점)\n' +
      '• S₂ — 뇌졸중/TIA 과거력(2점)\n' +
      '• V — 혈관질환(1점)\n' +
      '• A — 나이 65-74세(1점)\n' +
      '• Sc — 여성(1점)\n\n' +
      '남성 ≥ 2점, 여성 ≥ 3점 → NOAC/VKA 항응고 치료 고려.',
    chapter_references: ["Braunwald's Heart Disease 12판 Ch.37 — Atrial Fibrillation 참고"],
  },
  {
    keywords: ['당뇨', 'diabetes', 'hba1c', 'dm2', '혈당'],
    answer:
      '제2형 당뇨병(DM2) 관리의 핵심은 혈당 조절, 심혈관 보호, 신장 보호입니다.\n\n' +
      '혈당 조절 목표:\n' +
      '• HbA1c < 7.0% (대부분의 비임신 성인)\n' +
      '• 저혈당 고위험군/고령: < 8.0%까지 완화\n\n' +
      '약물 선택 고려사항:\n' +
      '• 첫 번째: Metformin (eGFR ≥ 30 시)\n' +
      '• 심혈관질환/HFrEF 동반: SGLT-2 억제제 또는 GLP-1 수용체 작용제 우선\n' +
      '• 만성콩팥병 단백뇨: SGLT-2 억제제 (CREDENCE, DAPA-CKD 근거)\n\n' +
      'ADA 2024 기준.',
    chapter_references: ['Williams Textbook of Endocrinology 14판 Ch.31 — Diabetes Mellitus 참고'],
  },
  {
    keywords: ['egfr', 'ckd', '만성신장병', 'chronic kidney', '신기능'],
    answer:
      'eGFR(추정 사구체여과율)은 신기능 평가의 표준 지표입니다.\n\n' +
      'CKD-EPI 2021 공식 (race-free):\n' +
      '• 인종 변수 제거 — 미국 등에서 2021년부터 권장\n' +
      '• 기준: 혈청 크레아티닌, 나이, 성별\n\n' +
      'CKD 단계 (KDIGO 2024):\n' +
      '• G1: eGFR ≥ 90 mL/min/1.73m² (정상 또는 고)\n' +
      '• G2: 60-89\n' +
      '• G3a: 45-59, G3b: 30-44\n' +
      '• G4: 15-29\n' +
      '• G5: < 15 (신부전)\n\n' +
      'eGFR + 알부민뇨(ACR)를 함께 평가해 CKD 진행 위험을 분류합니다.',
    chapter_references: ["Brenner & Rector's The Kidney 11판 Ch.57 — CKD 참고"],
  },
];

const GENERIC_FALLBACK: TutorResponse = {
  answer:
    '오프라인 모드에서는 일부 질문만 답변 가능해요.\n\n' +
    '다음 주제를 시도해보세요:\n' +
    '• CURB-65 (폐렴 중증도)\n' +
    '• qSOFA (패혈증 선별)\n' +
    '• 심방세동 / CHA₂DS₂-VASc\n' +
    '• 제2형 당뇨 / HbA1c\n' +
    '• eGFR / CKD 단계\n\n' +
    '백엔드가 연결되면 더 다양한 주제로 답변 가능합니다.',
  chapter_references: ['Cecil Medicine 26판 — 해당 챕터를 참고하세요'],
  disclaimer: DEFAULT_DISCLAIMER,
  source: 'fallback',
};

// ---------------------------------------------------------------------------
// Fallback matching
// ---------------------------------------------------------------------------

function matchFallback(question: string): TutorResponse {
  const lower = question.toLowerCase();
  const matched = STUB_RESPONSES.find((r) =>
    r.keywords.some((k) => lower.includes(k)),
  );
  if (matched) {
    return {
      answer: matched.answer,
      chapter_references: matched.chapter_references,
      disclaimer: DEFAULT_DISCLAIMER,
      source: 'fallback',
    };
  }
  return GENERIC_FALLBACK;
}

// ---------------------------------------------------------------------------
// Network call
// ---------------------------------------------------------------------------

async function callTutor(question: string): Promise<TutorResponse> {
  try {
    const res = await fetch(`${API_URL}/education/tutor/ask`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getHospitalHeader(),
      },
      body: JSON.stringify({ question }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const data = await res.json() as Record<string, any>;
    return {
      answer: typeof data.answer === 'string' ? data.answer : '',
      chapter_references: Array.isArray(data.chapter_references)
        ? (data.chapter_references as string[])
        : [],
      // F120: inject canonical text if backend omits it
      disclaimer:
        typeof data.disclaimer === 'string' && data.disclaimer.length > 0
          ? data.disclaimer
          : DEFAULT_DISCLAIMER,
      source: 'network',
    };
  } catch {
    return matchFallback(question);
  }
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

/**
 * Mutation hook for the AI Tutor Q&A endpoint.
 *
 * Usage:
 * ```tsx
 * const tutor = useTutorAsk();
 * tutor.mutate('CURB-65 설명해주세요');
 * const { data, isPending } = tutor;
 * if (data?.source === 'fallback') { ... }
 * ```
 */
export function useTutorAsk() {
  return useMutation<TutorResponse, Error, string>({
    mutationFn: callTutor,
  });
}
