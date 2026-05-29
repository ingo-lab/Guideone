/**
 * CT01 — 임상 팁 시드 데이터 (Clinical Tips seed data)
 *
 * 설계 원칙:
 *   - 완전 오프라인 번들 데이터. DB / 백엔드 호출 없음.
 *   - F250: 모든 tip body 는 정보형/명사형만.
 *     "처방"/"투여"/"시행"/"권고"/"진단" 절대 X.
 *   - 9개 분과 × ~3-4개 팁 = 30개 총 항목.
 *   - authorAlias 는 익명 alias (실제 사용자 정보 X).
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type TipSpecialty =
  | 'im'    // 내과
  | 'sx'    // 외과
  | 'peds'  // 소아과
  | 'obgy'  // 산부인과
  | 'er'    // 응급의학과
  | 'psych' // 정신건강의학과
  | 'neuro' // 신경과
  | 'ortho' // 정형외과
  | 'anes'; // 마취통증의학과

export type TipCategory = 'pearl' | 'pitfall' | 'protocol' | 'efficiency';

export interface ClinicalTip {
  id: string;
  specialty: TipSpecialty;
  specialtyKo: string;
  category: TipCategory;
  categoryKo: string;
  title: string;
  body: string;
  evidenceLevel: 'expert' | 'literature' | 'guideline';
  evidenceLevelKo: string;
  relatedGuidelineKeywords: string[];
  helpfulCount: number;
  createdAt: string;
  authorAlias: string;
}

// ---------------------------------------------------------------------------
// Specialty metadata
// ---------------------------------------------------------------------------

export const TIP_SPECIALTY_META: Record<TipSpecialty, { nameKo: string; nameEn: string }> = {
  im:    { nameKo: '내과',     nameEn: 'Internal Medicine' },
  sx:    { nameKo: '외과',     nameEn: 'Surgery' },
  peds:  { nameKo: '소아과',   nameEn: 'Pediatrics' },
  obgy:  { nameKo: '산부인과', nameEn: 'Ob-Gyn' },
  er:    { nameKo: '응급',     nameEn: 'Emergency' },
  psych: { nameKo: '정신과',   nameEn: 'Psychiatry' },
  neuro: { nameKo: '신경과',   nameEn: 'Neurology' },
  ortho: { nameKo: '정형외과', nameEn: 'Orthopedics' },
  anes:  { nameKo: '마취과',   nameEn: 'Anesthesiology' },
};

export const TIP_SPECIALTY_ORDER: TipSpecialty[] = [
  'im', 'sx', 'er', 'peds', 'obgy', 'neuro', 'ortho', 'psych', 'anes',
];

export const CATEGORY_META: Record<TipCategory, { ko: string; color: 'green' | 'amber' | 'blue' | 'purple' }> = {
  pearl:      { ko: '임상 꿀팁',     color: 'green'  },
  pitfall:    { ko: '주의 사항',     color: 'amber'  },
  protocol:   { ko: '프로토콜 참고', color: 'blue'   },
  efficiency: { ko: '업무 효율',     color: 'purple' },
};

// ---------------------------------------------------------------------------
// Seed data — 30 tips across 9 specialties
// ---------------------------------------------------------------------------

export const CLINICAL_TIPS: ClinicalTip[] = [
  // ── 내과 (Internal Medicine) ──────────────────────────────────────────────
  {
    id: 'tip-im-001',
    specialty: 'im',
    specialtyKo: '내과',
    category: 'pearl',
    categoryKo: '임상 꿀팁',
    title: 'Troponin 상승 시 ACS vs non-cardiac 감별 체크포인트',
    body: 'hsTnI 상승 시 ACS 외에 PE, myocarditis, sepsis, CKD 등 non-cardiac 원인 확인 필요. 12-lead ECG 판독 결과, 흉통 특성, CK-MB/troponin ratio 변화 추이가 감별에 도움이 되는 참고 지표.',
    evidenceLevel: 'guideline',
    evidenceLevelKo: '가이드라인',
    relatedGuidelineKeywords: ['급성 관상동맥 증후군', 'ACS', '고감도 트로포닌'],
    helpfulCount: 142,
    createdAt: '2025-03-12',
    authorAlias: '내과 R3',
  },
  {
    id: 'tip-im-002',
    specialty: 'im',
    specialtyKo: '내과',
    category: 'pitfall',
    categoryKo: '주의 사항',
    title: 'HbA1c 해석 시 용혈·수혈 이력 확인 필요',
    body: '용혈성 빈혈이나 최근 수혈 이력이 있는 경우 HbA1c 값이 실제 혈당 조절 상태를 반영하지 않을 수 있음. 이 경우 fructosamine 또는 GA(glycated albumin) 참고를 통해 보정된 수치를 확인하는 것이 참고 방법.',
    evidenceLevel: 'literature',
    evidenceLevelKo: '문헌',
    relatedGuidelineKeywords: ['당뇨병 진단기준', 'HbA1c', '혈당 모니터링'],
    helpfulCount: 98,
    createdAt: '2025-02-08',
    authorAlias: '내분비 R2',
  },
  {
    id: 'tip-im-003',
    specialty: 'im',
    specialtyKo: '내과',
    category: 'protocol',
    categoryKo: '프로토콜 참고',
    title: '신부전 환자 조영제 사용 전 eGFR 기준 참고',
    body: 'eGFR 30 미만에서 조영제 사용 시 CIN(contrast-induced nephropathy) 위험 증가. 수액 보충 여부, 메트포르민 일시 중단 여부, 조영제 종류(iso-osmolar vs low-osmolar) 및 용량 등 확인 항목.',
    evidenceLevel: 'guideline',
    evidenceLevelKo: '가이드라인',
    relatedGuidelineKeywords: ['CKD', '조영제 신증', 'eGFR'],
    helpfulCount: 187,
    createdAt: '2025-01-20',
    authorAlias: '신장 R4',
  },
  {
    id: 'tip-im-004',
    specialty: 'im',
    specialtyKo: '내과',
    category: 'efficiency',
    categoryKo: '업무 효율',
    title: '아침 회진 전 CBC·BMP 이상치 우선 확인 순서',
    body: 'Na <125 또는 >155, K <3.0 또는 >6.0, Cr 전일 대비 0.3 이상 상승, Hgb <7, WBC >20 또는 <1 항목을 우선 확인하는 순서로 정리하면 중증 이상치 누락 가능성을 줄이는 데 도움이 되는 참고 순서.',
    evidenceLevel: 'expert',
    evidenceLevelKo: '전문가 의견',
    relatedGuidelineKeywords: ['전해질 이상', '빈혈', '급성 신손상'],
    helpfulCount: 231,
    createdAt: '2025-04-03',
    authorAlias: '내과 펠로우',
  },

  // ── 외과 (Surgery) ───────────────────────────────────────────────────────
  {
    id: 'tip-sx-001',
    specialty: 'sx',
    specialtyKo: '외과',
    category: 'protocol',
    categoryKo: '프로토콜 참고',
    title: '복강경 수술 후 첫 식이 시작 타이밍 참고 기준',
    body: '복강경 담낭절제술·맹장절제술 등 단순 수술에서 가스 배출 전 식이 시작(ERP 프로토콜) 적용 여부는 기관 프로토콜 및 술기 결과에 따라 다름. 장음 청진 및 복부 팽만 확인 후 유동식 시작 가능 여부 판단.',
    evidenceLevel: 'guideline',
    evidenceLevelKo: '가이드라인',
    relatedGuidelineKeywords: ['ERAS', '수술 후 식이', '복강경'],
    helpfulCount: 156,
    createdAt: '2025-03-18',
    authorAlias: '외과 R3',
  },
  {
    id: 'tip-sx-002',
    specialty: 'sx',
    specialtyKo: '외과',
    category: 'pitfall',
    categoryKo: '주의 사항',
    title: '복막염 수술 후 WBC 정상화 지연 해석 주의',
    body: '복막염 수술 후 3-5일간 WBC 상승이 지속될 수 있으며 정상 반응 범위에 해당. 그러나 7일 이상 지속되거나 새로운 열, CRP·PCT 상승 동반 시 누출 또는 abscess 여부 확인 필요.',
    evidenceLevel: 'literature',
    evidenceLevelKo: '문헌',
    relatedGuidelineKeywords: ['복막염', '수술 후 감염', 'SSI'],
    helpfulCount: 89,
    createdAt: '2025-02-25',
    authorAlias: '외과 R2',
  },
  {
    id: 'tip-sx-003',
    specialty: 'sx',
    specialtyKo: '외과',
    category: 'pearl',
    categoryKo: '임상 꿀팁',
    title: 'DVT 예방 기계적·약물적 방법 병행 시점 참고',
    body: '복부 대수술 후 출혈 위험이 낮아지는 시점(보통 24-48시간 이후)부터 heparin/LMWH 기반 약물 예방과 압박 스타킹·IPC 기계적 방법 병행이 가이드라인 참고 사항. 고위험 환자는 개별 평가.',
    evidenceLevel: 'guideline',
    evidenceLevelKo: '가이드라인',
    relatedGuidelineKeywords: ['DVT 예방', 'VTE', '정맥혈전색전증'],
    helpfulCount: 112,
    createdAt: '2025-01-15',
    authorAlias: '외과 R4',
  },

  // ── 응급의학과 (Emergency Medicine) ─────────────────────────────────────
  {
    id: 'tip-er-001',
    specialty: 'er',
    specialtyKo: '응급',
    category: 'protocol',
    categoryKo: '프로토콜 참고',
    title: '소아 발열 triage 연령별 체온 기준 참고',
    body: '0-3개월: 38°C 이상에서 즉시 평가(sepsis rule-out 필요). 3-36개월: 39°C 이상에서 원인 평가. 36개월 이상: 성인 기준 준용. 체온 측정 부위(직장/고막/액와)에 따른 보정 수치 확인.',
    evidenceLevel: 'guideline',
    evidenceLevelKo: '가이드라인',
    relatedGuidelineKeywords: ['소아 발열', 'pediatric fever', 'sepsis'],
    helpfulCount: 203,
    createdAt: '2025-04-10',
    authorAlias: '응급 R3',
  },
  {
    id: 'tip-er-002',
    specialty: 'er',
    specialtyKo: '응급',
    category: 'pitfall',
    categoryKo: '주의 사항',
    title: 'LBBB 에서 Sgarbossa criteria 적용 확인',
    body: 'LBBB 또는 우심실 조율(paced rhythm) 환자에서 Sgarbossa criteria 및 modified Sgarbossa criteria 적용으로 acute MI 동반 여부 참고 판독 가능. V1-V4 concordant ST 상승 ≥1mm 또는 concordant ST 하강 ≥1mm 확인.',
    evidenceLevel: 'literature',
    evidenceLevelKo: '문헌',
    relatedGuidelineKeywords: ['STEMI', 'LBBB', 'Sgarbossa'],
    helpfulCount: 145,
    createdAt: '2025-03-05',
    authorAlias: '응급 펠로우',
  },
  {
    id: 'tip-er-003',
    specialty: 'er',
    specialtyKo: '응급',
    category: 'pearl',
    categoryKo: '임상 꿀팁',
    title: '경미 두부 외상 CT 필요성 — Canadian CT Head Rule 참고',
    body: 'GCS 13-15 경미 두부 외상에서 Canadian CT Head Rule 적용으로 CT 필요 여부 참고. GCS <15 at 2h, suspected open/depressed skull fracture, vomiting ≥2회, 60세 이상, amnesia ≥30분 등 high-risk 항목 확인.',
    evidenceLevel: 'guideline',
    evidenceLevelKo: '가이드라인',
    relatedGuidelineKeywords: ['두부 외상', 'Canadian CT Head Rule', 'TBI'],
    helpfulCount: 178,
    createdAt: '2025-02-14',
    authorAlias: '응급 R2',
  },
  {
    id: 'tip-er-004',
    specialty: 'er',
    specialtyKo: '응급',
    category: 'efficiency',
    categoryKo: '업무 효율',
    title: 'Shock 유형 빠른 감별 — RUSH exam 순서 참고',
    body: 'Rapid Ultrasound in SHock(RUSH) 프로토콜로 심장(IVC, 심낭, 심실 기능) → 폐(B-line, pleural effusion) → 복부대동맥 순서로 확인하면 분포성·심인성·폐색성·저혈량성 shock 감별에 도움이 되는 참고 순서.',
    evidenceLevel: 'expert',
    evidenceLevelKo: '전문가 의견',
    relatedGuidelineKeywords: ['shock', 'RUSH exam', 'POCUS'],
    helpfulCount: 219,
    createdAt: '2025-04-22',
    authorAlias: '응급 R4',
  },

  // ── 소아과 (Pediatrics) ───────────────────────────────────────────────────
  {
    id: 'tip-peds-001',
    specialty: 'peds',
    specialtyKo: '소아과',
    category: 'pearl',
    categoryKo: '임상 꿀팁',
    title: '소아 탈수 중증도 판단 참고 지표',
    body: '경도(3-5%): 빠른 갈증, 점막 약간 건조. 중등도(6-9%): 눈 함몰, 피부 탄력 감소, 빠른 맥박. 중증(≥10%): 의식 변화, 냉습피부, 맥박 약화. Capillary refill time >3초는 중증 지표로 참고.',
    evidenceLevel: 'guideline',
    evidenceLevelKo: '가이드라인',
    relatedGuidelineKeywords: ['소아 탈수', 'dehydration', '수액 요법'],
    helpfulCount: 167,
    createdAt: '2025-03-28',
    authorAlias: '소아 R2',
  },
  {
    id: 'tip-peds-002',
    specialty: 'peds',
    specialtyKo: '소아과',
    category: 'pitfall',
    categoryKo: '주의 사항',
    title: '영아 황달 광선치료 기준 — 교정 주수 고려 필요',
    body: '신생아 황달 광선치료 기준은 출생 시간(생후 몇 시간)과 교정 주수에 따라 다름. 조산아(35주 미만)는 만삭아 기준 적용 시 과소치료 위험. AAP nomogram 참조 시 재태 주수 보정 확인.',
    evidenceLevel: 'guideline',
    evidenceLevelKo: '가이드라인',
    relatedGuidelineKeywords: ['신생아 황달', '광선치료', '빌리루빈'],
    helpfulCount: 134,
    createdAt: '2025-01-30',
    authorAlias: '신생아 R3',
  },
  {
    id: 'tip-peds-003',
    specialty: 'peds',
    specialtyKo: '소아과',
    category: 'protocol',
    categoryKo: '프로토콜 참고',
    title: '소아 열성 경련 후 재발 위험 인자 확인 항목',
    body: '초발 열성 경련 후 재발 위험 인자: 발병 연령 <18개월, 가족력 양성, 낮은 체온에서 발생, 체온 상승 짧은 시간 이내 발생. 위험 인자 수에 따른 재발률 참고(0개 15%, 1개 25%, 2개 이상 30-50%).',
    evidenceLevel: 'literature',
    evidenceLevelKo: '문헌',
    relatedGuidelineKeywords: ['열성 경련', '소아 경련', '재발 위험'],
    helpfulCount: 121,
    createdAt: '2025-02-20',
    authorAlias: '소아 펠로우',
  },

  // ── 산부인과 (Ob-Gyn) ─────────────────────────────────────────────────────
  {
    id: 'tip-obgy-001',
    specialty: 'obgy',
    specialtyKo: '산부인과',
    category: 'pearl',
    categoryKo: '임상 꿀팁',
    title: '임신 중 약물 안전성 — PLLR 참고로 변경',
    body: '2015년 이후 FDA가 기존 A/B/C/D/X 카테고리를 PLLR(Pregnancy and Lactation Labeling Rule)로 전환. 임부·수유부 약물 사용 시 구버전 카테고리 대신 최신 PLLR 라벨 및 LactMed 참고 권장.',
    evidenceLevel: 'guideline',
    evidenceLevelKo: '가이드라인',
    relatedGuidelineKeywords: ['임신 중 약물', 'PLLR', '수유 안전'],
    helpfulCount: 89,
    createdAt: '2025-03-08',
    authorAlias: '산부인과 R2',
  },
  {
    id: 'tip-obgy-002',
    specialty: 'obgy',
    specialtyKo: '산부인과',
    category: 'pitfall',
    categoryKo: '주의 사항',
    title: '임신성 고혈압 vs 자간전증 감별 확인 항목',
    body: '임신성 고혈압은 혈압만 상승(≥140/90), 자간전증은 단백뇨(≥300mg/24h) 또는 end-organ dysfunction 동반. 두통, 시야 변화, 상복부 통증, 혈소판 감소 동반 시 severe feature 해당 여부 확인.',
    evidenceLevel: 'guideline',
    evidenceLevelKo: '가이드라인',
    relatedGuidelineKeywords: ['자간전증', '임신성 고혈압', 'PIH'],
    helpfulCount: 156,
    createdAt: '2025-02-05',
    authorAlias: '산부인과 R3',
  },
  {
    id: 'tip-obgy-003',
    specialty: 'obgy',
    specialtyKo: '산부인과',
    category: 'efficiency',
    categoryKo: '업무 효율',
    title: '산전 검사 시기별 주요 항목 요약 참고',
    body: '초기(8-12주): 혈액형, CBC, 혈당, 갑상선, HIV, 풍진, B형간염. 중기(16-20주): 쿼드검사 또는 NIPT, 정밀 초음파. 후기(24-28주): GDM 선별(OGTT), GBS(35-37주). 기관별 프로토콜 확인 필요.',
    evidenceLevel: 'expert',
    evidenceLevelKo: '전문가 의견',
    relatedGuidelineKeywords: ['산전 검사', '임신 초기 선별', 'GDM'],
    helpfulCount: 198,
    createdAt: '2025-04-15',
    authorAlias: '산부인과 R4',
  },

  // ── 정신건강의학과 (Psychiatry) ────────────────────────────────────────────
  {
    id: 'tip-psych-001',
    specialty: 'psych',
    specialtyKo: '정신과',
    category: 'pitfall',
    categoryKo: '주의 사항',
    title: '항정신병약물 시작 전 QTc 기저치 확인 필요',
    body: '할로페리돌, 퀘티아핀, 지프라시돈 등 QTc 연장 가능성이 있는 항정신병약물 시작 전 12-lead ECG 기저치 확인. QTc >500ms 또는 남성 450ms·여성 470ms 초과 시 심장과 협의 필요 여부 평가.',
    evidenceLevel: 'guideline',
    evidenceLevelKo: '가이드라인',
    relatedGuidelineKeywords: ['항정신병약물', 'QTc 연장', '조현병'],
    helpfulCount: 143,
    createdAt: '2025-03-22',
    authorAlias: '정신과 R3',
  },
  {
    id: 'tip-psych-002',
    specialty: 'psych',
    specialtyKo: '정신과',
    category: 'pearl',
    categoryKo: '임상 꿀팁',
    title: '급성 초조 환자 단계적 접근 참고 순서',
    body: '1단계: 언어적 안심(de-escalation) → 2단계: 경구 benzodiazepine 또는 경구 항정신병약물 → 3단계: 근주 옵션(lorazepam ± haloperidol ± diphenhydramine). 각 단계에서 EPS 위험 및 호흡 모니터링.',
    evidenceLevel: 'expert',
    evidenceLevelKo: '전문가 의견',
    relatedGuidelineKeywords: ['급성 초조', '비자발적 치료', 'de-escalation'],
    helpfulCount: 167,
    createdAt: '2025-01-25',
    authorAlias: '정신과 R2',
  },
  {
    id: 'tip-psych-003',
    specialty: 'psych',
    specialtyKo: '정신과',
    category: 'protocol',
    categoryKo: '프로토콜 참고',
    title: 'NMS(신경이완제 악성 증후군) 조기 인식 참고',
    body: 'NMS 4대 징후: 고체온, 근강직, 자율신경계 불안정, 의식 변화. CPK 상승(>10배 정상), 백혈구 증가, 크레아티닌 상승 동반. 항정신병약물 시작/증량/교체 후 수일 이내 발생 시 확인 필요.',
    evidenceLevel: 'literature',
    evidenceLevelKo: '문헌',
    relatedGuidelineKeywords: ['NMS', '신경이완제 악성증후군', 'CPK'],
    helpfulCount: 195,
    createdAt: '2025-02-18',
    authorAlias: '정신과 펠로우',
  },

  // ── 신경과 (Neurology) ────────────────────────────────────────────────────
  {
    id: 'tip-neuro-001',
    specialty: 'neuro',
    specialtyKo: '신경과',
    category: 'protocol',
    categoryKo: '프로토콜 참고',
    title: '급성 뇌졸중 의심 시 NIHSS 빠른 확인 항목',
    body: 'NIHSS 11개 항목 중 실무 우선 확인: 의식 수준(1a/1b/1c), 주시(2), 시야(3), 안면 마비(4), 상지 운동(5a/5b). 5개 항목만으로도 중증도 초기 추정 가능. 총점 기록 후 시계열 모니터링 필요.',
    evidenceLevel: 'guideline',
    evidenceLevelKo: '가이드라인',
    relatedGuidelineKeywords: ['급성 뇌졸중', 'NIHSS', 'tPA'],
    helpfulCount: 212,
    createdAt: '2025-04-05',
    authorAlias: '신경과 R3',
  },
  {
    id: 'tip-neuro-002',
    specialty: 'neuro',
    specialtyKo: '신경과',
    category: 'pitfall',
    categoryKo: '주의 사항',
    title: 'Seizure vs 실신 — 구분 체크포인트',
    body: '간질성 경련 특징: 발작 중 舌 교상, 발작 후 혼돈(postictal state), 방뇨. 실신(vasovagal) 특징: 경고 증상(어지럼·시야 흐림), 빠른 회복, 체위성. 단순 강직이나 짧은 경련 동작은 실신에서도 발생 가능(convulsive syncope).',
    evidenceLevel: 'literature',
    evidenceLevelKo: '문헌',
    relatedGuidelineKeywords: ['경련', '실신', 'epilepsy 감별'],
    helpfulCount: 178,
    createdAt: '2025-03-15',
    authorAlias: '신경과 R2',
  },
  {
    id: 'tip-neuro-003',
    specialty: 'neuro',
    specialtyKo: '신경과',
    category: 'pearl',
    categoryKo: '임상 꿀팁',
    title: '두통 적색 신호(Red Flags) 체크리스트',
    body: 'SNOOP4: Systemic symptoms/signs, Neurologic symptoms, Onset sudden(thunderclap), Older age >50(new/progressive), Prior headache history change, Positional, Papilledema, Precipitated by valsalva. 1개 이상 해당 시 뇌영상 우선 검토.',
    evidenceLevel: 'guideline',
    evidenceLevelKo: '가이드라인',
    relatedGuidelineKeywords: ['두통 red flags', 'thunderclap', 'SAH'],
    helpfulCount: 256,
    createdAt: '2025-02-10',
    authorAlias: '신경과 펠로우',
  },

  // ── 정형외과 (Orthopedics) ───────────────────────────────────────────────
  {
    id: 'tip-ortho-001',
    specialty: 'ortho',
    specialtyKo: '정형외과',
    category: 'pearl',
    categoryKo: '임상 꿀팁',
    title: '오타와 발목 규칙(Ottawa Ankle Rules) 적용 참고',
    body: '발목 외상에서 X-ray 필요 여부 참고: Malleolar zone — 외과/내과 후면 6cm 압통 또는 족관절 체중 부하 불가. Midfoot zone — 5th metatarsal base 또는 navicular 압통. 규칙 음성 시 골절 가능성 낮음.',
    evidenceLevel: 'guideline',
    evidenceLevelKo: '가이드라인',
    relatedGuidelineKeywords: ['Ottawa rules', '발목 골절', '족관절'],
    helpfulCount: 189,
    createdAt: '2025-03-25',
    authorAlias: '정형외과 R3',
  },
  {
    id: 'tip-ortho-002',
    specialty: 'ortho',
    specialtyKo: '정형외과',
    category: 'pitfall',
    categoryKo: '주의 사항',
    title: '고관절 골절 수술 후 VTE 예방 기간 참고',
    body: '고관절 전치환술 후 VTE 예방 최소 기간은 AAOS/ACCP 가이드라인 기준 28-35일. 단기(10-14일)만 적용 시 퇴원 후 DVT/PE 위험 상존. 항응고제 종류(LMWH·DOAC·아스피린) 선택은 환자 위험도 및 출혈 위험 평가 후 결정.',
    evidenceLevel: 'guideline',
    evidenceLevelKo: '가이드라인',
    relatedGuidelineKeywords: ['고관절 치환술', 'VTE 예방', 'LMWH'],
    helpfulCount: 143,
    createdAt: '2025-01-18',
    authorAlias: '정형외과 R4',
  },
  {
    id: 'tip-ortho-003',
    specialty: 'ortho',
    specialtyKo: '정형외과',
    category: 'efficiency',
    categoryKo: '업무 효율',
    title: '급성 연부조직 손상 초기 PRICE 원칙 참고',
    body: 'Protection(보호), Rest(휴식), Ice(냉찜질 20분 간격), Compression(압박), Elevation(거상). 급성 연부조직 손상 초기 48-72시간 비약물적 참고 원칙. 신체 검진 및 신경혈관 상태 확인 순서.',
    evidenceLevel: 'expert',
    evidenceLevelKo: '전문가 의견',
    relatedGuidelineKeywords: ['PRICE 원칙', '연부조직 손상', '염좌'],
    helpfulCount: 134,
    createdAt: '2025-04-08',
    authorAlias: '정형외과 R2',
  },

  // ── 마취통증의학과 (Anesthesiology) ──────────────────────────────────────
  {
    id: 'tip-anes-001',
    specialty: 'anes',
    specialtyKo: '마취과',
    category: 'protocol',
    categoryKo: '프로토콜 참고',
    title: '전신마취 전 금식 — ASA 가이드라인 참고 기준',
    body: 'ASA 기준 금식: 맑은 액체(물·차·과일주스·스포츠음료) 2시간 전, 경식(토스트·크래커) 6시간 전, 일반 식사 8시간 전. 모유 4시간, 분유/우유 6시간. 응급 수술 시 개별 위험-이득 평가 필요.',
    evidenceLevel: 'guideline',
    evidenceLevelKo: '가이드라인',
    relatedGuidelineKeywords: ['마취 전 금식', 'NPO', 'ASA 가이드라인'],
    helpfulCount: 221,
    createdAt: '2025-03-02',
    authorAlias: '마취과 R3',
  },
  {
    id: 'tip-anes-002',
    specialty: 'anes',
    specialtyKo: '마취과',
    category: 'pitfall',
    categoryKo: '주의 사항',
    title: 'Succinylcholine 금기 확인 — 고칼륨혈증 위험',
    body: '화상(48-72시간 이후), 척수 손상, 장기 부동화, 심각한 근육 손상 환자에서 succinylcholine 사용 시 high-dose potassium 방출로 심정지 가능. 이런 상황에서 rocuronium 대체 사용 참고.',
    evidenceLevel: 'literature',
    evidenceLevelKo: '문헌',
    relatedGuidelineKeywords: ['succinylcholine', '근이완제', '고칼륨혈증'],
    helpfulCount: 176,
    createdAt: '2025-02-28',
    authorAlias: '마취과 R2',
  },
  {
    id: 'tip-anes-003',
    specialty: 'anes',
    specialtyKo: '마취과',
    category: 'pearl',
    categoryKo: '임상 꿀팁',
    title: '어려운 기도 예측 — LEMON 체크리스트 참고',
    body: 'Look externally(외형적 어려움), Evaluate 3-3-2(개구/하악/갑상윤상거리), Mallampati score, Obstruction(기도 폐색), Neck mobility(경추 운동). Mallampati III-IV + 개구 제한 + 비만 조합 시 사전 준비 항목 확인.',
    evidenceLevel: 'expert',
    evidenceLevelKo: '전문가 의견',
    relatedGuidelineKeywords: ['어려운 기도', 'LEMON', '기도 관리'],
    helpfulCount: 198,
    createdAt: '2025-01-10',
    authorAlias: '마취과 펠로우',
  },
];
