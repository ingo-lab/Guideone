/**
 * Round 114 — Rounds Mode: Diagnosis → Guideline mapping (Phase 0 static)
 *
 * Maps diagnosis keywords to top-3 guideline IDs for QuickGuidelineLookup.
 * Phase 1: replace with pgvector semantic search.
 *
 * Guideline metadata only — no content, no body text (copyright guard).
 * All URLs are deep links to society websites.
 *
 * F250 guard: labels use "확인/조회/참조" — no 권고/처방/시행.
 */

// ---------------------------------------------------------------------------
// Guideline metadata type
// ---------------------------------------------------------------------------

export interface GuidelineMeta {
  id: string;
  nameKo: string;
  nameEn?: string;
  society: string;
  year: number;
  /** Section hint shown in the card (no body content — copyright guard) */
  sectionHint?: string;
  /** Deep link to society page — no content proxy */
  url: string;
  /** True if this is a score calculator shortcut inside GuideOne */
  isScoreCalc?: boolean;
  /** Internal route for score calc (e.g. /calc/CURB65) */
  calcRoute?: string;
}

// ---------------------------------------------------------------------------
// Guideline registry (Phase 0 — 5 disease areas, 3 per area)
// ---------------------------------------------------------------------------

export const GUIDELINE_REGISTRY: Record<string, GuidelineMeta> = {
  'katrd-cap-2023': {
    id: 'katrd-cap-2023',
    nameKo: 'KATRD 폐렴 진료지침 2023',
    nameEn: 'KATRD CAP Guidelines 2023',
    society: '대한결핵및호흡기학회',
    year: 2023,
    sectionHint: '§4 항생제 선택 기준',
    url: 'https://www.lungkorea.org/bbs/index.php?code=guide',
  },
  'curb65-calc': {
    id: 'curb65-calc',
    nameKo: 'CURB-65 점수 계산기',
    nameEn: 'CURB-65 Score Calculator',
    society: 'British Thoracic Society',
    year: 2009,
    sectionHint: '중증도 분류 참조 도구',
    url: 'https://www.brit-thoracic.org.uk',
    isScoreCalc: true,
    calcRoute: '/scores/CURB65',
  },
  'idsa-ats-cap-2019': {
    id: 'idsa-ats-cap-2019',
    nameKo: 'IDSA/ATS CAP 가이드라인 (영문)',
    nameEn: 'IDSA/ATS CAP Guidelines 2019',
    society: 'IDSA / ATS',
    year: 2019,
    sectionHint: '§5 입원 기준 참조',
    url: 'https://www.idsociety.org/practice-guideline/community-acquired-pneumonia-cap-in-adults/',
  },
  'ksc-hf-2024': {
    id: 'ksc-hf-2024',
    nameKo: '대한심장학회 심부전 진료지침 2024',
    nameEn: 'KSC Heart Failure Guidelines 2024',
    society: '대한심장학회',
    year: 2024,
    sectionHint: '§3 진단 기준 및 분류 참조',
    url: 'https://www.circulation.or.kr/bbs/index.php?code=guide',
  },
  'grace-score': {
    id: 'grace-score',
    nameKo: 'GRACE 점수 계산기',
    nameEn: 'GRACE Score Calculator',
    society: 'ESC',
    year: 2023,
    sectionHint: 'ACS 위험도 참조 도구',
    url: 'https://www.escardio.org',
    isScoreCalc: true,
    calcRoute: '/scores/GRACE',
  },
  'esc-hf-2023': {
    id: 'esc-hf-2023',
    nameKo: 'ESC 심부전 가이드라인 (영문)',
    nameEn: 'ESC Heart Failure Guidelines 2023',
    society: 'ESC',
    year: 2023,
    sectionHint: '§5 약물 관리 참조',
    url: 'https://www.escardio.org/Guidelines/Clinical-Practice-Guidelines/Acute-and-Chronic-Heart-Failure',
  },
  'ksn-ckd-2023': {
    id: 'ksn-ckd-2023',
    nameKo: '대한신장학회 CKD 진료지침 2023',
    nameEn: 'KSN CKD Guidelines 2023',
    society: '대한신장학회',
    year: 2023,
    sectionHint: '§2 GFR 분류 및 추적 참조',
    url: 'https://www.ksn.or.kr/sub0201/list.do',
  },
  'kdigo-aki-2024': {
    id: 'kdigo-aki-2024',
    nameKo: 'KDIGO AKI 가이드라인 (영문)',
    nameEn: 'KDIGO AKI Guidelines 2024',
    society: 'KDIGO',
    year: 2024,
    sectionHint: '§3 병기 분류 참조',
    url: 'https://kdigo.org/guidelines/acute-kidney-injury/',
  },
  'ckd-epi-calc': {
    id: 'ckd-epi-calc',
    nameKo: 'CKD-EPI GFR 계산기',
    nameEn: 'CKD-EPI GFR Calculator',
    society: 'NKF / ASN',
    year: 2021,
    sectionHint: 'eGFR 참조 도구',
    url: 'https://www.kidney.org/professionals/kdoqi/gfr_calculator',
    isScoreCalc: true,
    calcRoute: '/scores/CKDEPI',
  },
  'kda-dm-2023': {
    id: 'kda-dm-2023',
    nameKo: '대한당뇨병학회 진료지침 2023',
    nameEn: 'KDA Diabetes Guidelines 2023',
    society: '대한당뇨병학회',
    year: 2023,
    sectionHint: '§6 혈당 목표 및 관리 참조',
    url: 'https://www.diabetes.or.kr/pro/guide/guide.php',
  },
  'ada-standards-2024': {
    id: 'ada-standards-2024',
    nameKo: 'ADA 당뇨 관리 표준 (영문)',
    nameEn: 'ADA Standards of Diabetes Care 2024',
    society: 'ADA',
    year: 2024,
    sectionHint: '§9 입원 혈당 관리 참조',
    url: 'https://diabetesjournals.org/care/issue/47/Supplement_1',
  },
  'hba1c-calc': {
    id: 'hba1c-calc',
    nameKo: 'HbA1c → eAG 변환 계산기',
    nameEn: 'HbA1c to eAG Converter',
    society: 'ADA',
    year: 2023,
    sectionHint: 'HbA1c 참조 도구',
    url: 'https://professional.diabetes.org/diapro/glucose_calc',
    isScoreCalc: true,
    calcRoute: '/scores/HBA1C',
  },
  'kss-stroke-2023': {
    id: 'kss-stroke-2023',
    nameKo: '대한뇌졸중학회 진료지침 2023',
    nameEn: 'KSS Stroke Guidelines 2023',
    society: '대한뇌졸중학회',
    year: 2023,
    sectionHint: '§4 급성기 관리 참조',
    url: 'https://www.stroke.or.kr/html/?pmode=guideView',
  },
  'nihss-calc': {
    id: 'nihss-calc',
    nameKo: 'NIHSS 점수 계산기',
    nameEn: 'NIH Stroke Scale Calculator',
    society: 'AHA / ASA',
    year: 2022,
    sectionHint: '중증도 점수 참조 도구',
    url: 'https://www.stroke.org/en/professionals/stroke-resource-library/stroke-scales-and-clinical-tools/nihss',
    isScoreCalc: true,
    calcRoute: '/scores/NIHSS',
  },
  'aha-stroke-2023': {
    id: 'aha-stroke-2023',
    nameKo: 'AHA/ASA 뇌졸중 가이드라인 (영문)',
    nameEn: 'AHA/ASA Stroke Guidelines 2023',
    society: 'AHA / ASA',
    year: 2023,
    sectionHint: '§6 항혈전 관리 참조',
    url: 'https://www.ahajournals.org/doi/10.1161/STR.0000000000000454',
  },
};

// ---------------------------------------------------------------------------
// Diagnosis → guideline ID mapping
// ---------------------------------------------------------------------------

/**
 * Keywords to match against RoundsPatient.diagnosis (case-insensitive substring).
 * Order matters: first match wins for each keyword array.
 */
const DIAGNOSIS_MAP: { keywords: string[]; guidelineIds: string[] }[] = [
  {
    keywords: ['폐렴', 'pneumonia', 'cap', 'pna'],
    guidelineIds: ['katrd-cap-2023', 'curb65-calc', 'idsa-ats-cap-2019'],
  },
  {
    keywords: ['심부전', 'heart failure', 'hf', 'chf', 'ahf'],
    guidelineIds: ['ksc-hf-2024', 'grace-score', 'esc-hf-2023'],
  },
  {
    keywords: ['ckd', '만성 신부전', '만성신부전', 'chronic kidney', 'aki', '급성 신부전'],
    guidelineIds: ['ksn-ckd-2023', 'kdigo-aki-2024', 'ckd-epi-calc'],
  },
  {
    keywords: ['당뇨', 'diabetes', 'dm', 'dm2', 't2dm', 't1dm', 'hba1c'],
    guidelineIds: ['kda-dm-2023', 'ada-standards-2024', 'hba1c-calc'],
  },
  {
    keywords: ['뇌졸중', 'stroke', 'cerebrovascular', 'tia', 'cva'],
    guidelineIds: ['kss-stroke-2023', 'nihss-calc', 'aha-stroke-2023'],
  },
];

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Returns up to `maxResults` GuidelineMeta objects for a given diagnosis string.
 * Matching is case-insensitive substring on any keyword.
 * Returns [] when no match is found (caller shows "직접 검색" fallback).
 */
export function getGuidelinesForDiagnosis(
  diagnosis: string,
  maxResults = 3,
): GuidelineMeta[] {
  if (!diagnosis || diagnosis.trim().length === 0) return [];

  const lower = diagnosis.toLowerCase();

  for (const entry of DIAGNOSIS_MAP) {
    const matched = entry.keywords.some((kw) => lower.includes(kw.toLowerCase()));
    if (matched) {
      return entry.guidelineIds
        .slice(0, maxResults)
        .map((gid) => GUIDELINE_REGISTRY[gid])
        .filter(Boolean);
    }
  }

  return [];
}

/**
 * Returns all matched diagnosis keywords for a given diagnosis string.
 * Useful for the QuickGuidelineLookup header label.
 */
export function matchedDiagnosisLabel(diagnosis: string): string {
  if (!diagnosis) return '';
  const lower = diagnosis.toLowerCase();
  for (const entry of DIAGNOSIS_MAP) {
    if (entry.keywords.some((kw) => lower.includes(kw.toLowerCase()))) {
      return diagnosis; // Return original for display
    }
  }
  return diagnosis;
}
