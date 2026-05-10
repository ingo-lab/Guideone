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
  // ── Round 127: 10 additional stubs (topics 6-15) ──────────────────────────
  {
    keywords: ['폐렴', 'cap', 'pneumonia', 'idsa', '폐렴구균'],
    answer:
      '지역사회 획득 폐렴(CAP) 경험적 항생제 선택은 중증도와 위험인자에 따라 구분됩니다.\n\n' +
      'IDSA/ATS 2019 가이드라인 경험적 요법:\n' +
      '• 외래 건강인: 아목시실린 단독 또는 독시사이클린\n' +
      '• 외래 동반질환 있음: β-락탐 + 마크로라이드 또는 호흡기 퀴놀론\n' +
      '• 입원 비-ICU: β-락탐 + 마크로라이드 또는 호흡기 퀴놀론\n' +
      '• ICU: β-락탐 + 아지스로마이신 또는 β-락탐 + 호흡기 퀴놀론\n\n' +
      'CURB-65 점수로 중증도 계층화 후 항생제 선택을 결정합니다. 비정형균(마이코플라스마, 클라미디아) 커버가 중요합니다.',
    chapter_references: ["Harrison's Principles of Internal Medicine 22판 Ch.121 — Pneumonia 참고", 'IDSA/ATS CAP Guidelines 2019 참고'],
  },
  {
    keywords: ['천식', '천식 발작', 'asthma', 'gina', '기관지 천식'],
    answer:
      '천식 발작(급성 악화) 중증도 평가는 GINA 2024 가이드라인을 기준으로 합니다.\n\n' +
      '중증도 분류:\n' +
      '• 경증: 말하면서 숨참, SpO2 ≥ 95%, PEFR ≥ 70%\n' +
      '• 중등증: 문장 말하기 곤란, SpO2 92-94%, PEFR 40-69%\n' +
      '• 중증: 단어만 말함, SpO2 < 92%, PEFR < 40%\n' +
      '• 위험: 의식저하, 호흡 소음 소실, SpO2 < 90%\n\n' +
      '초기 대응: 속효성 β2 작용제(SABA) 흡입 + 산소 보충. 중증 이상은 전신 스테로이드 및 입원 고려가 필요합니다.',
    chapter_references: ["Harrison's Principles of Internal Medicine 22판 Ch.279 — Asthma 참고", 'GINA Global Strategy for Asthma 2024 참고'],
  },
  {
    keywords: ['copd', 'gold', 'copd 악화', '만성 폐쇄성'],
    answer:
      'COPD 급성 악화(AECOPD)는 기저 GOLD 단계와 무관하게 입원율 및 사망률을 높이는 주요 사건입니다.\n\n' +
      'GOLD 2024 악화 정의: 기저 호흡기 증상의 급격한 악화로 추가 치료가 필요한 상태.\n\n' +
      '경증-중등증 악화 치료:\n' +
      '• 속효성 기관지확장제(SAMA/SABA) 증량\n' +
      '• 전신 스테로이드: 프레드니솔론 40 mg/일, 5일\n' +
      '• 항생제: 농성 객담 또는 기계호흡 시 (아목시실린-클라불라네이트, 독시사이클린)\n\n' +
      '악화 빈도 ≥ 2회/년은 GOLD 그룹 E에 해당하며, LABA+LAMA+ICS 병합요법을 고려합니다.',
    chapter_references: ["Harrison's Principles of Internal Medicine 22판 Ch.280 — COPD 참고", 'GOLD 2024 Report 참고'],
  },
  {
    keywords: ['aki', '급성신손상', 'rifle', 'kdigo aki', 'acute kidney injury'],
    answer:
      '급성 신손상(AKI)은 KDIGO 2012/2024 기준으로 다음과 같이 정의됩니다.\n\n' +
      'AKI 진단 기준 (KDIGO):\n' +
      '• 혈청 크레아티닌 48시간 내 ≥ 0.3 mg/dL 상승, 또는\n' +
      '• 기저치의 1.5배 이상 상승 (7일 내), 또는\n' +
      '• 소변량 < 0.5 mL/kg/hr, 6시간 이상\n\n' +
      'KDIGO 병기:\n' +
      '• Stage 1: Cr × 1.5-1.9 또는 ≥ 0.3 mg/dL 상승\n' +
      '• Stage 2: Cr × 2.0-2.9\n' +
      '• Stage 3: Cr × 3.0 이상, 또는 투석 시작, 또는 eGFR < 35 (18세 미만)\n\n' +
      '원인 분류(pre-/intra-/post-renal) 감별 후 원인 교정이 핵심입니다.',
    chapter_references: ["Brenner & Rector's The Kidney 11판 Ch.29 — AKI 참고", 'KDIGO AKI Guidelines 2012/2024 참고'],
  },
  {
    keywords: ['ckd 단계', 'ckd stage', 'ckd 분류', 'chronic kidney disease stage'],
    answer:
      'CKD 단계는 KDIGO 2024 기준으로 eGFR과 알부민뇨(ACR)를 조합하여 분류합니다.\n\n' +
      'eGFR 범주 (G1-G5):\n' +
      '• G1: ≥ 90 mL/min/1.73m² (정상 또는 증가)\n' +
      '• G2: 60-89 (경도 감소)\n' +
      '• G3a: 45-59 (경-중등도 감소)\n' +
      '• G3b: 30-44 (중-중등도 감소)\n' +
      '• G4: 15-29 (중증 감소) → 투석 준비 교육 시작\n' +
      '• G5: < 15 (신부전) → 신대체요법\n\n' +
      '알부민뇨 범주(A1-A3)와 조합한 위험 분류(저/중/고/매우 고위험)가 예후 및 추적 간격을 결정합니다.',
    chapter_references: ["Brenner & Rector's The Kidney 11판 Ch.57 — CKD 참고", 'KDIGO CKD Guidelines 2024 참고'],
  },
  {
    keywords: ['dka', 'hhs', '당뇨병성 케톤산증', 'diabetic ketoacidosis', '고삼투압'],
    answer:
      'DKA(당뇨병성 케톤산증)와 HHS(고혈당 고삼투압 증후군)는 당뇨병의 급성 합병증입니다.\n\n' +
      'DKA 진단 기준:\n' +
      '• 혈당 > 250 mg/dL (드물게 정상 혈당 DKA)\n' +
      '• pH < 7.30, HCO3 < 18 mEq/L\n' +
      '• 혈중 또는 소변 케톤 양성\n\n' +
      'DKA 초기 처치 원칙:\n' +
      '1. 생리식염수 수액 (첫 1시간 1-1.5 L/hr)\n' +
      '2. 인슐린 정주 (혈당 200-250 이하 시 10% 포도당 병행)\n' +
      '3. 칼륨 보충 (K < 5.5 mEq/L 확인 후 인슐린 시작)\n' +
      '4. 유발 원인 탐색 (감염, 순응도 저하 등)\n\n' +
      'HHS는 삼투압 > 320 mOsm/kg, 의식저하가 특징이며 수액이 더 중요합니다.',
    chapter_references: ['Williams Textbook of Endocrinology 14판 Ch.33 — DKA/HHS 참고', 'ADA Standards of Care 2024 참고'],
  },
  {
    keywords: ['그레이브스', 'graves', '갑상선기능항진증', 'hyperthyroidism', '갑상샘'],
    answer:
      '갑상선기능항진증(Hyperthyroidism)의 가장 흔한 원인은 그레이브스병(Graves disease)입니다.\n\n' +
      '그레이브스병 특징:\n' +
      '• TSH 수용체 자가항체(TRAb)에 의한 갑상선 자극\n' +
      '• 미만성 갑상선 종대, 안병증(exophthalmos), 경골 전 점액부종\n\n' +
      '치료 선택지 (ATA 2016 가이드라인):\n' +
      '• 항갑상선제(ATD): 메티마졸(1차) 또는 프로필티오우라실(임신 1삼분기)\n' +
      '• 방사성 요오드(RAI): 수술 불가 또는 ATD 부작용 시\n' +
      '• 수술: 대형 갑상선, 안병증 심한 경우, RAI 금기 시\n\n' +
      '베타차단제(아테놀롤 또는 프로프라놀롤)는 증상 조절 목적으로 병행합니다.',
    chapter_references: ['Williams Textbook of Endocrinology 14판 Ch.11 — Graves Disease 참고', 'ATA Hyperthyroidism Guidelines 2016 참고'],
  },
  {
    keywords: ['빈혈', 'anemia', 'mcv', '소혈구', '대혈구', '정혈구'],
    answer:
      '빈혈 분류는 MCV(평균 적혈구 용적) 기반 접근법이 임상에서 가장 실용적입니다.\n\n' +
      'MCV 기반 분류:\n' +
      '• 소혈구성 (MCV < 80 fL): 철결핍성 빈혈, 지중해빈혈, 철적모구성 빈혈, 만성질환 빈혈 일부\n' +
      '• 정혈구성 (MCV 80-100 fL): 만성질환 빈혈, 급성 출혈, 용혈성 빈혈, 신성 빈혈\n' +
      '• 대혈구성 (MCV > 100 fL): 비타민 B12/엽산 결핍, 갑상선기능저하증, 간질환, 약제(하이드록시우레아, MTX)\n\n' +
      '철결핍성 빈혈 감별: 혈청 철 ↓, TIBC ↑, 페리틴 ↓. 만성질환 빈혈: 페리틴 정상/↑, TIBC ↓.',
    chapter_references: ["Harrison's Principles of Internal Medicine 22판 Ch.94 — Anemia 참고", "Williams Hematology 10판 Ch.32 참고"],
  },
  {
    keywords: ['폐색전증', 'pe', 'pulmonary embolism', 'wells pe', '웰스 점수', 'modified geneva'],
    answer:
      '폐색전증(PE)의 임상적 확률 평가는 Wells PE 기준 또는 modified Geneva 기준을 활용합니다.\n\n' +
      'Wells PE 점수:\n' +
      '• DVT 임상 징후 및 증상: 3점\n' +
      '• 대안 진단보다 PE 가능성 높음: 3점\n' +
      '• 심박수 > 100/분: 1.5점\n' +
      '• 수술 또는 부동 최근 3일: 1.5점\n' +
      '• 이전 DVT/PE: 1.5점\n' +
      '• 각혈: 1점\n' +
      '• 악성 종양: 1점\n\n' +
      '해석: ≤ 4점 낮음 (D-dimer → 음성이면 제외), > 4점 높음 (CT-PA 적응).\n\n' +
      '고위험 PE (혈역학적 불안정): 즉각 항응고 + 재관류(혈전용해 또는 embolectomy) 고려.',
    chapter_references: ["Harrison's Principles of Internal Medicine 22판 Ch.273 — PE 참고", 'ESC PE Guidelines 2019 참고'],
  },
  {
    keywords: ['af rate', '심방세동 rate', '심박수 조절', 'af rhythm', 'atrial fibrillation rate'],
    answer:
      '심방세동(AF) 관리의 두 전략: 심박수 조절(Rate control) vs 리듬 조절(Rhythm control).\n\n' +
      '심박수 조절 목표 (AHA/ACC 2023):\n' +
      '• 안정 시 심박수 < 110/분 (관대한 목표) — 증상 없는 EF 보존 환자\n' +
      '• < 80/분 (엄격한 목표) — 증상 있거나 심부전 동반 시\n\n' +
      '심박수 조절 약제:\n' +
      '• 베타차단제 (1차): 메토프롤롤, 비소프롤롤 (HFrEF 동반 시 선호)\n' +
      '• 비-DHP CCB: 딜티아젬, 베라파밀 (HFrEF 금기)\n' +
      '• 디곡신: 운동 시 심박수 조절 불충분, 고령/저활동 시 보조\n\n' +
      'EAST-AFNET 4 연구 이후 조기 리듬 조절이 심혈관 예후 개선에 유리할 수 있어 전략 선택 시 임상 판단이 필요합니다.',
    chapter_references: ["Braunwald's Heart Disease 12판 Ch.37 — AF Management 참고", 'AHA/ACC/HRS AF Guidelines 2023 참고'],
  },
];

const GENERIC_FALLBACK: TutorResponse = {
  answer:
    // Round 127: "오프라인 모드" → "캐시 모드", topic list expanded to 15
    '캐시 모드에서는 아래 주제를 바로 확인할 수 있어요.\n\n' +
    '• CURB-65 / CAP 폐렴 경험적 치료 (IDSA)\n' +
    '• 천식 발작 중증도 (GINA)\n' +
    '• COPD 악화 처치 (GOLD)\n' +
    '• AKI 진단 기준 (KDIGO RIFLE)\n' +
    '• CKD 단계 분류 (G1-G5 · A1-A3)\n' +
    '• DKA / HHS 초기 처치\n' +
    '• 그레이브스병 / 갑상선기능항진증\n' +
    '• 빈혈 MCV 기반 분류\n' +
    '• 폐색전증 Wells 점수\n' +
    '• 심방세동 Rate vs Rhythm control\n' +
    '• qSOFA 패혈증 선별\n' +
    '• 심방세동 / CHA₂DS₂-VASc\n' +
    '• 제2형 당뇨 / HbA1c\n' +
    '• eGFR / CKD 단계\n\n' +
    '백엔드 연결 시 모든 임상 주제로 답변 가능합니다.',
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
