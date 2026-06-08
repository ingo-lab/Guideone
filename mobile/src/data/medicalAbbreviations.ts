/**
 * AB01 — 의학 약어 사전 시드 데이터 (Medical Abbreviation glossary seed)
 *
 * 차트/노트에서 자주 보이는 표준 의학 약어를 빠르게 OFFLINE 으로 찾기 위한
 * 용어 정의 데이터. 인턴/실습생이 처음 마주치는 가장 큰 장벽 해소가 목적.
 *
 * 설계 원칙:
 *   - 완전 오프라인 번들 데이터. DB / 백엔드 호출 없음.
 *   - 이것은 GLOSSARY(용어 정의)이지 임상 조언이 아니다. 각 항목은
 *     사실적 확장("BID — 1일 2회")일 뿐, 지시/권고가 아니다.
 *   - F250: meaningKo 는 명사형 정의만. "처방/투여/시행/권고/진단/처치" 같은
 *     명령형 액션 동사 금지. (test 로 enforce)
 *   - 저작권 안전: 널리 알려진 표준 약어만, 직접 작성한 중립적·사실적 확장.
 *     특정 저작권 사전/출처의 텍스트를 복사하지 않는다.
 *   - PHI 0: 정적 참조 데이터. 환자 정보 없음.
 *   - 중복 abbr 없음. (test 로 enforce)
 */

/**
 * 동음이의(homonym) 대체 의미 한 건.
 *
 * 같은 약어가 분과(specialty)에 따라 다른 뜻을 가질 때, 1차 의미 외의
 * "다른 뜻"을 사실적 명사형으로만 보관한다. (F250: 액션 동사 금지)
 */
export interface MedicalAbbreviationAlt {
  /** 영문 원어 확장 (예: "complete response") */
  expansionEn: string;
  /** 한국어 의미 — 명사형 정의만 (예: "완전 관해") */
  meaningKo: string;
  /** (선택) 이 대체 의미가 주로 쓰이는 카테고리 코드. */
  category?: string;
}

export interface MedicalAbbreviation {
  /** 약어 표기 (예: "BID", "s/p", "q6h") */
  abbr: string;
  /** 영문 원어 확장 (예: "bis in die", "status post") */
  expansionEn: string;
  /** 한국어 의미 — 명사형 정의 (예: "1일 2회") */
  meaningKo: string;
  /** 카테고리 코드 (ABBREV_CATEGORY_META 의 key) */
  category: string;
  /**
   * (선택) 동음이의 대체 의미. 같은 약어가 분과별로 다른 뜻을 가져
   * 오독 위험이 있을 때 1차 의미(위 필드들) 외의 "다른 뜻"을 나열한다.
   * 모든 항목은 사실적 명사형 정의만 — 치료/약물/액션 의미는 제외한다.
   */
  alsoMeans?: readonly MedicalAbbreviationAlt[];
}

// ---------------------------------------------------------------------------
// Category metadata — display labels + ordering
// ---------------------------------------------------------------------------

export type AbbrevCategory =
  | 'general'  // 일반/공통
  | 'orders'   // 처방 표기 (빈도·경로)
  | 'im'       // 내과
  | 'surgery'  // 외과/수술
  | 'er'       // 응급
  | 'lab'      // 검사/수치
  | 'cardio'   // 심장
  | 'pulm'     // 호흡기
  | 'neuro';   // 신경

export const ABBREV_CATEGORY_META: Record<AbbrevCategory, { ko: string; en: string }> = {
  general: { ko: '일반·공통', en: 'General' },
  orders:  { ko: '처방 표기', en: 'Orders' },
  im:      { ko: '내과',     en: 'Internal Medicine' },
  surgery: { ko: '외과·수술', en: 'Surgery' },
  er:      { ko: '응급',     en: 'Emergency' },
  lab:     { ko: '검사·수치', en: 'Lab' },
  cardio:  { ko: '심장',     en: 'Cardiology' },
  pulm:    { ko: '호흡기',   en: 'Pulmonology' },
  neuro:   { ko: '신경',     en: 'Neurology' },
};

/** 카테고리 필터 칩 노출 순서. */
export const ABBREV_CATEGORY_ORDER: AbbrevCategory[] = [
  'general',
  'orders',
  'im',
  'surgery',
  'er',
  'lab',
  'cardio',
  'pulm',
  'neuro',
];

// ---------------------------------------------------------------------------
// Seed data — ~150 widely-known standard abbreviations.
// Expansions are self-written neutral facts (no copied source text).
// ---------------------------------------------------------------------------

export const MEDICAL_ABBREVIATIONS: readonly MedicalAbbreviation[] = [
  // -------------------------------------------------------------------------
  // General / common chart shorthand (일반·공통)
  // -------------------------------------------------------------------------
  { abbr: 's/p', expansionEn: 'status post', meaningKo: '~ 이후 상태 (수술·사건 등 이후)', category: 'general' },
  { abbr: 'r/o', expansionEn: 'rule out', meaningKo: '배제 대상 (감별 후보)', category: 'general' },
  { abbr: 'c/w', expansionEn: 'consistent with', meaningKo: '~ 에 부합하는 소견', category: 'general' },
  { abbr: 'w/u', expansionEn: 'work-up', meaningKo: '검사·평가 과정', category: 'general' },
  { abbr: 'f/u', expansionEn: 'follow-up', meaningKo: '추적 관찰', category: 'general' },
  { abbr: 'Hx', expansionEn: 'history', meaningKo: '병력', category: 'general' },
  { abbr: 'Dx', expansionEn: 'diagnosis', meaningKo: '진단명', category: 'general' },
  { abbr: 'Tx', expansionEn: 'treatment', meaningKo: '치료', category: 'general' },
  { abbr: 'Sx', expansionEn: 'symptom', meaningKo: '증상', category: 'general' },
  { abbr: 'Px', expansionEn: 'prognosis', meaningKo: '예후', category: 'general' },
  {
    abbr: 'Fx',
    expansionEn: 'fracture',
    meaningKo: '골절',
    category: 'general',
    alsoMeans: [
      { expansionEn: 'factor', meaningKo: '인자 (응고 인자 등)', category: 'lab' },
    ],
  },
  { abbr: 'PMHx', expansionEn: 'past medical history', meaningKo: '과거 병력', category: 'general' },
  { abbr: 'FHx', expansionEn: 'family history', meaningKo: '가족력', category: 'general' },
  { abbr: 'SHx', expansionEn: 'social history', meaningKo: '사회력 (흡연·음주 등)', category: 'general' },
  { abbr: 'ROS', expansionEn: 'review of systems', meaningKo: '계통 문진', category: 'general' },
  { abbr: 'CC', expansionEn: 'chief complaint', meaningKo: '주 호소 증상', category: 'general' },
  { abbr: 'PI', expansionEn: 'present illness', meaningKo: '현 병력', category: 'general' },
  { abbr: 'HPI', expansionEn: 'history of present illness', meaningKo: '현 병력 경과', category: 'general' },
  { abbr: 'A&O', expansionEn: 'alert and oriented', meaningKo: '의식 명료·지남력 유지', category: 'general' },
  { abbr: 'WNL', expansionEn: 'within normal limits', meaningKo: '정상 범위 이내', category: 'general' },
  {
    abbr: 'NAD',
    expansionEn: 'no acute distress',
    meaningKo: '급성 불편감 없음',
    category: 'general',
    alsoMeans: [
      { expansionEn: 'no abnormality detected', meaningKo: '이상 소견 없음', category: 'general' },
    ],
  },
  { abbr: 'PERRLA', expansionEn: 'pupils equal, round, reactive to light and accommodation', meaningKo: '동공 대칭·원형·대광/조절 반사 정상', category: 'general' },
  { abbr: 'NKDA', expansionEn: 'no known drug allergies', meaningKo: '알려진 약물 알레르기 없음', category: 'general' },
  { abbr: 'VSS', expansionEn: 'vital signs stable', meaningKo: '활력징후 안정', category: 'general' },
  { abbr: 'BMI', expansionEn: 'body mass index', meaningKo: '체질량지수', category: 'general' },
  { abbr: 'wt', expansionEn: 'weight', meaningKo: '체중', category: 'general' },
  { abbr: 'ht', expansionEn: 'height', meaningKo: '키', category: 'general' },
  { abbr: 'yo', expansionEn: 'years old', meaningKo: '세 (나이)', category: 'general' },
  { abbr: 'M/F', expansionEn: 'male / female', meaningKo: '남성 / 여성', category: 'general' },
  { abbr: 'pt', expansionEn: 'patient', meaningKo: '환자', category: 'general' },
  { abbr: 'h/o', expansionEn: 'history of', meaningKo: '~ 의 과거력', category: 'general' },
  { abbr: 'a/w', expansionEn: 'associated with', meaningKo: '~ 와 연관된', category: 'general' },
  { abbr: 'b/c', expansionEn: 'because', meaningKo: '~ 때문에', category: 'general' },
  { abbr: 'w/', expansionEn: 'with', meaningKo: '~ 와 함께', category: 'general' },
  { abbr: 'w/o', expansionEn: 'without', meaningKo: '~ 없이', category: 'general' },
  {
    abbr: 'OD',
    expansionEn: 'oculus dexter',
    meaningKo: '오른쪽 눈',
    category: 'general',
    alsoMeans: [
      { expansionEn: 'omni die (once daily)', meaningKo: '1일 1회', category: 'orders' },
      { expansionEn: 'overdose', meaningKo: '과다 복용 상태', category: 'er' },
    ],
  },

  // -------------------------------------------------------------------------
  // Order frequencies & routes (처방 표기)
  // -------------------------------------------------------------------------
  { abbr: 'NPO', expansionEn: 'nil per os', meaningKo: '금식 (입으로 아무것도 안 함)', category: 'orders' },
  { abbr: 'PO', expansionEn: 'per os', meaningKo: '경구 (입으로)', category: 'orders' },
  { abbr: 'IV', expansionEn: 'intravenous', meaningKo: '정맥 내', category: 'orders' },
  { abbr: 'IM', expansionEn: 'intramuscular', meaningKo: '근육 내', category: 'orders' },
  { abbr: 'SC', expansionEn: 'subcutaneous', meaningKo: '피하', category: 'orders' },
  { abbr: 'SL', expansionEn: 'sublingual', meaningKo: '설하 (혀 아래)', category: 'orders' },
  { abbr: 'PR', expansionEn: 'per rectum', meaningKo: '직장 내', category: 'orders' },
  { abbr: 'BID', expansionEn: 'bis in die', meaningKo: '1일 2회', category: 'orders' },
  { abbr: 'TID', expansionEn: 'ter in die', meaningKo: '1일 3회', category: 'orders' },
  { abbr: 'QID', expansionEn: 'quater in die', meaningKo: '1일 4회', category: 'orders' },
  { abbr: 'QD', expansionEn: 'quaque die', meaningKo: '1일 1회 (매일)', category: 'orders' },
  { abbr: 'QOD', expansionEn: 'quaque altera die', meaningKo: '격일 (이틀에 한 번)', category: 'orders' },
  { abbr: 'qHS', expansionEn: 'quaque hora somni', meaningKo: '취침 시 (자기 전)', category: 'orders' },
  { abbr: 'q6h', expansionEn: 'quaque 6 hora', meaningKo: '6시간마다', category: 'orders' },
  { abbr: 'q8h', expansionEn: 'quaque 8 hora', meaningKo: '8시간마다', category: 'orders' },
  { abbr: 'q12h', expansionEn: 'quaque 12 hora', meaningKo: '12시간마다', category: 'orders' },
  { abbr: 'PRN', expansionEn: 'pro re nata', meaningKo: '필요 시', category: 'orders' },
  { abbr: 'STAT', expansionEn: 'statim', meaningKo: '즉시', category: 'orders' },
  { abbr: 'AC', expansionEn: 'ante cibum', meaningKo: '식전', category: 'orders' },
  { abbr: 'PC', expansionEn: 'post cibum', meaningKo: '식후', category: 'orders' },
  { abbr: 'gtt', expansionEn: 'guttae', meaningKo: '방울 (점안/점적)', category: 'orders' },
  { abbr: 'tab', expansionEn: 'tablet', meaningKo: '정 (알약)', category: 'orders' },
  { abbr: 'cap', expansionEn: 'capsule', meaningKo: '캡슐', category: 'orders' },
  { abbr: 'amp', expansionEn: 'ampule', meaningKo: '앰플', category: 'orders' },
  { abbr: 'supp', expansionEn: 'suppository', meaningKo: '좌제', category: 'orders' },
  { abbr: 'D/C', expansionEn: 'discontinue / discharge', meaningKo: '중단 또는 퇴원 (문맥에 따라)', category: 'orders' },
  {
    abbr: 'NS',
    expansionEn: 'normal saline',
    meaningKo: '생리식염수',
    category: 'orders',
    alsoMeans: [
      { expansionEn: 'neurosurgery', meaningKo: '신경외과', category: 'surgery' },
    ],
  },
  { abbr: 'D5W', expansionEn: 'dextrose 5% in water', meaningKo: '5% 포도당 수액', category: 'orders' },
  { abbr: 'TPN', expansionEn: 'total parenteral nutrition', meaningKo: '완전 비경구 영양', category: 'orders' },
  { abbr: 'NGT', expansionEn: 'nasogastric tube', meaningKo: '비위관', category: 'orders' },
  { abbr: 'I/O', expansionEn: 'intake and output', meaningKo: '섭취량·배설량', category: 'orders' },

  // -------------------------------------------------------------------------
  // Internal medicine (내과)
  // -------------------------------------------------------------------------
  { abbr: 'DM', expansionEn: 'diabetes mellitus', meaningKo: '당뇨병', category: 'im' },
  { abbr: 'HTN', expansionEn: 'hypertension', meaningKo: '고혈압', category: 'im' },
  { abbr: 'CKD', expansionEn: 'chronic kidney disease', meaningKo: '만성 신질환', category: 'im' },
  { abbr: 'AKI', expansionEn: 'acute kidney injury', meaningKo: '급성 신손상', category: 'im' },
  { abbr: 'ESRD', expansionEn: 'end-stage renal disease', meaningKo: '말기 신질환', category: 'im' },
  { abbr: 'GERD', expansionEn: 'gastroesophageal reflux disease', meaningKo: '위식도역류질환', category: 'im' },
  { abbr: 'IBD', expansionEn: 'inflammatory bowel disease', meaningKo: '염증성 장질환', category: 'im' },
  { abbr: 'LFT', expansionEn: 'liver function test', meaningKo: '간기능 검사', category: 'im' },
  { abbr: 'GI', expansionEn: 'gastrointestinal', meaningKo: '위장관', category: 'im' },
  { abbr: 'GIB', expansionEn: 'gastrointestinal bleeding', meaningKo: '위장관 출혈', category: 'im' },
  { abbr: 'UTI', expansionEn: 'urinary tract infection', meaningKo: '요로 감염', category: 'im' },
  { abbr: 'DKA', expansionEn: 'diabetic ketoacidosis', meaningKo: '당뇨병성 케토산증', category: 'im' },
  {
    abbr: 'RA',
    expansionEn: 'rheumatoid arthritis',
    meaningKo: '류마티스 관절염',
    category: 'im',
    alsoMeans: [
      { expansionEn: 'right atrium', meaningKo: '우심방', category: 'cardio' },
      { expansionEn: 'room air', meaningKo: '실내 공기 (보조 산소 없는 상태)', category: 'pulm' },
    ],
  },
  { abbr: 'SLE', expansionEn: 'systemic lupus erythematosus', meaningKo: '전신 홍반성 루푸스', category: 'im' },
  { abbr: 'OSA', expansionEn: 'obstructive sleep apnea', meaningKo: '폐쇄성 수면무호흡', category: 'im' },
  { abbr: 'BPH', expansionEn: 'benign prostatic hyperplasia', meaningKo: '양성 전립선 비대', category: 'im' },
  { abbr: 'TFT', expansionEn: 'thyroid function test', meaningKo: '갑상선 기능 검사', category: 'im' },

  // -------------------------------------------------------------------------
  // Surgery / peri-op (외과·수술)
  // -------------------------------------------------------------------------
  { abbr: 'POD', expansionEn: 'post-op day', meaningKo: '수술 후 경과일 (POD#1 = 수술 다음 날)', category: 'surgery' },
  { abbr: 'OR', expansionEn: 'operating room', meaningKo: '수술실', category: 'surgery' },
  { abbr: 'PACU', expansionEn: 'post-anesthesia care unit', meaningKo: '회복실', category: 'surgery' },
  { abbr: 'EBL', expansionEn: 'estimated blood loss', meaningKo: '추정 출혈량', category: 'surgery' },
  { abbr: 'I&D', expansionEn: 'incision and drainage', meaningKo: '절개 배농', category: 'surgery' },
  { abbr: 'ORIF', expansionEn: 'open reduction internal fixation', meaningKo: '관혈적 정복·내고정', category: 'surgery' },
  { abbr: 'lap', expansionEn: 'laparoscopic / laparotomy', meaningKo: '복강경 또는 개복 (문맥에 따라)', category: 'surgery' },
  { abbr: 'appy', expansionEn: 'appendectomy', meaningKo: '충수절제술', category: 'surgery' },
  { abbr: 'chole', expansionEn: 'cholecystectomy', meaningKo: '담낭절제술', category: 'surgery' },
  { abbr: 'ex-lap', expansionEn: 'exploratory laparotomy', meaningKo: '시험적 개복술', category: 'surgery' },
  { abbr: 'JP', expansionEn: 'Jackson-Pratt drain', meaningKo: '잭슨-프랫 배액관', category: 'surgery' },
  { abbr: 'NPO p MN', expansionEn: 'nil per os past midnight', meaningKo: '자정 이후 금식', category: 'surgery' },
  { abbr: 'pre-op', expansionEn: 'pre-operative', meaningKo: '수술 전', category: 'surgery' },
  { abbr: 'post-op', expansionEn: 'post-operative', meaningKo: '수술 후', category: 'surgery' },
  { abbr: 'TKA', expansionEn: 'total knee arthroplasty', meaningKo: '슬관절 전치환술', category: 'surgery' },
  { abbr: 'THA', expansionEn: 'total hip arthroplasty', meaningKo: '고관절 전치환술', category: 'surgery' },
  {
    abbr: 'ROM',
    expansionEn: 'range of motion',
    meaningKo: '관절 가동 범위',
    category: 'surgery',
    alsoMeans: [
      { expansionEn: 'rupture of membranes', meaningKo: '양막 파열', category: 'er' },
    ],
  },

  // -------------------------------------------------------------------------
  // Emergency / critical (응급)
  // -------------------------------------------------------------------------
  {
    abbr: 'CP',
    expansionEn: 'chest pain',
    meaningKo: '흉통',
    category: 'er',
    alsoMeans: [
      { expansionEn: 'cerebral palsy', meaningKo: '뇌성마비', category: 'neuro' },
    ],
  },
  { abbr: 'SOB', expansionEn: 'shortness of breath', meaningKo: '호흡곤란', category: 'er' },
  { abbr: 'DOE', expansionEn: 'dyspnea on exertion', meaningKo: '운동 시 호흡곤란', category: 'er' },
  { abbr: 'LOC', expansionEn: 'loss of consciousness', meaningKo: '의식 소실', category: 'er' },
  { abbr: 'AMS', expansionEn: 'altered mental status', meaningKo: '의식 상태 변화', category: 'er' },
  { abbr: 'MVA', expansionEn: 'motor vehicle accident', meaningKo: '교통사고', category: 'er' },
  { abbr: 'GSW', expansionEn: 'gunshot wound', meaningKo: '총상', category: 'er' },
  { abbr: 'DNR', expansionEn: 'do not resuscitate', meaningKo: '심폐소생술 보류 의사', category: 'er' },
  { abbr: 'DNAR', expansionEn: 'do not attempt resuscitation', meaningKo: '심폐소생술 시도 보류 의사', category: 'er' },
  { abbr: 'CPR', expansionEn: 'cardiopulmonary resuscitation', meaningKo: '심폐소생술', category: 'er' },
  { abbr: 'ROSC', expansionEn: 'return of spontaneous circulation', meaningKo: '자발순환 회복', category: 'er' },
  { abbr: 'ETT', expansionEn: 'endotracheal tube', meaningKo: '기관 내 삽관 튜브', category: 'er' },
  { abbr: 'GCS', expansionEn: 'Glasgow Coma Scale', meaningKo: '글래스고 혼수 척도', category: 'er' },
  { abbr: 'TBI', expansionEn: 'traumatic brain injury', meaningKo: '외상성 뇌손상', category: 'er' },
  { abbr: 'ICU', expansionEn: 'intensive care unit', meaningKo: '중환자실', category: 'er' },
  { abbr: 'ED', expansionEn: 'emergency department', meaningKo: '응급실', category: 'er' },
  { abbr: 'N/V', expansionEn: 'nausea and vomiting', meaningKo: '오심·구토', category: 'er' },
  { abbr: 'F/C', expansionEn: 'fever / chills', meaningKo: '발열·오한', category: 'er' },
  { abbr: 'abd', expansionEn: 'abdomen / abdominal', meaningKo: '복부', category: 'er' },

  // -------------------------------------------------------------------------
  // Lab / labs (검사·수치)
  // -------------------------------------------------------------------------
  { abbr: 'CBC', expansionEn: 'complete blood count', meaningKo: '전혈구 검사', category: 'lab' },
  { abbr: 'BMP', expansionEn: 'basic metabolic panel', meaningKo: '기본 대사 검사 패널', category: 'lab' },
  { abbr: 'CMP', expansionEn: 'comprehensive metabolic panel', meaningKo: '종합 대사 검사 패널', category: 'lab' },
  { abbr: 'ABGA', expansionEn: 'arterial blood gas analysis', meaningKo: '동맥혈 가스 분석', category: 'lab' },
  { abbr: 'WBC', expansionEn: 'white blood cell', meaningKo: '백혈구', category: 'lab' },
  { abbr: 'RBC', expansionEn: 'red blood cell', meaningKo: '적혈구', category: 'lab' },
  { abbr: 'Hgb', expansionEn: 'hemoglobin', meaningKo: '혈색소', category: 'lab' },
  { abbr: 'Hct', expansionEn: 'hematocrit', meaningKo: '적혈구 용적률', category: 'lab' },
  { abbr: 'Plt', expansionEn: 'platelet', meaningKo: '혈소판', category: 'lab' },
  { abbr: 'BUN', expansionEn: 'blood urea nitrogen', meaningKo: '혈중 요소질소', category: 'lab' },
  {
    abbr: 'Cr',
    expansionEn: 'creatinine',
    meaningKo: '크레아티닌',
    category: 'lab',
    alsoMeans: [
      { expansionEn: 'complete response', meaningKo: '완전 관해 (종양 반응 평가)', category: 'im' },
      { expansionEn: 'cardiorespiratory', meaningKo: '심폐의 (심장·호흡 관련)', category: 'cardio' },
    ],
  },
  { abbr: 'GFR', expansionEn: 'glomerular filtration rate', meaningKo: '사구체 여과율', category: 'lab' },
  { abbr: 'Na', expansionEn: 'sodium', meaningKo: '나트륨', category: 'lab' },
  { abbr: 'K', expansionEn: 'potassium', meaningKo: '칼륨', category: 'lab' },
  { abbr: 'Cl', expansionEn: 'chloride', meaningKo: '염소', category: 'lab' },
  { abbr: 'Ca', expansionEn: 'calcium', meaningKo: '칼슘', category: 'lab' },
  { abbr: 'Mg', expansionEn: 'magnesium', meaningKo: '마그네슘', category: 'lab' },
  { abbr: 'INR', expansionEn: 'international normalized ratio', meaningKo: '국제 표준화 비율 (응고)', category: 'lab' },
  {
    abbr: 'PT',
    expansionEn: 'prothrombin time',
    meaningKo: '프로트롬빈 시간',
    category: 'lab',
    alsoMeans: [
      { expansionEn: 'physical therapy', meaningKo: '물리치료 (재활 분야)', category: 'general' },
      { expansionEn: 'patient', meaningKo: '환자', category: 'general' },
    ],
  },
  { abbr: 'aPTT', expansionEn: 'activated partial thromboplastin time', meaningKo: '활성화 부분 트롬보플라스틴 시간', category: 'lab' },
  { abbr: 'CRP', expansionEn: 'C-reactive protein', meaningKo: 'C-반응성 단백', category: 'lab' },
  { abbr: 'ESR', expansionEn: 'erythrocyte sedimentation rate', meaningKo: '적혈구 침강 속도', category: 'lab' },
  { abbr: 'HbA1c', expansionEn: 'hemoglobin A1c', meaningKo: '당화혈색소', category: 'lab' },
  { abbr: 'TSH', expansionEn: 'thyroid stimulating hormone', meaningKo: '갑상선 자극 호르몬', category: 'lab' },
  { abbr: 'UA', expansionEn: 'urinalysis', meaningKo: '소변 검사', category: 'lab' },
  { abbr: 'LDH', expansionEn: 'lactate dehydrogenase', meaningKo: '젖산 탈수소효소', category: 'lab' },
  {
    abbr: 'BS',
    expansionEn: 'blood sugar',
    meaningKo: '혈당',
    category: 'lab',
    alsoMeans: [
      { expansionEn: 'breath sounds', meaningKo: '호흡음', category: 'pulm' },
      { expansionEn: 'bowel sounds', meaningKo: '장음', category: 'im' },
    ],
  },

  // -------------------------------------------------------------------------
  // Cardiology (심장)
  // -------------------------------------------------------------------------
  { abbr: 'EKG', expansionEn: 'electrocardiogram', meaningKo: '심전도', category: 'cardio' },
  { abbr: 'ECG', expansionEn: 'electrocardiogram', meaningKo: '심전도 (EKG 와 동일)', category: 'cardio' },
  { abbr: 'MI', expansionEn: 'myocardial infarction', meaningKo: '심근경색', category: 'cardio' },
  { abbr: 'STEMI', expansionEn: 'ST-elevation myocardial infarction', meaningKo: 'ST 상승 심근경색', category: 'cardio' },
  { abbr: 'NSTEMI', expansionEn: 'non-ST-elevation myocardial infarction', meaningKo: 'ST 비상승 심근경색', category: 'cardio' },
  { abbr: 'ACS', expansionEn: 'acute coronary syndrome', meaningKo: '급성 관상동맥 증후군', category: 'cardio' },
  { abbr: 'CHF', expansionEn: 'congestive heart failure', meaningKo: '울혈성 심부전', category: 'cardio' },
  { abbr: 'CAD', expansionEn: 'coronary artery disease', meaningKo: '관상동맥 질환', category: 'cardio' },
  { abbr: 'AF', expansionEn: 'atrial fibrillation', meaningKo: '심방세동', category: 'cardio' },
  { abbr: 'AFib', expansionEn: 'atrial fibrillation', meaningKo: '심방세동 (AF 와 동일)', category: 'cardio' },
  { abbr: 'SVT', expansionEn: 'supraventricular tachycardia', meaningKo: '상심실성 빈맥', category: 'cardio' },
  { abbr: 'VT', expansionEn: 'ventricular tachycardia', meaningKo: '심실성 빈맥', category: 'cardio' },
  { abbr: 'VF', expansionEn: 'ventricular fibrillation', meaningKo: '심실세동', category: 'cardio' },
  { abbr: 'PCI', expansionEn: 'percutaneous coronary intervention', meaningKo: '경피적 관상동맥 중재술', category: 'cardio' },
  { abbr: 'CABG', expansionEn: 'coronary artery bypass graft', meaningKo: '관상동맥 우회술', category: 'cardio' },
  { abbr: 'EF', expansionEn: 'ejection fraction', meaningKo: '박출률', category: 'cardio' },
  { abbr: 'JVD', expansionEn: 'jugular venous distension', meaningKo: '경정맥 팽대', category: 'cardio' },
  { abbr: 'TTE', expansionEn: 'transthoracic echocardiogram', meaningKo: '경흉부 심초음파', category: 'cardio' },
  { abbr: 'BP', expansionEn: 'blood pressure', meaningKo: '혈압', category: 'cardio' },
  { abbr: 'HR', expansionEn: 'heart rate', meaningKo: '심박수', category: 'cardio' },

  // -------------------------------------------------------------------------
  // Pulmonology (호흡기)
  // -------------------------------------------------------------------------
  { abbr: 'COPD', expansionEn: 'chronic obstructive pulmonary disease', meaningKo: '만성 폐쇄성 폐질환', category: 'pulm' },
  {
    abbr: 'PE',
    expansionEn: 'pulmonary embolism',
    meaningKo: '폐색전증',
    category: 'pulm',
    alsoMeans: [
      { expansionEn: 'physical exam', meaningKo: '신체 검진', category: 'general' },
      { expansionEn: 'pleural effusion', meaningKo: '흉수 (가슴막 삼출)', category: 'pulm' },
    ],
  },
  { abbr: 'PNA', expansionEn: 'pneumonia', meaningKo: '폐렴', category: 'pulm' },
  { abbr: 'ARDS', expansionEn: 'acute respiratory distress syndrome', meaningKo: '급성 호흡곤란 증후군', category: 'pulm' },
  { abbr: 'CXR', expansionEn: 'chest X-ray', meaningKo: '흉부 X선', category: 'pulm' },
  { abbr: 'PFT', expansionEn: 'pulmonary function test', meaningKo: '폐기능 검사', category: 'pulm' },
  { abbr: 'SpO2', expansionEn: 'peripheral oxygen saturation', meaningKo: '말초 산소포화도', category: 'pulm' },
  { abbr: 'RR', expansionEn: 'respiratory rate', meaningKo: '호흡수', category: 'pulm' },
  { abbr: 'BiPAP', expansionEn: 'bilevel positive airway pressure', meaningKo: '이중양압 환기', category: 'pulm' },
  { abbr: 'CPAP', expansionEn: 'continuous positive airway pressure', meaningKo: '지속양압 환기', category: 'pulm' },
  { abbr: 'NC', expansionEn: 'nasal cannula', meaningKo: '비강 캐뉼라', category: 'pulm' },
  { abbr: 'TB', expansionEn: 'tuberculosis', meaningKo: '결핵', category: 'pulm' },
  { abbr: 'URI', expansionEn: 'upper respiratory infection', meaningKo: '상기도 감염', category: 'pulm' },
  { abbr: 'O2', expansionEn: 'oxygen', meaningKo: '산소', category: 'pulm' },

  // -------------------------------------------------------------------------
  // Neurology (신경)
  // -------------------------------------------------------------------------
  {
    abbr: 'CVA',
    expansionEn: 'cerebrovascular accident',
    meaningKo: '뇌졸중',
    category: 'neuro',
    alsoMeans: [
      { expansionEn: 'costovertebral angle', meaningKo: '늑골척추각 (옆구리 부위)', category: 'im' },
    ],
  },
  { abbr: 'TIA', expansionEn: 'transient ischemic attack', meaningKo: '일과성 허혈 발작', category: 'neuro' },
  { abbr: 'SAH', expansionEn: 'subarachnoid hemorrhage', meaningKo: '지주막하 출혈', category: 'neuro' },
  { abbr: 'ICH', expansionEn: 'intracerebral hemorrhage', meaningKo: '뇌실질 내 출혈', category: 'neuro' },
  { abbr: 'SDH', expansionEn: 'subdural hematoma', meaningKo: '경막하 혈종', category: 'neuro' },
  { abbr: 'EDH', expansionEn: 'epidural hematoma', meaningKo: '경막외 혈종', category: 'neuro' },
  { abbr: 'NIHSS', expansionEn: 'NIH Stroke Scale', meaningKo: 'NIH 뇌졸중 척도', category: 'neuro' },
  { abbr: 'LP', expansionEn: 'lumbar puncture', meaningKo: '요추 천자', category: 'neuro' },
  { abbr: 'EEG', expansionEn: 'electroencephalogram', meaningKo: '뇌파 검사', category: 'neuro' },
  { abbr: 'ICP', expansionEn: 'intracranial pressure', meaningKo: '두개 내압', category: 'neuro' },
  {
    abbr: 'MS',
    expansionEn: 'multiple sclerosis',
    meaningKo: '다발성 경화증',
    category: 'neuro',
    alsoMeans: [
      { expansionEn: 'mental status', meaningKo: '의식 상태', category: 'general' },
      { expansionEn: 'mitral stenosis', meaningKo: '승모판 협착', category: 'cardio' },
    ],
  },
  { abbr: 'CNS', expansionEn: 'central nervous system', meaningKo: '중추신경계', category: 'neuro' },
  { abbr: 'CN', expansionEn: 'cranial nerve', meaningKo: '뇌신경', category: 'neuro' },
  { abbr: 'DTR', expansionEn: 'deep tendon reflex', meaningKo: '심부건 반사', category: 'neuro' },
];
