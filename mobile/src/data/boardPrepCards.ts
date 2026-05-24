/**
 * R195 Phase D — 분과 보드 prep SR 카드
 *
 * 7 priority specialties: 내과 / 외과 / 소아 / 산부 / 응급 / 가정 / 신경
 * 총 35 카드 (각 5장).
 *
 * Rule C 준수: 가이드라인 본문 저장 X. 메타데이터 + 핵심 키워드 + deep link만.
 * F250 준수: 카드 텍스트에 "처방/권고/시행/투여" 없음. 정보형 표현만.
 * 대상 segment: R3, R4 only (segment guard in UI layer).
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type BoardPrepSpecialty =
  | 'internal'
  | 'surgery'
  | 'peds'
  | 'obgyn'
  | 'em'
  | 'fm'
  | 'neuro';

export interface BoardPrepChoice {
  text: string;
  correct: boolean;
}

export interface BoardPrepCard {
  id: string;
  specialty: BoardPrepSpecialty;
  title_ko: string;
  stem_ko: string;
  choices: BoardPrepChoice[];
  source_guideline_id: string;  // matches id in guidelines-index.json
  source_text_short: string;    // "참고" 표현 only — no body text
  keyword_keys: string[];
  difficulty: 1 | 2 | 3 | 4 | 5;  // FSRS init difficulty seed
  deck_id: string;  // board_prep_{specialty}
}

// ---------------------------------------------------------------------------
// 내과 (internal medicine) — 5 cards
// ---------------------------------------------------------------------------

const INTERNAL_CARDS: BoardPrepCard[] = [
  {
    id: 'bp_im_01',
    specialty: 'internal',
    title_ko: '당뇨병콩팥병 단백뇨 기준',
    stem_ko:
      '65세 남성, eGFR 28 mL/min, 소변 알부민/크레아티닌 비 320 mg/g. 대한신장학회 2024 가이드라인이 강조하는 핵심 분류 기준은?',
    choices: [
      { text: 'UACR ≥ 300 mg/g → 현성 단백뇨 범주', correct: true },
      { text: 'UACR ≥ 150 mg/g → 고위험 범주', correct: false },
      { text: 'eGFR < 30 mL/min 단독으로 CKD G5 분류', correct: false },
      { text: '혈청 크레아티닌 2.5 mg/dL 초과 기준', correct: false },
    ],
    source_guideline_id: 'nephrology-ckd-diabetic-2024',
    source_text_short: '참고: 대한신장학회 당뇨병콩팥병 진료지침 (2024)',
    keyword_keys: ['UACR', 'CKD G3b', '단백뇨 분류', 'eGFR 기준'],
    difficulty: 3,
    deck_id: 'board_prep_internal',
  },
  {
    id: 'bp_im_02',
    specialty: 'internal',
    title_ko: '고혈압 목표 혈압 — 당뇨 동반',
    stem_ko:
      '55세 여성, 제2형 당뇨, CKD stage 3. 대한고혈압학회 2022 가이드라인에서 강조하는 이 환자의 혈압 목표 수치는?',
    choices: [
      { text: '< 130/80 mmHg', correct: true },
      { text: '< 140/90 mmHg', correct: false },
      { text: '< 120/75 mmHg', correct: false },
      { text: '< 150/90 mmHg (고령 완화 기준)', correct: false },
    ],
    source_guideline_id: 'hypertension-2022',
    source_text_short: '참고: 대한고혈압학회 고혈압 진료지침 (2022)',
    keyword_keys: ['130/80 목표', '당뇨 동반 고혈압', 'ARB 1차'],
    difficulty: 2,
    deck_id: 'board_prep_internal',
  },
  {
    id: 'bp_im_03',
    specialty: 'internal',
    title_ko: '이상지질혈증 초고위험군 LDL 목표',
    stem_ko:
      '62세 남성, 이전 심근경색 병력, 현재 스타틴 복용 중. 한국지질동맥경화학회 2022 가이드라인이 강조하는 이 환자의 LDL-C 목표 수치와 추가 옵션은?',
    choices: [
      { text: 'LDL-C < 55 mg/dL, 에제티미브 병용 고려', correct: true },
      { text: 'LDL-C < 70 mg/dL, 스타틴 단독으로 충분', correct: false },
      { text: 'LDL-C < 100 mg/dL, 고위험군 기준 적용', correct: false },
      { text: 'LDL-C < 130 mg/dL, 중등도위험군 기준', correct: false },
    ],
    source_guideline_id: 'dyslipidemia-2022',
    source_text_short: '참고: 한국지질동맥경화학회 이상지질혈증 진료지침 (2022)',
    keyword_keys: ['초고위험군', 'LDL < 55', 'PCSK9 억제제', '에제티미브'],
    difficulty: 3,
    deck_id: 'board_prep_internal',
  },
  {
    id: 'bp_im_04',
    specialty: 'internal',
    title_ko: 'CAP 입원 분류 도구',
    stem_ko:
      '48세 남성, 발열, 기침, CXR상 침윤. BUN 24, RR 26, 의식 명료, 혈압 정상. CURB-65 점수와 대한결핵및호흡기학회 2024 가이드라인 핵심 분류 기준은?',
    choices: [
      { text: 'CURB-65 2점 → 입원 고려 범주', correct: true },
      { text: 'CURB-65 1점 → 외래 가능 범주', correct: false },
      { text: 'CURB-65 3점 이상부터 입원 고려', correct: false },
      { text: 'PSI만 사용, CURB-65는 보조 도구', correct: false },
    ],
    source_guideline_id: 'pneumonia-cap-2024',
    source_text_short: '참고: 대한결핵및호흡기학회 CAP 진료지침 (2024)',
    keyword_keys: ['CURB-65', '입원 기준', 'PSI', 'CAP 분류'],
    difficulty: 2,
    deck_id: 'board_prep_internal',
  },
  {
    id: 'bp_im_05',
    specialty: 'internal',
    title_ko: '제2형 당뇨 HbA1c 목표 — 고령',
    stem_ko:
      '70세 여성, 제2형 당뇨 10년, 저혈당 병력 2회. 대한당뇨병학회 2023 가이드라인이 강조하는 이 환자군의 HbA1c 목표 수치는?',
    choices: [
      { text: '< 8.0% (고령·저혈당 위험 고려 완화 목표)', correct: true },
      { text: '< 6.5% (일반 목표)', correct: false },
      { text: '< 7.0% (당뇨합병증 예방 최우선)', correct: false },
      { text: '< 9.0% (frailty 기준)', correct: false },
    ],
    source_guideline_id: 'diabetes-2023',
    source_text_short: '참고: 대한당뇨병학회 당뇨병 진료지침 (2023)',
    keyword_keys: ['HbA1c 8.0%', '고령 당뇨', '저혈당 위험', 'individualized target'],
    difficulty: 2,
    deck_id: 'board_prep_internal',
  },
];

// ---------------------------------------------------------------------------
// 외과 (general surgery) — 5 cards
// ---------------------------------------------------------------------------

const SURGERY_CARDS: BoardPrepCard[] = [
  {
    id: 'bp_sx_01',
    specialty: 'surgery',
    title_ko: '급성 충수염 — 비복잡성 분류',
    stem_ko:
      '28세 남성, RLQ 통증 12시간, 발열, CT상 급성 충수염 소견(천공 없음). 대한외과학회 가이드라인에서 강조하는 이 케이스의 분류 범주는?',
    choices: [
      { text: '비복잡성 충수염 — 복강경 충수절제 우선 범주', correct: true },
      { text: '복잡성 충수염 — 항생제 우선 후 interval appendectomy', correct: false },
      { text: '항생제 단독 치료가 동등 효과 근거 있음', correct: false },
      { text: '24시간 이내 수술로 결과 차이 없음', correct: false },
    ],
    source_guideline_id: 'appendicitis-surgery-2023',
    source_text_short: '참고: 대한외과학회 급성 충수염 가이드라인 (2023)',
    keyword_keys: ['비복잡성 충수염', '복강경 충수절제', '비복잡성 vs 복잡성'],
    difficulty: 2,
    deck_id: 'board_prep_surgery',
  },
  {
    id: 'bp_sx_02',
    specialty: 'surgery',
    title_ko: '대장암 병기 — T3N1M0',
    stem_ko:
      '56세 여성, 대장암 병기 T3N1M0. 한국대장항문학회 2023 가이드라인에서 이 병기의 TNM 분류 의미와 핵심 특징은?',
    choices: [
      { text: 'AJCC Stage IIIB — 고유근층 침윤, 1-3개 림프절 전이', correct: true },
      { text: 'AJCC Stage IIB — 고유근층 침윤, 림프절 전이 없음', correct: false },
      { text: 'AJCC Stage IIIC — 4개 이상 림프절 전이', correct: false },
      { text: 'AJCC Stage IVA — 단일 원격전이', correct: false },
    ],
    source_guideline_id: 'colorectal-cancer-2023',
    source_text_short: '참고: 한국대장항문학회 대장암 진료지침 (2023)',
    keyword_keys: ['TNM 병기', 'Stage IIIB', '근치적 절제', '보조항암화학요법'],
    difficulty: 3,
    deck_id: 'board_prep_surgery',
  },
  {
    id: 'bp_sx_03',
    specialty: 'surgery',
    title_ko: '갑상선 결절 — K-TIRADS 분류',
    stem_ko:
      '42세 여성, 갑상선 초음파상 1.5 cm 저에코 결절, 불규칙 경계, 침상돌기. 대한갑상선학회 가이드라인이 강조하는 K-TIRADS 분류 범주는?',
    choices: [
      { text: 'K-TIRADS 5 — 악성 가능성 높음 범주 (FNA 대상)', correct: true },
      { text: 'K-TIRADS 4 — 중간 의심 범주', correct: false },
      { text: 'K-TIRADS 3 — 경증 의심 범주', correct: false },
      { text: 'K-TIRADS 2 — 양성 범주', correct: false },
    ],
    source_guideline_id: 'thyroid-cancer-2023',
    source_text_short: '참고: 대한갑상선학회 갑상선 결절 진료지침 (2023)',
    keyword_keys: ['K-TIRADS', 'FNA 기준', '저에코 결절', '갑상선암 위험'],
    difficulty: 3,
    deck_id: 'board_prep_surgery',
  },
  {
    id: 'bp_sx_04',
    specialty: 'surgery',
    title_ko: '급성 담낭염 — 도쿄 가이드라인 중증도',
    stem_ko:
      '60세 남성, 급성 담낭염, 발열 38.9도, WBC 14,000, CT상 담낭 주변 액체 저류. 도쿄 가이드라인 2018 기준 중증도 분류는?',
    choices: [
      { text: 'Grade II (중등도) — 국소 합병증 존재 범주', correct: true },
      { text: 'Grade I (경증) — 경미한 급성 담낭염', correct: false },
      { text: 'Grade III (중증) — 장기부전 동반', correct: false },
      { text: '해당 기준으로 분류 불가', correct: false },
    ],
    source_guideline_id: 'cholecystitis-tokyo-2018',
    source_text_short: '참고: 도쿄 가이드라인 (TG18) 급성 담낭염 중증도 분류',
    keyword_keys: ['TG18', 'Grade II', '복강경 담낭절제', '조기 수술'],
    difficulty: 3,
    deck_id: 'board_prep_surgery',
  },
  {
    id: 'bp_sx_05',
    specialty: 'surgery',
    title_ko: '조기 위암 — ESD 절대 적응증',
    stem_ko:
      '52세 남성, 조기 위암 발견, 2 cm 분화형, 점막층 침윤, 궤양 없음, 림프절 음성. 한국위암학회 가이드라인에서 강조하는 내시경 치료 절대 적응 범주 기준은?',
    choices: [
      { text: '절대적 ESD 적응증 — 분화형 ≤ 2 cm, 점막층, 궤양(-)', correct: true },
      { text: '확장 ESD 적응증 — 2-3 cm 사이 별도 기준 적용', correct: false },
      { text: '외과적 절제 필요 — 내시경 치료 적응 X', correct: false },
      { text: '점막하층 침윤 여부 무관하게 ESD 가능', correct: false },
    ],
    source_guideline_id: 'gastric-cancer-esd-2023',
    source_text_short: '참고: 한국위암학회 조기 위암 내시경 치료 가이드라인 (2023)',
    keyword_keys: ['ESD 적응증', 'EGC 분류', '점막층 침윤', '분화형'],
    difficulty: 4,
    deck_id: 'board_prep_surgery',
  },
];

// ---------------------------------------------------------------------------
// 소아과 (pediatrics) — 5 cards
// ---------------------------------------------------------------------------

const PEDS_CARDS: BoardPrepCard[] = [
  {
    id: 'bp_pd_01',
    specialty: 'peds',
    title_ko: '신생아 발열 — 생후 28일 이하 분류',
    stem_ko:
      '생후 18일 남아, 체온 38.2도, 보챔. 대한소아과학회 가이드라인이 강조하는 이 연령대 발열의 핵심 분류 원칙은?',
    choices: [
      { text: '고위험 연령 — 입원 + 세균 배양 + 경험적 항생제 범주', correct: true },
      { text: '낮은 위험 기준 충족 시 외래 가능', correct: false },
      { text: '38.5도 이상만 입원 기준', correct: false },
      { text: '바이러스 감염 흔하므로 경과 관찰 우선', correct: false },
    ],
    source_guideline_id: 'peds-fever-neonate-2023',
    source_text_short: '참고: 대한소아과학회 신생아 발열 평가 가이드라인',
    keyword_keys: ['생후 28일 이하', '세균성 패혈증', 'SBI 위험', '입원 기준'],
    difficulty: 3,
    deck_id: 'board_prep_peds',
  },
  {
    id: 'bp_pd_02',
    specialty: 'peds',
    title_ko: '소아 천식 중증도 분류',
    stem_ko:
      '7세 남아, 천식 진단. 야간 증상 주 1-2회, 낮 증상 주 3-4회, FEV1 78%. 대한소아알레르기호흡기학회 가이드라인이 강조하는 중증도 범주는?',
    choices: [
      { text: '중등도 지속성 천식 — 단계 3 해당', correct: true },
      { text: '경증 지속성 천식 — 단계 2 해당', correct: false },
      { text: '간헐성 천식 — 단계 1 해당', correct: false },
      { text: '중증 지속성 천식 — 단계 4 해당', correct: false },
    ],
    source_guideline_id: 'peds-asthma-2023',
    source_text_short: '참고: 대한소아알레르기호흡기학회 소아 천식 진료지침 (2023)',
    keyword_keys: ['천식 중증도', 'FEV1 기준', 'ICS', 'step-up 치료'],
    difficulty: 3,
    deck_id: 'board_prep_peds',
  },
  {
    id: 'bp_pd_03',
    specialty: 'peds',
    title_ko: '소아 탈수 중증도 — 중등도 기준',
    stem_ko:
      '3세 여아, 구토 + 설사 2일. 피부 탄력 저하, 구강점막 건조, 눈물 감소, 활동성 감소. 소아 탈수 중증도 분류에서 이 환자의 해당 범주는?',
    choices: [
      { text: '중등도 탈수 (5-10%) — 경구수액 1차 고려 범주', correct: true },
      { text: '경증 탈수 (< 5%) — 외래 경구수액으로 충분', correct: false },
      { text: '중증 탈수 (> 10%) — 즉각 정맥수액 범주', correct: false },
      { text: '정상 수화 상태', correct: false },
    ],
    source_guideline_id: 'peds-dehydration-2022',
    source_text_short: '참고: 대한소아과학회 급성 위장관염 탈수 평가 지침',
    keyword_keys: ['탈수 5-10%', '경구수액 ORS', 'WHO 분류', '탈수 임상 지표'],
    difficulty: 2,
    deck_id: 'board_prep_peds',
  },
  {
    id: 'bp_pd_04',
    specialty: 'peds',
    title_ko: '신생아 황달 — Bhutani nomogram 위험도',
    stem_ko:
      '생후 3일 만삭아, 총 빌리루빈 14 mg/dL. 대한신생아학회 가이드라인의 Bhutani nomogram 기반 분류에서 이 수치의 위험도 범주는?',
    choices: [
      { text: 'High intermediate risk zone — 광선치료 강력 고려 범주', correct: true },
      { text: 'Low intermediate risk zone — 24시간 후 재측정', correct: false },
      { text: 'Low risk zone — 경과 관찰 충분', correct: false },
      { text: 'High risk zone — 즉각 교환수혈 기준', correct: false },
    ],
    source_guideline_id: 'neonatal-jaundice-2023',
    source_text_short: '참고: 대한신생아학회 신생아 황달 진료지침 (2023)',
    keyword_keys: ['Bhutani nomogram', '광선치료 기준', '신생아 황달', '총 빌리루빈'],
    difficulty: 4,
    deck_id: 'board_prep_peds',
  },
  {
    id: 'bp_pd_05',
    specialty: 'peds',
    title_ko: '소아 폐렴 입원 기준 — SpO2',
    stem_ko:
      '4세 남아, 폐렴 진단. 호흡수 42회/분, SpO2 94%, 식욕부진, 흉벽 함몰 없음. 대한소아감염학회 가이드라인의 입원 필요성 핵심 지표는?',
    choices: [
      { text: 'SpO2 < 95% 및 호흡수 증가 — 입원 고려 지표', correct: true },
      { text: 'SpO2 < 90%만 입원 기준', correct: false },
      { text: '호흡수만으로 입원 결정', correct: false },
      { text: '흉벽 함몰이 없으면 외래 충분', correct: false },
    ],
    source_guideline_id: 'peds-pneumonia-2023',
    source_text_short: '참고: 대한소아감염학회 소아 폐렴 진료지침 (2023)',
    keyword_keys: ['SpO2 95%', '호흡수 기준', '흉벽 함몰', '소아 폐렴 중증'],
    difficulty: 3,
    deck_id: 'board_prep_peds',
  },
];

// ---------------------------------------------------------------------------
// 산부인과 (ob/gyn) — 5 cards
// ---------------------------------------------------------------------------

const OBGYN_CARDS: BoardPrepCard[] = [
  {
    id: 'bp_og_01',
    specialty: 'obgyn',
    title_ko: '중증 전자간증 — 분류 기준',
    stem_ko:
      '28세 여성, 임신 34주, 혈압 162/108 mmHg, 두통, 시야 흐림. 대한산부인과학회 가이드라인이 강조하는 이 케이스의 분류 범주는?',
    choices: [
      { text: '중증 전자간증 — 160/110 이상 또는 심각한 증상 기준 충족', correct: true },
      { text: '비중증 전자간증 — 140/90 이상 단순 기준', correct: false },
      { text: '임신성 고혈압 — 단백뇨 확인 후 재분류 필요', correct: false },
      { text: 'HELLP 증후군 — 혈소판 검사 필수', correct: false },
    ],
    source_guideline_id: 'preeclampsia-2023',
    source_text_short: '참고: 대한산부인과학회 임신 고혈압 진료지침 (2023)',
    keyword_keys: ['중증 전자간증', '160/110 기준', 'Severe features', 'MgSO4'],
    difficulty: 3,
    deck_id: 'board_prep_obgyn',
  },
  {
    id: 'bp_og_02',
    specialty: 'obgyn',
    title_ko: '자궁경부암 스크리닝 — 검사 간격',
    stem_ko:
      '32세 여성, 자궁경부암 스크리닝 정상 Pap. 대한부인종양학회 가이드라인이 강조하는 이 연령대의 권장 검사 간격은?',
    choices: [
      { text: 'Pap 단독 3년 또는 Pap + HPV cotesting 5년 간격', correct: true },
      { text: '매년 Pap 검사 필요', correct: false },
      { text: 'HPV 백신 접종 완료 시 스크리닝 불필요', correct: false },
      { text: 'Pap 2년 간격이 표준', correct: false },
    ],
    source_guideline_id: 'cervical-cancer-screening-2023',
    source_text_short: '참고: 대한부인종양학회 자궁경부암 검진 가이드라인 (2023)',
    keyword_keys: ['Pap smear 간격', 'HPV cotesting', '3년/5년', 'ASCUS 처리'],
    difficulty: 2,
    deck_id: 'board_prep_obgyn',
  },
  {
    id: 'bp_og_03',
    specialty: 'obgyn',
    title_ko: '임신당뇨 — IADPSG 진단 기준',
    stem_ko:
      '30세 여성, 임신 26주, 75g OGTT 결과: 공복 92, 1시간 188, 2시간 155 mg/dL. 대한당뇨병학회/대한산부인과학회 가이드라인의 임신당뇨 진단 기준 충족 여부는?',
    choices: [
      { text: 'GDM 진단 — 1개 이상 기준치 초과 (공복 92, 1h 180, 2h 153)', correct: true },
      { text: '정상 — 2개 이상 초과해야 진단', correct: false },
      { text: '경계성 — 추적 검사 필요', correct: false },
      { text: 'GDM 아님 — 2시간 값만 기준', correct: false },
    ],
    source_guideline_id: 'gestational-diabetes-2023',
    source_text_short: '참고: 대한당뇨병학회 임신당뇨병 진료지침 (2023)',
    keyword_keys: ['IADPSG 기준', '임신당뇨 진단', '75g OGTT', '1항목 초과'],
    difficulty: 3,
    deck_id: 'board_prep_obgyn',
  },
  {
    id: 'bp_og_04',
    specialty: 'obgyn',
    title_ko: '자궁내막암 — FIGO 병기 분류',
    stem_ko:
      '55세 여성, 자궁내막암, 자궁근층 50% 이상 침윤, 자궁경부 침범 없음, 림프절 음성. FIGO 분류에서 이 케이스의 병기는?',
    choices: [
      { text: 'FIGO Stage IB — 근층 침윤 50% 이상, 자궁 국한', correct: true },
      { text: 'FIGO Stage IA — 근층 침윤 50% 미만', correct: false },
      { text: 'FIGO Stage II — 자궁경부 침범', correct: false },
      { text: 'FIGO Stage IIIA — 복막 또는 난관 전이', correct: false },
    ],
    source_guideline_id: 'endometrial-cancer-2023',
    source_text_short: '참고: 대한부인종양학회 자궁내막암 진료지침 (2023)',
    keyword_keys: ['FIGO Stage IB', '근층 침윤 50%', '자궁내막암 병기', 'adjuvant 치료'],
    difficulty: 4,
    deck_id: 'board_prep_obgyn',
  },
  {
    id: 'bp_og_05',
    specialty: 'obgyn',
    title_ko: 'PPROM 34주 이전 — 기대 요법 원칙',
    stem_ko:
      '24세 여성, 임신 31주, 조기양막파수 확인. 감염 징후 없음, 태아 활성 정상. 대한산부인과학회 가이드라인에서 강조하는 이 케이스의 핵심 처치 원칙은?',
    choices: [
      { text: '기대 요법 + 코르티코스테로이드 + 항생제 예방 범주', correct: true },
      { text: '즉각 분만 유도 — 조기양막파수 = 긴급 분만 기준', correct: false },
      { text: '항생제 없이 기대 요법만', correct: false },
      { text: '34주 미만에서도 즉각 분만이 표준', correct: false },
    ],
    source_guideline_id: 'pprom-2023',
    source_text_short: '참고: 대한산부인과학회 조기양막파수 진료지침 (2023)',
    keyword_keys: ['PPROM 기대 요법', '코르티코스테로이드', '항생제 예방', '34주 미만'],
    difficulty: 3,
    deck_id: 'board_prep_obgyn',
  },
];

// ---------------------------------------------------------------------------
// 응급의학 (emergency medicine) — 5 cards
// ---------------------------------------------------------------------------

const EM_CARDS: BoardPrepCard[] = [
  {
    id: 'bp_em_01',
    specialty: 'em',
    title_ko: '패혈증 — Hour-1 Bundle 핵심',
    stem_ko:
      '62세 남성, 의식 변화, 발열 39도, BP 88/54, HR 120. 패혈증 확인. Surviving Sepsis Campaign 2021 기반 Hour-1 Bundle의 핵심 요소 중 가장 강조되는 것은?',
    choices: [
      { text: '항생제 1시간 이내 + 혈액 배양 + 30 mL/kg 수액 병행', correct: true },
      { text: '혈액 배양 후 항생제 시작 (순서 중요)', correct: false },
      { text: '혈압이 안정될 때까지 항생제 보류', correct: false },
      { text: 'qSOFA ≥ 2점 확인 후 항생제 시작', correct: false },
    ],
    source_guideline_id: 'sepsis-hour1-2021',
    source_text_short: '참고: Surviving Sepsis Campaign 2021 + 대한중환자의학회 지침',
    keyword_keys: ['Hour-1 Bundle', '항생제 1시간', 'Septic shock', 'SSC 2021'],
    difficulty: 2,
    deck_id: 'board_prep_em',
  },
  {
    id: 'bp_em_02',
    specialty: 'em',
    title_ko: 'STEMI — Door-to-Balloon 시간 기준',
    stem_ko:
      '58세 남성, 흉통 45분, ECG상 II/III/aVF ST 분절 상승 2 mm. STEMI 확인, PCI 가능 병원. 대한심장학회 가이드라인이 강조하는 primary PCI의 핵심 시간 기준은?',
    choices: [
      { text: 'Door-to-balloon time < 90분 (PCI 가능 병원)', correct: true },
      { text: 'Door-to-balloon time < 120분 허용 범위', correct: false },
      { text: '증상 시작 후 12시간 이내면 PCI 효과 동일', correct: false },
      { text: '혈전용해제 우선 후 angio 고려', correct: false },
    ],
    source_guideline_id: 'stemi-2023',
    source_text_short: '참고: 대한심장학회 급성 심근경색 진료지침 (2023)',
    keyword_keys: ['D2B 90분', 'Primary PCI', 'STEMI 재관류', 'FMC-to-balloon'],
    difficulty: 2,
    deck_id: 'board_prep_em',
  },
  {
    id: 'bp_em_03',
    specialty: 'em',
    title_ko: '뇌졸중 — IV tPA 4.5시간 창',
    stem_ko:
      '67세 여성, 갑작스러운 우측 편마비 + 실어증, 증상 시작 3시간. CT 출혈 없음. 대한뇌졸중학회 가이드라인이 강조하는 IV alteplase의 핵심 시간 기준과 분류는?',
    choices: [
      { text: '증상 발생 후 4.5시간 이내 — 표준 적응 범주', correct: true },
      { text: '증상 발생 후 3시간 이내만 허용', correct: false },
      { text: '6시간 이내 확장 범주 모두 적용 가능', correct: false },
      { text: '나이 > 80세 금기 — 이 환자는 해당 없음', correct: false },
    ],
    source_guideline_id: 'stroke-thrombolysis-2022',
    source_text_short: '참고: 대한뇌졸중학회 허혈성 뇌졸중 진료지침 (2022)',
    keyword_keys: ['IV tPA 4.5시간', 'Alteplase', '허혈성 뇌졸중', 'NIHSS'],
    difficulty: 2,
    deck_id: 'board_prep_em',
  },
  {
    id: 'bp_em_04',
    specialty: 'em',
    title_ko: 'DKA — 진단 3요소',
    stem_ko:
      '22세 남성, 제1형 당뇨, 구토 + 복통 + 빠른 호흡. 혈당 380 mg/dL, pH 7.18, 케톤 강양성. 대한당뇨병학회 가이드라인의 DKA 진단 3요소는?',
    choices: [
      { text: '고혈당 (> 250) + 대사성 산증 (pH < 7.3) + 케톤증', correct: true },
      { text: '혈당 > 600 + 혈장삼투압 > 320 + 케톤 음성 (HHS 기준)', correct: false },
      { text: '고혈당 + 케톤증만으로 진단 (pH 무관)', correct: false },
      { text: 'pH < 7.2 이상일 때만 DKA 진단 가능', correct: false },
    ],
    source_guideline_id: 'dka-management-2023',
    source_text_short: '참고: 대한당뇨병학회 DKA/HHS 진료지침 (2023)',
    keyword_keys: ['DKA 3요소', '대사성 산증', '케톤증', 'Anion gap'],
    difficulty: 2,
    deck_id: 'board_prep_em',
  },
  {
    id: 'bp_em_05',
    specialty: 'em',
    title_ko: '소아 기도이물 — 영아 vs 소아 처치',
    stem_ko:
      '8개월 영아, 갑작스러운 기침 + 청색증. 기도이물 의심. 대한응급의학회 가이드라인에서 강조하는 1세 미만 영아의 이물 처치 핵심 분류는?',
    choices: [
      { text: '5회 back blow + 5회 chest thrust 반복 (Heimlich X)', correct: true },
      { text: 'Heimlich maneuver 5회 반복', correct: false },
      { text: '즉시 후두경 직접 시각화', correct: false },
      { text: '1세 미만 = 성인과 동일 처치', correct: false },
    ],
    source_guideline_id: 'pediatric-fbao-2022',
    source_text_short: '참고: 대한응급의학회 소아 기도이물 처치 지침 (2022)',
    keyword_keys: ['Back blow', 'Chest thrust', '영아 이물', 'FBAO 처치'],
    difficulty: 3,
    deck_id: 'board_prep_em',
  },
];

// ---------------------------------------------------------------------------
// 가정의학 (family medicine) — 5 cards
// ---------------------------------------------------------------------------

const FM_CARDS: BoardPrepCard[] = [
  {
    id: 'bp_fm_01',
    specialty: 'fm',
    title_ko: '비만 — 한국인 BMI 분류 기준',
    stem_ko:
      '45세 여성, 키 162 cm, 체중 78 kg (BMI 29.7). 대한비만학회 2022 가이드라인의 한국인 비만 분류 기준에서 이 환자의 해당 범주는?',
    choices: [
      { text: '1단계 비만 (BMI 25-29.9) — 한국인 비만 기준 해당', correct: true },
      { text: '과체중 (BMI 23-24.9) — 비만 전단계', correct: false },
      { text: '2단계 비만 (BMI 30-34.9) — 서양 기준 적용', correct: false },
      { text: '정상 체중 범위 (한국인 기준 BMI 18.5-22.9)', correct: false },
    ],
    source_guideline_id: 'obesity-korea-2022',
    source_text_short: '참고: 대한비만학회 비만 진료지침 (2022)',
    keyword_keys: ['한국인 비만 기준', 'BMI 25', '복부 비만', '허리둘레'],
    difficulty: 1,
    deck_id: 'board_prep_fm',
  },
  {
    id: 'bp_fm_02',
    specialty: 'fm',
    title_ko: '대장암 스크리닝 — 시작 나이',
    stem_ko:
      '49세 남성, 대장암 가족력 없음, 증상 없음. 대한소화기학회/국립암센터 가이드라인이 강조하는 평균 위험군의 대장내시경 스크리닝 시작 시점과 간격은?',
    choices: [
      { text: '45세 시작, 이상 없으면 5-10년 간격 반복', correct: true },
      { text: '50세 시작, 10년 간격 반복', correct: false },
      { text: '40세 시작, 5년 간격 반복', correct: false },
      { text: '증상 없으면 60세 시작 가능', correct: false },
    ],
    source_guideline_id: 'colorectal-screening-2023',
    source_text_short: '참고: 대한소화기내시경학회 대장암 검진 가이드라인 (2023)',
    keyword_keys: ['대장내시경 45세', '10년 간격', '평균 위험군', '분변잠혈검사'],
    difficulty: 2,
    deck_id: 'board_prep_fm',
  },
  {
    id: 'bp_fm_03',
    specialty: 'fm',
    title_ko: '금연 — 약물치료 1차 범주',
    stem_ko:
      '42세 남성, 1일 1갑 흡연 20년. 금연 희망. 대한가정의학회/금연학회 가이드라인이 강조하는 금연 약물치료 1차 범주는?',
    choices: [
      { text: 'Varenicline (챔픽스) — 가장 높은 금연 성공률 근거', correct: true },
      { text: 'NRT (니코틴 대체 요법) 단독 — 1차 표준', correct: false },
      { text: 'Bupropion — 국내 1차 약제 분류', correct: false },
      { text: '행동 상담만으로 충분, 약물 필요 없음', correct: false },
    ],
    source_guideline_id: 'smoking-cessation-2022',
    source_text_short: '참고: 대한가정의학회 금연 치료 가이드라인 (2022)',
    keyword_keys: ['Varenicline', 'NRT', '금연 약물', '금연 상담'],
    difficulty: 2,
    deck_id: 'board_prep_fm',
  },
  {
    id: 'bp_fm_04',
    specialty: 'fm',
    title_ko: '국가암검진 — 55세 여성 항목',
    stem_ko:
      '55세 여성. 국립암센터 국가암검진 프로그램에서 이 연령 여성에게 해당되는 검진 항목 (위암 + 대장암 + 유방암 포함) 외에 강조되는 추가 항목은?',
    choices: [
      { text: '자궁경부암 (2년마다 Pap) + 간암 (고위험군 해당 시)', correct: true },
      { text: '폐암만 추가 (저용량 CT)', correct: false },
      { text: '자궁경부암 불필요 (50세 이후 중단)', correct: false },
      { text: '유방암 + 자궁경부암만 해당', correct: false },
    ],
    source_guideline_id: 'national-cancer-screening-2023',
    source_text_short: '참고: 국립암센터 국가암검진 프로그램 가이드라인 (2023)',
    keyword_keys: ['국가암검진', '자궁경부암 검진', '간암 고위험군', 'LDCT'],
    difficulty: 2,
    deck_id: 'board_prep_fm',
  },
  {
    id: 'bp_fm_05',
    specialty: 'fm',
    title_ko: '우울증 — PHQ-9 중증도 분류',
    stem_ko:
      '38세 여성, PHQ-9 점수 18점. 대한우울조울병학회/가정의학회 가이드라인이 강조하는 이 점수의 중증도 범주와 핵심 특징은?',
    choices: [
      { text: '중증 우울증 (15-19점) — 항우울제 + 전문의 협진 고려 범주', correct: true },
      { text: '중등도 우울증 (10-14점) — 약물 또는 상담 선택', correct: false },
      { text: '경증 우울증 (5-9점) — 경과 관찰', correct: false },
      { text: '매우 중증 (20-27점) 범주', correct: false },
    ],
    source_guideline_id: 'depression-phq9-2022',
    source_text_short: '참고: 대한우울조울병학회 우울증 선별 및 진료지침 (2022)',
    keyword_keys: ['PHQ-9 15-19', '중증 우울', '항우울제', 'SSRIs 1차'],
    difficulty: 2,
    deck_id: 'board_prep_fm',
  },
];

// ---------------------------------------------------------------------------
// 신경과 (neurology) — 5 cards
// ---------------------------------------------------------------------------

const NEURO_CARDS: BoardPrepCard[] = [
  {
    id: 'bp_nr_01',
    specialty: 'neuro',
    title_ko: '편두통 — Triptan 1차 치료',
    stem_ko:
      '32세 여성, 편측 박동성 두통 + 구역 + 빛 공포. 대한두통학회 가이드라인이 강조하는 중등도 편두통 급성기 1차 치료 범주는?',
    choices: [
      { text: 'Triptan 계열 — 혈관 수축 기전 1차 특이 치료', correct: true },
      { text: 'Opioid 진통제 — 강한 통증에 1차 선택', correct: false },
      { text: 'Acetaminophen 단독 — 모든 중증도 동일 효과', correct: false },
      { text: 'Ergotamine — 트립탄보다 선호', correct: false },
    ],
    source_guideline_id: 'migraine-2022',
    source_text_short: '참고: 대한두통학회 편두통 진료지침 (2022)',
    keyword_keys: ['Triptan', '편두통 급성기', 'Sumatriptan', 'CGRP 기전'],
    difficulty: 2,
    deck_id: 'board_prep_neuro',
  },
  {
    id: 'bp_nr_02',
    specialty: 'neuro',
    title_ko: '뇌전증 — 전신 강직간대 발작 1차 약제',
    stem_ko:
      '25세 남성, 처음으로 전신 강직간대 발작 2회. 대한뇌전증학회 가이드라인에서 성인 전신 강직간대 발작(GTC)의 1차 약제 범주로 강조되는 것은?',
    choices: [
      { text: 'Valproate 또는 Levetiracetam — 광범위 스펙트럼 1차 범주', correct: true },
      { text: 'Carbamazepine — 모든 발작 유형 1차 표준', correct: false },
      { text: 'Phenytoin — 한국 1차 가이드라인 표준', correct: false },
      { text: 'Phenobarbital — 최신 지침 1차 선택', correct: false },
    ],
    source_guideline_id: 'epilepsy-2022',
    source_text_short: '참고: 대한뇌전증학회 뇌전증 진료지침 (2022)',
    keyword_keys: ['Valproate', 'Levetiracetam', '전신 발작 1차', 'AED 선택'],
    difficulty: 3,
    deck_id: 'board_prep_neuro',
  },
  {
    id: 'bp_nr_03',
    specialty: 'neuro',
    title_ko: '파킨슨병 — Wearing-off 현상',
    stem_ko:
      '72세 남성, 파킨슨병 8년, L-dopa 복용 중. 복용 후 3-4시간마다 강직 재발. 대한신경학회 가이드라인이 강조하는 이 현상의 분류 명칭은?',
    choices: [
      { text: 'Wearing-off 현상 — 도파민 약효 소실 운동 합병증', correct: true },
      { text: 'On-off 현상 — 갑작스러운 예측 불가 변동', correct: false },
      { text: 'Dyskinesia — 과잉 운동 합병증', correct: false },
      { text: 'Freezing of gait — 발동 장애', correct: false },
    ],
    source_guideline_id: 'parkinsons-2022',
    source_text_short: '참고: 대한신경학회 파킨슨병 진료지침 (2022)',
    keyword_keys: ['Wearing-off', 'L-dopa 운동 합병증', 'COMT 억제제', 'MAO-B 억제제'],
    difficulty: 3,
    deck_id: 'board_prep_neuro',
  },
  {
    id: 'bp_nr_04',
    specialty: 'neuro',
    title_ko: 'TIA — ABCD2 위험 분류',
    stem_ko:
      '68세 남성, 20분간 우측 편마비 후 완전 회복. 혈압 148/90, 당뇨 없음, 증상 20분 지속. ABCD2 점수 계산과 대한뇌졸중학회 가이드라인 위험 분류 결과는?',
    choices: [
      { text: 'ABCD2 4점 → 중간 위험군 — 24시간 내 MRI + 항혈소판 범주', correct: true },
      { text: 'ABCD2 2점 이하 → 저위험군 — 외래 추적 충분', correct: false },
      { text: 'ABCD2 6점 이상 → 고위험군만 즉각 평가 필요', correct: false },
      { text: 'TIA 모두 동일 처치 — 점수 무관', correct: false },
    ],
    source_guideline_id: 'tia-stroke-2022',
    source_text_short: '참고: 대한뇌졸중학회 TIA/경미한 뇌졸중 진료지침 (2022)',
    keyword_keys: ['ABCD2 점수', 'TIA 위험 분류', '항혈소판', '24시간 MRI'],
    difficulty: 4,
    deck_id: 'board_prep_neuro',
  },
  {
    id: 'bp_nr_05',
    specialty: 'neuro',
    title_ko: '치매 — MMSE 중증도 분류',
    stem_ko:
      '78세 여성, 기억력 저하 2년. MMSE 15점. 대한치매학회 가이드라인이 강조하는 이 점수대의 치매 중증도 분류 범주는?',
    choices: [
      { text: '중등도 치매 (MMSE 10-19점) — ADL 보조 필요 범주', correct: true },
      { text: '경도 치매 (MMSE 20-26점) — 독립 생활 가능 범주', correct: false },
      { text: '중증 치매 (MMSE < 10점) — 전면 의존 범주', correct: false },
      { text: '정상 노화 (MMSE 24-30점) 범주', correct: false },
    ],
    source_guideline_id: 'dementia-2023',
    source_text_short: '참고: 대한치매학회 치매 임상연구 센터 진료지침 (2023)',
    keyword_keys: ['MMSE 분류', '중등도 치매', 'ChEI', 'ADL 평가'],
    difficulty: 2,
    deck_id: 'board_prep_neuro',
  },
];

// ---------------------------------------------------------------------------
// Export
// ---------------------------------------------------------------------------

export const BOARD_PREP_CARDS: BoardPrepCard[] = [
  ...INTERNAL_CARDS,
  ...SURGERY_CARDS,
  ...PEDS_CARDS,
  ...OBGYN_CARDS,
  ...EM_CARDS,
  ...FM_CARDS,
  ...NEURO_CARDS,
];

/** All unique specialties present in the dataset. */
export const BOARD_PREP_SPECIALTIES: BoardPrepSpecialty[] = [
  'internal',
  'surgery',
  'peds',
  'obgyn',
  'em',
  'fm',
  'neuro',
];

/** Human-readable Korean labels for each specialty. */
export const SPECIALTY_LABELS: Record<BoardPrepSpecialty, string> = {
  internal: '내과',
  surgery: '외과',
  peds: '소아과',
  obgyn: '산부인과',
  em: '응급의학과',
  fm: '가정의학과',
  neuro: '신경과',
};

/** Filter cards by specialty. */
export function getCardsBySpecialty(specialty: BoardPrepSpecialty): BoardPrepCard[] {
  return BOARD_PREP_CARDS.filter((c) => c.specialty === specialty);
}

/** Count cards per specialty. */
export function getCardCountsBySpecialty(): Record<BoardPrepSpecialty, number> {
  return BOARD_PREP_SPECIALTIES.reduce(
    (acc, s) => {
      acc[s] = getCardsBySpecialty(s).length;
      return acc;
    },
    {} as Record<BoardPrepSpecialty, number>,
  );
}

/**
 * Segment guard: board prep is only relevant for R3/R4 users.
 * Returns true if the user's segment qualifies for board prep content.
 */
export function isBoardPrepSegment(segment: string): boolean {
  return segment === 'r3' || segment === 'r4';
}
