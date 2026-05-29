/**
 * Round 165 — 임상 점수 reference catalog (info-only)
 *
 * 설계 원칙:
 *   - 이 파일은 정적 const 데이터만 포함. DB / 백엔드 호출 없음.
 *   - F250: 모든 description / whenToUse 는 명사형/정보형만.
 *     "처방"/"투여"/"시행"/"권고" 절대 X.
 *   - sourceUrl 은 한국 학회 deep link (본문 저장 X, 메타데이터 + 링크만).
 *   - 점수 계산기 진입은 /calc/<id> 라우트 — 현재 없는 항목은 null.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type ClinicalScoreId =
  | 'nihss'
  | 'qsofa'
  | 'asa-ps'
  | 'stop-bang'
  | 'rcri'
  | 'wells-dvt'
  | 'curb-65'
  | 'kdigo-aki'
  | 'news2'
  | 'ponv-risk'
  | 'ktv'
  | 'cha2ds2-vasc'
  | 'has-bled'
  | 'gcs'
  | 'centor'
  | 'alvarado'
  | 'perc';

export interface ClinicalScore {
  id: ClinicalScoreId;
  /** 한국어 공식 명칭 */
  nameKo: string;
  /** 영문 약어 / 전체 명칭 */
  nameEn: string;
  /**
   * 짧은 설명 (~80자). 명사형만 — F250 액션 동사 금지.
   * 예: "뇌졸중 중증도 참고 점수 (0-42점 범위)"
   */
  description: string;
  /** 점수 범위 (문자열, 예: '0-42', '0-6', 'I/II/III/IV/V/VI') */
  range: string;
  /**
   * 한국 학회 참고 페이지 deep link.
   * 가이드라인 본문 저장 X — 링크만.
   */
  sourceUrl: string;
  /**
   * 사용 시기 정보 (명사형). F250 준수.
   * 예: "급성 뇌경색 의심 환자 초기 평가 시 참고"
   */
  whenToUse: string;
  /**
   * 앱 내 점수 계산기 라우트 (있는 경우).
   * 없으면 null — UI 에서 "추후 추가" disabled 버튼 표시.
   */
  calcRoute: string | null;
}

// ---------------------------------------------------------------------------
// Score definitions
// ---------------------------------------------------------------------------

export const CLINICAL_SCORES: Record<ClinicalScoreId, ClinicalScore> = {
  nihss: {
    id: 'nihss',
    nameKo: 'NIHSS',
    nameEn: 'NIH Stroke Scale',
    description: '급성 뇌졸중 중증도 참고 점수 (0-42점 범위)',
    range: '0-42',
    sourceUrl: 'https://www.stroke.or.kr/general/assessment.php',
    whenToUse: '급성 뇌경색 의심 환자의 초기 신경학적 중증도 평가 참고 시',
    calcRoute: null,
  },

  qsofa: {
    id: 'qsofa',
    nameKo: 'qSOFA',
    nameEn: 'Quick Sequential Organ Failure Assessment',
    description: '패혈증 위험도 간이 참고 점수 (0-3점 범위)',
    range: '0-3',
    sourceUrl: 'https://www.ksccm.or.kr/guideline/critical-care',
    whenToUse: '패혈증 의심 환자의 중증도 참고 및 ICU 상담 검토 시',
    calcRoute: null,
  },

  'asa-ps': {
    id: 'asa-ps',
    nameKo: 'ASA 신체등급',
    nameEn: 'ASA Physical Status Classification',
    description: '수술 전 마취 위험도 참고 분류 (I~VI 등급)',
    range: 'I / II / III / IV / V / VI',
    sourceUrl: 'https://www.anesthesia.or.kr/file/anesthesia-patient.php',
    whenToUse: '수술 전 마취과 평가 시 환자 전신 상태 참고 분류',
    calcRoute: null,
  },

  'stop-bang': {
    id: 'stop-bang',
    nameKo: 'STOP-BANG',
    nameEn: 'STOP-BANG Questionnaire',
    description: '폐쇄성 수면무호흡 위험도 참고 점수 (0-8점 범위)',
    range: '0-8',
    sourceUrl: 'https://www.anesthesia.or.kr/file/anesthesia-patient.php',
    whenToUse: '수술 전 기도 관리 계획 수립을 위한 OSA 위험도 참고 시',
    calcRoute: null,
  },

  rcri: {
    id: 'rcri',
    nameKo: 'RCRI',
    nameEn: 'Revised Cardiac Risk Index',
    description: '비심장 수술 전 심혈관 위험도 참고 점수 (0-6점 범위)',
    range: '0-6',
    sourceUrl: 'https://www.circulation.or.kr/clinical-guideline',
    whenToUse: '비심장 수술 전 주요 심혈관 합병증 위험도 참고 시',
    calcRoute: null,
  },

  'wells-dvt': {
    id: 'wells-dvt',
    nameKo: 'Wells DVT/PE 점수',
    nameEn: 'Wells Score for DVT and PE',
    description: 'DVT 및 PE 임상적 가능성 참고 점수',
    range: '0-9 (DVT) / 0-7.5 (PE)',
    sourceUrl: 'https://www.ksth.or.kr/clinical-guideline',
    whenToUse: 'DVT/PE 의심 환자의 검사 전 임상적 가능성 참고 시',
    calcRoute: null,
  },

  'curb-65': {
    id: 'curb-65',
    nameKo: 'CURB-65',
    nameEn: 'CURB-65 Pneumonia Severity Score',
    description: '지역사회 획득 폐렴 중증도 참고 점수 (0-5점 범위)',
    range: '0-5',
    sourceUrl: 'https://www.kcrs.or.kr/guideline',
    whenToUse: '지역사회 획득 폐렴 환자의 입원 여부 참고 시',
    calcRoute: null,
  },

  'kdigo-aki': {
    id: 'kdigo-aki',
    nameKo: 'KDIGO AKI 병기',
    nameEn: 'KDIGO Acute Kidney Injury Staging',
    description: '급성 신손상 병기 참고 분류 (Stage 1-3)',
    range: 'Stage 1 / 2 / 3',
    sourceUrl: 'https://www.ksn.or.kr/guideline',
    whenToUse: '혈청 크레아티닌 또는 소변량 기준의 AKI 중증도 참고 분류 시',
    calcRoute: null,
  },

  news2: {
    id: 'news2',
    nameKo: 'NEWS2',
    nameEn: 'National Early Warning Score 2',
    description: '임상 악화 조기 경보 참고 점수 (0-20점 범위)',
    range: '0-20',
    sourceUrl: 'https://www.ksccm.or.kr/guideline/early-warning',
    whenToUse: '입원 환자 활력징후 기반 임상 악화 위험도 참고 시',
    calcRoute: null,
  },

  'ponv-risk': {
    id: 'ponv-risk',
    nameKo: 'PONV 위험도 (Apfel)',
    nameEn: 'Apfel Score for PONV',
    description: '수술 후 구역·구토 위험도 참고 점수 (0-4점 범위)',
    range: '0-4',
    sourceUrl: 'https://www.anesthesia.or.kr/file/anesthesia-patient.php',
    whenToUse: '수술 후 PONV 예방 계획 수립을 위한 위험도 참고 시',
    calcRoute: null,
  },

  ktv: {
    id: 'ktv',
    nameKo: 'Kt/V (투석 충분도)',
    nameEn: 'Kt/V Dialysis Adequacy',
    description: '혈액투석 충분도 참고 지표 (목표 Kt/V ≥ 1.2)',
    range: '≥ 1.2 (목표)',
    sourceUrl: 'https://www.ksn.or.kr/guideline',
    whenToUse: '혈액투석 환자의 투석 충분도 평가 참고 시',
    calcRoute: null,
  },

  'cha2ds2-vasc': {
    id: 'cha2ds2-vasc',
    nameKo: 'CHA₂DS₂-VASc',
    nameEn: 'CHA2DS2-VASc Score',
    description: '비판막성 심방세동 뇌졸중 위험도 참고 점수 (0-9점 범위)',
    range: '0-9',
    sourceUrl: 'https://www.circulation.or.kr/clinical-guideline',
    whenToUse: '비판막성 심방세동 환자의 뇌졸중 위험도 참고 시',
    calcRoute: null,
  },

  'has-bled': {
    id: 'has-bled',
    nameKo: 'HAS-BLED',
    nameEn: 'HAS-BLED Bleeding Risk Score',
    description: '항응고 중 주요 출혈 위험도 참고 점수 (0-9점 범위)',
    range: '0-9',
    sourceUrl: 'https://www.circulation.or.kr/clinical-guideline',
    whenToUse: '심방세동 항응고 환자의 출혈 위험도 참고 시',
    calcRoute: null,
  },

  gcs: {
    id: 'gcs',
    nameKo: 'GCS (글래스고 혼수척도)',
    nameEn: 'Glasgow Coma Scale',
    description: '의식 수준 참고 점수 (눈·언어·운동, 3-15점 범위)',
    range: '3-15',
    sourceUrl: 'https://www.neuro.or.kr/guideline',
    whenToUse: '의식 저하 환자의 신경학적 의식 수준 참고 평가 시',
    calcRoute: null,
  },

  centor: {
    id: 'centor',
    nameKo: 'Centor / McIsaac',
    nameEn: 'Centor (McIsaac) Score',
    description: '인두염 연쇄구균 가능성 참고 점수 (0-5점 범위)',
    range: '0-5',
    sourceUrl: 'https://www.ksid.or.kr/guideline',
    whenToUse: '급성 인두염 환자의 연쇄구균 가능성 참고 시',
    calcRoute: null,
  },

  alvarado: {
    id: 'alvarado',
    nameKo: 'Alvarado',
    nameEn: 'Alvarado Score for Appendicitis',
    description: '급성 충수염 가능성 참고 점수 (0-10점 범위)',
    range: '0-10',
    sourceUrl: 'https://www.surgery.or.kr/guideline',
    whenToUse: '급성 우하복부 통증 환자의 충수염 가능성 참고 시',
    calcRoute: null,
  },

  perc: {
    id: 'perc',
    nameKo: 'PERC 규칙',
    nameEn: 'PERC Rule for PE',
    description: '저위험군 폐색전 배제 참고 기준 (8개 항목)',
    range: '0-8 (모두 음성 시 배제 참고)',
    sourceUrl: 'https://www.ksth.or.kr/clinical-guideline',
    whenToUse: '저위험 폐색전 의심 환자의 추가 검사 필요성 참고 시',
    calcRoute: null,
  },
};

// ---------------------------------------------------------------------------
// Lookup helpers
// ---------------------------------------------------------------------------

/**
 * ID 로 점수 정보 반환. 없는 ID 는 undefined.
 */
export function getClinicalScore(id: string): ClinicalScore | undefined {
  return CLINICAL_SCORES[id as ClinicalScoreId];
}

/**
 * 여러 ID 배열을 ClinicalScore 배열로 변환. 없는 ID 는 건너뜀.
 */
export function getClinicalScores(ids: string[]): ClinicalScore[] {
  return ids.flatMap((id) => {
    const score = getClinicalScore(id);
    return score ? [score] : [];
  });
}
