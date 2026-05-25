/**
 * CP01 — 케이스 발표 템플릿 데이터
 *
 * 의국회의(department conference) 케이스 발표 준비용 구조화된 체크리스트.
 *
 * F250: 모든 항목 정보형/명사형. 액션 동사(처방/투여/시행/권고/진단/처치) 없음.
 * 저작권: 일반 임상 발표 구조 — 특정 가이드라인 본문 포함 없음.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface CasePresentationItem {
  id: string;
  labelKo: string;
  hint: string;
  required: boolean;
}

export interface CasePresentationSection {
  id: string;
  sectionKo: string;
  sectionEn: string;
  items: CasePresentationItem[];
}

export interface CasePresentationTemplate {
  id: string;
  nameKo: string;
  nameEn: string;
  specialty: string;
  sections: CasePresentationSection[];
}

// ---------------------------------------------------------------------------
// Template 1 — 일반 내과 케이스
// ---------------------------------------------------------------------------

const INTERNAL_MEDICINE_TEMPLATE: CasePresentationTemplate = {
  id: 'im-general',
  nameKo: '일반 내과',
  nameEn: 'General IM',
  specialty: 'im',
  sections: [
    {
      id: 'im-cc',
      sectionKo: '주요 증상',
      sectionEn: 'Chief Complaint',
      items: [
        { id: 'im-cc-1', labelKo: '주 호소 증상', hint: '예: 3일간 발열, 기침', required: true },
        { id: 'im-cc-2', labelKo: '증상 발생 시점', hint: '예: 입원 3일 전부터', required: true },
        { id: 'im-cc-3', labelKo: '내원 경로', hint: '예: 외래 → 입원, 응급실 경유', required: false },
      ],
    },
    {
      id: 'im-demographics',
      sectionKo: '환자 기본 정보',
      sectionEn: 'Patient Demographics',
      items: [
        { id: 'im-demo-1', labelKo: '나이/성별', hint: '예: 00세 남/여', required: true },
        { id: 'im-demo-2', labelKo: '직업/사회력', hint: '예: 흡연력, 음주력, 직업', required: false },
        { id: 'im-demo-3', labelKo: '알레르기', hint: '약물/식품 알레르기 유무', required: true },
      ],
    },
    {
      id: 'im-hpi',
      sectionKo: '현병력',
      sectionEn: 'History of Present Illness',
      items: [
        { id: 'im-hpi-1', labelKo: '증상 경과 요약', hint: '시간 순서대로 (onset → now)', required: true },
        { id: 'im-hpi-2', labelKo: '관련 증상', hint: '동반 증상 및 부재 증상', required: true },
        { id: 'im-hpi-3', labelKo: '악화/완화 인자', hint: '예: 운동 시 악화, 휴식 시 호전', required: false },
        { id: 'im-hpi-4', labelKo: '증상의 정도', hint: '예: NRS 통증 점수 0–10', required: false },
      ],
    },
    {
      id: 'im-pmhx',
      sectionKo: '과거력',
      sectionEn: 'Past Medical History',
      items: [
        { id: 'im-pmhx-1', labelKo: '주요 기저 질환', hint: '예: HTN, DM, CKD, 암 병력', required: true },
        { id: 'im-pmhx-2', labelKo: '과거 입원/수술력', hint: '관련 병원 이용력', required: false },
        { id: 'im-pmhx-3', labelKo: '가족력', hint: '유전성/중요 가족력', required: false },
      ],
    },
    {
      id: 'im-meds',
      sectionKo: '복용 약물',
      sectionEn: 'Current Medications',
      items: [
        { id: 'im-meds-1', labelKo: '현재 복용 약물 목록', hint: '약물명, 용량, 복용 기간', required: true },
        { id: 'im-meds-2', labelKo: '최근 약물 변경 사항', hint: '최근 추가/중단 약물', required: false },
        { id: 'im-meds-3', labelKo: 'OTC·건강기능식품', hint: 'OTC 약물 및 보충제', required: false },
      ],
    },
    {
      id: 'im-pe',
      sectionKo: '신체 검진',
      sectionEn: 'Physical Examination',
      items: [
        { id: 'im-pe-1', labelKo: '활력 징후', hint: 'BP, HR, RR, BT, SpO₂', required: true },
        { id: 'im-pe-2', labelKo: '전신 상태', hint: '예: 급성 병색, 의식 명료', required: true },
        { id: 'im-pe-3', labelKo: '주요 계통 소견', hint: '심장·폐·복부·신경계 핵심 소견', required: true },
        { id: 'im-pe-4', labelKo: '주요 이학적 소견', hint: '양성/음성 주요 소견', required: false },
      ],
    },
    {
      id: 'im-labs',
      sectionKo: '검사 결과',
      sectionEn: 'Laboratory Results',
      items: [
        { id: 'im-labs-1', labelKo: 'CBC', hint: 'WBC, Hb, Plt 주요 이상치', required: true },
        { id: 'im-labs-2', labelKo: 'Chemistry panel', hint: 'LFT, BUN/Cr, 전해질', required: true },
        { id: 'im-labs-3', labelKo: '특수 검사', hint: '케이스 관련 바이오마커', required: false },
        { id: 'im-labs-4', labelKo: '배양 결과', hint: '혈액·소변·객담 배양 (해당 시)', required: false },
      ],
    },
    {
      id: 'im-imaging',
      sectionKo: '영상 소견',
      sectionEn: 'Imaging',
      items: [
        { id: 'im-img-1', labelKo: '흉부 X-ray 소견', hint: '주요 이상 소견 요약', required: false },
        { id: 'im-img-2', labelKo: 'CT/MRI/US 소견', hint: '핵심 영상 소견 (해당 시)', required: false },
        { id: 'im-img-3', labelKo: '영상 비교 (이전 vs 현재)', hint: '변화 유무 기술', required: false },
      ],
    },
    {
      id: 'im-assessment',
      sectionKo: '판단 근거',
      sectionEn: 'Assessment',
      items: [
        { id: 'im-asmt-1', labelKo: '주요 병명/분류', hint: '현재 상태 명칭 및 중증도 분류', required: true },
        { id: 'im-asmt-2', labelKo: '감별 질환 목록', hint: '포함/배제 근거 제시', required: true },
        { id: 'im-asmt-3', labelKo: '위험도 분류', hint: '예: CURB-65, APACHE II (해당 시)', required: false },
      ],
    },
    {
      id: 'im-discussion',
      sectionKo: '토의 포인트',
      sectionEn: 'Discussion Points',
      items: [
        { id: 'im-disc-1', labelKo: '핵심 학습 포인트', hint: '이 케이스에서 배울 점', required: true },
        { id: 'im-disc-2', labelKo: '관련 가이드라인 참조', hint: '참고 지침 명칭 (본문 제외)', required: false },
        { id: 'im-disc-3', labelKo: '향후 추적 관찰 항목', hint: '모니터링 지표', required: false },
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
// Template 2 — 외과 수술 케이스
// ---------------------------------------------------------------------------

const SURGERY_TEMPLATE: CasePresentationTemplate = {
  id: 'surgery-general',
  nameKo: '외과',
  nameEn: 'Surgery',
  specialty: 'surgery',
  sections: [
    {
      id: 'sx-cc',
      sectionKo: '주요 증상',
      sectionEn: 'Chief Complaint',
      items: [
        { id: 'sx-cc-1', labelKo: '주 호소 증상', hint: '예: 급성 복통, 외상', required: true },
        { id: 'sx-cc-2', labelKo: '증상 발생 시점 및 경과', hint: '시간 순서 요약', required: true },
      ],
    },
    {
      id: 'sx-demographics',
      sectionKo: '환자 기본 정보',
      sectionEn: 'Patient Demographics',
      items: [
        { id: 'sx-demo-1', labelKo: '나이/성별/BMI', hint: '예: 00세 남/여, BMI 00', required: true },
        { id: 'sx-demo-2', labelKo: '알레르기/마취 금기', hint: '약물 알레르기, 이전 마취 이상 반응', required: true },
      ],
    },
    {
      id: 'sx-pmhx',
      sectionKo: '과거력 및 수술력',
      sectionEn: 'PMHx and Surgical History',
      items: [
        { id: 'sx-pmhx-1', labelKo: '기저 질환', hint: '수술 위험도 관련 기저 질환', required: true },
        { id: 'sx-pmhx-2', labelKo: '과거 수술력', hint: '복강 내 유착 가능성 포함', required: true },
        { id: 'sx-pmhx-3', labelKo: '항응고제·항혈소판제', hint: '복용 약물 및 최종 복용 시점', required: true },
      ],
    },
    {
      id: 'sx-pe',
      sectionKo: '신체 검진',
      sectionEn: 'Physical Examination',
      items: [
        { id: 'sx-pe-1', labelKo: '활력 징후 및 전신 상태', hint: 'BP, HR, RR, BT, 쇼크 징후 유무', required: true },
        { id: 'sx-pe-2', labelKo: '복부 소견', hint: '압통 위치, 복막 자극 징후', required: true },
        { id: 'sx-pe-3', labelKo: '특이 신체 소견', hint: '케이스 관련 주요 이학적 소견', required: false },
      ],
    },
    {
      id: 'sx-labs',
      sectionKo: '수술 전 검사',
      sectionEn: 'Pre-operative Labs',
      items: [
        { id: 'sx-labs-1', labelKo: 'CBC, 응고 검사', hint: 'WBC, Hb, PT/aPTT', required: true },
        { id: 'sx-labs-2', labelKo: '신기능·전해질', hint: 'BUN/Cr, Na/K', required: true },
        { id: 'sx-labs-3', labelKo: 'ECG·흉부 X-ray', hint: '심폐 기능 평가', required: false },
        { id: 'sx-labs-4', labelKo: '영상 소견 요약', hint: 'CT/US 주요 소견', required: false },
      ],
    },
    {
      id: 'sx-op',
      sectionKo: '수술 소견',
      sectionEn: 'Operative Findings',
      items: [
        { id: 'sx-op-1', labelKo: '수술 명칭 및 접근법', hint: '예: 복강경/개복, 수술 술기 명칭', required: true },
        { id: 'sx-op-2', labelKo: '수술 중 주요 소견', hint: '유착·출혈·해부학적 변이 등', required: true },
        { id: 'sx-op-3', labelKo: '수술 시간 및 출혈량', hint: 'Op time, EBL', required: false },
        { id: 'sx-op-4', labelKo: '병리 검체 제출 여부', hint: '검체 종류 및 부위', required: false },
      ],
    },
    {
      id: 'sx-postop',
      sectionKo: '수술 후 경과',
      sectionEn: 'Post-operative Course',
      items: [
        { id: 'sx-postop-1', labelKo: '수술 후 회복 경과', hint: '합병증 유무, 배액관, POD별 경과', required: true },
        { id: 'sx-postop-2', labelKo: '병리 최종 결과', hint: '해당 시 병리 판독 결과', required: false },
        { id: 'sx-postop-3', labelKo: '퇴원 시 상태', hint: '상처 상태, 퇴원 기준 충족 여부', required: false },
      ],
    },
    {
      id: 'sx-discussion',
      sectionKo: '토의 포인트',
      sectionEn: 'Discussion Points',
      items: [
        { id: 'sx-disc-1', labelKo: '수술 결정 근거', hint: '보존적 vs 수술적 접근 판단 근거', required: true },
        { id: 'sx-disc-2', labelKo: '핵심 학습 포인트', hint: '기술적/임상적 배울 점', required: true },
        { id: 'sx-disc-3', labelKo: '합병증 예방 포인트', hint: '이 케이스에서의 위험 관리', required: false },
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
// Template 3 — 응급 케이스
// ---------------------------------------------------------------------------

const EMERGENCY_TEMPLATE: CasePresentationTemplate = {
  id: 'er-general',
  nameKo: '응급',
  nameEn: 'Emergency',
  specialty: 'er',
  sections: [
    {
      id: 'er-triage',
      sectionKo: '트리아지',
      sectionEn: 'Triage',
      items: [
        { id: 'er-tri-1', labelKo: '내원 방법 및 시각', hint: '예: EMS 이송, 도보 내원, 내원 시각', required: true },
        { id: 'er-tri-2', labelKo: '트리아지 분류', hint: '예: KTAS 1–5등급', required: true },
        { id: 'er-tri-3', labelKo: '주 호소 증상', hint: '환자/보호자 진술 그대로', required: true },
      ],
    },
    {
      id: 'er-primary',
      sectionKo: '1차 평가',
      sectionEn: 'Primary Survey (ABCDE)',
      items: [
        { id: 'er-pri-1', labelKo: 'Airway', hint: '기도 개방 여부, 분비물, 이물', required: true },
        { id: 'er-pri-2', labelKo: 'Breathing', hint: 'RR, SpO₂, 호흡음, 보조 근육 사용', required: true },
        { id: 'er-pri-3', labelKo: 'Circulation', hint: 'BP, HR, 피부색, 말초 순환', required: true },
        { id: 'er-pri-4', labelKo: 'Disability', hint: 'GCS, 동공 반응, 국소 신경 결손', required: true },
        { id: 'er-pri-5', labelKo: 'Exposure', hint: '체온, 명백한 손상, 체중', required: false },
      ],
    },
    {
      id: 'er-secondary',
      sectionKo: '2차 평가',
      sectionEn: 'Secondary Survey',
      items: [
        { id: 'er-sec-1', labelKo: '현병력 (SAMPLE)', hint: 'Sx, Allergy, Med, PMHx, Last meal, Events', required: true },
        { id: 'er-sec-2', labelKo: '계통별 신체 검진 소견', hint: '두경부·흉부·복부·사지 소견', required: true },
        { id: 'er-sec-3', labelKo: '응급 검사 결과', hint: '포인트 오브 케어 검사 결과', required: false },
      ],
    },
    {
      id: 'er-resus',
      sectionKo: '안정화 과정',
      sectionEn: 'Resuscitation and Stabilization',
      items: [
        { id: 'er-res-1', labelKo: '초기 안정화 과정', hint: '산소, 수액, 모니터링 내용', required: true },
        { id: 'er-res-2', labelKo: '반응 경과', hint: '활력 징후 변화 추이', required: true },
        { id: 'er-res-3', labelKo: '추가 검사 결과', hint: 'Labs, ECG, 영상 소견', required: false },
      ],
    },
    {
      id: 'er-assessment',
      sectionKo: '판단 근거',
      sectionEn: 'Assessment',
      items: [
        { id: 'er-asmt-1', labelKo: '응급 분류 및 중증도', hint: '현 상태 명칭, 중증도 분류', required: true },
        { id: 'er-asmt-2', labelKo: '감별 질환 목록', hint: '우선 순위별 감별 질환', required: true },
        { id: 'er-asmt-3', labelKo: '위험도 점수', hint: '예: HEART, PERC, Wells (해당 시)', required: false },
      ],
    },
    {
      id: 'er-disposition',
      sectionKo: '최종 결정',
      sectionEn: 'Disposition',
      items: [
        { id: 'er-dis-1', labelKo: '최종 결정', hint: '예: 입원, 퇴원, 전원, 중환자실', required: true },
        { id: 'er-dis-2', labelKo: '결정 근거', hint: '결정 이유 및 기준', required: true },
        { id: 'er-dis-3', labelKo: '전원 시 인계 사항', hint: '해당 시 전원 내용 요약', required: false },
      ],
    },
    {
      id: 'er-teaching',
      sectionKo: '교육 포인트',
      sectionEn: 'Teaching Points',
      items: [
        { id: 'er-teach-1', labelKo: '핵심 학습 포인트', hint: '이 케이스에서 배울 점', required: true },
        { id: 'er-teach-2', labelKo: '시간-위중도 연관성', hint: '시간 지체가 결과에 미치는 영향', required: false },
        { id: 'er-teach-3', labelKo: '관련 스코어/알고리즘', hint: '사용된 임상 도구 참조', required: false },
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
// Template 4 — 소아 케이스
// ---------------------------------------------------------------------------

const PEDIATRICS_TEMPLATE: CasePresentationTemplate = {
  id: 'peds-general',
  nameKo: '소아',
  nameEn: 'Pediatrics',
  specialty: 'peds',
  sections: [
    {
      id: 'peds-cc',
      sectionKo: '주요 증상',
      sectionEn: 'Chief Complaint',
      items: [
        { id: 'peds-cc-1', labelKo: '주 호소 증상', hint: '예: 발열 3일, 구토, 발진', required: true },
        { id: 'peds-cc-2', labelKo: '증상 발생 시점 및 경과', hint: '시간 순서 요약', required: true },
        { id: 'peds-cc-3', labelKo: '보호자 진술 주요 내용', hint: '보호자 표현 그대로 기록', required: false },
      ],
    },
    {
      id: 'peds-demographics',
      sectionKo: '환자 기본 정보',
      sectionEn: 'Patient Demographics',
      items: [
        { id: 'peds-demo-1', labelKo: '나이/성별', hint: '예: 0세 0개월 남/여', required: true },
        { id: 'peds-demo-2', labelKo: '출생력', hint: '재태 주수, 분만 방법, 출생 체중', required: true },
        { id: 'peds-demo-3', labelKo: '알레르기', hint: '식품·약물 알레르기 유무', required: true },
      ],
    },
    {
      id: 'peds-growth',
      sectionKo: '성장 및 발달',
      sectionEn: 'Growth and Development',
      items: [
        { id: 'peds-gr-1', labelKo: '체중/신장/두위 (백분위)', hint: '예: 50th %ile, 성장 곡선 위치', required: true },
        { id: 'peds-gr-2', labelKo: '발달 이정표', hint: '운동/언어/사회성 발달 현황', required: true },
        { id: 'peds-gr-3', labelKo: '최근 체중 변화', hint: '수개월간 성장 추이', required: false },
      ],
    },
    {
      id: 'peds-vacc',
      sectionKo: '예방접종력',
      sectionEn: 'Vaccination History',
      items: [
        { id: 'peds-vacc-1', labelKo: '국가 필수 예방접종 현황', hint: '연령별 완료 여부', required: true },
        { id: 'peds-vacc-2', labelKo: '미접종 항목', hint: '미접종 백신 및 이유', required: false },
      ],
    },
    {
      id: 'peds-pmhx',
      sectionKo: '과거력',
      sectionEn: 'Past Medical History',
      items: [
        { id: 'peds-pmhx-1', labelKo: '기저 질환', hint: '선천성 질환, 만성 질환', required: true },
        { id: 'peds-pmhx-2', labelKo: '과거 입원/수술력', hint: '주요 입원 이력', required: false },
        { id: 'peds-pmhx-3', labelKo: '가족력', hint: '유전 질환, 유사 증상 가족력', required: false },
      ],
    },
    {
      id: 'peds-meds',
      sectionKo: '복용 약물',
      sectionEn: 'Current Medications',
      items: [
        { id: 'peds-meds-1', labelKo: '현재 복용 약물 (kg 기준)', hint: '약물명, 용량(mg/kg), 빈도', required: true },
        { id: 'peds-meds-2', labelKo: '최근 해열제 사용', hint: '종류, 마지막 복용 시각', required: false },
      ],
    },
    {
      id: 'peds-pe',
      sectionKo: '신체 검진',
      sectionEn: 'Physical Examination',
      items: [
        { id: 'peds-pe-1', labelKo: '활력 징후 (연령 정상 범위 대비)', hint: 'BP, HR, RR, BT, SpO₂', required: true },
        { id: 'peds-pe-2', labelKo: '전신 상태/활력 인상', hint: '예: 웃음 반응, 눈 맞춤, 기력', required: true },
        { id: 'peds-pe-3', labelKo: '주요 계통 소견', hint: '이비인후·호흡기·복부·피부 소견', required: true },
        { id: 'peds-pe-4', labelKo: '탈수 평가', hint: '예: 피부 탄력, 구강 점막, 눈물', required: false },
      ],
    },
    {
      id: 'peds-labs',
      sectionKo: '검사 결과',
      sectionEn: 'Laboratory Results',
      items: [
        { id: 'peds-labs-1', labelKo: 'CBC', hint: 'WBC (분획), Hb, Plt 이상치', required: true },
        { id: 'peds-labs-2', labelKo: '감염 지표', hint: 'CRP, ESR, PCT (해당 시)', required: false },
        { id: 'peds-labs-3', labelKo: '특수 검사', hint: '케이스 관련 특수 검사', required: false },
      ],
    },
    {
      id: 'peds-assessment',
      sectionKo: '판단 근거',
      sectionEn: 'Assessment',
      items: [
        { id: 'peds-asmt-1', labelKo: '주요 병명/분류', hint: '현 상태 명칭 및 중증도', required: true },
        { id: 'peds-asmt-2', labelKo: '감별 질환 목록', hint: '연령별 감별 질환 특이 사항 포함', required: true },
      ],
    },
    {
      id: 'peds-discussion',
      sectionKo: '토의 포인트',
      sectionEn: 'Discussion Points',
      items: [
        { id: 'peds-disc-1', labelKo: '핵심 학습 포인트', hint: '소아 특이적 배울 점', required: true },
        { id: 'peds-disc-2', labelKo: '보호자 안내 내용', hint: '안내된 정보 및 보호자 이해 여부', required: false },
        { id: 'peds-disc-3', labelKo: '추적 관찰 항목', hint: '모니터링 지표 및 재내원 기준', required: false },
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
// Exports
// ---------------------------------------------------------------------------

export const CASE_PRESENTATION_TEMPLATES: CasePresentationTemplate[] = [
  INTERNAL_MEDICINE_TEMPLATE,
  SURGERY_TEMPLATE,
  EMERGENCY_TEMPLATE,
  PEDIATRICS_TEMPLATE,
];

/** 모든 템플릿 ID 목록 */
export const TEMPLATE_IDS = CASE_PRESENTATION_TEMPLATES.map((t) => t.id);

/** ID로 템플릿 조회 */
export function getTemplateById(id: string): CasePresentationTemplate | undefined {
  return CASE_PRESENTATION_TEMPLATES.find((t) => t.id === id);
}

/** 템플릿의 전체 항목 수 반환 */
export function getTotalItemCount(template: CasePresentationTemplate): number {
  return template.sections.reduce((sum, s) => sum + s.items.length, 0);
}
