/**
 * Mock Patient Cases — fictional clinical scenarios for education.
 *
 * 27 cases across 9 major specialties (3 per specialty).
 * All cases are FICTIONAL (isFictional: true always).
 * Uses "considerations" instead of "diagnoses" (SaMD avoidance).
 * Anonymous patient labels only (e.g. "55세 남자").
 *
 * Each case links to relevant guidelines, score calculators,
 * and textbook references within the app ecosystem.
 *
 * Specialty namespace note:
 *   Cases use 9 broad codes (e.g. 'internal_medicine').
 *   The user profile uses 24 fine-grained codes (e.g. 'cardiology').
 *   Use getCasesBySpecialtyOrParent() to bridge the gap via specialtyTaxonomy.
 */

import { expandSpecialtyForContent } from './specialtyTaxonomy';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface MockCase {
  id: string;
  specialty: string;
  difficulty: 'student' | 'intern' | 'resident';
  titleKo: string;
  titleEn: string;
  /** Always true — these are fictional teaching cases. */
  isFictional: true;
  presentation: {
    chiefComplaint: string;
    /** History of Present Illness in Korean */
    hpiKo: string;
    pastHistory: string[];
    medications: string[];
    vitals: {
      bp: string;
      hr: string;
      rr: string;
      temp: string;
      spo2: string;
    };
    physicalExam: string[];
    labs?: Record<string, string>;
    imaging?: string[];
  };
  /** NOT "diagnoses" — educational considerations only */
  expectedConsiderations: string[];
  teachingPoints: string[];
  relatedGuidelines: string[];
  relatedScores: string[];
  /** e.g. "Harrison 22판 Ch.258" */
  textbookReferences: string[];
}

// ---------------------------------------------------------------------------
// 1. Internal Medicine (내과) — 3 cases
// ---------------------------------------------------------------------------

const IM_CASES: MockCase[] = [
  {
    id: 'im-001',
    specialty: 'internal_medicine',
    difficulty: 'student',
    titleKo: '급성 흉통으로 내원한 55세 남자',
    titleEn: '55M with acute chest pain',
    isFictional: true,
    presentation: {
      chiefComplaint: '2시간 전 시작된 쥐어짜는 듯한 흉통',
      hpiKo: '55세 남자 환자가 2시간 전부터 시작된 흉골 하부의 쥐어짜는 듯한 통증으로 응급실에 내원하였다. 통증은 좌측 팔로 방사되며, 발한과 오심이 동반되었다. 안정 시에도 통증이 지속되었으며, 니트로글리세린 설하 투여 후 부분적으로 호전되었다.',
      pastHistory: ['고혈압 (10년)', '제2형 당뇨 (5년)', '이상지질혈증', '흡연 30갑년'],
      medications: ['amlodipine 5mg qd', 'metformin 1000mg bid', 'atorvastatin 20mg qd'],
      vitals: { bp: '160/95 mmHg', hr: '92 bpm', rr: '22회/분', temp: '36.8°C', spo2: '96%' },
      physicalExam: [
        '급성 병색',
        '경정맥 확장 없음',
        '심음: 규칙적, S3 갤럽 없음',
        '폐: 수포음 없음',
        '하지 부종 없음',
      ],
      labs: {
        'Troponin I': '2.8 ng/mL (정상 <0.04)',
        'CK-MB': '45 U/L (정상 <25)',
        'BNP': '180 pg/mL',
        'Glucose': '210 mg/dL',
        'Cr': '1.1 mg/dL',
        'Total cholesterol': '260 mg/dL',
        'LDL': '180 mg/dL',
      },
      imaging: [
        'ECG: V1-V4 ST분절 상승 2-3mm',
        'Chest X-ray: 심비대 없음, 폐울혈 없음',
      ],
    },
    expectedConsiderations: ['ST분절 상승 심근경색 (STEMI)', '급성 관상동맥 증후군'],
    teachingPoints: [
      'STEMI는 door-to-balloon time 90분 이내 PCI가 표준',
      '트로포닌 상승 + ST상승 = 즉각적 심도자실 활성화',
      '이중 항혈소판 요법 (aspirin + P2Y12 억제제) 시작',
      'TIMI risk score로 중증도 평가',
    ],
    relatedGuidelines: ['acs', 'anticoagulation'],
    relatedScores: ['timi_stemi', 'killip', 'grace'],
    textbookReferences: ['Harrison 22판 Ch.258', 'Tintinalli 9판 Ch.39'],
  },
  {
    id: 'im-002',
    specialty: 'internal_medicine',
    difficulty: 'intern',
    titleKo: '의식저하와 호흡곤란의 72세 여자',
    titleEn: '72F with altered mental status and dyspnea',
    isFictional: true,
    presentation: {
      chiefComplaint: '1일 전부터 점차 악화되는 의식저하 및 호흡곤란',
      hpiKo: '72세 여자 환자가 1일 전부터 진행되는 의식저하와 호흡곤란으로 내원하였다. 3일 전부터 기침과 누런 객담이 있었으며, 당일 오전부터 가족이 부르면 잠시 눈을 뜨지만 곧 다시 잠드는 상태였다. 소변량도 감소하였다.',
      pastHistory: ['COPD (15년)', '만성 신부전 (eGFR 35)', '심방세동', '고혈압'],
      medications: ['tiotropium inhaler', 'warfarin', 'furosemide 20mg qd', 'losartan 50mg qd'],
      vitals: { bp: '85/55 mmHg', hr: '115 bpm (irregular)', rr: '28회/분', temp: '38.9°C', spo2: '88% (room air)' },
      physicalExam: [
        'GCS 12 (E3V4M5)',
        '피부 건조, turgor 감소',
        '경정맥 확장 없음',
        '심음: 불규칙, 빈맥',
        '폐: 우하폐야 수포음, 타진 시 탁음',
        '사지: 차갑고 축축함, CRT 4초',
      ],
      labs: {
        'WBC': '18,500/uL (좌방이동)',
        'Hb': '10.2 g/dL',
        'Cr': '2.8 mg/dL (baseline 1.6)',
        'BUN': '45 mg/dL',
        'Lactate': '4.2 mmol/L',
        'Procalcitonin': '8.5 ng/mL',
        'ABG': 'pH 7.28, pCO2 32, pO2 58, HCO3 15',
      },
      imaging: [
        'Chest X-ray: 우하폐 경화 (consolidation)',
        'ECG: 심방세동, 빈맥, ST 변화 없음',
      ],
    },
    expectedConsiderations: ['패혈성 쇼크 (폐렴 기원)', '급성 신손상 (pre-renal + septic)', '대사성 산증'],
    teachingPoints: [
      'qSOFA >= 2점: 패혈증 의심, SOFA 점수로 장기부전 평가',
      'Surviving Sepsis Campaign: 초기 1시간 bundle (혈액배양, 항생제, 수액 30mL/kg)',
      'Lactate > 4: 조직 관류 부전 시사, 6시간 이내 재측정',
      'COPD 기저질환자의 폐렴: Pseudomonas 커버 고려',
    ],
    relatedGuidelines: ['sepsis', 'cap', 'aki'],
    relatedScores: ['qsofa', 'sofa', 'curb65', 'apache_ii'],
    textbookReferences: ['Harrison 22판 Ch.297', 'Harrison 22판 Ch.126', 'Tintinalli 9판 Ch.145'],
  },
  {
    id: 'im-003',
    specialty: 'internal_medicine',
    difficulty: 'resident',
    titleKo: '황달과 복수가 동반된 58세 남자',
    titleEn: '58M with jaundice and ascites',
    isFictional: true,
    presentation: {
      chiefComplaint: '2주간 진행되는 황달, 복부 팽만',
      hpiKo: '58세 남자 환자가 2주 전부터 눈이 노랗게 변하고 배가 점차 불러오는 증상으로 내원하였다. 평소 소주 1병/일을 30년간 음주해왔으며, B형 간염 보유자이나 정기 추적을 하지 않았다. 하지 부종과 잇몸 출혈도 동반되었다.',
      pastHistory: ['만성 B형 간염 (30년, 미치료)', '알코올 사용 장애'],
      medications: ['없음'],
      vitals: { bp: '105/65 mmHg', hr: '88 bpm', rr: '18회/분', temp: '36.5°C', spo2: '97%' },
      physicalExam: [
        '공막 황달, 피부 황달',
        '복부: 팽만, shifting dullness (+), fluid wave (+)',
        '간: 촉지 어려움, 비장 촉지됨',
        '양측 하지 함요부종 2+',
        '거미혈관종 (spider angioma) 전흉부 다수',
        '손바닥 홍반 (palmar erythema)',
        '여성형 유방',
      ],
      labs: {
        'AST/ALT': '120/65 U/L',
        'ALP': '180 U/L',
        'Total bilirubin': '8.5 mg/dL',
        'Albumin': '2.3 g/dL',
        'PT/INR': '18.5초 / 1.8',
        'Cr': '1.4 mg/dL',
        'Na': '128 mEq/L',
        'Platelet': '65,000/uL',
        'HBsAg': '양성',
        'HBV DNA': '5.2 x 10^6 IU/mL',
        'AFP': '450 ng/mL',
      },
      imaging: [
        'Abdominal US: 간 위축, 표면 결절, 대량 복수, 비장비대',
        'CT: 간 S6에 3.5cm 동맥기 조영증강 결절 (washout 확인)',
      ],
    },
    expectedConsiderations: ['비대상성 간경변증 (HBV + 알코올)', '간세포암 (HCC) 의심', '복수 / 문맥압 항진증'],
    teachingPoints: [
      'Child-Pugh score로 간기능 분류 (이 환자: class C 가능성)',
      'MELD score로 이식 우선순위 및 예후 평가',
      'HCC 진단: 동맥기 조영증강 + 문맥기/지연기 washout (AASLD 기준)',
      'AFP 단독으로 HCC 확진 불가, 영상 기준이 우선',
      '저나트륨혈증: 희석성 (dilutional) — 수분 제한 우선',
    ],
    relatedGuidelines: ['cirrhosis', 'hbv', 'ugib'],
    relatedScores: ['child_pugh', 'meld', 'meld_na', 'fib4'],
    textbookReferences: ['Harrison 22판 Ch.321', 'Harrison 22판 Ch.322', 'Sabiston 21판 Ch.60'],
  },
];

// ---------------------------------------------------------------------------
// 2. Surgery (외과) — 3 cases
// ---------------------------------------------------------------------------

const SX_CASES: MockCase[] = [
  {
    id: 'sx-001',
    specialty: 'general_surgery',
    difficulty: 'student',
    titleKo: '우하복부 통증의 25세 남자',
    titleEn: '25M with right lower quadrant pain',
    isFictional: true,
    presentation: {
      chiefComplaint: '12시간 전 시작된 우하복부 통증',
      hpiKo: '25세 남자 환자가 12시간 전 심와부 통증으로 시작되어 점차 우하복부로 이동한 복통으로 내원하였다. 오심과 구토가 동반되었으며, 식욕부진이 있었다. 통증은 기침이나 움직임에 의해 악화되었다.',
      pastHistory: ['특이 과거력 없음'],
      medications: ['없음'],
      vitals: { bp: '130/80 mmHg', hr: '95 bpm', rr: '20회/분', temp: '38.2°C', spo2: '99%' },
      physicalExam: [
        'McBurney point 압통 (+)',
        'Rebound tenderness (+)',
        'Rovsing sign (+)',
        'Psoas sign (+)',
        '복부 근긴장 (guarding) 국소적',
        '장음 감소',
      ],
      labs: {
        'WBC': '14,200/uL (좌방이동)',
        'CRP': '8.5 mg/dL',
        'Hb': '14.8 g/dL',
        'Cr': '0.9 mg/dL',
      },
      imaging: [
        'Abdominal CT: 충수 직경 12mm, 주위 지방 침윤, 충수석 (appendicolith) 관찰',
      ],
    },
    expectedConsiderations: ['급성 충수돌기염', '충수 천공 가능성'],
    teachingPoints: [
      'Alvarado score로 충수돌기염 확률 평가',
      '전형적 통증 이동 패턴: 심와부 → 제주위 → 우하복부 (visceral → parietal)',
      'CT 진단 기준: 충수 직경 > 6mm, 주위 지방 침윤, 충수석',
      '복강경 충수절제술이 표준 수술 방법',
    ],
    relatedGuidelines: ['appendicitis'],
    relatedScores: ['alvarado'],
    textbookReferences: ['Sabiston 21판 Ch.42', 'Schwartz 11판 Ch.30'],
  },
  {
    id: 'sx-002',
    specialty: 'general_surgery',
    difficulty: 'intern',
    titleKo: '우상복부 통증과 발열의 48세 여자',
    titleEn: '48F with right upper quadrant pain and fever',
    isFictional: true,
    presentation: {
      chiefComplaint: '3일 전부터 악화되는 우상복부 통증과 발열',
      hpiKo: '48세 여자 환자가 3일 전 기름진 식사 후 시작된 우상복부 통증으로 내원하였다. 통증은 지속적이며 우측 견갑골로 방사되었다. 발열과 오한이 동반되었고, 오심과 구토가 3회 있었다.',
      pastHistory: ['비만 (BMI 32)', '담석증 (1년 전 진단, 수술 거부)'],
      medications: ['ursodeoxycholic acid 300mg bid'],
      vitals: { bp: '140/85 mmHg', hr: '100 bpm', rr: '22회/분', temp: '38.8°C', spo2: '98%' },
      physicalExam: [
        '우상복부 압통 (++)',
        'Murphy sign (+)',
        '반발 압통 (±)',
        '장음 감소',
        '경미한 황달',
      ],
      labs: {
        'WBC': '16,800/uL',
        'CRP': '15 mg/dL',
        'AST/ALT': '85/95 U/L',
        'ALP': '250 U/L',
        'GGT': '180 U/L',
        'Total bilirubin': '3.2 mg/dL',
        'Lipase': '정상',
      },
      imaging: [
        'Abdominal US: 담낭벽 비후 (5mm), 담석 다수, 담낭주위 체액, CBD 8mm로 경미한 확장',
      ],
    },
    expectedConsiderations: ['급성 담낭염', '총담관 결석 동반 가능', '담관염 (Charcot triad 일부 충족)'],
    teachingPoints: [
      'Tokyo Guidelines로 급성 담낭염 중증도 분류',
      'Murphy sign: 흡기 시 우상복부 촉진 — 통증으로 호흡 중단',
      'CBD 확장 + 간기능검사 이상: 총담관 결석 의심 → MRCP or EUS 고려',
      'Charcot triad: 발열 + 황달 + 우상복부 통증 (담관염 시사)',
      '초기: 금식 + IV 항생제 + 72시간 내 복강경 담낭절제술',
    ],
    relatedGuidelines: ['cholecystitis'],
    relatedScores: [],
    textbookReferences: ['Sabiston 21판 Ch.43', 'Schwartz 11판 Ch.34'],
  },
  {
    id: 'sx-003',
    specialty: 'general_surgery',
    difficulty: 'resident',
    titleKo: '복부 팽만과 구토가 지속되는 68세 남자',
    titleEn: '68M with abdominal distension and persistent vomiting',
    isFictional: true,
    presentation: {
      chiefComplaint: '2일간 지속되는 복부 팽만, 구토, 배변·배가스 정지',
      hpiKo: '68세 남자 환자가 2일 전부터 진행되는 복부 팽만과 담즙성 구토로 내원하였다. 배변과 가스 배출이 완전히 중단되었다. 10년 전 대장암으로 좌측 결장절제술을 시행 받은 과거력이 있다.',
      pastHistory: ['대장암 (10년 전 수술)', '고혈압', '당뇨'],
      medications: ['metformin 500mg bid', 'amlodipine 5mg qd'],
      vitals: { bp: '110/70 mmHg', hr: '105 bpm', rr: '24회/분', temp: '37.4°C', spo2: '97%' },
      physicalExam: [
        '복부: 현저한 팽만, 고장음 장음 (metallic sound)',
        '광범위한 수술 반흔',
        '미만성 압통, 반발 압통 (±)',
        '탈장 없음',
        '직장 수지검사: 빈 직장, 종괴 없음',
      ],
      labs: {
        'WBC': '11,000/uL',
        'Hb': '13.5 g/dL',
        'Na': '133 mEq/L',
        'K': '3.2 mEq/L',
        'Cl': '95 mEq/L',
        'BUN/Cr': '28/1.2 mg/dL',
        'Lactate': '1.8 mmol/L',
      },
      imaging: [
        'Abdominal X-ray: 다발성 공기-액체 층 (air-fluid level), 소장 확장',
        'CT: transition point in mid-ileum, 유착 밴드 의심, 장벽 조영증강 유지',
      ],
    },
    expectedConsiderations: ['유착성 소장폐색 (adhesive SBO)', '교액성 장폐색 가능성 감별 필요', '전해질 불균형 (저칼륨, 저나트륨)'],
    teachingPoints: [
      '소장폐색의 가장 흔한 원인: 수술 후 유착 (~60%)',
      'CT에서 transition point 확인이 핵심 — 원인 감별과 수술 여부 결정',
      '교액 징후: 장벽 조영증강 소실, 장간막 혼탁, lactate 상승, 복막자극 소견',
      '보존적 치료 (NGT 감압 + 수액) vs 수술: 48-72시간 경과 관찰 후 판단',
      '전해질 교정 (K+ 보충) 중요 — 저칼륨은 장운동 저하 악화',
    ],
    relatedGuidelines: ['sbo'],
    relatedScores: [],
    textbookReferences: ['Sabiston 21판 Ch.46', 'Schwartz 11판 Ch.29'],
  },
];

// ---------------------------------------------------------------------------
// 3. Pediatrics (소아과) — 3 cases
// ---------------------------------------------------------------------------

const PEDS_CASES: MockCase[] = [
  {
    id: 'peds-001',
    specialty: 'pediatrics',
    difficulty: 'student',
    titleKo: '고열과 발진의 4세 남아',
    titleEn: '4yo boy with high fever and rash',
    isFictional: true,
    presentation: {
      chiefComplaint: '5일간 지속되는 39°C 이상의 고열',
      hpiKo: '4세 남아가 5일간 지속되는 39°C 이상의 고열로 내원하였다. 양측 비화농성 결막충혈, 딸기혀, 경부 림프절 비대, 손발 부종과 발적이 동반되었다. 체간부에 다형성 발진이 관찰되었다.',
      pastHistory: ['특이 과거력 없음'],
      medications: ['acetaminophen prn'],
      vitals: { bp: '90/55 mmHg', hr: '140 bpm', rr: '30회/분', temp: '39.5°C', spo2: '98%' },
      physicalExam: [
        '양측 결막충혈 (비화농성)',
        '구순 발적, 균열, 딸기혀',
        '우측 경부 림프절 1.8cm',
        '체간부 다형성 발진',
        '양측 손발 부종, 발적',
        '심잡음 없음',
        'BCG 접종 부위 발적',
      ],
      labs: {
        'WBC': '16,000/uL',
        'Hb': '11.2 g/dL',
        'Platelet': '450,000/uL',
        'ESR': '65 mm/hr',
        'CRP': '12 mg/dL',
        'ALT': '55 U/L',
        'Albumin': '3.0 g/dL',
        'Pyuria': '무균성 농뇨',
      },
      imaging: [
        'Echocardiography: 좌측 관상동맥 경미한 확장 (z-score 2.2)',
      ],
    },
    expectedConsiderations: ['가와사키병 (5개 주요 기준 중 5개 충족)', '관상동맥 합병증 초기'],
    teachingPoints: [
      '가와사키병 진단: 5일 이상 발열 + 5개 주요 기준 중 4개 이상',
      '불완전 가와사키병: 기준 미달이어도 CRP/ESR 상승 + 보조 기준으로 진단 가능',
      'IVIG 2g/kg 단회 투여 + 고용량 aspirin → 관상동맥 합병증 예방',
      '관상동맥류 z-score >= 2.5: 중등도 이상 확장으로 분류',
      '치료 후에도 echo 추적 필수 (2주, 6-8주)',
    ],
    relatedGuidelines: ['kawasaki'],
    relatedScores: [],
    textbookReferences: ['Nelson 21판 Ch.190'],
  },
  {
    id: 'peds-002',
    specialty: 'pediatrics',
    difficulty: 'intern',
    titleKo: '빠른 호흡과 그렁거림의 8개월 영아',
    titleEn: '8mo infant with tachypnea and grunting',
    isFictional: true,
    presentation: {
      chiefComplaint: '2일간 기침과 콧물, 당일 호흡곤란 악화',
      hpiKo: '8개월 여아가 2일 전부터 기침과 맑은 콧물이 있었으며, 당일부터 호흡이 빨라지고 수유량이 평소의 절반으로 감소하여 내원하였다. 그렁거리는 소리(grunting)가 간헐적으로 들린다.',
      pastHistory: ['35주 조산 (NICU 10일 입원)', '예방접종 정상 진행'],
      medications: ['없음'],
      vitals: { bp: '75/45 mmHg', hr: '165 bpm', rr: '58회/분', temp: '38.1°C', spo2: '91% (room air)' },
      physicalExam: [
        '흡기 시 늑간 및 흉골하 함몰',
        '양폐 미만성 천명음 (wheezing)',
        '수포음 (crackles) 양폐하',
        '비익 확장 (nasal flaring)',
        '경미한 청색증 (구순)',
        '의식 명료하나 보챔',
      ],
      labs: {
        'WBC': '9,500/uL',
        'CRP': '1.5 mg/dL',
        'RSV Ag': '양성',
        'Blood gas (capillary)': 'pH 7.35, pCO2 42, HCO3 22',
      },
      imaging: [
        'Chest X-ray: 양폐 과팽창 (hyperinflation), 반점상 무기폐',
      ],
    },
    expectedConsiderations: ['RSV 세기관지염', '호흡부전 진행 가능성 (조산력)'],
    teachingPoints: [
      '세기관지염은 주로 2세 미만 영아에서 발생, RSV가 가장 흔한 원인',
      '치료: 지지요법이 핵심 (산소, 비강 흡인, 수분 공급)',
      '기관지확장제와 스테로이드: 세기관지염에서 근거 제한적',
      '조산 영아는 중증 진행 위험 높음 — 입원 관찰 권고',
      'SpO2 < 92% 지속: 산소 투여 필요, 악화 시 high-flow nasal cannula 고려',
    ],
    relatedGuidelines: ['bronchiolitis'],
    relatedScores: ['pews'],
    textbookReferences: ['Nelson 21판 Ch.418'],
  },
  {
    id: 'peds-003',
    specialty: 'pediatrics',
    difficulty: 'resident',
    titleKo: '생후 3일 신생아의 황달',
    titleEn: '3-day-old neonate with jaundice',
    isFictional: true,
    presentation: {
      chiefComplaint: '생후 3일째 전신 황달 진행',
      hpiKo: '생후 3일째 남아로, 정상 질식분만(38주, 3.2kg)으로 출생하였다. 생후 2일째부터 얼굴 황달이 관찰되기 시작하여 3일째에는 체간부까지 진행되었다. 수유는 모유수유 중이며, 1일 6회 수유하나 수유량이 충분하지 않은 느낌이다.',
      pastHistory: ['산모: O형 Rh(+), 산전 검사 정상', '환아: A형 Rh(+)'],
      medications: ['없음'],
      vitals: { bp: '-', hr: '148 bpm', rr: '42회/분', temp: '36.8°C', spo2: '98%' },
      physicalExam: [
        '전신 황달 (Kramer zone 3: 체간부까지)',
        '활력 양호, 울음 힘참',
        '간비장 비대 없음',
        '대변: 황색 (정상)',
        '소변: 진한 황색',
        '두혈종 (cephalhematoma) 우두정부 3cm',
      ],
      labs: {
        'Total bilirubin': '18.5 mg/dL',
        'Direct bilirubin': '0.8 mg/dL',
        'Reticulocyte': '6.5%',
        'Hb': '14.2 g/dL',
        'Direct Coombs': '양성',
        'Blood type': '산모 O(+), 환아 A(+)',
        'LDH': '450 U/L',
      },
    },
    expectedConsiderations: ['ABO 부적합에 의한 신생아 용혈성 황달', '두혈종에 의한 빌리루빈 추가 생산', '모유수유 관련 인자 (수유량 부족)'],
    teachingPoints: [
      '신생아 황달 nomogram (Bhutani): 시간별 빌리루빈 수준으로 위험도 평가',
      'ABO 부적합: 산모 O형 + 환아 A/B형 + Direct Coombs 양성',
      '광선치료 기준: 시간별 nomogram 기반 (이 환아: intensive phototherapy 적응)',
      '두혈종은 추가적 빌리루빈 생산원 — 흡수되면서 황달 악화 가능',
      '교환수혈 적응증: 광선치료 실패 또는 빌리루빈 25mg/dL 이상 급격 상승',
    ],
    relatedGuidelines: ['jaundice'],
    relatedScores: ['apgar'],
    textbookReferences: ['Nelson 21판 Ch.123', 'Nelson 21판 Ch.3'],
  },
];

// ---------------------------------------------------------------------------
// 4. OB/GYN (산부인과) — 3 cases
// ---------------------------------------------------------------------------

const OBGYN_CASES: MockCase[] = [
  {
    id: 'obgyn-001',
    specialty: 'obstetrics_gynecology',
    difficulty: 'student',
    titleKo: '임신 34주 두통과 시야장애의 32세 여자',
    titleEn: '32F at 34 weeks with headache and visual changes',
    isFictional: true,
    presentation: {
      chiefComplaint: '심한 두통과 시야 흐림, 상복부 통증',
      hpiKo: '32세 초산모(임신 34주)가 2시간 전부터 시작된 심한 두통, 시야 흐림, 우상복부 통증으로 내원하였다. 최근 산전 검진에서 혈압이 점차 상승 추세였으며, 하지 부종이 악화되었다.',
      pastHistory: ['초산', '특이 과거력 없음'],
      medications: ['prenatal vitamins'],
      vitals: { bp: '175/110 mmHg', hr: '95 bpm', rr: '20회/분', temp: '36.7°C', spo2: '98%' },
      physicalExam: [
        '안면 부종',
        '양측 하지 부종 3+',
        '심와부/우상복부 압통',
        '자궁 크기: 재태 주수에 적합',
        '태아 심음: 양호 (150bpm)',
        '심부건반사 항진 (3+), clonus 2회',
      ],
      labs: {
        'Hb': '13.8 g/dL',
        'Platelet': '95,000/uL',
        'AST/ALT': '280/310 U/L',
        'LDH': '650 U/L',
        'Cr': '1.3 mg/dL',
        'Uric acid': '7.5 mg/dL',
        'Urine protein/Cr ratio': '3.5',
        'Peripheral smear': '분열적혈구 (schistocyte) 관찰',
      },
    },
    expectedConsiderations: ['중증 전자간증', 'HELLP 증후군 (hemolysis, elevated liver enzymes, low platelets)', '자간증 임박 (두통, 시야장애, 과반사)'],
    teachingPoints: [
      'HELLP 증후군: 용혈 + 간효소 상승 + 혈소판 감소 — 전자간증의 중증 변형',
      'MgSO4: 자간증 예방의 표준 치료 (loading + maintenance)',
      '중증 전자간증 + 34주: 48시간 betamethasone 후 분만 고려',
      'Platelet < 100,000: 경막외마취 금기 고려',
      '혈압 조절: IV labetalol 또는 hydralazine 사용',
    ],
    relatedGuidelines: ['preeclampsia'],
    relatedScores: ['bishop_score'],
    textbookReferences: ['Williams 26판 Ch.40'],
  },
  {
    id: 'obgyn-002',
    specialty: 'obstetrics_gynecology',
    difficulty: 'intern',
    titleKo: '분만 후 대량 출혈의 30세 여자',
    titleEn: '30F with massive postpartum hemorrhage',
    isFictional: true,
    presentation: {
      chiefComplaint: '질식분만 직후 지속적인 질출혈',
      hpiKo: '30세 경산모(G3P2)가 정상 질식분만 후 30분이 경과하였으나 자궁 수축이 불량하고 지속적인 질출혈이 있다. 태반 만출 후에도 출혈이 계속되어 추정 실혈량이 1200mL에 달하였다. 분만 과정에서 옥시토신 유도분만을 시행하였으며, 2기가 2시간으로 지연되었다.',
      pastHistory: ['다산부 (G3P2)', '이전 산후출혈 경험 (첫째)'],
      medications: ['oxytocin 유도분만 중 사용'],
      vitals: { bp: '85/50 mmHg', hr: '125 bpm', rr: '24회/분', temp: '36.5°C', spo2: '95%' },
      physicalExam: [
        '창백',
        '자궁: 이완 상태 (boggy uterus), 제위 상방 촉지',
        '지속적 질출혈 (암적색)',
        '회음: 2도 열상 봉합 완료',
        '의식: 명료하나 어지러움 호소',
      ],
      labs: {
        'Hb': '7.2 g/dL (분만 전 11.5)',
        'Platelet': '110,000/uL',
        'PT/INR': '13.5초 / 1.2',
        'Fibrinogen': '180 mg/dL',
      },
    },
    expectedConsiderations: ['산후출혈 — 자궁이완증 (uterine atony)', '출혈성 쇼크 (class II-III)', '파종성 혈관내 응고 초기 가능성'],
    teachingPoints: [
      '4T: Tone (자궁이완, 70%), Trauma, Tissue (잔류태반), Thrombin (응고장애)',
      '초기 처치: 자궁마사지 + 옥시토신 증량 + methylergonovine + misoprostol',
      '수혈: Hb < 7 + 활동성 출혈 → pRBC 준비, 대량수혈 프로토콜 고려',
      'Bakri balloon, B-Lynch suture 등 2차 처치',
      '위험인자: 다산, 유도분만, 지연분만, 이전 PPH 경험',
    ],
    relatedGuidelines: ['pph'],
    relatedScores: [],
    textbookReferences: ['Williams 26판 Ch.41'],
  },
  {
    id: 'obgyn-003',
    specialty: 'obstetrics_gynecology',
    difficulty: 'resident',
    titleKo: '하복부 통증과 질출혈의 28세 여자',
    titleEn: '28F with lower abdominal pain and vaginal bleeding',
    isFictional: true,
    presentation: {
      chiefComplaint: '좌측 하복부 통증과 소량 질출혈',
      hpiKo: '28세 여자 환자가 당일 오전부터 갑자기 시작된 좌측 하복부 통증과 소량의 질출혈로 내원하였다. 마지막 생리 6주 전이며, 소변 임신 검사 양성이다. 자궁 내 장치(IUD)를 사용 중이었다.',
      pastHistory: ['골반염 (2년 전)', 'IUD 삽입 (1년 전)'],
      medications: ['IUD (levonorgestrel)'],
      vitals: { bp: '100/65 mmHg', hr: '105 bpm', rr: '20회/분', temp: '37.0°C', spo2: '99%' },
      physicalExam: [
        '좌하복부 압통 (++)',
        '반발 압통 (+)',
        '내진: 자궁 경부 거상통 (cervical motion tenderness)',
        '좌측 부속기 압통',
        'IUD 실 확인됨',
        'Douglas 와 충만감',
      ],
      labs: {
        'beta-hCG': '3,500 mIU/mL',
        'Hb': '10.8 g/dL',
        'WBC': '8,200/uL',
        'Progesterone': '5.2 ng/mL',
      },
      imaging: [
        '질초음파: 자궁 내 임신낭 없음, 좌측 부속기에 3cm 부속기 종괴 (ring sign), Douglas 와 소량 체액',
      ],
    },
    expectedConsiderations: ['좌측 난관 자궁외임신', '파열 시작 가능성 (복강 내 체액)', 'IUD 사용 중 자궁외임신 위험 증가'],
    teachingPoints: [
      'beta-hCG > 2000 + 자궁 내 임신낭 없음: 자궁외임신 강력히 의심',
      '혈역학 불안정 또는 파열 소견: 응급 복강경 수술 적응',
      '안정적 + beta-hCG < 5000 + 태아 심박 없음: methotrexate 치료 고려 가능',
      'IUD 자체가 자궁외임신 원인은 아님 — 자궁 내 임신을 더 효과적으로 방지하므로 상대적 비율 증가',
      '골반염 과거력은 자궁외임신의 주요 위험인자',
    ],
    relatedGuidelines: ['ectopic'],
    relatedScores: [],
    textbookReferences: ['Williams 26판 Ch.19'],
  },
];

// ---------------------------------------------------------------------------
// 5. Psychiatry (정신과) — 3 cases
// ---------------------------------------------------------------------------

const PSYCH_CASES: MockCase[] = [
  {
    id: 'psych-001',
    specialty: 'psychiatry',
    difficulty: 'student',
    titleKo: '우울감과 자살사고의 42세 여자',
    titleEn: '42F with depression and suicidal ideation',
    isFictional: true,
    presentation: {
      chiefComplaint: '3개월간 지속되는 우울감, 불면, 자살 생각',
      hpiKo: '42세 여자 환자가 3개월 전 이혼 후 점차 심해지는 우울감으로 정신건강의학과에 의뢰되었다. 불면, 식욕저하 (3개월간 5kg 감량), 집중력 저하, 흥미 상실을 호소하였다. "사는 게 의미 없다"는 생각이 반복되며, 구체적 방법은 없으나 죽고 싶다는 생각이 하루에도 여러 번 든다고 하였다.',
      pastHistory: ['우울증 (5년 전, 1회 에피소드, 약물 치료 6개월 후 관해)'],
      medications: ['zolpidem 10mg prn (자가 구매)'],
      vitals: { bp: '120/75 mmHg', hr: '72 bpm', rr: '16회/분', temp: '36.5°C', spo2: '99%' },
      physicalExam: [
        '정신상태검사 (MSE):',
        '외모: 단정하지 않은 복장, 무표정',
        '행동: 정신운동 지연, 눈맞춤 저하',
        '기분: "공허하고 힘들다"',
        '정동: 수축, 슬픈 표정',
        '사고내용: 자살사고 (+), 구체적 계획 (-), 시도력 (-)',
        '인지: 집중력 저하, 기억력 정상',
        '병식: 부분적',
      ],
      labs: {
        'TSH': '정상',
        'CBC': '정상',
        'Liver function': '정상',
      },
    },
    expectedConsiderations: ['주요우울장애 (재발)', '자살 위험 평가 필요', '불면증 동반 (수면제 남용 가능성)'],
    teachingPoints: [
      'PHQ-9 점수로 우울 심각도 정량화',
      'Columbia Suicide Severity Rating Scale (C-SSRS)로 자살 위험 체계적 평가',
      'SSRI (sertraline, escitalopram)가 1차 약물 치료',
      '자살사고 있으나 구체적 계획/시도력 없는 경우: 외래 치료 + 안전 계획 수립',
      '갑상선 기능 확인 필수 — 갑상선기능저하가 우울 증상 유발 가능',
    ],
    relatedGuidelines: ['mdd'],
    relatedScores: ['phq9', 'gad7', 'madrs'],
    textbookReferences: ['Stahl 6판 Ch.6', 'Stahl 6판 Ch.3'],
  },
  {
    id: 'psych-002',
    specialty: 'psychiatry',
    difficulty: 'intern',
    titleKo: '환청과 피해망상의 22세 남자',
    titleEn: '22M with auditory hallucinations and persecutory delusions',
    isFictional: true,
    presentation: {
      chiefComplaint: '6개월간 진행된 환청, 피해적 사고, 사회적 위축',
      hpiKo: '22세 남자 대학생이 6개월 전부터 "누군가 자신을 감시하고 있다"는 느낌이 들기 시작하였다. 3개월 전부터는 남자 목소리가 자신을 욕하고 명령하는 것이 들린다고 하였다. 학교를 중퇴하고 방에만 있으며, 가족과의 대화도 거부하고 있다. 가족이 환자를 데려왔다.',
      pastHistory: ['특이 과거력 없음', '약물 사용: 대마초 1년 전 수회 경험'],
      medications: ['없음'],
      vitals: { bp: '125/80 mmHg', hr: '85 bpm', rr: '18회/분', temp: '36.6°C', spo2: '99%' },
      physicalExam: [
        '정신상태검사 (MSE):',
        '외모: 위생 불량, 수척',
        '행동: 경계적, 면담자를 의심하는 태도',
        '기분: "별로" (무감동)',
        '정동: 편평 (flat affect)',
        '사고과정: 이완 (loosening of associations)',
        '사고내용: 피해망상 (+), 관계사고 (+)',
        '지각: 환청 (+, 명령형 환청 포함)',
        '인지: 지남력 유지, 집중력 저하',
        '병식: 없음',
      ],
      labs: {
        'Urine drug screen': '음성',
        'TSH': '정상',
        'Brain MRI': '정상',
      },
    },
    expectedConsiderations: ['조현병 (schizophrenia) — 발병 연령, 양성/음성 증상 6개월 이상', '물질유발 정신병적 장애 감별 (urine drug screen으로 배제)'],
    teachingPoints: [
      '조현병 진단: 양성 증상 (환각, 망상) + 음성 증상 (감정 둔마, 무의욕) 6개월 이상',
      'PANSS 점수로 증상 심각도 정량화',
      '비정형 항정신병약 (risperidone, olanzapine) 1차 치료',
      '명령형 환청: 자해/타해 위험 평가 필수',
      '대마초 사용력: 정신병 취약군에서 발병 촉발 가능',
    ],
    relatedGuidelines: ['schizophrenia'],
    relatedScores: ['panss'],
    textbookReferences: ['Stahl 6판 Ch.5', 'Stahl 6판 Ch.4'],
  },
  {
    id: 'psych-003',
    specialty: 'psychiatry',
    difficulty: 'resident',
    titleKo: '과도한 음주와 손떨림의 50세 남자',
    titleEn: '50M with excessive drinking and hand tremor',
    isFictional: true,
    presentation: {
      chiefComplaint: '입원 2일째 손떨림, 발한, 초조',
      hpiKo: '50세 남자 환자가 간경변 평가를 위해 내과 입원 중, 입원 2일째부터 양손 떨림, 발한, 초조가 시작되었다. 평소 소주 2병/일을 20년간 음주해 왔으며, 입원 후 금주 상태이다. 밤에 벌레가 기어다니는 것 같다며 불안해하기 시작하였다.',
      pastHistory: ['알코올 사용 장애 (20년)', '알코올성 간경변', '이전 알코올 금단 경험 1회'],
      medications: ['spironolactone 50mg qd', 'lactulose 30mL tid'],
      vitals: { bp: '155/100 mmHg', hr: '115 bpm', rr: '22회/분', temp: '38.0°C', spo2: '97%' },
      physicalExam: [
        '발한 (++)',
        '양손 조대 진전 (coarse tremor)',
        '초조 (agitation)',
        '지남력: 시간 지남력 장애 (날짜 모름)',
        '시각 환각: "벽에 벌레가 있다"',
        '자율신경 항진: 빈맥, 고혈압, 발한',
        '간 촉지 불가, 비장 경미하게 촉지',
      ],
      labs: {
        'AST/ALT': '180/65 U/L',
        'GGT': '450 U/L',
        'MCV': '105 fL',
        'Mg': '1.4 mg/dL (정상 1.8-2.4)',
        'Glucose': '95 mg/dL',
        'Ammonia': '55 umol/L',
      },
    },
    expectedConsiderations: ['알코올 금단 증후군 (초기 섬망 tremens 의심)', '자율신경 항진 동반', '간성뇌증 감별 필요 (암모니아 경미한 상승)'],
    teachingPoints: [
      'CIWA-Ar 프로토콜로 금단 심각도 평가 및 benzodiazepine 용량 결정',
      'Delirium tremens: 금주 후 48-96시간, 사망률 5-15% (치료 없이)',
      'Lorazepam 선호 (간경변 환자: 간대사 영향 적음)',
      'Thiamine (B1) 보충 필수 — Wernicke 뇌병증 예방',
      'Mg 저하 시 보충: 금단 발작 역치 낮춤',
      '간성뇌증 vs 알코올 금단: 동시 존재 가능, 각각 치료',
    ],
    relatedGuidelines: ['sud'],
    relatedScores: ['ciwa', 'audit', 'cows'],
    textbookReferences: ['Stahl 6판 Ch.12'],
  },
];

// ---------------------------------------------------------------------------
// 6. Emergency (응급의학) — 3 cases
// ---------------------------------------------------------------------------

const ER_CASES: MockCase[] = [
  {
    id: 'er-001',
    specialty: 'emergency',
    difficulty: 'student',
    titleKo: '호흡곤란과 흉통의 35세 여자',
    titleEn: '35F with dyspnea and pleuritic chest pain',
    isFictional: true,
    presentation: {
      chiefComplaint: '갑자기 시작된 호흡곤란과 흡기 시 악화되는 흉통',
      hpiKo: '35세 여자 환자가 당일 아침 갑자기 시작된 호흡곤란과 흡기 시 악화되는 우측 흉통으로 내원하였다. 2주 전 해외여행 중 장시간(12시간) 비행을 하였다. 경구피임약을 3년간 복용 중이다.',
      pastHistory: ['경구피임약 복용 (3년)'],
      medications: ['경구피임약 (ethinylestradiol/levonorgestrel)'],
      vitals: { bp: '118/75 mmHg', hr: '110 bpm', rr: '26회/분', temp: '37.2°C', spo2: '92%' },
      physicalExam: [
        '호흡곤란 (+)',
        '우측 폐야 호흡음 감소',
        '심음: 빈맥, 정상 심음',
        '우측 하지: 비복근 압통, 경미한 부종',
        'Homans sign (+)',
      ],
      labs: {
        'D-dimer': '4,500 ng/mL (정상 <500)',
        'ABG': 'pH 7.47, pCO2 28, pO2 68',
        'Troponin I': '0.12 ng/mL (경미한 상승)',
        'BNP': '250 pg/mL',
      },
      imaging: [
        'CT pulmonary angiography: 우폐동맥 분지에 다발성 충만 결손 (filling defect)',
        'RV/LV ratio: 1.2 (우심실 확장)',
        'Chest X-ray: 우폐야 국소 무기폐',
      ],
    },
    expectedConsiderations: ['급성 폐색전증 (PE)', '동반 심우측실 기능 부전 (submassive PE)', '하지 심부정맥혈전증 (DVT)'],
    teachingPoints: [
      'Wells PE score로 사전 확률 평가 → D-dimer 또는 CTPA 결정',
      '위험인자: OCP + 장거리 비행 + 고정 (Virchow 삼주)',
      'RV/LV ratio > 1.0: submassive PE — 항응고 + 면밀 모니터 (혈전용해 검토)',
      '초기 항응고: heparin bolus + drip 또는 LMWH',
      'Massive PE (혈역학 불안정): systemic thrombolysis 적응',
    ],
    relatedGuidelines: ['pe', 'dvt', 'anticoagulation'],
    relatedScores: ['wells_pe', 'wells_dvt'],
    textbookReferences: ['Harrison 22판 Ch.279', 'Tintinalli 9판 Ch.55'],
  },
  {
    id: 'er-002',
    specialty: 'emergency',
    difficulty: 'intern',
    titleKo: '두통과 편측마비의 65세 남자',
    titleEn: '65M with headache and hemiparesis',
    isFictional: true,
    presentation: {
      chiefComplaint: '1시간 전 갑자기 시작된 좌측 편마비와 구음장애',
      hpiKo: '65세 남자 환자가 식사 중 갑자기 수저를 떨어뜨리고 말이 어눌해지면서 좌측 팔다리에 힘이 없어져 119로 내원하였다. 증상 발생 시점이 명확히 1시간 전이다. 심방세동으로 warfarin을 복용 중이었으나 최근 자의로 중단하였다.',
      pastHistory: ['심방세동 (5년)', '고혈압', '당뇨'],
      medications: ['warfarin (최근 2주 자의중단)', 'metformin 1000mg bid', 'amlodipine 10mg qd'],
      vitals: { bp: '180/105 mmHg', hr: '95 bpm (irregular)', rr: '18회/분', temp: '36.7°C', spo2: '97%' },
      physicalExam: [
        '의식: 명료하나 어눌한 발음',
        '좌측 중심성 안면마비',
        '좌측 상하지 근력: 2/5',
        '좌측 Babinski sign (+)',
        '구음장애 (dysarthria)',
        '우측 주시편향 (gaze deviation)',
        'NIHSS: 14점',
      ],
      labs: {
        'Glucose': '180 mg/dL',
        'PT/INR': '1.1 (subtherapeutic)',
        'Cr': '1.0 mg/dL',
        'Platelet': '220,000/uL',
      },
      imaging: [
        'Brain CT (non-contrast): 출혈 없음',
        'CT angiography: 우측 MCA M1 분절 폐색',
      ],
    },
    expectedConsiderations: ['급성 허혈성 뇌졸중 (우측 MCA territory)', '심방세동에 의한 심인성 색전', 'IV tPA 적응증 평가 (onset 1시간)'],
    teachingPoints: [
      'Golden hour: 증상 발생 4.5시간 이내 IV alteplase 투여 가능',
      'NIHSS 점수로 뇌졸중 중증도 정량화 (14점 = 중등도-중증)',
      'Large vessel occlusion (M1): mechanical thrombectomy 적응 (24시간까지)',
      'Warfarin 자의 중단: AF 환자 뇌졸중의 주요 원인',
      '혈압 관리: tPA 전 185/110 이하로 조절',
    ],
    relatedGuidelines: ['stroke'],
    relatedScores: ['nihss', 'chads2_vasc', 'abcd2', 'modified_rankin'],
    textbookReferences: ['Harrison 22판 Ch.421', 'Tintinalli 9판 Ch.168'],
  },
  {
    id: 'er-003',
    specialty: 'emergency',
    difficulty: 'resident',
    titleKo: '약물 과량복용 의심의 19세 여자',
    titleEn: '19F with suspected drug overdose',
    isFictional: true,
    presentation: {
      chiefComplaint: '의식저하 상태로 자택에서 발견 (빈 약통 옆)',
      hpiKo: '19세 여자 환자가 자택에서 의식이 저하된 상태로 발견되어 119로 내원하였다. 환자 옆에 빈 acetaminophen 병 (50정 들이)과 음주 흔적이 있었다. 마지막으로 정상으로 확인된 시점은 약 5시간 전이다. 최근 우울증 치료를 받고 있었다.',
      pastHistory: ['우울장애 (6개월)', '자해 시도력 1회 (손목 자상, 1년 전)'],
      medications: ['escitalopram 10mg qd'],
      vitals: { bp: '105/65 mmHg', hr: '100 bpm', rr: '20회/분', temp: '36.3°C', spo2: '98%' },
      physicalExam: [
        'GCS 11 (E3V3M5)',
        '동공: 양측 정상 크기, 대광반사 정상',
        '구토 흔적 (+)',
        '복부: 우상복부 경미한 압통',
        '손목: 과거 자상 반흔',
        '피부: 정상 색, 발한 없음',
      ],
      labs: {
        'Acetaminophen level': '180 mcg/mL (4시간 추정)',
        'AST/ALT': '45/40 U/L (아직 정상)',
        'PT/INR': '1.0',
        'Cr': '0.7 mg/dL',
        'Ethanol': '150 mg/dL',
        'Glucose': '85 mg/dL',
        'ABG': 'pH 7.38, pCO2 38, pO2 95',
        'Lactate': '1.5 mmol/L',
      },
    },
    expectedConsiderations: ['Acetaminophen 급성 과량복용', '알코올 동시 섭취', '자살 시도 — 정신과 평가 필요'],
    teachingPoints: [
      'Rumack-Matthew nomogram: 4시간 후 APAP 150mcg/mL 이상 = 치료 필요선',
      'N-acetylcysteine (NAC): 8시간 이내 시작이 가장 효과적, 72시간까지도 효과 있음',
      'APAP 독성: 간 손상은 24-72시간 후 나타남 (ALT 정상이어도 안심 불가)',
      '알코올 동시 섭취: 급성으로는 보호적 (CYP2E1 경쟁), 만성 알코올은 독성 증가',
      '의식 회복 후 정신건강의학과 자문 + 안전 평가 필수',
    ],
    relatedGuidelines: ['toxicology'],
    relatedScores: ['gcs'],
    textbookReferences: ['Tintinalli 9판 Ch.198'],
  },
];

// ---------------------------------------------------------------------------
// 7. Neurology (신경과) — 3 cases
// ---------------------------------------------------------------------------

const NEURO_CASES: MockCase[] = [
  {
    id: 'neuro-001',
    specialty: 'neurology',
    difficulty: 'student',
    titleKo: '반복되는 두통과 오심의 28세 여자',
    titleEn: '28F with recurrent headache and nausea',
    isFictional: true,
    presentation: {
      chiefComplaint: '3년간 반복되는 편측 박동성 두통',
      hpiKo: '28세 여자 환자가 3년간 월 4-5회 반복되는 편측 박동성 두통으로 내원하였다. 두통은 주로 우측에 나타나며, 빛과 소리에 예민해지고 오심과 구토가 동반된다. 두통 전 15분 정도 지그재그 형태의 시각 증상(섬광 암점)이 나타난다. 일상 활동에 지장이 크다.',
      pastHistory: ['월경 전후 두통 악화 패턴'],
      medications: ['ibuprofen 400mg prn (효과 불충분)'],
      vitals: { bp: '115/72 mmHg', hr: '75 bpm', rr: '16회/분', temp: '36.5°C', spo2: '99%' },
      physicalExam: [
        '신경학적 검사: 정상',
        '안저 검사: 유두부종 없음',
        '경부 강직 없음',
        '두통 간헐기: 전혀 이상 없음',
      ],
    },
    expectedConsiderations: ['전조 동반 편두통 (migraine with aura)', '예방 치료 필요성 평가 (월 4회 이상)'],
    teachingPoints: [
      '편두통 진단: ICHD-3 기준 — 4-72시간, 편측, 박동, 중등도 이상, 활동 악화',
      '전조: 가역적 시각/감각/언어 증상, 5-60분 지속',
      '월 4일 이상 두통: 예방 치료 적응 (topiramate, propranolol, amitriptyline)',
      '전조 동반 편두통 + 에스트로겐 피임약: 뇌졸중 위험 증가 — 비에스트로겐 피임 권고',
      '급성기: triptan (sumatriptan)이 NSAID보다 효과적',
    ],
    relatedGuidelines: ['headache'],
    relatedScores: [],
    textbookReferences: ['Harrison 22판 Ch.422 (관련 내용)', 'Adams 12판 Ch.10'],
  },
  {
    id: 'neuro-002',
    specialty: 'neurology',
    difficulty: 'intern',
    titleKo: '발작 후 의식 회복 지연의 45세 남자',
    titleEn: '45M with seizure and prolonged postictal state',
    isFictional: true,
    presentation: {
      chiefComplaint: '직장에서 갑자기 쓰러져 전신 경련',
      hpiKo: '45세 남자 환자가 직장에서 갑자기 의식을 잃고 전신 강직-간대 경련을 보여 119로 내원하였다. 동료에 따르면 경련은 약 3분간 지속되었으며, 현재 내원 30분이 경과했으나 아직 혼돈 상태이다. 이전 경련 과거력은 없다.',
      pastHistory: ['음주: 소주 반병/일 (10년)', '두부외상 (교통사고, 5년 전, 보존적 치료)'],
      medications: ['없음'],
      vitals: { bp: '155/95 mmHg', hr: '105 bpm', rr: '22회/분', temp: '37.8°C', spo2: '95%' },
      physicalExam: [
        'GCS 12 (E3V4M5), 혼돈 상태',
        '설측 교상 (tongue bite) — 좌측',
        '요실금 (+)',
        '동공: 양측 동공 대칭, 대광반사 정상',
        '사지: 자발적 움직임 대칭, 국소 결손 없음',
        '경부 강직 없음',
        '항후유증 (Todd paralysis) 없음',
      ],
      labs: {
        'Glucose': '135 mg/dL',
        'Na': '128 mEq/L',
        'K': '4.8 mEq/L',
        'Ca': '8.5 mg/dL',
        'Mg': '1.5 mg/dL',
        'CK': '1,200 U/L',
        'Prolactin': '상승',
        'Ethanol': '음성',
      },
      imaging: [
        'Brain CT: 우측 전두엽 뇌연화 (old contusion, 5년 전 외상 관련)',
      ],
    },
    expectedConsiderations: ['새로 발생한 발작 — 뇌연화에 의한 증후성 간질 가능성', '저나트륨혈증의 기여 (128 mEq/L)', '알코올 관련 발작 감별'],
    teachingPoints: [
      '성인 첫 발작: 구조적 병변 + 대사 이상 모두 평가 필요',
      'Brain MRI + EEG: 첫 발작 후 필수 검사',
      'Na 128: 경련 역치를 낮추는 기여 인자 — 천천히 교정 (ODS 예방)',
      '뇌연화 = 간질 발생 위험 높은 구조적 병변 → 항경련제 시작 고려',
      'CK 상승: 근육 경련에 의한 횡문근융해 — 충분한 수액 공급',
    ],
    relatedGuidelines: ['epilepsy'],
    relatedScores: ['gcs'],
    textbookReferences: ['Harrison 22판 Ch.418'],
  },
  {
    id: 'neuro-003',
    specialty: 'neurology',
    difficulty: 'resident',
    titleKo: '갑작스러운 심한 두통의 52세 여자',
    titleEn: '52F with sudden severe headache ("thunderclap")',
    isFictional: true,
    presentation: {
      chiefComplaint: '"인생에서 가장 심한 두통"이 갑자기 시작',
      hpiKo: '52세 여자 환자가 화장실에서 힘을 주던 중 갑자기 "벼락 치는 듯한" 극심한 두통이 발생하여 내원하였다. 두통은 후두부에서 시작되어 전체로 퍼졌으며, 오심과 구토가 동반되었다. 1회 의식 소실 에피소드가 있었다.',
      pastHistory: ['고혈압 (미치료)', '흡연 20갑년', '가족력: 어머니 뇌동맥류 파열 (60세)'],
      medications: ['없음'],
      vitals: { bp: '190/110 mmHg', hr: '65 bpm (서맥)', rr: '18회/분', temp: '37.5°C', spo2: '97%' },
      physicalExam: [
        'GCS 14 (E4V4M6)',
        '심한 두통으로 신음',
        '경부 강직 (nuchal rigidity) (+)',
        'Kernig sign (+)',
        '동공: 양측 정상',
        '국소 신경학적 결손: 없음',
        '안저: 양측 유두주위 출혈 의심 소견',
      ],
      labs: {
        'WBC': '12,000/uL',
        'Glucose': '150 mg/dL',
        'Na': '136 mEq/L',
        'PT/INR': '1.0',
        'Troponin': '정상',
      },
      imaging: [
        'Brain CT: 양측 실비우스열 및 기저조 고밀도 (Fisher grade 3)',
        'CT angiography: 전교통동맥 (ACoA) 6mm 동맥류',
      ],
    },
    expectedConsiderations: ['동맥류성 지주막하출혈 (aneurysmal SAH)', 'Hunt-Hess grade II (두통, 경부강직, 의식저하 없음)', '재출혈 및 혈관연축 위험'],
    teachingPoints: [
      'Thunderclap headache: SAH 완전 배제 전까지 SAH로 간주',
      'CT 민감도: 12시간 이내 ~98%, 그 이후 감소 → LP 고려',
      'Hunt-Hess + Fisher grade: 예후 및 치료 방침 결정',
      '72시간 이내 동맥류 치료 (coiling vs clipping): 재출혈 예방',
      'Nimodipine: 혈관연축 예방의 유일한 근거 기반 약물',
      '합병증: 재출혈, 혈관연축 (4-14일), 수두증, 저나트륨',
    ],
    relatedGuidelines: ['stroke'],
    relatedScores: ['hunt_hess', 'fisher_grade', 'gcs'],
    textbookReferences: ['Harrison 22판 Ch.422', 'Adams 12판 Ch.34'],
  },
];

// ---------------------------------------------------------------------------
// 8. Orthopedics (정형외과) — 3 cases
// ---------------------------------------------------------------------------

const ORTHO_CASES: MockCase[] = [
  {
    id: 'ortho-001',
    specialty: 'orthopedics',
    difficulty: 'student',
    titleKo: '낙상 후 고관절 통증의 78세 여자',
    titleEn: '78F with hip pain after fall',
    isFictional: true,
    presentation: {
      chiefComplaint: '집에서 넘어진 후 우측 고관절 통증으로 보행 불가',
      hpiKo: '78세 여자 환자가 화장실에서 미끄러져 넘어진 후 우측 고관절 통증이 발생하여 보행이 불가능한 상태로 내원하였다. 두부 외상은 없으며, 다른 부위 통증은 없다.',
      pastHistory: ['골다공증 (DEXA T-score -3.2)', '고혈압', '독거'],
      medications: ['alendronate 70mg weekly', 'calcium/vit D', 'amlodipine 5mg qd'],
      vitals: { bp: '145/85 mmHg', hr: '90 bpm', rr: '18회/분', temp: '36.5°C', spo2: '97%' },
      physicalExam: [
        '우측 하지 외회전 및 단축 (external rotation, shortening)',
        '우측 서혜부 압통 (++)',
        '수동적 고관절 운동 시 심한 통증',
        '원위부 맥박 (dorsalis pedis, posterior tibial) 정상',
        '감각 및 운동 보존',
      ],
      labs: {
        'Hb': '11.5 g/dL',
        'Cr': '0.9 mg/dL',
        'PT/INR': '1.0',
        'Albumin': '3.2 g/dL',
      },
      imaging: [
        'X-ray: 우측 대퇴경부 골절 (Garden type III, 전위형)',
      ],
    },
    expectedConsiderations: ['우측 대퇴경부 골절 (전위형)', '골다공증성 골절', '수술적 치료 필요 (인공관절 치환술 vs 내고정)'],
    teachingPoints: [
      'Garden 분류: I-II (비전위) = 내고정, III-IV (전위) = 고령자에서 인공관절 치환술 선호',
      '48시간 이내 수술: 사망률 및 합병증 감소',
      'DVT 예방: 수술 전후 LMWH 또는 기계적 예방',
      '골다공증 치료: 골절 후 이차 예방 필수 (bisphosphonate 재평가)',
      '독거 고령 환자: 재활 계획 + 낙상 재발 방지 교육',
    ],
    relatedGuidelines: ['fracture', 'dvt_ppx', 'osteoporosis'],
    relatedScores: ['asa_class', 'rcri', 'caprini'],
    textbookReferences: ['Rockwood 9판 Ch.49'],
  },
  {
    id: 'ortho-002',
    specialty: 'orthopedics',
    difficulty: 'intern',
    titleKo: '교통사고 후 하퇴부 심한 통증과 부종의 30세 남자',
    titleEn: '30M with severe leg pain and swelling after MVC',
    isFictional: true,
    presentation: {
      chiefComplaint: '교통사고 후 우측 하퇴부 통증과 급속한 부종',
      hpiKo: '30세 남자 환자가 오토바이 사고 후 우측 하퇴부 극심한 통증으로 내원하였다. 수상 3시간이 경과하였으며, 부종이 급격히 진행되고 통증이 진통제에 반응하지 않는다. 수동적 족지 신전 시 극심한 통증을 호소하였다.',
      pastHistory: ['특이 과거력 없음'],
      medications: ['없음'],
      vitals: { bp: '135/85 mmHg', hr: '105 bpm', rr: '20회/분', temp: '36.8°C', spo2: '98%' },
      physicalExam: [
        '우측 하퇴부: 심한 부종, 긴장감 (tense)',
        '수동적 족지 신전 시 극심한 통증 (pain on passive stretch)',
        '전외측 구획 촉진 시 단단하고 압통 극심',
        '발등 감각: 제1-2 족지간 감각 저하',
        '족배동맥: 촉지 가능 (약함)',
        '6P 중: Pain (++), Pressure (++), Pain on stretch (++)',
      ],
      labs: {
        'CK': '5,800 U/L',
        'Myoglobin': '상승',
        'Cr': '1.0 mg/dL',
        'K': '4.5 mEq/L',
        'Lactate': '2.5 mmol/L',
      },
      imaging: [
        'X-ray: 우측 경골 간부 비전위 골절',
        '구획 내 압력 측정: 전외측 구획 45mmHg (이완기 혈압과의 차이 <30mmHg)',
      ],
    },
    expectedConsiderations: ['우측 하퇴 전외측 구획 증후군 (compartment syndrome)', '경골 골절 동반', '응급 근막절개술 적응'],
    teachingPoints: [
      '구획증후군은 정형외과 응급 — 6시간 이내 근막절개 필수 (허혈성 괴사 예방)',
      '진단: 임상 소견이 핵심 (5P: Pain, Pressure, Paresthesia, Paralysis, Pulselessness)',
      '맥박이 있어도 구획증후군 배제 불가 — 동맥 압력보다 낮은 구획 내 압력에서 발생',
      'Delta pressure (이완기 BP - 구획압) < 30mmHg: 수술 적응',
      '횡문근융해: CK 모니터링 + 적극적 수액 공급 (급성 신손상 예방)',
    ],
    relatedGuidelines: ['compartment', 'fracture'],
    relatedScores: [],
    textbookReferences: ['Rockwood 9판 Ch.12', 'Tintinalli 9판 Ch.282'],
  },
  {
    id: 'ortho-003',
    specialty: 'orthopedics',
    difficulty: 'resident',
    titleKo: '무릎 통증과 잠김 현상의 25세 남자 (스포츠 부상)',
    titleEn: '25M with knee pain and locking after sports injury',
    isFictional: true,
    presentation: {
      chiefComplaint: '축구 중 비접촉 부상 후 우측 무릎 부종과 불안정성',
      hpiKo: '25세 남자 환자가 축구 경기 중 방향 전환 시 우측 무릎에 "뚝" 하는 소리와 함께 통증이 발생하였다. 직접 접촉 없이 발생하였으며, 이후 무릎이 심하게 부어오르고, 완전 신전이 불가하며, 보행 시 무릎이 "빠지는" 느낌(giving way)이 있다.',
      pastHistory: ['특이 과거력 없음', '주 3회 축구'],
      medications: ['없음'],
      vitals: { bp: '128/78 mmHg', hr: '80 bpm', rr: '16회/분', temp: '36.5°C', spo2: '99%' },
      physicalExam: [
        '우측 무릎: 중등도 관절삼출 (effusion)',
        'Lachman test: 양성 (soft endpoint)',
        'Anterior drawer test: 양성',
        'Pivot shift test: 양성 (환자 통증으로 제한적)',
        'McMurray test: 양성 (내측, click 동반)',
        'Valgus/varus stress: 안정적',
        'ROM: 신전 -10° (완전 신전 불가), 굴곡 100°',
      ],
      labs: {
        '관절 흡인': '혈성 관절액 (hemarthrosis) 30mL, 지방구 (+)',
      },
      imaging: [
        'X-ray: 골절 없음, 관절삼출',
        'MRI: 전방십자인대 (ACL) 완전 파열, 내측 반월상연골 후각부 파열 (bucket handle tear)',
      ],
    },
    expectedConsiderations: ['전방십자인대 (ACL) 완전 파열', '내측 반월상연골 파열 (bucket handle tear)', '수술적 치료 (ACL 재건술 + 반월상연골 봉합)'],
    teachingPoints: [
      'ACL 손상 기전: 비접촉 감속/방향전환이 가장 흔함 (pop sound 전형적)',
      'Unhappy triad (O\'Donoghue): ACL + MCL + 내측 반월상연골 (이 환자는 MCL 보존)',
      'Hemarthrosis + 지방구: 관절 내 골절 또는 인대 파열 시사',
      'Bucket handle tear: 기계적 잠김(locking)의 원인 — 봉합 가능 시 봉합 선호',
      '활동적 젊은 환자: ACL 재건술 적응, 관절경 하 반월상연골 동시 처리',
      '재활: 수술 후 6-9개월 스포츠 복귀 프로그램',
    ],
    relatedGuidelines: ['acl'],
    relatedScores: ['ottawa_knee'],
    textbookReferences: ['Rockwood 9판 Ch.35'],
  },
];

// ---------------------------------------------------------------------------
// 9. Family Medicine (가정의학) — 3 cases
// ---------------------------------------------------------------------------

const FM_CASES: MockCase[] = [
  {
    id: 'fm-001',
    specialty: 'family_medicine',
    difficulty: 'student',
    titleKo: '건강검진 이상소견의 52세 남자',
    titleEn: '52M with abnormal health screening results',
    isFictional: true,
    presentation: {
      chiefComplaint: '국가건강검진에서 고혈압, 고혈당, 이상지질혈증 발견',
      hpiKo: '52세 남자 사무직 직장인이 국가건강검진에서 혈압 155/95mmHg, 공복혈당 145mg/dL, 총콜레스테롤 280mg/dL이 발견되어 내원하였다. 특별한 증상은 없으며, 직장 건강검진을 매년 받고 있으나 이상소견에 대한 추적은 하지 않았다.',
      pastHistory: ['비만 (BMI 28.5)', '흡연 15갑년', '음주: 맥주 2캔/일'],
      medications: ['없음'],
      vitals: { bp: '152/92 mmHg', hr: '78 bpm', rr: '16회/분', temp: '36.5°C', spo2: '99%' },
      physicalExam: [
        '복부 비만 (허리둘레 95cm)',
        '심음: 정상',
        '폐: 정상',
        '안저: Keith-Wagener grade I',
        '족배동맥: 정상',
        '심부건반사: 정상',
      ],
      labs: {
        'FBS': '148 mg/dL',
        'HbA1c': '7.2%',
        'Total cholesterol': '280 mg/dL',
        'LDL': '185 mg/dL',
        'HDL': '38 mg/dL',
        'TG': '285 mg/dL',
        'Cr': '0.9 mg/dL',
        'eGFR': '92 mL/min',
        'AST/ALT': '42/55 U/L',
        'Urine albumin/Cr ratio': '45 mg/g',
      },
    },
    expectedConsiderations: ['대사증후군 (고혈압 + 당뇨 + 이상지질혈증 + 복부비만)', '제2형 당뇨병 (HbA1c 7.2%)', '지방간 가능성 (ALT 상승 + 비만)'],
    teachingPoints: [
      'ASCVD 10-year risk 계산: 생활습관 + 약물 치료 방침 결정',
      'HbA1c 7.0-7.5%: 생활습관 교정 + metformin 1차 약물 시작',
      '고혈압: 가정혈압 모니터링 확인 후 약물 시작 (ABPM 가능)',
      'LDL 185 + 당뇨 동반: 고강도 statin 적응',
      '금연 + 절주 + 운동 + 식이: 비약물 치료가 기반',
      '미세알부민뇨 (UACR 30-300): 신장 합병증 초기 — ARB/ACEi 고려',
    ],
    relatedGuidelines: ['htn', 'dm', 'lipid', 'screening'],
    relatedScores: ['ascvd_risk', 'framingham', 'bmi', 'egfr_ckd_epi'],
    textbookReferences: ['Harrison 22판 Ch.271', 'Harrison 22판 Ch.396', 'Harrison 22판 Ch.403'],
  },
  {
    id: 'fm-002',
    specialty: 'family_medicine',
    difficulty: 'intern',
    titleKo: '만성 피로와 체중 증가의 38세 여자',
    titleEn: '38F with chronic fatigue and weight gain',
    isFictional: true,
    presentation: {
      chiefComplaint: '6개월간 진행되는 피로감, 5kg 체중 증가, 추위를 잘 탐',
      hpiKo: '38세 여자 환자가 6개월 전부터 점차 심해지는 피로감, 의욕 저하, 추위에 대한 과민성, 5kg 체중 증가로 내원하였다. 변비가 심해졌고, 피부가 건조해졌으며, 월경량이 증가하였다. 일상 생활에 지장을 느끼고 있다.',
      pastHistory: ['특이 과거력 없음', '가족력: 어머니 갑상선 질환'],
      medications: ['없음'],
      vitals: { bp: '118/78 mmHg', hr: '58 bpm', rr: '14회/분', temp: '36.0°C', spo2: '99%' },
      physicalExam: [
        '피부 건조, 거칠음',
        '비함요 부종 (non-pitting edema) — 전경골부, 안면',
        '갑상선 촉진: 미만성 비대, 단단한 질감, 결절 없음',
        '심부건반사: 이완기 지연 (delayed relaxation)',
        '서맥 (58bpm)',
        '체중: 68kg (6개월 전 63kg), BMI 25.5',
      ],
      labs: {
        'TSH': '35 mIU/L (정상 0.4-4.0)',
        'Free T4': '0.4 ng/dL (정상 0.8-1.8)',
        'Anti-TPO Ab': '450 IU/mL (양성)',
        'Cholesterol': '250 mg/dL',
        'LDL': '165 mg/dL',
        'Hb': '11.2 g/dL',
        'MCV': '95 fL',
      },
    },
    expectedConsiderations: ['하시모토 갑상선염에 의한 갑상선기능저하증', '이차성 이상지질혈증 (갑상선기능저하에 의한)', '경도 빈혈 (갑상선기능저하 관련)'],
    teachingPoints: [
      'TSH 상승 + Free T4 저하: 일차성 갑상선기능저하증 확진',
      'Anti-TPO 항체 양성: 하시모토 갑상선염 시사',
      'Levothyroxine 시작: 1.6 mcg/kg/day, 6-8주 후 TSH 재검',
      '이상지질혈증: 갑상선 기능 정상화 후 재평가 (갑상선 치료만으로 호전 가능)',
      '심부건반사 이완기 지연: 갑상선기능저하의 특징적 이학적 소견',
    ],
    relatedGuidelines: ['thyroid', 'lipid'],
    relatedScores: [],
    textbookReferences: ['Harrison 22판 Ch.378'],
  },
  {
    id: 'fm-003',
    specialty: 'family_medicine',
    difficulty: 'resident',
    titleKo: '만성 기침과 흡연력의 60세 남자',
    titleEn: '60M with chronic cough and smoking history',
    isFictional: true,
    presentation: {
      chiefComplaint: '3개월간 지속되는 기침, 최근 2주 간 혈담',
      hpiKo: '60세 남자 환자가 3개월간 지속되는 기침으로 내원하였다. 기침약을 먹어도 호전 없으며, 최근 2주간 객담에 혈액이 섞여 나온다. 체중이 3개월간 4kg 감소하였다. 40갑년의 흡연력이 있다.',
      pastHistory: ['흡연 40갑년 (현재 흡연)', 'COPD (경증, 미치료)', '가족력: 부 폐암 (65세)'],
      medications: ['없음'],
      vitals: { bp: '130/82 mmHg', hr: '82 bpm', rr: '18회/분', temp: '36.7°C', spo2: '95%' },
      physicalExam: [
        '전신: 경미한 수척',
        '쇄골상 림프절: 좌측 1.5cm 비가동성 림프절 촉지',
        '폐: 우상폐야 호흡음 감소',
        '곤봉지 (clubbing) (+)',
        '간비장: 정상',
      ],
      labs: {
        'CBC': 'Hb 12.5 g/dL, WBC 8,500, Plt 310,000',
        'LDH': '280 U/L',
        'Ca': '11.2 mg/dL (상승)',
        'Albumin': '3.5 g/dL',
        'AST/ALT': '정상',
        'CEA': '15.5 ng/mL (상승)',
      },
      imaging: [
        'Chest X-ray: 우상엽에 3cm 폐결절, 우측 폐문부 림프절 비대',
        'Chest CT: 우상엽 3.2cm spiculated mass, 종격동 림프절 비대 (7번, 4R)',
      ],
    },
    expectedConsiderations: ['폐암 의심 (우상엽 종괴 + 림프절 비대)', '부종양 증후군 가능성 (고칼슘혈증)', 'COPD 동반'],
    teachingPoints: [
      '3주 이상 지속 기침 + 혈담 + 흡연력 + 체중 감소: 폐암 강력 의심',
      '쇄골상 림프절 촉지: 원격 전이 가능성 (N3 or M1)',
      '고칼슘혈증: 편평세포암의 부종양 증후군 (PTHrP 분비) 가능',
      '다음 단계: 기관지내시경 + 조직검사, PET-CT (병기 결정)',
      '금연: 진단과 무관하게 즉시 시작, 수술/치료 결과 개선',
      '가정의학과 역할: 초기 발견, 금연 상담, 다학제 팀 연계, 완화 의료',
    ],
    relatedGuidelines: ['screening', 'smoking'],
    relatedScores: ['ecog_ps', 'tnm_staging'],
    textbookReferences: ['Harrison 22판 Ch.7'],
  },
];

// ---------------------------------------------------------------------------
// Registry
// ---------------------------------------------------------------------------

export const ALL_MOCK_CASES: MockCase[] = [
  ...IM_CASES,
  ...SX_CASES,
  ...PEDS_CASES,
  ...OBGYN_CASES,
  ...PSYCH_CASES,
  ...ER_CASES,
  ...NEURO_CASES,
  ...ORTHO_CASES,
  ...FM_CASES,
];

/**
 * Get all cases for a specific specialty (exact-match).
 * Callers that need strict matching (e.g. admin tools) use this.
 * For user-facing case lists, prefer getCasesBySpecialtyOrParent().
 */
export function getCasesBySpecialty(specialty: string): MockCase[] {
  return ALL_MOCK_CASES.filter((c) => c.specialty === specialty);
}

/**
 * Get cases for a specialty, falling back to the broad parent group when the
 * fine-grained code has no cases of its own.
 *
 * Example: user.specialty = 'cardiology'
 *   1. Try exact match on 'cardiology'          → 0 results
 *   2. Try parent match on 'internal_medicine'   → 3 results  ✓
 *
 * This bridges the 24-specialty picker (specialtyModes / specialty.tsx) with
 * the 9-broad-code case library (mockCases) without re-tagging 27 cases.
 * See specialtyTaxonomy.ts for the full parent mapping.
 */
export function getCasesBySpecialtyOrParent(specialty: string): MockCase[] {
  for (const code of expandSpecialtyForContent(specialty)) {
    const matches = ALL_MOCK_CASES.filter((c) => c.specialty === code);
    if (matches.length > 0) return matches;
  }
  return [];
}

/**
 * Get cases by difficulty level.
 */
export function getCasesByDifficulty(
  difficulty: MockCase['difficulty'],
): MockCase[] {
  return ALL_MOCK_CASES.filter((c) => c.difficulty === difficulty);
}

/**
 * Get a case by its ID.
 */
export function getCaseById(id: string): MockCase | undefined {
  return ALL_MOCK_CASES.find((c) => c.id === id);
}

/**
 * Get cases related to a specific score calculator.
 */
export function getCasesByScore(scoreCode: string): MockCase[] {
  return ALL_MOCK_CASES.filter((c) => c.relatedScores.includes(scoreCode));
}

/**
 * Get cases related to a specific guideline tag.
 */
export function getCasesByGuideline(tag: string): MockCase[] {
  return ALL_MOCK_CASES.filter((c) => c.relatedGuidelines.includes(tag));
}
