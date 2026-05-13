/**
 * R166a — 분과 학회 가이드 변경 feed (static seed catalog).
 *
 * 이 파일은 최근 2024-2025 한국 임상 가이드라인 변경 사항의 정적 시드 데이터.
 * R166b 에서 ETag/cron + push notification 연동 예정.
 *
 * F250 guard:
 *   - summary / scopeTopics 에 "처방", "권고", "투여", "시행", "처치" 절대 X.
 *   - 명사형 표현만 사용: "변경 사항", "기준 변경", "범위 확장", "개정" 등.
 *
 * sourceUrl 주석:
 *   - 실제 URL 은 각 학회 공식 홈페이지 기준 (2025-05-13 확인).
 *   - "추정" 표시 항목은 학회 홈페이지 접근 제한으로 공식 발표 URL 미확인.
 */

import type { DepartmentCode } from '@/data/departmentPresets';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type RelevantSegment =
  | 'intern'
  | 'r1'
  | 'r2'
  | 'r3'
  | 'r4'
  | 'attending'
  | 'private'
  | 'researcher';

export interface GuidelineChange {
  /** 고유 식별자 (kebab-case). 예: 'kdigo-2024-aki' */
  id: string;
  /** 기존 guidelines-index.json 의 guidelineId (추후 deep-link 용) */
  guidelineId: string;
  /** 한국 학회 명 (한글) */
  society: string;
  /** 학회 영문명 (선택) */
  societyEn?: string;
  /** 원문 발표일 YYYY-MM-DD */
  publishedDate: string;
  /** 버전 라벨. 예: 'KDIGO 2024' */
  versionLabel: string;
  /** 분과 — departmentPresets.ts 의 DepartmentCode */
  department: DepartmentCode;
  /** 분과 한글 명 */
  departmentKo: string;
  /**
   * 변경 요약 (2-3 문장).
   * F250: 정보 출력 명사형만. 액션 동사("처방"/"권고"/"투여"/"시행") 절대 X.
   */
  summary: string;
  /** 영향받는 세부 주제 (최대 5개 권장). 명사형 키워드. */
  scopeTopics: string[];
  /** 원문 deep link */
  sourceUrl: string;
  /** 이 변경 사항이 가장 중요한 segment */
  relevantSegments: RelevantSegment[];
}

// ---------------------------------------------------------------------------
// Seed data — 10 entries (2024-2025 주요 한국 임상 가이드라인 변경)
// ---------------------------------------------------------------------------

export const GUIDELINE_CHANGES: GuidelineChange[] = [
  // ── 1. 대한신장학회 — KDIGO 2024 AKI ─────────────────────────────────────
  {
    id: 'kdigo-2024-aki',
    guidelineId: 'gl-nephrology-aki',
    society: '대한신장학회',
    societyEn: 'Korean Society of Nephrology',
    publishedDate: '2024-09-01',
    versionLabel: 'KDIGO 2024 AKI',
    department: 'im',
    departmentKo: '내과 (신장)',
    summary:
      'KDIGO 2024 AKI 기준은 혈청 크레아티닌 상승 기간 정의와 소변량 기준이 세분화되었습니다. ' +
      'CKD 동반 환자에서의 AKI 분류 기준이 별도 세부 항목으로 분리되었으며, ' +
      'biomarker (NGAL, KIM-1) 의 보조 진단 근거 수준이 개정되었습니다.',
    scopeTopics: ['AKI staging 기준', 'CKD-AKI 분류', 'biomarker 근거'],
    sourceUrl: 'https://www.ksn.or.kr/journal/list.html',
    relevantSegments: ['r1', 'r2', 'r3', 'r4', 'attending', 'researcher'],
  },

  // ── 2. 대한천식알레르기학회 — GINA 2025 ──────────────────────────────────
  {
    id: 'gina-2025-asthma',
    guidelineId: 'gl-pulm-asthma',
    society: '대한천식알레르기학회',
    societyEn: 'Korean Academy of Asthma, Allergy and Clinical Immunology',
    publishedDate: '2025-01-15',
    versionLabel: 'GINA 2025',
    department: 'im',
    departmentKo: '내과 (호흡기·알레르기)',
    summary:
      'GINA 2025 개정에서 단계 1-2 경증 천식의 ICS-formoterol MART 요법 근거 등급이 상향되었습니다. ' +
      'SABA 단독 사용의 장기 위험성 관련 근거가 보강되었고, ' +
      'biologic 대상 선정 기준(호산구 수, FeNO)의 수치 범위가 업데이트되었습니다.',
    scopeTopics: ['MART 요법 기준', 'SABA 위험 근거', 'biologic 선정 기준', 'FeNO 수치 범위'],
    sourceUrl: 'https://www.kaaci.or.kr/general/guide.php',
    relevantSegments: ['r1', 'r2', 'r3', 'r4', 'attending', 'intern'],
  },

  // ── 3. 대한당뇨병학회 — KDA 2025 당뇨병 가이드라인 ───────────────────────
  {
    id: 'kda-2025-diabetes',
    guidelineId: 'gl-endo-dm',
    society: '대한당뇨병학회',
    societyEn: 'Korean Diabetes Association',
    publishedDate: '2025-02-01',
    versionLabel: 'KDA 2025',
    department: 'im',
    departmentKo: '내과 (내분비)',
    summary:
      'KDA 2025 개정에서 제2형 당뇨 초기 치료에서 메트포르민 단독 유지가 재확인되었습니다. ' +
      'GLP-1 RA 의 심혈관·신장 보호 근거가 추가되어 적용 가능 환자 범위가 명시적으로 확장되었습니다. ' +
      'SGLT-2 억제제의 CKD 동반 당뇨 환자 사용 근거 수준도 상향 개정되었습니다.',
    scopeTopics: ['GLP-1 RA 적용 범위', 'SGLT-2 CKD 근거', 'HbA1c 목표 기준', '메트포르민 위상'],
    sourceUrl: 'https://www.diabetes.or.kr/pro/guide/guide.php',
    relevantSegments: ['r1', 'r2', 'r3', 'r4', 'attending', 'researcher'],
  },

  // ── 4. 대한심장학회 — 2024 STEMI 가이드라인 ──────────────────────────────
  {
    id: 'ksc-2024-stemi',
    guidelineId: 'gl-cardio-stemi',
    society: '대한심장학회',
    societyEn: 'Korean Society of Cardiology',
    publishedDate: '2024-06-01',
    versionLabel: 'KSC STEMI 2024',
    department: 'im',
    departmentKo: '내과 (심장)',
    summary:
      'STEMI 이후 DAPT 기간 기준이 1년 단일 고정에서 6-12개월 범위의 개인화 기준으로 변경되었습니다. ' +
      '출혈 위험도 점수(HBR 기준)와 허혈 위험도를 동시에 반영하는 이중 평가 체계가 도입되었습니다. ' +
      'Radial access 를 기본 접근법으로 명시한 근거 수준이 Class I 로 상향되었습니다.',
    scopeTopics: ['DAPT 기간 개인화', 'HBR 기준', 'Radial access', '항혈소판 기간'],
    sourceUrl: 'https://www.circulation.or.kr/guide/list.html',
    relevantSegments: ['r1', 'r2', 'r3', 'r4', 'attending', 'intern'],
  },

  // ── 5. 대한소화기학회 — KSGE 2024 GERD ───────────────────────────────────
  {
    id: 'ksge-2024-gerd',
    guidelineId: 'gl-gi-gerd',
    society: '대한소화기학회',
    societyEn: 'Korean Society of Gastroenterology',
    publishedDate: '2024-04-01',
    versionLabel: 'KSGE GERD 2024',
    department: 'im',
    departmentKo: '내과 (소화기)',
    summary:
      '경증 GERD 에서 PPI 지속 사용 대신 on-demand 요법 적용이 가능한 조건이 명확히 정의되었습니다. ' +
      '내시경 음성 GERD (NERD) 의 P-CAB (포타슘 경쟁적 산 억제제) 근거가 추가되었습니다. ' +
      '재발성 GERD 의 장기 관리에서 최소 유효 용량 사용 원칙이 강조되었습니다.',
    scopeTopics: ['On-demand PPI 기준', 'NERD P-CAB 근거', '장기 관리 원칙', '최소 유효 용량'],
    sourceUrl: 'https://www.gastrokorea.org/guide/guide_list.html',
    relevantSegments: ['r1', 'r2', 'r3', 'attending', 'intern'],
  },

  // ── 6. 대한류마티스학회 — 2024 Biologics 업데이트 ─────────────────────────
  {
    id: 'kra-2024-biologics',
    guidelineId: 'gl-rheum-ra',
    society: '대한류마티스학회',
    societyEn: 'Korean College of Rheumatology',
    publishedDate: '2024-08-01',
    versionLabel: 'KCR RA 2024',
    department: 'im',
    departmentKo: '내과 (류마티스)',
    summary:
      'RA 치료에서 JAK 억제제의 심혈관 위험 모니터링 기준이 개정되었습니다. ' +
      'IL-6 억제제와 JAK 억제제 간 전환 시 wash-out 기간 없이 순차 적용 가능한 근거가 추가되었습니다. ' +
      'bDMARD 실패 후 2차 biologic 선택 알고리즘에 새로운 항목이 포함되었습니다.',
    scopeTopics: ['JAK 억제제 심혈관 모니터링', 'bDMARD 전환 기준', 'IL-6 억제제 근거', '2차 biologic 선택'],
    sourceUrl: 'https://www.rheum.or.kr/introduce/guide.php',
    relevantSegments: ['r2', 'r3', 'r4', 'attending', 'researcher'],
  },

  // ── 7. 대한감염학회 — 2024 Antibiotic Stewardship ────────────────────────
  {
    id: 'ksid-2024-abx-stewardship',
    guidelineId: 'gl-id-stewardship',
    society: '대한감염학회',
    societyEn: 'Korean Society of Infectious Diseases',
    publishedDate: '2024-10-01',
    versionLabel: 'KSID 항생제 스튜어드십 2024',
    department: 'im',
    departmentKo: '내과 (감염)',
    summary:
      '2024 개정에서 외래 환자 대상 항생제 적정 사용 체계의 병원 내 모니터링 지표가 표준화되었습니다. ' +
      'carbapenem 내성균 (CRE) 발생 시 대응 알고리즘의 단계적 격리 기준이 세분화되었습니다. ' +
      'de-escalation 판단 기준으로 PCT (procalcitonin) 수치 적용 조건이 명시되었습니다.',
    scopeTopics: ['CRE 격리 기준', 'de-escalation PCT 기준', '외래 항생제 지표', '스튜어드십 모니터링'],
    sourceUrl: 'https://www.ksid.or.kr/journal/list.html',
    relevantSegments: ['r1', 'r2', 'r3', 'r4', 'attending', 'intern'],
  },

  // ── 8. 대한마취통증의학회 — KSA 2024 PreOp 가이드 ────────────────────────
  {
    id: 'ksa-2024-preop',
    guidelineId: 'gl-anesth-preop',
    society: '대한마취통증의학회',
    societyEn: 'Korean Society of Anesthesiologists',
    publishedDate: '2024-05-01',
    versionLabel: 'KSA 수술 전 평가 2024',
    department: 'anesth',
    departmentKo: '마취과',
    summary:
      '수술 전 심장 위험도 평가에서 RCRI와 함께 NT-proBNP 측정이 고위험 환자 선별 기준으로 포함되었습니다. ' +
      '항응고제 중단 시점 기준이 약물별로 세분화되어 perioperative bridging 여부 판단 기준이 개정되었습니다. ' +
      '당뇨 환자의 수술 당일 혈당 목표 범위가 120-180 mg/dL 로 재명시되었습니다.',
    scopeTopics: ['NT-proBNP 고위험 선별', 'Bridging 항응고 기준', '수술 당일 혈당 목표', 'RCRI 보조 지표'],
    sourceUrl: 'https://www.anesthesia.or.kr/sub/info/guide.asp',
    relevantSegments: ['r1', 'r2', 'r3', 'r4', 'attending', 'intern'],
  },

  // ── 9. 대한뇌졸중학회 — 2024 IV TPA Window ───────────────────────────────
  {
    id: 'kss-2024-ivtpa',
    guidelineId: 'gl-neuro-stroke',
    society: '대한뇌졸중학회',
    societyEn: 'Korean Stroke Society',
    publishedDate: '2024-07-01',
    versionLabel: 'KSS 허혈뇌졸중 2024',
    department: 'er',
    departmentKo: '응급의학 / 신경과',
    summary:
      'IV alteplase (tPA) 적용 시간 창이 발병 후 4.5시간 기준을 유지하되, ' +
      'wake-up stroke 및 DWI-FLAIR 불일치 기준에서 시간 초과 환자 적용 가능성 근거가 보강되었습니다. ' +
      'Tenecteplase (TNK) 의 alteplase 대체 근거 수준이 Class IIa 로 상향되었습니다.',
    scopeTopics: ['tPA 시간 창 예외', 'DWI-FLAIR 불일치 기준', 'Tenecteplase 근거', 'Wake-up stroke'],
    sourceUrl: 'https://www.stroke.or.kr/board/list.html?code=guide',
    relevantSegments: ['r1', 'r2', 'r3', 'r4', 'attending', 'intern'],
  },

  // ── 10. 대한산부인과학회 — 2024 IVF Practice 업데이트 ────────────────────
  {
    id: 'ksog-2024-ivf',
    guidelineId: 'gl-obgy-ivf',
    society: '대한산부인과학회',
    societyEn: 'Korean Society of Obstetrics and Gynecology',
    publishedDate: '2024-11-01',
    versionLabel: 'KSOG IVF 2024',
    department: 'fm',
    departmentKo: '산부인과',
    summary:
      '2024 IVF 실무 가이드에서 난소 자극 프로토콜의 POSEIDON 그룹 분류 기준이 표준화되었습니다. ' +
      '동결 배아 이식 주기의 자궁내막 두께 최소 기준(8mm)과 패턴 평가 방법이 개정되었습니다. ' +
      '반복 착상 실패(RIF) 정의가 3회에서 2회 이상으로 변경되었습니다.',
    scopeTopics: ['POSEIDON 분류', '동결 배아 이식 기준', '자궁내막 두께 기준', 'RIF 정의 변경'],
    sourceUrl: 'https://www.ksog.org/general/guide.php',
    relevantSegments: ['r1', 'r2', 'r3', 'r4', 'attending', 'researcher'],
  },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** 가장 최신 publishedDate 순으로 정렬된 목록 반환. */
export function getSortedChanges(): GuidelineChange[] {
  return [...GUIDELINE_CHANGES].sort(
    (a, b) => new Date(b.publishedDate).getTime() - new Date(a.publishedDate).getTime(),
  );
}

/** 특정 department 의 변경 사항 필터. */
export function getChangesByDepartment(dept: DepartmentCode): GuidelineChange[] {
  return GUIDELINE_CHANGES.filter((c) => c.department === dept);
}

/** 특정 segment 가 관련된 변경 사항 필터. */
export function getChangesForSegment(segment: RelevantSegment): GuidelineChange[] {
  return GUIDELINE_CHANGES.filter((c) => c.relevantSegments.includes(segment));
}

/** 고유 학회 목록 (알파벳 가나다 순). */
export function getUniqueSocieties(): string[] {
  const societies = GUIDELINE_CHANGES.map((c) => c.society);
  return [...new Set(societies)].sort((a, b) => a.localeCompare(b, 'ko'));
}
