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
  // ── Round 127: 10 additional MCQs (q006-q015) — topics 6-15 ──────────────
  {
    question_id: 'q006',
    stem: '중증 천식 발작의 기준에 해당하지 않는 것은? (GINA 2024 기준)',
    options: [
      { key: 'A', text: '단어만 말할 수 있음' },
      { key: 'B', text: 'SpO2 < 92%' },
      { key: 'C', text: 'PEFR < 40% (예측치)' },
      { key: 'D', text: '말하면서 숨참, SpO2 ≥ 95%' },
      { key: 'E', text: '호흡보조근 사용' },
    ],
    correct_answer: 'D',
    explanation:
      'D는 경증 발작의 기준입니다.\n\n' +
      '중증 천식 발작 (GINA 2024): 단어만 말함, SpO2 < 92%, PEFR < 40%, 호흡보조근 사용, 역설 흉복부 운동.\n\n' +
      '경증: 말하면서 숨참, SpO2 ≥ 95%, PEFR ≥ 70%.\n' +
      '중등증: 문장 곤란, SpO2 92-94%, PEFR 40-69%.',
    references: ['GINA Global Strategy for Asthma 2024'],
  },
  {
    question_id: 'q007',
    stem: 'COPD 급성 악화 시 전신 스테로이드의 표준 투여 기간은? (GOLD 2024)',
    options: [
      { key: 'A', text: '2일' },
      { key: 'B', text: '5일' },
      { key: 'C', text: '10일' },
      { key: 'D', text: '14일' },
      { key: 'E', text: '21일' },
    ],
    correct_answer: 'B',
    explanation:
      'GOLD 2024: 프레드니솔론 40 mg/일, 5일 투여가 표준입니다.\n\n' +
      'REDUCE 연구에서 5일 vs 14일의 비열등성이 확인되었습니다. 5일 단기요법은 부작용(혈당 상승, 감염 위험)을 줄이면서 동등한 효과를 보입니다.\n\n' +
      '폐렴 동반 시 스테로이드 사용을 재평가해야 합니다.',
    references: ['GOLD 2024 Report', 'REDUCE Trial — JAMA 2013'],
  },
  {
    question_id: 'q008',
    stem: 'KDIGO 기준 AKI Stage 2의 혈청 크레아티닌 기준은?',
    options: [
      { key: 'A', text: '기저치의 1.5-1.9배' },
      { key: 'B', text: '기저치의 2.0-2.9배' },
      { key: 'C', text: '기저치의 3.0배 이상' },
      { key: 'D', text: '기저치보다 0.3 mg/dL 이상 상승' },
      { key: 'E', text: '투석이 필요한 상태' },
    ],
    correct_answer: 'B',
    explanation:
      'KDIGO AKI 병기:\n' +
      '• Stage 1: Cr × 1.5-1.9 또는 ≥ 0.3 mg/dL 상승\n' +
      '• Stage 2: Cr × 2.0-2.9\n' +
      '• Stage 3: Cr × 3.0 이상, 또는 투석 시작, 또는 < 0.3 mL/kg/hr 24시간\n\n' +
      'D는 Stage 1 기준 (48시간 내 0.3 상승). E는 Stage 3에 해당합니다.',
    references: ['KDIGO AKI Guidelines 2012'],
  },
  {
    question_id: 'q009',
    stem: 'DKA에서 인슐린 정맥 주입을 시작하기 전 반드시 교정해야 하는 전해질은?',
    options: [
      { key: 'A', text: '나트륨 (Na)' },
      { key: 'B', text: '칼슘 (Ca)' },
      { key: 'C', text: '칼륨 (K)' },
      { key: 'D', text: '마그네슘 (Mg)' },
      { key: 'E', text: '인 (P)' },
    ],
    correct_answer: 'C',
    explanation:
      'DKA에서 인슐린 투여 전 혈청 칼륨(K)을 반드시 확인하고 K ≥ 3.5 mEq/L를 확인 후 인슐린을 시작해야 합니다.\n\n' +
      '이유: 인슐린은 K를 세포 내로 이동시켜 저칼륨혈증을 유발 → 치명적 부정맥(심실세동) 위험.\n\n' +
      'K < 3.5 mEq/L: 먼저 칼륨 보충 후 인슐린 시작.\n' +
      'K 3.5-5.5 mEq/L: 인슐린과 칼륨 동시 투여.',
    references: ['ADA Standards of Care 2024', 'Harrison Ch.396 — DKA 참고'],
  },
  {
    question_id: 'q010',
    stem: '그레이브스병 치료에서 임신 1삼분기에 선호되는 항갑상선제는?',
    options: [
      { key: 'A', text: '메티마졸(Methimazole)' },
      { key: 'B', text: '프로필티오우라실(PTU)' },
      { key: 'C', text: '카르비마졸(Carbimazole)' },
      { key: 'D', text: '요오드화 포타슘' },
      { key: 'E', text: '방사성 요오드(RAI)' },
    ],
    correct_answer: 'B',
    explanation:
      'PTU(프로필티오우라실)는 임신 1삼분기에 선호됩니다. 메티마졸은 태반을 통과하여 후두기-두피 결손(aplasia cutis), 기관-식도루 등 기형 유발 위험이 있기 때문입니다.\n\n' +
      '임신 2-3삼분기: PTU의 드문 간독성(fulminant hepatitis) 위험 때문에 메티마졸으로 전환.\n\n' +
      'RAI는 임신 중 절대 금기입니다.',
    references: ['ATA Hyperthyroidism Guidelines 2016', 'Williams Textbook of Endocrinology 14판 Ch.11 참고'],
  },
  {
    question_id: 'q011',
    stem: '빈혈 감별에서 혈청 페리틴 감소, TIBC 증가, 혈청 철 감소의 소견에 가장 합당한 진단은?',
    options: [
      { key: 'A', text: '만성질환 빈혈(ACD)' },
      { key: 'B', text: '철결핍성 빈혈' },
      { key: 'C', text: '용혈성 빈혈' },
      { key: 'D', text: '비타민 B12 결핍' },
      { key: 'E', text: '지중해빈혈(Thalassemia trait)' },
    ],
    correct_answer: 'B',
    explanation:
      '철결핍성 빈혈의 철 관련 검사 패턴:\n' +
      '• 혈청 철(Serum iron): 감소\n' +
      '• TIBC(총 철 결합 능력): 증가\n' +
      '• 혈청 페리틴: 감소 (철 저장 고갈)\n' +
      '• 트랜스페린 포화도: 감소\n\n' +
      '만성질환 빈혈: 페리틴 정상/증가, TIBC 감소 (구별점).\n' +
      'MCV는 철결핍성에서 감소(소혈구성), B12 결핍은 증가(대혈구성).',
    references: ["Harrison's Principles of Internal Medicine 22판 Ch.94 참고", 'KDIGO Anemia in CKD 2012 참고'],
  },
  {
    question_id: 'q012',
    stem: 'Wells PE 점수에서 "DVT 임상 징후 및 증상"에 부여되는 점수는?',
    options: [
      { key: 'A', text: '1점' },
      { key: 'B', text: '1.5점' },
      { key: 'C', text: '2점' },
      { key: 'D', text: '2.5점' },
      { key: 'E', text: '3점' },
    ],
    correct_answer: 'E',
    explanation:
      'Wells PE 점수 항목별 배점:\n' +
      '• DVT 임상 징후 및 증상: 3점 (최고 배점)\n' +
      '• PE가 대안 진단보다 가능성 높음: 3점\n' +
      '• 심박수 > 100/분: 1.5점\n' +
      '• 최근 3일 수술/부동: 1.5점\n' +
      '• 이전 DVT/PE: 1.5점\n' +
      '• 각혈: 1점\n' +
      '• 악성 종양: 1점\n\n' +
      '합계 > 4점: 고위험 → CT-PA. ≤ 4점: 낮은 확률 → D-dimer.',
    references: ['ESC PE Guidelines 2019', 'Wells PS et al. Ann Intern Med 2001 참고'],
  },
  {
    question_id: 'q013',
    stem: '패혈증(Sepsis)의 Sepsis-3 정의에 따른 SOFA 점수 기준은?',
    options: [
      { key: 'A', text: 'SOFA ≥ 1' },
      { key: 'B', text: 'SOFA ≥ 2' },
      { key: 'C', text: 'SOFA ≥ 3' },
      { key: 'D', text: 'SOFA ≥ 4' },
      { key: 'E', text: 'SOFA ≥ 6' },
    ],
    correct_answer: 'B',
    explanation:
      'Sepsis-3 (SCCM/ESICM 2016) 정의:\n' +
      '패혈증 = 감염에 대한 조절되지 않는 숙주 반응으로 인해 생명을 위협하는 장기 기능 장애.\n\n' +
      '진단 기준: 감염 의심 + SOFA 기저치 대비 2점 이상 증가.\n\n' +
      '패혈성 쇼크(Septic shock): 패혈증 + 수액에 반응하지 않는 저혈압 (MAP < 65 mmHg) + 혈청 유산염 > 2 mmol/L.',
    references: ['Singer M et al. JAMA 2016 — Sepsis-3 참고', 'SCCM/ESICM Sepsis-3 Task Force 참고'],
  },
  {
    question_id: 'q014',
    stem: 'STEMI에서 Primary PCI의 권장 Door-to-Balloon(D2B) 시간은? (AHA/ACC 가이드라인)',
    options: [
      { key: 'A', text: '30분 이내' },
      { key: 'B', text: '60분 이내' },
      { key: 'C', text: '90분 이내' },
      { key: 'D', text: '120분 이내' },
      { key: 'E', text: '180분 이내' },
    ],
    correct_answer: 'C',
    explanation:
      'AHA/ACC STEMI 가이드라인: Primary PCI 시 D2B(Door-to-Balloon) 시간 목표는 90분 이내 (Class I).\n\n' +
      '• 전원(Transfer) STEMI: 총 허혈 시간 120분 이내 목표.\n' +
      '• PCI 불가 시 fibrinolysis: 30분 이내 투여(door-to-needle 30분).\n\n' +
      '한국형 목표 (KSC 가이드라인): D2B 90분 이내를 국내 STEMI 네트워크에서도 동일하게 적용합니다.',
    references: ['AHA/ACC STEMI Guidelines 2013/2022 update 참고', 'KSC STEMI 가이드라인 2021 참고'],
  },
  {
    question_id: 'q015',
    stem: '심방세동의 심박수 조절에서 HFrEF(좌심실 박출률 감소 심부전) 동반 시 피해야 할 약제는?',
    options: [
      { key: 'A', text: '카르베딜롤(Carvedilol)' },
      { key: 'B', text: '메토프롤롤 숙시네이트(Metoprolol succinate)' },
      { key: 'C', text: '비소프롤롤(Bisoprolol)' },
      { key: 'D', text: '딜티아젬(Diltiazem)' },
      { key: 'E', text: '디곡신(Digoxin)' },
    ],
    correct_answer: 'D',
    explanation:
      '비-DHP 칼슘채널차단제(딜티아젬, 베라파밀)는 음성 변력 효과로 인해 HFrEF(EF < 40%) 환자에서 사용이 금기입니다.\n\n' +
      'HFrEF + AF 심박수 조절:\n' +
      '• 1차: 베타차단제 (카르베딜롤, 메토프롤롤, 비소프롤롤) — 생존 이득\n' +
      '• 보조: 디곡신 — 운동 시 심박수 조절 불충분 시, 저활동 환자\n\n' +
      '딜티아젬은 EF 보존 심방세동에서는 사용 가능합니다.',
    references: ['AHA/ACC/HRS AF Guidelines 2023 참고', "Braunwald's Heart Disease 12판 Ch.37 참고"],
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
