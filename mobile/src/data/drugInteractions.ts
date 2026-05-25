/**
 * DR06 — 약물 상호작용 퀵체크 (Drug Interaction Quick Check)
 *
 * 설계 원칙:
 *   - 완전 오프라인 번들 데이터. DB / 백엔드 호출 없음.
 *   - F250: 모든 텍스트는 정보형/명사형만.
 *     "처방"/"투여"/"시행"/"권고"/"진단"/"중단"/"복용하세요"/"해야 합니다" 절대 X.
 *   - 참고 정보 전용 — 임상 판단 대체 불가.
 *   - referenceKo: 학회/교과서 명칭 + 연도만 — 본문 저장 X, 메타데이터만.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type SeverityLevel = 'severe' | 'moderate' | 'mild';
export type MechanismType =
  | 'pharmacokinetic'
  | 'pharmacodynamic'
  | 'additive'
  | 'antagonistic';

export interface Drug {
  id: string;
  nameKo: string;
  nameEn: string;
  classKo: string;
  classEn: string;
}

export interface DrugInteraction {
  id: string;
  drugA: string;
  drugB: string;
  severity: SeverityLevel;
  mechanism: MechanismType;
  /** 쉬운 설명 — 참고 정보 (정보형/명사형 only, F250 준수) */
  descriptionKo: string;
  /** 임상 참고 — 모니터링 포인트 (정보형/명사형 only, F250 준수) */
  clinicalNote: string;
  /** 출처/근거 (메타데이터 only) */
  referenceKo: string;
}

// ---------------------------------------------------------------------------
// Drug catalog — 33 common drugs across major classes
// ---------------------------------------------------------------------------

export const DRUG_LIST: Drug[] = [
  // 항응고제
  {
    id: 'warfarin',
    nameKo: '와파린',
    nameEn: 'Warfarin',
    classKo: '항응고제',
    classEn: 'Anticoagulant',
  },
  {
    id: 'heparin',
    nameKo: '헤파린',
    nameEn: 'Heparin',
    classKo: '항응고제',
    classEn: 'Anticoagulant',
  },
  {
    id: 'rivaroxaban',
    nameKo: '리바록사반',
    nameEn: 'Rivaroxaban',
    classKo: '항응고제 (NOAC)',
    classEn: 'Anticoagulant (NOAC)',
  },
  {
    id: 'apixaban',
    nameKo: '아피사반',
    nameEn: 'Apixaban',
    classKo: '항응고제 (NOAC)',
    classEn: 'Anticoagulant (NOAC)',
  },
  // 항혈소판제
  {
    id: 'aspirin',
    nameKo: '아스피린',
    nameEn: 'Aspirin',
    classKo: '항혈소판제 / NSAIDs',
    classEn: 'Antiplatelet / NSAIDs',
  },
  {
    id: 'clopidogrel',
    nameKo: '클로피도그렐',
    nameEn: 'Clopidogrel',
    classKo: '항혈소판제',
    classEn: 'Antiplatelet',
  },
  // 항생제
  {
    id: 'amoxicillin',
    nameKo: '아목시실린',
    nameEn: 'Amoxicillin',
    classKo: '항생제 (페니실린)',
    classEn: 'Antibiotic (Penicillin)',
  },
  {
    id: 'ceftriaxone',
    nameKo: '세프트리악손',
    nameEn: 'Ceftriaxone',
    classKo: '항생제 (3세대 세팔로스포린)',
    classEn: 'Antibiotic (3rd-gen Cephalosporin)',
  },
  {
    id: 'metronidazole',
    nameKo: '메트로니다졸',
    nameEn: 'Metronidazole',
    classKo: '항생제 (니트로이미다졸)',
    classEn: 'Antibiotic (Nitroimidazole)',
  },
  {
    id: 'ciprofloxacin',
    nameKo: '시프로플록사신',
    nameEn: 'Ciprofloxacin',
    classKo: '항생제 (퀴놀론)',
    classEn: 'Antibiotic (Fluoroquinolone)',
  },
  {
    id: 'vancomycin',
    nameKo: '반코마이신',
    nameEn: 'Vancomycin',
    classKo: '항생제 (글리코펩타이드)',
    classEn: 'Antibiotic (Glycopeptide)',
  },
  // 진통제
  {
    id: 'acetaminophen',
    nameKo: '아세트아미노펜',
    nameEn: 'Acetaminophen',
    classKo: '해열진통제',
    classEn: 'Analgesic/Antipyretic',
  },
  {
    id: 'ibuprofen',
    nameKo: '이부프로펜',
    nameEn: 'Ibuprofen',
    classKo: 'NSAIDs',
    classEn: 'NSAIDs',
  },
  {
    id: 'tramadol',
    nameKo: '트라마돌',
    nameEn: 'Tramadol',
    classKo: '약성 오피오이드',
    classEn: 'Weak Opioid',
  },
  {
    id: 'morphine',
    nameKo: '모르핀',
    nameEn: 'Morphine',
    classKo: '오피오이드 진통제',
    classEn: 'Opioid Analgesic',
  },
  // 심혈관
  {
    id: 'atenolol',
    nameKo: '아테놀올',
    nameEn: 'Atenolol',
    classKo: '베타차단제',
    classEn: 'Beta-blocker',
  },
  {
    id: 'amlodipine',
    nameKo: '암로디핀',
    nameEn: 'Amlodipine',
    classKo: '칼슘채널차단제',
    classEn: 'Calcium Channel Blocker',
  },
  {
    id: 'lisinopril',
    nameKo: '리시노프릴',
    nameEn: 'Lisinopril',
    classKo: 'ACE 억제제',
    classEn: 'ACE Inhibitor',
  },
  {
    id: 'furosemide',
    nameKo: '푸로세미드',
    nameEn: 'Furosemide',
    classKo: '루프 이뇨제',
    classEn: 'Loop Diuretic',
  },
  {
    id: 'spironolactone',
    nameKo: '스피로노락톤',
    nameEn: 'Spironolactone',
    classKo: '칼륨보존 이뇨제',
    classEn: 'Potassium-sparing Diuretic',
  },
  {
    id: 'digoxin',
    nameKo: '디곡신',
    nameEn: 'Digoxin',
    classKo: '강심제 (디지탈리스)',
    classEn: 'Cardiac Glycoside',
  },
  {
    id: 'amiodarone',
    nameKo: '아미오다론',
    nameEn: 'Amiodarone',
    classKo: '항부정맥제',
    classEn: 'Antiarrhythmic',
  },
  // 당뇨
  {
    id: 'metformin',
    nameKo: '메트포르민',
    nameEn: 'Metformin',
    classKo: '경구혈당강하제 (바이구아나이드)',
    classEn: 'Oral Antidiabetic (Biguanide)',
  },
  {
    id: 'insulin',
    nameKo: '인슐린',
    nameEn: 'Insulin',
    classKo: '인슐린',
    classEn: 'Insulin',
  },
  {
    id: 'glimepiride',
    nameKo: '글리메피리드',
    nameEn: 'Glimepiride',
    classKo: '설포닐우레아',
    classEn: 'Sulfonylurea',
  },
  // 위장관
  {
    id: 'omeprazole',
    nameKo: '오메프라졸',
    nameEn: 'Omeprazole',
    classKo: '양성자펌프억제제 (PPI)',
    classEn: 'Proton Pump Inhibitor',
  },
  {
    id: 'lansoprazole',
    nameKo: '란소프라졸',
    nameEn: 'Lansoprazole',
    classKo: '양성자펌프억제제 (PPI)',
    classEn: 'Proton Pump Inhibitor',
  },
  // 정신과
  {
    id: 'diazepam',
    nameKo: '디아제팜',
    nameEn: 'Diazepam',
    classKo: '벤조디아제핀',
    classEn: 'Benzodiazepine',
  },
  {
    id: 'haloperidol',
    nameKo: '할로페리돌',
    nameEn: 'Haloperidol',
    classKo: '정형 항정신병약',
    classEn: 'Typical Antipsychotic',
  },
  {
    id: 'lithium',
    nameKo: '리튬',
    nameEn: 'Lithium',
    classKo: '기분안정제',
    classEn: 'Mood Stabilizer',
  },
  // 기타
  {
    id: 'prednisolone',
    nameKo: '프레드니솔론',
    nameEn: 'Prednisolone',
    classKo: '코르티코스테로이드',
    classEn: 'Corticosteroid',
  },
  {
    id: 'methotrexate',
    nameKo: '메토트렉세이트',
    nameEn: 'Methotrexate',
    classKo: '항대사제 / DMARD',
    classEn: 'Antimetabolite / DMARD',
  },
  {
    id: 'simvastatin',
    nameKo: '심바스타틴',
    nameEn: 'Simvastatin',
    classKo: '스타틴 (HMG-CoA 환원효소 억제제)',
    classEn: 'Statin (HMG-CoA Reductase Inhibitor)',
  },
  {
    id: 'fluconazole',
    nameKo: '플루코나졸',
    nameEn: 'Fluconazole',
    classKo: '항진균제 (아졸)',
    classEn: 'Antifungal (Azole)',
  },
];

// ---------------------------------------------------------------------------
// Interaction catalog — 45 clinically important pairs
// ---------------------------------------------------------------------------

export const INTERACTIONS: DrugInteraction[] = [
  // ── 와파린 관련 ────────────────────────────────────────────────────────────
  {
    id: 'di-001',
    drugA: 'warfarin',
    drugB: 'ibuprofen',
    severity: 'severe',
    mechanism: 'pharmacodynamic',
    descriptionKo: '와파린과 이부프로펜 병용 시 출혈 위험 증가에 유의',
    clinicalNote: 'INR 모니터링 강화 참고 · 위장관 출혈 징후 관찰 필요',
    referenceKo: '한국의약품안전관리원 의약품 상호작용 정보, 2023',
  },
  {
    id: 'di-002',
    drugA: 'warfarin',
    drugB: 'aspirin',
    severity: 'severe',
    mechanism: 'pharmacodynamic',
    descriptionKo: '와파린과 아스피린 병용 시 출혈 위험 상승에 유의',
    clinicalNote: 'INR 및 출혈 징후 모니터링 참고 · 위장관 보호제 병용 여부 확인',
    referenceKo: '한국의약품안전관리원 의약품 상호작용 정보, 2023',
  },
  {
    id: 'di-003',
    drugA: 'warfarin',
    drugB: 'metronidazole',
    severity: 'severe',
    mechanism: 'pharmacokinetic',
    descriptionKo: '메트로니다졸이 와파린 대사(CYP2C9) 억제로 INR 상승에 유의',
    clinicalNote: '메트로니다졸 병용 기간 중 INR 면밀 모니터링 참고',
    referenceKo: 'Lexicomp Drug Interactions, 2024',
  },
  {
    id: 'di-004',
    drugA: 'warfarin',
    drugB: 'fluconazole',
    severity: 'severe',
    mechanism: 'pharmacokinetic',
    descriptionKo: '플루코나졸이 CYP2C9 억제로 와파린 혈중농도 상승 — INR 증가에 유의',
    clinicalNote: '플루코나졸 병용 시작/종료 시 INR 모니터링 참고',
    referenceKo: 'Lexicomp Drug Interactions, 2024',
  },
  {
    id: 'di-005',
    drugA: 'warfarin',
    drugB: 'amiodarone',
    severity: 'severe',
    mechanism: 'pharmacokinetic',
    descriptionKo: '아미오다론이 CYP2C9 억제로 와파린 효과 강화에 유의',
    clinicalNote: 'INR 증가 참고 · 와파린 용량 조절 필요성 모니터링',
    referenceKo: 'Lexicomp Drug Interactions, 2024',
  },
  {
    id: 'di-006',
    drugA: 'warfarin',
    drugB: 'ciprofloxacin',
    severity: 'moderate',
    mechanism: 'pharmacokinetic',
    descriptionKo: '시프로플록사신과 와파린 병용 시 INR 변화 가능성 참고',
    clinicalNote: '항생제 치료 시작·종료 시 INR 모니터링 참고',
    referenceKo: '한국의약품안전관리원 의약품 상호작용 정보, 2023',
  },
  {
    id: 'di-007',
    drugA: 'warfarin',
    drugB: 'methotrexate',
    severity: 'severe',
    mechanism: 'pharmacodynamic',
    descriptionKo: '와파린과 메토트렉세이트 병용 시 출혈 및 독성 위험 증가에 유의',
    clinicalNote: 'INR 및 혈액검사 모니터링 참고',
    referenceKo: 'Lexicomp Drug Interactions, 2024',
  },
  // ── ACE 억제제 / 이뇨제 관련 ───────────────────────────────────────────────
  {
    id: 'di-008',
    drugA: 'lisinopril',
    drugB: 'spironolactone',
    severity: 'severe',
    mechanism: 'pharmacodynamic',
    descriptionKo: 'ACE 억제제와 칼륨보존 이뇨제 병용 시 고칼륨혈증 위험에 유의',
    clinicalNote: '혈청 칼륨 및 신기능 정기 모니터링 참고',
    referenceKo: '한국 심부전 진료지침, 2022',
  },
  {
    id: 'di-009',
    drugA: 'lisinopril',
    drugB: 'ibuprofen',
    severity: 'moderate',
    mechanism: 'pharmacodynamic',
    descriptionKo: 'NSAIDs와 ACE 억제제 병용 시 신기능 저하 및 혈압 조절 영향에 유의',
    clinicalNote: '신기능(크레아티닌, BUN) 및 혈압 모니터링 참고',
    referenceKo: '한국의약품안전관리원 의약품 상호작용 정보, 2023',
  },
  {
    id: 'di-010',
    drugA: 'lisinopril',
    drugB: 'furosemide',
    severity: 'mild',
    mechanism: 'additive',
    descriptionKo: 'ACE 억제제와 루프 이뇨제 병용 시 저혈압 가능성 참고',
    clinicalNote: '초기 용량 조절 시 혈압 모니터링 참고',
    referenceKo: '한국의약품안전관리원 의약품 상호작용 정보, 2023',
  },
  // ── 디곡신 관련 ─────────────────────────────────────────────────────────────
  {
    id: 'di-011',
    drugA: 'digoxin',
    drugB: 'furosemide',
    severity: 'moderate',
    mechanism: 'pharmacodynamic',
    descriptionKo: '루프 이뇨제 유발 저칼륨혈증으로 디곡신 독성 위험 증가에 유의',
    clinicalNote: '혈청 칼륨 및 디곡신 농도 모니터링 참고',
    referenceKo: 'Lexicomp Drug Interactions, 2024',
  },
  {
    id: 'di-012',
    drugA: 'digoxin',
    drugB: 'amiodarone',
    severity: 'severe',
    mechanism: 'pharmacokinetic',
    descriptionKo: '아미오다론이 P-gp 억제로 디곡신 혈중농도 상승에 유의',
    clinicalNote: '디곡신 농도 모니터링 및 서맥 관찰 참고',
    referenceKo: 'Lexicomp Drug Interactions, 2024',
  },
  {
    id: 'di-013',
    drugA: 'digoxin',
    drugB: 'ciprofloxacin',
    severity: 'moderate',
    mechanism: 'pharmacokinetic',
    descriptionKo: '시프로플록사신 병용 시 디곡신 혈중농도 변화 가능성 참고',
    clinicalNote: '디곡신 농도 및 심전도 모니터링 참고',
    referenceKo: 'Lexicomp Drug Interactions, 2024',
  },
  // ── 리튬 관련 ───────────────────────────────────────────────────────────────
  {
    id: 'di-014',
    drugA: 'lithium',
    drugB: 'ibuprofen',
    severity: 'severe',
    mechanism: 'pharmacokinetic',
    descriptionKo: 'NSAIDs와 리튬 병용 시 리튬 혈중농도 상승으로 독성 위험에 유의',
    clinicalNote: '리튬 혈중농도 모니터링 참고 · 신독성 관찰 필요',
    referenceKo: 'Lexicomp Drug Interactions, 2024',
  },
  {
    id: 'di-015',
    drugA: 'lithium',
    drugB: 'furosemide',
    severity: 'severe',
    mechanism: 'pharmacokinetic',
    descriptionKo: '루프 이뇨제와 리튬 병용 시 리튬 독성 위험 증가에 유의',
    clinicalNote: '리튬 혈중농도 모니터링 참고 · 탈수 상태 관찰 참고',
    referenceKo: 'Lexicomp Drug Interactions, 2024',
  },
  {
    id: 'di-016',
    drugA: 'lithium',
    drugB: 'lisinopril',
    severity: 'severe',
    mechanism: 'pharmacokinetic',
    descriptionKo: 'ACE 억제제와 리튬 병용 시 리튬 혈중농도 상승에 유의',
    clinicalNote: '리튬 혈중농도 정기 모니터링 참고',
    referenceKo: 'Lexicomp Drug Interactions, 2024',
  },
  // ── 트라마돌 / 오피오이드 관련 ─────────────────────────────────────────────
  {
    id: 'di-017',
    drugA: 'tramadol',
    drugB: 'metronidazole',
    severity: 'moderate',
    mechanism: 'pharmacodynamic',
    descriptionKo: '트라마돌과 메트로니다졸 병용 시 세로토닌 효과 및 경련 위험 참고',
    clinicalNote: '신경학적 증상 관찰 참고',
    referenceKo: 'Lexicomp Drug Interactions, 2024',
  },
  {
    id: 'di-018',
    drugA: 'tramadol',
    drugB: 'diazepam',
    severity: 'moderate',
    mechanism: 'additive',
    descriptionKo: '오피오이드와 벤조디아제핀 병용 시 중추신경계 억제 상가 효과에 유의',
    clinicalNote: '진정·호흡 억제 모니터링 참고',
    referenceKo: '한국의약품안전관리원 의약품 상호작용 정보, 2023',
  },
  {
    id: 'di-019',
    drugA: 'morphine',
    drugB: 'diazepam',
    severity: 'severe',
    mechanism: 'additive',
    descriptionKo: '오피오이드와 벤조디아제핀 병용 시 호흡 억제 위험 상승에 유의',
    clinicalNote: '호흡수 및 산소포화도 모니터링 참고 · 날록손 접근성 확인',
    referenceKo: 'FDA Drug Safety Communication, 2016',
  },
  // ── 메트포르민 관련 ─────────────────────────────────────────────────────────
  {
    id: 'di-020',
    drugA: 'metformin',
    drugB: 'ciprofloxacin',
    severity: 'moderate',
    mechanism: 'pharmacokinetic',
    descriptionKo: '일부 퀴놀론과 메트포르민 병용 시 혈당 변화 가능성 참고',
    clinicalNote: '혈당 모니터링 참고',
    referenceKo: '한국의약품안전관리원 의약품 상호작용 정보, 2023',
  },
  {
    id: 'di-021',
    drugA: 'metformin',
    drugB: 'prednisolone',
    severity: 'moderate',
    mechanism: 'pharmacodynamic',
    descriptionKo: '코르티코스테로이드와 메트포르민 병용 시 혈당 상승 가능성에 유의',
    clinicalNote: '혈당 모니터링 강화 참고',
    referenceKo: '한국 당뇨병학회 진료지침, 2023',
  },
  // ── 설포닐우레아 / 인슐린 ────────────────────────────────────────────────────
  {
    id: 'di-022',
    drugA: 'glimepiride',
    drugB: 'ciprofloxacin',
    severity: 'moderate',
    mechanism: 'pharmacokinetic',
    descriptionKo: '퀴놀론과 설포닐우레아 병용 시 혈당 변동 참고',
    clinicalNote: '혈당 모니터링 참고',
    referenceKo: '한국의약품안전관리원 의약품 상호작용 정보, 2023',
  },
  {
    id: 'di-023',
    drugA: 'insulin',
    drugB: 'prednisolone',
    severity: 'moderate',
    mechanism: 'pharmacodynamic',
    descriptionKo: '코르티코스테로이드와 인슐린 병용 시 혈당 조절 영향에 유의',
    clinicalNote: '혈당 모니터링 강화 참고 · 인슐린 요구량 변화 가능성',
    referenceKo: '한국 당뇨병학회 진료지침, 2023',
  },
  // ── 항혈소판제 관련 ──────────────────────────────────────────────────────────
  {
    id: 'di-024',
    drugA: 'clopidogrel',
    drugB: 'omeprazole',
    severity: 'moderate',
    mechanism: 'pharmacokinetic',
    descriptionKo: '오메프라졸이 CYP2C19 억제로 클로피도그렐 활성 대사체 감소에 유의',
    clinicalNote: '항혈소판 효과 감소 가능성 참고',
    referenceKo: 'FDA Drug Safety Communication, 2010',
  },
  {
    id: 'di-025',
    drugA: 'clopidogrel',
    drugB: 'lansoprazole',
    severity: 'mild',
    mechanism: 'pharmacokinetic',
    descriptionKo: '란소프라졸과 클로피도그렐 병용 시 상호작용이 오메프라졸보다 낮은 수준 참고',
    clinicalNote: '항혈소판 효과 모니터링 참고',
    referenceKo: 'FDA Drug Safety Communication, 2010',
  },
  {
    id: 'di-026',
    drugA: 'aspirin',
    drugB: 'ibuprofen',
    severity: 'moderate',
    mechanism: 'pharmacodynamic',
    descriptionKo: '이부프로펜이 아스피린의 COX-1 결합을 방해할 수 있어 항혈소판 효과 감소 참고',
    clinicalNote: '심혈관 예방 목적 아스피린 병용 시 복용 간격 참고 필요',
    referenceKo: 'FDA Advisory, 2006',
  },
  // ── 스타틴 관련 ─────────────────────────────────────────────────────────────
  {
    id: 'di-027',
    drugA: 'simvastatin',
    drugB: 'amlodipine',
    severity: 'moderate',
    mechanism: 'pharmacokinetic',
    descriptionKo: '암로디핀과 심바스타틴 병용 시 심바스타틴 혈중농도 상승으로 근육병증 위험 참고',
    clinicalNote: '근육 증상(근육통, 근력 저하) 관찰 참고',
    referenceKo: 'FDA Drug Safety Communication, 2012',
  },
  {
    id: 'di-028',
    drugA: 'simvastatin',
    drugB: 'fluconazole',
    severity: 'severe',
    mechanism: 'pharmacokinetic',
    descriptionKo: '아졸계 항진균제와 심바스타틴 병용 시 스타틴 혈중농도 현저히 상승에 유의',
    clinicalNote: '근육병증/횡문근융해증 위험 참고 · CK 수치 모니터링',
    referenceKo: 'Lexicomp Drug Interactions, 2024',
  },
  {
    id: 'di-029',
    drugA: 'simvastatin',
    drugB: 'amiodarone',
    severity: 'severe',
    mechanism: 'pharmacokinetic',
    descriptionKo: '아미오다론과 심바스타틴 병용 시 횡문근융해증 위험 참고',
    clinicalNote: '근육 증상 및 CK 수치 모니터링 참고',
    referenceKo: 'FDA Drug Safety Communication, 2012',
  },
  // ── 반코마이신 관련 ──────────────────────────────────────────────────────────
  {
    id: 'di-030',
    drugA: 'vancomycin',
    drugB: 'furosemide',
    severity: 'moderate',
    mechanism: 'additive',
    descriptionKo: '반코마이신과 루프 이뇨제 병용 시 신독성 및 이독성 위험 증가에 유의',
    clinicalNote: '신기능(크레아티닌) 및 이독성 모니터링 참고 · 반코마이신 TDM 참고',
    referenceKo: 'Lexicomp Drug Interactions, 2024',
  },
  {
    id: 'di-031',
    drugA: 'vancomycin',
    drugB: 'methotrexate',
    severity: 'moderate',
    mechanism: 'pharmacokinetic',
    descriptionKo: '반코마이신이 메토트렉세이트 신장 배설에 영향 — 독성 위험 증가 참고',
    clinicalNote: '메토트렉세이트 농도 및 신기능 모니터링 참고',
    referenceKo: 'Lexicomp Drug Interactions, 2024',
  },
  // ── 메토트렉세이트 관련 ─────────────────────────────────────────────────────
  {
    id: 'di-032',
    drugA: 'methotrexate',
    drugB: 'ibuprofen',
    severity: 'severe',
    mechanism: 'pharmacokinetic',
    descriptionKo: 'NSAIDs와 메토트렉세이트 병용 시 메토트렉세이트 독성 위험 상승에 유의',
    clinicalNote: '혈액검사 및 간기능 모니터링 참고',
    referenceKo: 'Lexicomp Drug Interactions, 2024',
  },
  {
    id: 'di-033',
    drugA: 'methotrexate',
    drugB: 'ciprofloxacin',
    severity: 'moderate',
    mechanism: 'pharmacokinetic',
    descriptionKo: '시프로플록사신이 메토트렉세이트 신장 배설 억제로 독성 위험 참고',
    clinicalNote: '메토트렉세이트 농도 모니터링 참고',
    referenceKo: 'Lexicomp Drug Interactions, 2024',
  },
  // ── 할로페리돌 관련 ──────────────────────────────────────────────────────────
  {
    id: 'di-034',
    drugA: 'haloperidol',
    drugB: 'diazepam',
    severity: 'moderate',
    mechanism: 'additive',
    descriptionKo: '항정신병약과 벤조디아제핀 병용 시 중추신경계 억제 및 호흡 억제 위험 참고',
    clinicalNote: '진정 수준 및 활력징후 모니터링 참고',
    referenceKo: 'Lexicomp Drug Interactions, 2024',
  },
  {
    id: 'di-035',
    drugA: 'haloperidol',
    drugB: 'metronidazole',
    severity: 'moderate',
    mechanism: 'pharmacodynamic',
    descriptionKo: '메트로니다졸과 할로페리돌 병용 시 QT 연장 위험 참고',
    clinicalNote: '심전도(QTc) 모니터링 참고',
    referenceKo: 'Lexicomp Drug Interactions, 2024',
  },
  // ── NOAC 관련 ───────────────────────────────────────────────────────────────
  {
    id: 'di-036',
    drugA: 'rivaroxaban',
    drugB: 'ibuprofen',
    severity: 'severe',
    mechanism: 'pharmacodynamic',
    descriptionKo: 'NOAC과 NSAIDs 병용 시 출혈 위험 상승에 유의',
    clinicalNote: '출혈 징후(위장관, 피부, 혈뇨) 관찰 참고',
    referenceKo: '한국의약품안전관리원 의약품 상호작용 정보, 2023',
  },
  {
    id: 'di-037',
    drugA: 'apixaban',
    drugB: 'aspirin',
    severity: 'severe',
    mechanism: 'pharmacodynamic',
    descriptionKo: '아피사반과 아스피린 병용 시 출혈 위험 현저히 증가에 유의',
    clinicalNote: '출혈 증상 모니터링 참고',
    referenceKo: '한국의약품안전관리원 의약품 상호작용 정보, 2023',
  },
  {
    id: 'di-038',
    drugA: 'rivaroxaban',
    drugB: 'fluconazole',
    severity: 'severe',
    mechanism: 'pharmacokinetic',
    descriptionKo: '아졸계 항진균제가 CYP3A4 억제로 리바록사반 혈중농도 상승에 유의',
    clinicalNote: '출혈 위험 증가 참고',
    referenceKo: 'Lexicomp Drug Interactions, 2024',
  },
  // ── 항생제 조합 관련 ─────────────────────────────────────────────────────────
  {
    id: 'di-039',
    drugA: 'metronidazole',
    drugB: 'ciprofloxacin',
    severity: 'moderate',
    mechanism: 'pharmacodynamic',
    descriptionKo: '메트로니다졸과 퀴놀론 병용 시 QT 연장 가능성 및 신경독성 참고',
    clinicalNote: '심전도 모니터링 참고',
    referenceKo: 'Lexicomp Drug Interactions, 2024',
  },
  {
    id: 'di-040',
    drugA: 'vancomycin',
    drugB: 'ciprofloxacin',
    severity: 'mild',
    mechanism: 'additive',
    descriptionKo: '반코마이신과 퀴놀론 병용 시 신독성 위험 소폭 증가 가능성 참고',
    clinicalNote: '신기능 모니터링 참고',
    referenceKo: 'Lexicomp Drug Interactions, 2024',
  },
  // ── 기타 중요 조합 ───────────────────────────────────────────────────────────
  {
    id: 'di-041',
    drugA: 'atenolol',
    drugB: 'amlodipine',
    severity: 'mild',
    mechanism: 'additive',
    descriptionKo: '베타차단제와 칼슘채널차단제 병용 시 서맥 및 저혈압 가능성 참고',
    clinicalNote: '심박수 및 혈압 모니터링 참고',
    referenceKo: '한국의약품안전관리원 의약품 상호작용 정보, 2023',
  },
  {
    id: 'di-042',
    drugA: 'prednisolone',
    drugB: 'ibuprofen',
    severity: 'moderate',
    mechanism: 'additive',
    descriptionKo: '코르티코스테로이드와 NSAIDs 병용 시 위장관 출혈 위험 증가에 유의',
    clinicalNote: '위장관 보호제 병용 여부 확인 참고',
    referenceKo: '한국의약품안전관리원 의약품 상호작용 정보, 2023',
  },
  {
    id: 'di-043',
    drugA: 'furosemide',
    drugB: 'spironolactone',
    severity: 'mild',
    mechanism: 'antagonistic',
    descriptionKo: '루프 이뇨제와 칼륨보존 이뇨제 병용 시 전해질 변화 모니터링 참고',
    clinicalNote: '혈청 칼륨 및 신기능 모니터링 참고',
    referenceKo: '한국의약품안전관리원 의약품 상호작용 정보, 2023',
  },
  {
    id: 'di-044',
    drugA: 'acetaminophen',
    drugB: 'warfarin',
    severity: 'moderate',
    mechanism: 'pharmacodynamic',
    descriptionKo: '고용량 아세트아미노펜 반복 사용 시 와파린 효과 증강 가능성 참고',
    clinicalNote: '장기 병용 시 INR 모니터링 참고',
    referenceKo: 'Lexicomp Drug Interactions, 2024',
  },
  {
    id: 'di-045',
    drugA: 'omeprazole',
    drugB: 'methotrexate',
    severity: 'moderate',
    mechanism: 'pharmacokinetic',
    descriptionKo: '오메프라졸이 메토트렉세이트 신장 배설에 영향 — 독성 위험 참고',
    clinicalNote: '메토트렉세이트 농도 및 부작용 관찰 참고',
    referenceKo: 'Lexicomp Drug Interactions, 2024',
  },
];

// ---------------------------------------------------------------------------
// Helper functions
// ---------------------------------------------------------------------------

const DRUG_MAP = new Map<string, Drug>(DRUG_LIST.map((d) => [d.id, d]));

/**
 * 특정 약물 ID 목록에서 발생하는 상호작용 목록 반환.
 * 단방향 → 양방향 모두 검색.
 */
export function findInteractions(drugIds: string[]): DrugInteraction[] {
  if (drugIds.length < 2) return [];
  const idSet = new Set(drugIds);
  return INTERACTIONS.filter(
    (interaction) =>
      idSet.has(interaction.drugA) && idSet.has(interaction.drugB),
  );
}

/**
 * ID 로 약물 반환. 존재하지 않으면 undefined.
 */
export function getDrugById(id: string): Drug | undefined {
  return DRUG_MAP.get(id);
}

/**
 * 한국어 이름, 영어 이름, 분류명으로 약물 검색 (case-insensitive).
 */
export function searchDrugs(query: string): Drug[] {
  if (!query.trim()) return DRUG_LIST;
  const q = query.trim().toLowerCase();
  return DRUG_LIST.filter(
    (d) =>
      d.nameKo.toLowerCase().includes(q) ||
      d.nameEn.toLowerCase().includes(q) ||
      d.classKo.toLowerCase().includes(q) ||
      d.classEn.toLowerCase().includes(q),
  );
}
