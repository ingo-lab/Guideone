/**
 * DR07 — 수가코드 검색 (Fee Code Quick Search)
 *
 * 설계 원칙:
 *   - 완전 오프라인 번들 데이터. DB / 백엔드 호출 없음.
 *   - F250: 모든 텍스트는 정보형/명사형만.
 *     "처방"/"투여"/"시행"/"권고"/"진단" 절대 X.
 *   - 참고 정보 전용 — 실제 수가는 의료기관 및 심평원 고시에 따라 다를 수 있음.
 *   - 수가 코드 및 점수는 참고용 근사값이며 기관별로 상이할 수 있음.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type FeeCategory =
  | 'procedure'
  | 'lab'
  | 'imaging'
  | 'consultation'
  | 'medication'
  | 'rehab'
  | 'nursing';

export interface FeeCode {
  /** 내부 고유 ID (e.g., 'fc-001') */
  id: string;
  /** HIRA 수가 코드 (참고용) e.g. 'C8832', 'D2280' */
  code: string;
  /** 한국어 명칭 */
  nameKo: string;
  /** 영문 명칭 */
  nameEn: string;
  /** 카테고리 */
  category: FeeCategory;
  /** 수가 점수 (참고용 근사값 — 실제 수가는 기관 및 고시 기준 상이) */
  points: number;
  /** 관련 분과 코드 목록 */
  specialty: string[];
  /** 흔히 사용되는 별칭 목록 */
  commonAliases: string[];
  /** 참고사항 (급여기준 등 — 정보 전용) */
  notes?: string;
}

// ---------------------------------------------------------------------------
// Fee code data — 50+ codes across all categories
// 참고: 코드·점수는 참고용 근사값. 실제 수가는 심평원 고시 및 기관 기준 확인 필요.
// ---------------------------------------------------------------------------

export const FEE_CODES: FeeCode[] = [
  // ── 시술 (Procedure) 15개 ───────────────────────────────────────────────
  {
    id: 'fc-001',
    code: 'C8832',
    nameKo: '중심정맥관 삽입술',
    nameEn: 'Central Venous Catheter Insertion',
    category: 'procedure',
    points: 3520,
    specialty: ['im', 'sx', 'er', 'icu'],
    commonAliases: ['CVC', '중심정맥관', 'central line', '중심정맥'],
    notes: '초음파 유도 시 별도 산정 가능 (참고용)',
  },
  {
    id: 'fc-002',
    code: 'C8600',
    nameKo: '요추천자',
    nameEn: 'Lumbar Puncture',
    category: 'procedure',
    points: 2840,
    specialty: ['im', 'nr', 'er', 'pe'],
    commonAliases: ['LP', '뇌척수액 검사', 'spinal tap', '요추 천자', '척수천자'],
    notes: '뇌척수액 채취 포함 (참고용)',
  },
  {
    id: 'fc-003',
    code: 'C8440',
    nameKo: '흉관 삽입술',
    nameEn: 'Chest Tube Insertion',
    category: 'procedure',
    points: 4120,
    specialty: ['sx', 'er', 'ts'],
    commonAliases: ['흉관', 'chest tube', 'thoracostomy', '흉강 배액'],
    notes: '기흉·흉수 배액 목적 (참고용)',
  },
  {
    id: 'fc-004',
    code: 'M0111',
    nameKo: '기관내 삽관',
    nameEn: 'Endotracheal Intubation',
    category: 'procedure',
    points: 2180,
    specialty: ['er', 'icu', 'an', 'im'],
    commonAliases: ['intubation', '삽관', 'ET tube', '기관삽관'],
    notes: '응급 삽관 포함 (참고용)',
  },
  {
    id: 'fc-005',
    code: 'C8410',
    nameKo: '봉합술',
    nameEn: 'Wound Suture',
    category: 'procedure',
    points: 1240,
    specialty: ['sx', 'er', 'os'],
    commonAliases: ['suture', '봉합', '봉합 처치', '상처 봉합'],
    notes: '봉합 부위·길이에 따라 점수 상이 (참고용)',
  },
  {
    id: 'fc-006',
    code: 'C8220',
    nameKo: '절개 배농술',
    nameEn: 'Incision and Drainage',
    category: 'procedure',
    points: 1580,
    specialty: ['sx', 'er', 'os'],
    commonAliases: ['I&D', '절개 배농', 'incision drainage', '농양 절개'],
    notes: '농양·감염 병변 대상 (참고용)',
  },
  {
    id: 'fc-007',
    code: 'M5871',
    nameKo: '심폐소생술',
    nameEn: 'Cardiopulmonary Resuscitation',
    category: 'procedure',
    points: 3960,
    specialty: ['er', 'im', 'icu', 'pe'],
    commonAliases: ['CPR', '심폐소생', 'resuscitation', '소생술'],
    notes: '응급 소생술 (참고용)',
  },
  {
    id: 'fc-008',
    code: 'C8630',
    nameKo: '관절 천자술',
    nameEn: 'Joint Aspiration',
    category: 'procedure',
    points: 1620,
    specialty: ['im', 'or', 'er', 'rh'],
    commonAliases: ['관절 천자', 'arthrocentesis', '관절액 채취', '관절 흡인'],
    notes: '관절액 분석 목적 (참고용)',
  },
  {
    id: 'fc-009',
    code: 'C8160',
    nameKo: '도뇨관 삽입',
    nameEn: 'Urinary Catheterization',
    category: 'procedure',
    points: 840,
    specialty: ['im', 'sx', 'er', 'ur'],
    commonAliases: ['Foley', '도뇨관', 'catheterization', 'urinary cath', '요도 카테터'],
    notes: '단순 도뇨 및 유치 도뇨 포함 (참고용)',
  },
  {
    id: 'fc-010',
    code: 'Q2261',
    nameKo: '기관절개술',
    nameEn: 'Tracheostomy',
    category: 'procedure',
    points: 7840,
    specialty: ['sx', 'ts', 'ot', 'icu'],
    commonAliases: ['trach', 'tracheotomy', '기관절개', '기관 절개'],
    notes: '응급 및 선택적 기관절개 포함 (참고용)',
  },
  {
    id: 'fc-011',
    code: 'C8110',
    nameKo: '위 세척',
    nameEn: 'Gastric Lavage',
    category: 'procedure',
    points: 1280,
    specialty: ['er', 'im', 'gi'],
    commonAliases: ['gastric lavage', '위 세척', '위장 세척', '이물질 제거'],
    notes: '중독·이물질 대상 (참고용)',
  },
  {
    id: 'fc-012',
    code: 'C8620',
    nameKo: '복수 천자술',
    nameEn: 'Paracentesis',
    category: 'procedure',
    points: 2340,
    specialty: ['im', 'gi', 'er'],
    commonAliases: ['paracentesis', '복수 천자', '복수 흡인', 'abdominal tap'],
    notes: '복수 채취·배액 목적 (참고용)',
  },
  {
    id: 'fc-013',
    code: 'C8441',
    nameKo: '흉수 천자술',
    nameEn: 'Thoracentesis',
    category: 'procedure',
    points: 2180,
    specialty: ['im', 'ps', 'er', 'ts'],
    commonAliases: ['thoracentesis', '흉수 천자', '흉막 천자', 'pleural tap'],
    notes: '흉수 채취·배액 목적 (참고용)',
  },
  {
    id: 'fc-014',
    code: 'C8833',
    nameKo: '중심정맥 영양관 삽입',
    nameEn: 'Central Line for Nutrition',
    category: 'procedure',
    points: 3520,
    specialty: ['im', 'sx', 'icu'],
    commonAliases: ['TPN line', 'central line nutrition', '영양관', '중심 정맥 영양'],
    notes: 'TPN 목적 중심정맥관 (참고용)',
  },
  {
    id: 'fc-015',
    code: 'C8834',
    nameKo: '동맥관 삽입술',
    nameEn: 'Arterial Line Insertion',
    category: 'procedure',
    points: 2940,
    specialty: ['icu', 'er', 'an', 'im'],
    commonAliases: ['A-line', 'arterial line', '동맥관', 'arterial catheter'],
    notes: '지속적 혈압 모니터링 목적 (참고용)',
  },

  // ── 검사 (Lab) 12개 ────────────────────────────────────────────────────────
  {
    id: 'fc-016',
    code: 'D2280',
    nameKo: '일반 혈액 검사',
    nameEn: 'Complete Blood Count',
    category: 'lab',
    points: 380,
    specialty: ['im', 'sx', 'er', 'pe', 'ob'],
    commonAliases: ['CBC', '혈구 검사', 'blood count', '혈액 일반'],
    notes: 'WBC, RBC, Hgb, Hct, Plt 포함 (참고용)',
  },
  {
    id: 'fc-017',
    code: 'D2105',
    nameKo: '기본 대사 검사',
    nameEn: 'Basic Metabolic Panel',
    category: 'lab',
    points: 620,
    specialty: ['im', 'er', 'icu'],
    commonAliases: ['BMP', '전해질 검사', 'electrolytes', 'Chem 7', '대사 패널'],
    notes: 'Na, K, Cl, CO2, BUN, Cr, Glucose 포함 (참고용)',
  },
  {
    id: 'fc-018',
    code: 'D2050',
    nameKo: '간기능 검사',
    nameEn: 'Liver Function Test',
    category: 'lab',
    points: 540,
    specialty: ['im', 'gi', 'sx'],
    commonAliases: ['LFT', '간 기능', 'liver panel', 'hepatic function', 'AST/ALT'],
    notes: 'AST, ALT, ALP, Total bilirubin, Albumin 포함 (참고용)',
  },
  {
    id: 'fc-019',
    code: 'D6502',
    nameKo: '혈액 배양 검사',
    nameEn: 'Blood Culture',
    category: 'lab',
    points: 1840,
    specialty: ['im', 'er', 'icu', 'id'],
    commonAliases: ['blood culture', 'BC', '혈배양', '혈액 배양'],
    notes: '호기성·혐기성 각 1쌍 산정 가능 (참고용)',
  },
  {
    id: 'fc-020',
    code: 'D2080',
    nameKo: '소변 검사',
    nameEn: 'Urinalysis',
    category: 'lab',
    points: 280,
    specialty: ['im', 'ur', 'er', 'ne'],
    commonAliases: ['UA', '소변', 'urine', 'urinalysis', '뇨 검사'],
    notes: '정성·정량 포함 (참고용)',
  },
  {
    id: 'fc-021',
    code: 'D2285',
    nameKo: '응고 기능 검사',
    nameEn: 'PT/INR',
    category: 'lab',
    points: 480,
    specialty: ['im', 'he', 'sx'],
    commonAliases: ['PT', 'INR', 'PT/INR', 'coagulation', '응고 검사', 'prothrombin'],
    notes: 'PT, INR, aPTT 포함 (참고용)',
  },
  {
    id: 'fc-022',
    code: 'D2100',
    nameKo: '동맥혈 가스 분석',
    nameEn: 'Arterial Blood Gas',
    category: 'lab',
    points: 720,
    specialty: ['im', 'ps', 'er', 'icu'],
    commonAliases: ['ABG', '혈가', '동맥혈', 'arterial gas', 'blood gas'],
    notes: 'pH, PO2, PCO2, HCO3 포함 (참고용)',
  },
  {
    id: 'fc-023',
    code: 'D2283',
    nameKo: '트로포닌 검사',
    nameEn: 'Troponin',
    category: 'lab',
    points: 940,
    specialty: ['im', 'cd', 'er'],
    commonAliases: ['troponin', 'TnI', 'TnT', '심근 효소', 'cardiac marker'],
    notes: '고감도 트로포닌 포함 (참고용)',
  },
  {
    id: 'fc-024',
    code: 'D2033',
    nameKo: '리파제 검사',
    nameEn: 'Lipase',
    category: 'lab',
    points: 560,
    specialty: ['im', 'gi', 'er'],
    commonAliases: ['lipase', '리파제', '췌장 효소', 'pancreatic enzyme'],
    notes: '췌장염 참고 지표 (참고용)',
  },
  {
    id: 'fc-025',
    code: 'D2282',
    nameKo: 'C-반응단백 검사',
    nameEn: 'C-Reactive Protein',
    category: 'lab',
    points: 420,
    specialty: ['im', 'er', 'rh'],
    commonAliases: ['CRP', 'c-reactive protein', '염증 반응', '급성 반응'],
    notes: '염증 참고 지표 (참고용)',
  },
  {
    id: 'fc-026',
    code: 'D2281',
    nameKo: '적혈구침강속도 검사',
    nameEn: 'Erythrocyte Sedimentation Rate',
    category: 'lab',
    points: 260,
    specialty: ['im', 'rh'],
    commonAliases: ['ESR', '혈침', 'sedimentation rate', '적혈구 침강'],
    notes: '만성 염증 참고 지표 (참고용)',
  },
  {
    id: 'fc-027',
    code: 'D6010',
    nameKo: '혈액형 검사',
    nameEn: 'Blood Typing',
    category: 'lab',
    points: 340,
    specialty: ['im', 'sx', 'ob', 'er'],
    commonAliases: ['blood type', 'ABO', 'blood typing', '혈액형', 'cross-match'],
    notes: 'ABO형 및 Rh인자 포함 (참고용)',
  },

  // ── 영상 (Imaging) 10개 ────────────────────────────────────────────────────
  {
    id: 'fc-028',
    code: 'G2101',
    nameKo: '흉부 X선 촬영',
    nameEn: 'Chest X-ray',
    category: 'imaging',
    points: 640,
    specialty: ['im', 'ps', 'sx', 'er'],
    commonAliases: ['CXR', '흉부 X-ray', 'chest X-ray', '흉부 방사선', '흉부 단순'],
    notes: 'PA·AP 방향 포함 (참고용)',
  },
  {
    id: 'fc-029',
    code: 'G2121',
    nameKo: '복부 X선 촬영',
    nameEn: 'Abdominal X-ray',
    category: 'imaging',
    points: 560,
    specialty: ['im', 'gi', 'sx', 'er'],
    commonAliases: ['AXR', 'KUB', '복부 X-ray', '복부 방사선', '복부 단순'],
    notes: '복부 단순 방사선 (참고용)',
  },
  {
    id: 'fc-030',
    code: 'HA431',
    nameKo: '흉부 CT',
    nameEn: 'Chest CT',
    category: 'imaging',
    points: 12400,
    specialty: ['im', 'ps', 'sx', 'er', 'ts'],
    commonAliases: ['chest CT', '흉부 CT', 'CT 흉부', 'thoracic CT'],
    notes: '조영제 유무에 따라 점수 상이 (참고용)',
  },
  {
    id: 'fc-031',
    code: 'HA461',
    nameKo: '복부 CT',
    nameEn: 'Abdominal CT',
    category: 'imaging',
    points: 13200,
    specialty: ['im', 'gi', 'sx', 'er'],
    commonAliases: ['abdominal CT', '복부 CT', 'CT 복부', '복부골반 CT'],
    notes: '복부·골반 포함 가능 (참고용)',
  },
  {
    id: 'fc-032',
    code: 'HA411',
    nameKo: '뇌 CT',
    nameEn: 'Brain CT',
    category: 'imaging',
    points: 11600,
    specialty: ['nr', 'er', 'ns'],
    commonAliases: ['brain CT', '뇌 CT', 'head CT', 'CT 뇌', '두부 CT'],
    notes: '조영제 유무에 따라 점수 상이 (참고용)',
  },
  {
    id: 'fc-033',
    code: 'HE111',
    nameKo: '뇌 MRI',
    nameEn: 'Brain MRI',
    category: 'imaging',
    points: 36800,
    specialty: ['nr', 'ns', 'er'],
    commonAliases: ['brain MRI', '뇌 MRI', 'MRI 뇌', 'head MRI'],
    notes: '급여 기준 요건 확인 필요 (참고용)',
  },
  {
    id: 'fc-034',
    code: 'HE531',
    nameKo: '척추 MRI',
    nameEn: 'Spine MRI',
    category: 'imaging',
    points: 42000,
    specialty: ['nr', 'os', 'ns', 'rh'],
    commonAliases: ['spine MRI', '척추 MRI', 'MRI 척추', 'lumbar MRI'],
    notes: '요추·경추 부위별 상이 (참고용)',
  },
  {
    id: 'fc-035',
    code: 'EB411',
    nameKo: '복부 초음파',
    nameEn: 'Abdominal Ultrasound',
    category: 'imaging',
    points: 8640,
    specialty: ['im', 'gi', 'sx', 'er'],
    commonAliases: ['복부 US', 'abdominal US', 'abdominal ultrasound', '복부 초음파'],
    notes: '급여 기준 요건 확인 필요 (참고용)',
  },
  {
    id: 'fc-036',
    code: 'EB501',
    nameKo: '심장 초음파',
    nameEn: 'Echocardiography',
    category: 'imaging',
    points: 24800,
    specialty: ['cd', 'im', 'er'],
    commonAliases: ['echo', '심장 초음파', 'echocardiography', 'TTE', 'cardiac US'],
    notes: '경흉벽·경식도 방법 상이 (참고용)',
  },
  {
    id: 'fc-037',
    code: 'G2141',
    nameKo: '하지 X선 촬영',
    nameEn: 'Lower Extremity X-ray',
    category: 'imaging',
    points: 520,
    specialty: ['or', 'er', 'sx'],
    commonAliases: ['하지 X-ray', 'leg X-ray', '하지 방사선', 'extremity X-ray'],
    notes: '부위에 따라 점수 상이 (참고용)',
  },

  // ── 협진 (Consultation) 5개 ───────────────────────────────────────────────
  {
    id: 'fc-038',
    code: 'AA157',
    nameKo: '타과 진료 의뢰',
    nameEn: 'Interdepartmental Consultation',
    category: 'consultation',
    points: 1840,
    specialty: ['im', 'sx', 'er', 'pe', 'ob'],
    commonAliases: ['협진', 'consult', '진료 의뢰', '타과 협진', 'consultation'],
    notes: '비용은 의뢰 과별 상이 (참고용)',
  },
  {
    id: 'fc-039',
    code: 'AA100',
    nameKo: '응급 진료',
    nameEn: 'Emergency Medical Care',
    category: 'consultation',
    points: 2480,
    specialty: ['er'],
    commonAliases: ['응급', 'ER visit', 'emergency', '응급실 진료'],
    notes: '중증도에 따라 단계별 상이 (참고용)',
  },
  {
    id: 'fc-040',
    code: 'NN010',
    nameKo: '정신건강의학과 상담',
    nameEn: 'Psychiatric Consultation',
    category: 'consultation',
    points: 2160,
    specialty: ['ps', 'er', 'im'],
    commonAliases: ['정신과 협진', 'psych consult', '정신건강 상담', 'psychiatry'],
    notes: '별도 면담 시간 산정 가능 (참고용)',
  },
  {
    id: 'fc-041',
    code: 'NZ010',
    nameKo: '영양 상담',
    nameEn: 'Nutritional Counseling',
    category: 'consultation',
    points: 1020,
    specialty: ['im', 'gi', 'sx', 'pe'],
    commonAliases: ['영양사 상담', 'dietitian', 'nutrition consult', '영양 교육'],
    notes: '입원 중 영양 평가 포함 (참고용)',
  },
  {
    id: 'fc-042',
    code: 'AA158',
    nameKo: '재활의학과 협진',
    nameEn: 'Rehabilitation Medicine Consultation',
    category: 'consultation',
    points: 1840,
    specialty: ['rm', 'nr', 'or', 'im'],
    commonAliases: ['재활 협진', 'rehab consult', 'PM&R', '재활의학', 'physiatry'],
    notes: '기능 평가 및 재활 계획 참고 (참고용)',
  },

  // ── 약물·처치 (Medication) 5개 ────────────────────────────────────────────
  {
    id: 'fc-043',
    code: 'J0001',
    nameKo: '주사제 조제',
    nameEn: 'Injectable Drug Preparation',
    category: 'medication',
    points: 280,
    specialty: ['im', 'sx', 'er', 'pe'],
    commonAliases: ['주사 조제', 'injection prep', '주사약 조제', 'IV preparation'],
    notes: '조제 건수에 따라 산정 (참고용)',
  },
  {
    id: 'fc-044',
    code: 'J0002',
    nameKo: '경구약 조제',
    nameEn: 'Oral Drug Preparation',
    category: 'medication',
    points: 160,
    specialty: ['im', 'sx', 'er', 'pe'],
    commonAliases: ['경구 조제', 'oral dispensing', '약 조제', 'pharmacy prep'],
    notes: '입원 조제 기준 (참고용)',
  },
  {
    id: 'fc-045',
    code: 'C3920',
    nameKo: '완전 정맥 영양',
    nameEn: 'Total Parenteral Nutrition',
    category: 'medication',
    points: 5680,
    specialty: ['im', 'sx', 'gi', 'icu'],
    commonAliases: ['TPN', '완전 정맥 영양', 'parenteral nutrition', '정맥 영양'],
    notes: '조성에 따라 점수 상이 (참고용)',
  },
  {
    id: 'fc-046',
    code: 'BB001',
    nameKo: '수혈',
    nameEn: 'Blood Transfusion',
    category: 'medication',
    points: 3240,
    specialty: ['im', 'sx', 'he', 'er'],
    commonAliases: ['수혈', 'transfusion', 'blood transfusion', 'pRBC', 'packed RBC'],
    notes: '혈액 성분별 별도 산정 (참고용)',
  },
  {
    id: 'fc-047',
    code: 'J0003',
    nameKo: '항암 주사제 조제',
    nameEn: 'Chemotherapy Drug Preparation',
    category: 'medication',
    points: 1840,
    specialty: ['on', 'he', 'pe'],
    commonAliases: ['항암 조제', 'chemo prep', 'cytotoxic prep', '항암제 조제'],
    notes: '세포독성 약물 전용 클린룸 조제 (참고용)',
  },

  // ── 재활 (Rehab) 2개 ──────────────────────────────────────────────────────
  {
    id: 'fc-048',
    code: 'MM101',
    nameKo: '물리 치료',
    nameEn: 'Physical Therapy',
    category: 'rehab',
    points: 1120,
    specialty: ['rm', 'or', 'nr'],
    commonAliases: ['PT', '물리치료', 'physical therapy', '재활 운동', '치료 운동'],
    notes: '치료 종류 및 시간에 따라 상이 (참고용)',
  },
  {
    id: 'fc-049',
    code: 'MM301',
    nameKo: '욕창 관리',
    nameEn: 'Pressure Ulcer Care',
    category: 'rehab',
    points: 840,
    specialty: ['im', 'sx', 'rm'],
    commonAliases: ['pressure ulcer', '욕창', '욕창 처치', 'decubitus care'],
    notes: '욕창 단계별 처치 방법 상이 (참고용)',
  },

  // ── 간호 (Nursing) 1개 ────────────────────────────────────────────────────
  {
    id: 'fc-050',
    code: 'E0001',
    nameKo: '상처 치료',
    nameEn: 'Wound Care',
    category: 'nursing',
    points: 680,
    specialty: ['sx', 'im', 'er', 'or'],
    commonAliases: ['드레싱', 'dressing', 'wound care', '상처 처치', '창상 처치'],
    notes: '상처 크기·복잡도에 따라 상이 (참고용)',
  },
];

// ---------------------------------------------------------------------------
// Search function — 한국어 / 영어 / 별칭 / 코드 통합 검색
// ---------------------------------------------------------------------------

/**
 * 수가 코드를 검색합니다.
 * 검색 대상: code, nameKo, nameEn, commonAliases
 * 대소문자 비구분, 부분 일치.
 */
export function searchFeeCodes(query: string): FeeCode[] {
  const q = query.trim().toLowerCase();
  if (!q) return FEE_CODES;

  return FEE_CODES.filter((fc) => {
    const haystack = [fc.code, fc.nameKo, fc.nameEn, ...fc.commonAliases]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}

// ---------------------------------------------------------------------------
// Category filter
// ---------------------------------------------------------------------------

/**
 * 카테고리별 수가 코드 목록 반환.
 * 'all' 입력 시 전체 반환.
 */
export function getFeeCodesByCategory(
  category: FeeCategory | 'all',
): FeeCode[] {
  if (category === 'all') return FEE_CODES;
  return FEE_CODES.filter((fc) => fc.category === category);
}

// ---------------------------------------------------------------------------
// Specialty filter
// ---------------------------------------------------------------------------

/**
 * 분과 코드로 관련 수가 코드 목록 반환.
 */
export function getFeeCodesBySpecialty(specialty: string): FeeCode[] {
  const sp = specialty.trim().toLowerCase();
  return FEE_CODES.filter((fc) =>
    fc.specialty.some((s) => s.toLowerCase() === sp),
  );
}
