/**
 * R174 — 한국 외래 보험 청구 코드 (HIRA standard) 참고 catalog.
 *
 * 목적: 개원의 segment 의 외래 청구 코드 빠른 참조.
 *
 * 가드:
 *  - 점수/금액 절대 hardcode X — HIRA 공시 매년 변동.
 *    → `pointsLabelKo` 는 "HIRA 공시" 등 정성 문구만.
 *  - F250: 명사형 only. 동사 (처방·투여·권고·시행·진단) 사용 X.
 *  - 정확한 청구는 HIRA 공식 lookup 또는 EMR 청구 모듈 사용 필수.
 *    이 catalog 는 빠른 참조 안내 (reference) 일 뿐.
 *
 * 별도 모듈: 임상 보험 카드 (drug coverage, procedure cards) 는
 *   `bundledInsurance.ts` 에 있음 — 본 catalog 와 분리된 도메인.
 */

export type InsuranceCategory =
  | '진찰료'
  | '재진료'
  | '만성관리'
  | '검사료'
  | '예방';

export const INSURANCE_CATEGORIES: readonly InsuranceCategory[] = [
  '진찰료',
  '재진료',
  '만성관리',
  '검사료',
  '예방',
] as const;

export interface InsuranceCode {
  /** HIRA 5-char alphanumeric (e.g. 'AA100'). */
  code: string;

  /** 한국어 명칭 (≤ 40 chars). F250: 명사형 only. */
  nameKo: string;

  category: InsuranceCategory;

  /** 의료기관 종별 (선택). 예: '의원 1차' / '병원 2차' / '종합병원 3차'. */
  tierKo?: string;

  /**
   * 점수 라벨 (정성 문구만). 예: "HIRA 공시", "본인부담금 30%".
   * 절대 숫자 hardcode X — 매년 변동.
   */
  pointsLabelKo: string;

  /** 1-line 부가 설명 (선택). ≤ 120 chars. F250 가드. */
  notesKo?: string;

  /** HIRA 공식 lookup URL. */
  sourceUrl: string;
}

const HIRA_BASE = 'https://www.hira.or.kr/';

export const INSURANCE_CODES: readonly InsuranceCode[] = [
  // ---------- 진찰료 (consultation, initial visit) ----------
  {
    code: 'AA100',
    nameKo: '초진 진찰료 (의원)',
    category: '진찰료',
    tierKo: '의원 1차',
    pointsLabelKo: 'HIRA 공시',
    notesKo: '초진 환자 외래 진찰',
    sourceUrl: HIRA_BASE,
  },
  {
    code: 'AA200',
    nameKo: '초진 진찰료 (병원)',
    category: '진찰료',
    tierKo: '병원 2차',
    pointsLabelKo: 'HIRA 공시',
    sourceUrl: HIRA_BASE,
  },
  {
    code: 'AA300',
    nameKo: '초진 진찰료 (종합병원)',
    category: '진찰료',
    tierKo: '종합병원 3차',
    pointsLabelKo: 'HIRA 공시',
    sourceUrl: HIRA_BASE,
  },
  {
    code: 'AA400',
    nameKo: '초진 진찰료 (상급종합)',
    category: '진찰료',
    tierKo: '상급종합 3차',
    pointsLabelKo: 'HIRA 공시',
    sourceUrl: HIRA_BASE,
  },

  // ---------- 재진료 ----------
  {
    code: 'AB100',
    nameKo: '재진 진찰료 (의원)',
    category: '재진료',
    tierKo: '의원 1차',
    pointsLabelKo: 'HIRA 공시',
    notesKo: '동일 상병 90일 이내',
    sourceUrl: HIRA_BASE,
  },
  {
    code: 'AB200',
    nameKo: '재진 진찰료 (병원)',
    category: '재진료',
    tierKo: '병원 2차',
    pointsLabelKo: 'HIRA 공시',
    sourceUrl: HIRA_BASE,
  },
  {
    code: 'AB300',
    nameKo: '재진 진찰료 (종합병원)',
    category: '재진료',
    tierKo: '종합병원 3차',
    pointsLabelKo: 'HIRA 공시',
    sourceUrl: HIRA_BASE,
  },

  // ---------- 만성관리 ----------
  {
    code: 'AH100',
    nameKo: '만성질환 관리료 (월 1회)',
    category: '만성관리',
    tierKo: '의원 1차',
    pointsLabelKo: 'HIRA 공시',
    notesKo: '고혈압·당뇨 등 등록 환자',
    sourceUrl: HIRA_BASE,
  },
  {
    code: 'AH110',
    nameKo: '교육상담료 (만성)',
    category: '만성관리',
    tierKo: '의원 1차',
    pointsLabelKo: 'HIRA 공시',
    sourceUrl: HIRA_BASE,
  },
  {
    code: 'AH200',
    nameKo: '재택의료 환자관리료',
    category: '만성관리',
    pointsLabelKo: 'HIRA 공시',
    notesKo: '재택의료 시범 대상',
    sourceUrl: HIRA_BASE,
  },
  {
    code: 'AH310',
    nameKo: '일차의료 만성질환관리',
    category: '만성관리',
    tierKo: '의원 1차',
    pointsLabelKo: 'HIRA 공시 (시범)',
    sourceUrl: HIRA_BASE,
  },

  // ---------- 검사료 (lab / imaging — assessment context only) ----------
  {
    code: 'B0010',
    nameKo: '일반혈액검사 (CBC)',
    category: '검사료',
    pointsLabelKo: 'HIRA 공시',
    sourceUrl: HIRA_BASE,
  },
  {
    code: 'B1100',
    nameKo: '공복혈당 측정',
    category: '검사료',
    pointsLabelKo: 'HIRA 공시',
    notesKo: '당뇨 추적용',
    sourceUrl: HIRA_BASE,
  },
  {
    code: 'B1200',
    nameKo: '당화혈색소 (HbA1c)',
    category: '검사료',
    pointsLabelKo: 'HIRA 공시',
    notesKo: '당뇨 3개월 평균 추적',
    sourceUrl: HIRA_BASE,
  },
  {
    code: 'B2100',
    nameKo: '지질 panel (TC/TG/HDL/LDL)',
    category: '검사료',
    pointsLabelKo: 'HIRA 공시',
    sourceUrl: HIRA_BASE,
  },
  {
    code: 'B3100',
    nameKo: '간기능검사 (LFT)',
    category: '검사료',
    pointsLabelKo: 'HIRA 공시',
    sourceUrl: HIRA_BASE,
  },
  {
    code: 'B4100',
    nameKo: '신기능검사 (BUN/Cr/eGFR)',
    category: '검사료',
    pointsLabelKo: 'HIRA 공시',
    sourceUrl: HIRA_BASE,
  },
  {
    code: 'B5100',
    nameKo: '소변검사 (요분석)',
    category: '검사료',
    pointsLabelKo: 'HIRA 공시',
    sourceUrl: HIRA_BASE,
  },
  {
    code: 'B6100',
    nameKo: '갑상선기능검사 (TSH/T4)',
    category: '검사료',
    pointsLabelKo: 'HIRA 공시',
    sourceUrl: HIRA_BASE,
  },
  {
    code: 'E1000',
    nameKo: '심전도 (EKG, 12-lead)',
    category: '검사료',
    pointsLabelKo: 'HIRA 공시',
    sourceUrl: HIRA_BASE,
  },
  {
    code: 'EB100',
    nameKo: '흉부 X-ray',
    category: '검사료',
    pointsLabelKo: 'HIRA 공시',
    sourceUrl: HIRA_BASE,
  },

  // ---------- 예방 (preventive) ----------
  {
    code: 'P1010',
    nameKo: '독감 예방접종',
    category: '예방',
    pointsLabelKo: '국가 무료 대상 또는 본인부담',
    notesKo: '65세 이상 + 고위험군 무료',
    sourceUrl: HIRA_BASE,
  },
  {
    code: 'P1020',
    nameKo: '폐렴구균 예방접종',
    category: '예방',
    pointsLabelKo: '국가 무료 대상 또는 본인부담',
    notesKo: '65세 이상 PPSV23 무료',
    sourceUrl: HIRA_BASE,
  },
  {
    code: 'P2010',
    nameKo: '국가건강검진 (일반)',
    category: '예방',
    pointsLabelKo: '국가 무료',
    notesKo: '연 1회 (2년 주기 일부)',
    sourceUrl: HIRA_BASE,
  },
  {
    code: 'P2020',
    nameKo: '암검진 (5대 암)',
    category: '예방',
    pointsLabelKo: '국가 무료 또는 본인부담 10%',
    sourceUrl: HIRA_BASE,
  },
] as const;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Filter codes by category. */
export function getCodesByCategory(category: InsuranceCategory): readonly InsuranceCode[] {
  return INSURANCE_CODES.filter((c) => c.category === category);
}

/**
 * Search codes by Korean name substring or code prefix. Case-insensitive.
 * Empty query returns full catalog.
 */
export function searchCodes(query: string): readonly InsuranceCode[] {
  const q = query.trim().toLowerCase();
  if (q.length === 0) return INSURANCE_CODES;
  return INSURANCE_CODES.filter(
    (c) =>
      c.code.toLowerCase().startsWith(q) ||
      c.nameKo.toLowerCase().includes(q) ||
      (c.notesKo?.toLowerCase().includes(q) ?? false),
  );
}

/** Lookup by exact code. */
export function getCodeById(code: string): InsuranceCode | undefined {
  return INSURANCE_CODES.find((c) => c.code === code);
}

/** Count of codes per category — for chip badges. */
export function getCategoryCounts(): Record<InsuranceCategory, number> {
  const counts: Record<InsuranceCategory, number> = {
    진찰료: 0,
    재진료: 0,
    만성관리: 0,
    검사료: 0,
    예방: 0,
  };
  for (const c of INSURANCE_CODES) {
    counts[c.category] += 1;
  }
  return counts;
}
