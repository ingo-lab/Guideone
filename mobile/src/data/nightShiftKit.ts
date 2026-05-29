/**
 * Round 192 — NS01 당직 서바이벌 키트 (Night Shift Survival Kit)
 *
 * 설계 원칙:
 *   - 완전 오프라인 번들 데이터. DB / 백엔드 호출 없음.
 *   - F250: 모든 체크리스트 항목은 정보형/명사형만.
 *     "처방"/"투여"/"시행"/"권고"/"처치" 절대 X.
 *   - relatedScoreIds — clinicalScores.ts 의 실제 ClinicalScoreId 참조.
 *   - relatedDrugIds  — drugDoseCatalog.ts 의 실제 drug id 참조.
 *   - 9개 분과 × 5개 프로토콜 = 45개 총 항목.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type NightShiftSpecialty =
  | 'im'       // 내과
  | 'sx'       // 외과
  | 'peds'     // 소아과
  | 'obgyn'    // 산부인과
  | 'em'       // 응급의학과
  | 'psych'    // 정신건강의학과
  | 'neuro'    // 신경과
  | 'ortho'    // 정형외과
  | 'anes';    // 마취통증의학과

export type ProtocolUrgency = 'critical' | 'high' | 'moderate';

export interface NightShiftProtocol {
  id: string;
  specialty: NightShiftSpecialty;
  /** 한국어 프로토콜 명칭 */
  title: string;
  /** 영문 명칭 */
  titleEn: string;
  urgency: ProtocolUrgency;
  /** 이런 상황에서 — 상황 설명 */
  when: string;
  /**
   * 초기 대응 체크리스트.
   * 모든 항목은 정보형/명사형 — F250 액션 동사 금지.
   * 5-8개 항목.
   */
  checklist: string[];
  /** clinicalScores.ts 의 ClinicalScoreId 참조 (없으면 빈 배열) */
  relatedScoreIds: string[];
  /** drugDoseCatalog.ts 의 drug id 참조 (없으면 빈 배열) */
  relatedDrugIds: string[];
  /** 가이드라인 검색 키워드 */
  relatedGuidelineKeywords: string[];
  /** R1 실용 팁 1-2개 */
  tips: string[];
}

export interface NightShiftSpecialtyMeta {
  id: NightShiftSpecialty;
  nameKo: string;
  nameEn: string;
  emoji: string;
}

// ---------------------------------------------------------------------------
// Specialty metadata
// ---------------------------------------------------------------------------

export const NIGHT_SHIFT_SPECIALTIES: Record<NightShiftSpecialty, NightShiftSpecialtyMeta> = {
  im:    { id: 'im',    nameKo: '내과',            nameEn: 'Internal Medicine',  emoji: '🫀' },
  sx:    { id: 'sx',    nameKo: '외과',            nameEn: 'Surgery',            emoji: '🔪' },
  peds:  { id: 'peds',  nameKo: '소아과',          nameEn: 'Pediatrics',         emoji: '👶' },
  obgyn: { id: 'obgyn', nameKo: '산부인과',        nameEn: 'OB/GYN',            emoji: '🤱' },
  em:    { id: 'em',    nameKo: '응급의학과',      nameEn: 'Emergency Medicine', emoji: '🚨' },
  psych: { id: 'psych', nameKo: '정신건강의학과',  nameEn: 'Psychiatry',         emoji: '🧠' },
  neuro: { id: 'neuro', nameKo: '신경과',          nameEn: 'Neurology',          emoji: '⚡' },
  ortho: { id: 'ortho', nameKo: '정형외과',        nameEn: 'Orthopedics',        emoji: '🦴' },
  anes:  { id: 'anes',  nameKo: '마취통증의학과',  nameEn: 'Anesthesiology',     emoji: '💉' },
};

// ---------------------------------------------------------------------------
// Protocol definitions
// ---------------------------------------------------------------------------

export const NIGHT_SHIFT_PROTOCOLS: NightShiftProtocol[] = [

  // =========================================================================
  // 내과 (Internal Medicine) × 5
  // =========================================================================

  {
    id: 'im-hyperkalemia',
    specialty: 'im',
    title: '고칼륨혈증',
    titleEn: 'Hyperkalemia',
    urgency: 'critical',
    when: 'K+ > 6.0 mEq/L 또는 심전도 변화 (peaked T wave, wide QRS, sine wave) 확인 시',
    checklist: [
      '심전도 즉시 확인 — peaked T wave, PR 연장, QRS 확장, sine wave 패턴 여부',
      '혈중 K+ 재확인 (hemolysis 위음성 가능성 참고)',
      '신기능 지표 (creatinine, BUN) 및 소변량 확인',
      'ABG 확인 — 대사성 산증 동반 여부 (acidosis 시 K+ 세포 외 이동 참고)',
      '심전도 변화 동반 시 → 심장 보호 목적 calcium 정맥 요법 검토 관련 상급의 연락 필요',
      'K+ 배설 증가 또는 세포 내 이동을 위한 중재 검토 — 상급의 지시에 따름',
      '원인 약물 (ACEi, ARB, K+-sparing 이뇨제, NSAID) 확인 및 중단 여부 검토',
      '투석 여부 (KDIGO AKI Stage, 신대체요법 기준) 상급의와 상의',
    ],
    relatedScoreIds: ['kdigo-aki'],
    relatedDrugIds: ['furosemide'],
    relatedGuidelineKeywords: ['고칼륨혈증', '전해질 이상', '심전도 변화'],
    tips: [
      '심전도 없이 수치만 보면 위험 — 반드시 ECG 확인 후 상급의 보고',
      '가성 고칼륨혈증 (hemolysis) 흔함 — 재채혈 후 확인',
    ],
  },

  {
    id: 'im-hypoglycemia',
    specialty: 'im',
    title: '저혈당',
    titleEn: 'Hypoglycemia',
    urgency: 'critical',
    when: '혈당 < 70 mg/dL (증상 동반) 또는 < 54 mg/dL (무증상) 확인 시',
    checklist: [
      '혈당 즉시 재확인 (포도당 50% IV 또는 경구 당 섭취 전 재측정 포인트)',
      '의식 수준 확인 (GCS, 지남력)',
      '경구 섭취 가능 여부 판단 — 의식 저하 시 경구 불가',
      '포도당 정맥 요법 또는 경구 당 보충 관련 상급의 지시 확인',
      '원인 약물 확인 (인슐린 용량, 설폰요소제 복용 여부)',
      '혈당 회복 후 1-2시간 내 재측정 — 재발 위험 모니터링',
      '설폰요소제 유발 저혈당 → 지속 주의 (반감기 길어 재발 가능성)',
      '원인 파악 (식사 부족, 과다 인슐린, 감염, 간기능 저하)',
    ],
    relatedScoreIds: [],
    relatedDrugIds: ['metformin', 'insulin_glargine'],
    relatedGuidelineKeywords: ['저혈당', '인슐린', '혈당 관리'],
    tips: [
      '의식 저하 시 무조건 경구 섭취 시도 금지 — 흡인 위험',
      '회복 후에도 원인 파악 없이 관찰만 하면 재발 — 인슐린 기록 반드시 확인',
    ],
  },

  {
    id: 'im-chest-pain',
    specialty: 'im',
    title: '급성 흉통',
    titleEn: 'Acute Chest Pain',
    urgency: 'critical',
    when: '새로 발생한 흉통 또는 기존과 다른 양상의 흉통 호소 시',
    checklist: [
      '12유도 심전도 즉시 확인 — ST 변화, 새로운 LBBB, T wave 역전 여부',
      '활력징후 확인 (혈압 양측 측정 포함 — 대동맥 박리 감별)',
      '고위험 징후 확인: 방산통(좌측 팔/턱), 발한, 구역, 실신 동반 여부',
      'Troponin (high-sensitivity), BNP, D-dimer 검사 관련 상급의 지시 확인',
      '산소포화도 모니터링 — 저산소혈증 여부',
      'CXR 확인 — 기흉, 흉막삼출, 종격 확장 여부',
      '대동맥 박리 의심 시 — CT angiography 요청 전 수축기 혈압 양측 비교',
      '즉시 상급의 (내과/심장내과) 연락 및 경과 보고',
    ],
    relatedScoreIds: ['news2'],
    relatedDrugIds: ['heparin_ufh', 'enoxaparin', 'apixaban'],
    relatedGuidelineKeywords: ['급성 흉통', 'ACS', '심전도 변화', 'STEMI', 'NSTEMI'],
    tips: [
      '혈압이 낮고 맥박이 빠르면 "cardiogenic shock 까지 갈 수 있다" 생각하고 즉시 상급의 호출',
      'STEMI 의심 심전도 나오면 혼자 판단하지 말고 즉시 전공의 → 교수 보고 체계 가동',
    ],
  },

  {
    id: 'im-febrile-neutropenia',
    specialty: 'im',
    title: '발열 + 호중구감소증',
    titleEn: 'Febrile Neutropenia',
    urgency: 'critical',
    when: '항암 치료 중인 환자에서 체온 38°C 이상 + ANC < 500/uL 또는 < 1,000/uL 이면서 48시간 내 < 500 예상 시',
    checklist: [
      'ANC 수치 확인 (CBC + diff) — 호중구감소증 기준 충족 여부',
      '감염 focus 평가: 구강/피부/혈관 내 카테터/항문 주위 검사 (직장 수지 검사 금기)',
      '혈액 배양 2 세트 (말초 + 중심 정맥 카테터 각각) 채취 후 결과 대기',
      '소변 배양, 흉부 X-ray 검사 결과 확인',
      '경험적 항생제 요법 시작 타이밍 — 상급의 지시 확인 (1시간 이내 목표)',
      'Hickman/Port 등 중심 카테터 상태 확인 — 발적/삼출 여부',
      '고위험/저위험 분류 (MASCC 점수 참고) 관련 상급의 판단 요청',
      '항진균제 필요성 — 72시간 이후에도 발열 지속 시 상급의 판단 참고',
    ],
    relatedScoreIds: ['news2'],
    relatedDrugIds: ['ceftriaxone', 'vancomycin'],
    relatedGuidelineKeywords: ['발열성 호중구감소증', '항암 치료', 'FN', 'MASCC'],
    tips: [
      '항생제 시작 전 반드시 혈액 배양 — 항생제 후 배양은 결과 해석 어려움',
      '이 환자군은 "안정해 보여도" 빠르게 악화 가능 — 1시간 이내 항생제 목표 기억',
    ],
  },

  {
    id: 'im-aki',
    specialty: 'im',
    title: '급성 신손상',
    titleEn: 'Acute Kidney Injury',
    urgency: 'high',
    when: '48시간 내 Cr 0.3 mg/dL 이상 상승 또는 기저치의 1.5배 이상, 소변량 < 0.5 mL/kg/h x 6시간 이상',
    checklist: [
      'KDIGO AKI 병기 확인 (Cr 변화량 또는 소변량 기준)',
      '소변량 모니터링 — Foley 삽입 필요성 검토 (상급의 지시)',
      '신전성 원인 검토: 수액 상태, 출혈, 심박출량 저하',
      '신성 원인 검토: 신독성 약물 (NSAID, 조영제, 아미노글리코사이드, 반코마이신)',
      '신후성 원인 검토: 요로 폐색 — 방광 초음파 또는 도뇨관 잔뇨 확인',
      '전해질 이상 (K+, bicarbonate) 확인 — 고칼륨혈증 감시',
      '신독성 약물 중단 또는 감량 검토 — 상급의 지시 확인',
      '수액 소생술 필요성 및 목표 판단 — 과다 수액도 AKI 악화 가능성 참고',
    ],
    relatedScoreIds: ['kdigo-aki'],
    relatedDrugIds: ['furosemide', 'vancomycin'],
    relatedGuidelineKeywords: ['급성 신손상', 'AKI', 'KDIGO', '신독성'],
    tips: [
      'Foley 없으면 소변량 측정 불가 — AKI Stage 2 이상이면 Foley 필요성 상급의와 상의',
      '조영제 CT 찍기 전 eGFR 확인 습관 들이기',
    ],
  },

  // =========================================================================
  // 외과 (Surgery) × 5
  // =========================================================================

  {
    id: 'sx-postop-bleeding',
    specialty: 'sx',
    title: '수술 후 출혈',
    titleEn: 'Post-operative Bleeding',
    urgency: 'critical',
    when: '수술 후 드레인 출혈량 급증, 혈역학적 불안정, 혈색소 급격 저하 확인 시',
    checklist: [
      '활력징후 즉시 확인 — 혈압 저하, 빈맥 여부 (쇼크 지표)',
      '드레인 배액량 및 색깔 확인 — 신선혈 여부',
      '혈액 검사 (CBC, PT/aPTT, fibrinogen) 결과 확인',
      '수혈 필요성 — 혈색소 기준 및 활력징후 종합 판단 (상급의 지시)',
      '응고 이상 여부 — 혈소판, PT/aPTT 결과 확인',
      '항응고제/항혈소판제 복용 이력 확인',
      'IV 라인 확보 및 수액 유지 상태 확인',
      '즉시 담당 외과 전공의/교수 연락 — 재수술 여부 판단은 상급의 결정',
    ],
    relatedScoreIds: ['news2'],
    relatedDrugIds: ['heparin_ufh', 'enoxaparin'],
    relatedGuidelineKeywords: ['수술 후 출혈', '쇼크', '수혈'],
    tips: [
      '담당 외과 연락 전 활력징후 트렌드 정리해두면 전화 보고 훨씬 효율적',
      '혈압 유지되어도 빈맥 지속이면 내부 출혈 의심 — 안심하지 말 것',
    ],
  },

  {
    id: 'sx-bowel-obstruction',
    specialty: 'sx',
    title: '장폐색',
    titleEn: 'Bowel Obstruction',
    urgency: 'high',
    when: '복통, 구토, 복부 팽창, 가스/변 배출 중단 호소 또는 복부 X-ray에서 공기-액체 층(air-fluid level) 확인',
    checklist: [
      '복부 X-ray (supine + erect) 결과 확인 — 공기-액체 층, 소장 확장 여부',
      '활력징후 및 복부 검진 (압통, 반발 압통, 장음) 확인',
      '절대 금식 (NPO) 상태 유지 확인',
      '비위관 삽입 필요성 — 상급의 지시 (감압 목적)',
      '수액 요법 상태 및 전해질 확인',
      '혈액 검사: WBC, CRP, lactate 확인 — 교액 의심 시 elevated lactate 참고',
      'CT 복부 (조영 포함) 필요성 — 상급의 판단 요청',
      '폐쇄 원인 (장유착, 탈장, 종양) 이력 확인',
    ],
    relatedScoreIds: ['news2'],
    relatedDrugIds: [],
    relatedGuidelineKeywords: ['장폐색', '소장폐색', '복부 X-ray'],
    tips: [
      '교액성 폐색은 6-8시간 내 장 괴사 가능 — 발열/빈맥/통증 악화면 즉시 상급의 호출',
      'Lactate 수치 놓치지 말 것 — 장 허혈 감별에 중요',
    ],
  },

  {
    id: 'sx-ssi',
    specialty: 'sx',
    title: '수술 부위 감염',
    titleEn: 'Surgical Site Infection',
    urgency: 'high',
    when: '수술 후 30일 이내 수술 부위의 발적, 온감, 부종, 화농성 삼출 확인 시',
    checklist: [
      'SSI 분류 확인 (표재성/심부/장기·체강) — 깊이 및 범위 평가',
      '창상 상태 기록 — 발적 범위, 삼출물 색깔/양, 봉합 상태',
      '전신 감염 징후 확인 — 발열, 빈맥, WBC, CRP',
      '표재성 SSI → 창상 개방 및 배액 필요성 (상급의 지시)',
      '심부 SSI → CT 또는 초음파로 농양 확인 필요성 (상급의 판단)',
      '배양 검체 채취 전 항생제 변경 여부 상급의 확인',
      '당뇨 환자 혈당 관리 상태 확인 (SSI 고위험)',
      'Necrotizing fasciitis 감별 — 불균형적 통증, 수포, 피부 괴사, 악취 여부',
    ],
    relatedScoreIds: ['news2'],
    relatedDrugIds: ['vancomycin', 'ceftriaxone'],
    relatedGuidelineKeywords: ['수술 부위 감염', 'SSI', '창상 감염', '괴사근막염'],
    tips: [
      'Necrotizing fasciitis 는 "보이는 것보다 범위 넓음" — 통증이 과도하거나 피부 색 변화 즉시 상급의 호출',
      '창상 사진 찍어 경과 문서화 습관 들이기',
    ],
  },

  {
    id: 'sx-dvt',
    specialty: 'sx',
    title: '심부정맥혈전증',
    titleEn: 'Deep Vein Thrombosis',
    urgency: 'high',
    when: '일측성 하지 부종, 발적, 통증 (특히 장딴지 압통) 수술 후 환자에서 확인 시',
    checklist: [
      'Wells DVT 점수 계산 — 임상적 가능성 평가 참고',
      '하지 정맥 초음파 필요성 — 상급의 판단 요청',
      'D-dimer 수치 확인 (수술 후 상승 가능 — 해석 주의)',
      '폐색전증 증상 확인 — 호흡 곤란, 흉통, 산소포화도 저하',
      '항응고 요법 시작 가능성 — 수술 후 출혈 위험과 균형 검토 (상급의 결정)',
      '하지 압박스타킹 착용 상태 확인 (예방 조치)',
      '거동 상태 확인 — 조기 보행 가능 여부',
      '이전 DVT/PE 병력 및 혈전 위험 인자 확인',
    ],
    relatedScoreIds: ['wells-dvt'],
    relatedDrugIds: ['enoxaparin', 'heparin_ufh', 'apixaban'],
    relatedGuidelineKeywords: ['심부정맥혈전증', 'DVT', '폐색전증', 'Wells 점수'],
    tips: [
      'PE 증상 동반 시 즉시 응급 평가 — Wells PE 점수 + D-dimer + CT-PA 고려',
      '수술 후 항응고제 시작 타이밍은 출혈 vs 혈전 위험 균형 — 반드시 상급의 결정',
    ],
  },

  {
    id: 'sx-postop-fever',
    specialty: 'sx',
    title: "수술 후 발열 (5 W's)",
    titleEn: "Post-operative Fever — 5 W's",
    urgency: 'moderate',
    when: '수술 후 발열 (체온 > 38°C 이상) 발생 시 — 원인 감별 필요',
    checklist: [
      "발열 시점에 따른 원인 감별 참고 (5 W's 체계)",
      '1-2일: Wind — 무기폐 (폐 청진, SpO2, 심호흡 교육 참고)',
      '3-5일: Water — 요로 감염 (소변 검사, 도뇨관 상태 확인)',
      '5-7일: Wound — 수술 부위 감염 (창상 확인)',
      '5일+: Walking — DVT (하지 부종, 통증 확인)',
      'Wonder Drugs — 약물열 (최근 새 약물, 항생제 반응 확인)',
      '혈액 배양 2 세트 — 균혈증 가능성 배제 목적',
      '전신 감염 지표 확인 (WBC, CRP, PCT)',
    ],
    relatedScoreIds: ['news2'],
    relatedDrugIds: ['ceftriaxone', 'vancomycin'],
    relatedGuidelineKeywords: ['수술 후 발열', '무기폐', '수술 합병증'],
    tips: [
      "5 W's 외워두면 발열 보고 시 체계적으로 원인 나열 가능 — 상급의에게 좋은 인상",
      '수술 1-2일 발열은 대부분 무기폐 — 과도한 항생제보다 심호흡 먼저',
    ],
  },

  // =========================================================================
  // 소아과 (Pediatrics) × 5
  // =========================================================================

  {
    id: 'peds-febrile-seizure',
    specialty: 'peds',
    title: '소아 발열 경련',
    titleEn: 'Febrile Seizure',
    urgency: 'critical',
    when: '6개월-6세 소아에서 발열과 함께 전신 경련 발생 시',
    checklist: [
      '경련 지속 시간 확인 — 15분 이상 지속 시 상급의 즉시 호출',
      '기도 확보 및 SpO2 모니터링 — 회복 자세 (lateral decubitus)',
      '활력징후 및 의식 수준 (AVPU) 확인',
      '발열 원인 평가 — 발열 source 탐색 (이염, 인두염, UTI)',
      '단순 vs 복잡 발열 경련 감별 참고',
      '단순: 15분 미만, 전신, 1회, 24시간 내 재발 없음',
      '복잡: 15분 이상 OR 국소 OR 24시간 내 재발 → 상급의 판단 필요',
      '뇌막 자극 징후 확인 (항강직, Kernig/Brudzinski) — 수막염 감별 중요',
    ],
    relatedScoreIds: ['news2'],
    relatedDrugIds: ['acetaminophen'],
    relatedGuidelineKeywords: ['발열 경련', '소아 경련', '뇌전증', '수막염'],
    tips: [
      '경련 중 입에 물건 넣지 말 것 — 기도 확보는 자세 교정으로',
      '첫 발열 경련 부모 불안 매우 높음 — 설명 및 재발 교육 필수',
    ],
  },

  {
    id: 'peds-bronchiolitis',
    specialty: 'peds',
    title: '세기관지염',
    titleEn: 'Bronchiolitis',
    urgency: 'high',
    when: '2세 이하 영아에서 콧물, 기침, 수유 불량, 천명음(wheeze), 흉부 함몰 등 하기도 감염 증상',
    checklist: [
      'SpO2 및 호흡 수 확인 — SpO2 < 90% 또는 호흡 부전 징후 시 상급의 즉시 호출',
      '수유 및 수분 섭취 상태 — 탈수 징후 평가 (눈물, 구강 건조)',
      '흉부 함몰 (sternal/intercostal retractions) 정도 확인',
      '경증/중증도/중증 분류 — RDAI 또는 임상 기준 참고',
      '비강 흡인 필요성 — 코막힘으로 수유 어려운 경우',
      '산소 보충 필요성 — SpO2 < 92% 기준 (상급의 지시)',
      'RSV 검사 결과 참고 (관리 방향 영향 제한적이나 격리 목적)',
      '기관지 확장제/스테로이드 효과 제한적 — 상급의 확인 후 결정',
    ],
    relatedScoreIds: [],
    relatedDrugIds: ['salbutamol', 'acetaminophen'],
    relatedGuidelineKeywords: ['세기관지염', 'RSV', '소아 하기도 감염'],
    tips: [
      '세기관지염에 기관지 확장제 큰 효과 없음 — 과도한 개입보다 관찰 및 지지 요법',
      '부모에게 "수유량" 이 핵심 지표 설명 — 잘 먹으면 귀가, 못 먹으면 입원',
    ],
  },

  {
    id: 'peds-dehydration',
    specialty: 'peds',
    title: '소아 탈수',
    titleEn: 'Pediatric Dehydration',
    urgency: 'high',
    when: '구토, 설사, 발열 이후 소아에서 처짐, 구강 건조, 눈물 감소, 소변 감소 확인 시',
    checklist: [
      '탈수 중증도 평가 — 경증/중등도/중증 분류 (체중 감소 % 기준 참고)',
      '피부 긴장도(skin turgor), 눈물, 구강 점막, 눈 함몰 여부',
      '의식 수준 및 활력징후 확인 (중증 탈수 시 빈맥, 혈압 저하)',
      '소변 색깔 및 소변량 확인 (농축 소변 — 탈수 지표)',
      '전해질 검사 (Na+, K+) 결과 확인 — 저나트륨혈증/고나트륨혈증 감별',
      '경구 수분 보충 가능성 평가 — 구토 지속 시 제한',
      '수분 요법 경로 및 용량 — 상급의 지시에 따름',
      '구토 원인 확인 — 장염, 뇌압 상승, 장중첩증 감별',
    ],
    relatedScoreIds: [],
    relatedDrugIds: ['acetaminophen'],
    relatedGuidelineKeywords: ['소아 탈수', '수분 요법', '장염', '구토'],
    tips: [
      '체중 측정 가능하면 탈수 정도 계산에 유용 — 이전 체중과 비교',
      '장중첩증 의심 (영아, 담즙성 구토, 혈변) 시 즉시 상급의 호출',
    ],
  },

  {
    id: 'peds-asthma',
    specialty: 'peds',
    title: '소아 천식 악화',
    titleEn: 'Pediatric Asthma Exacerbation',
    urgency: 'critical',
    when: '천식 기저 질환 소아에서 기침, 천명음, 호흡 곤란, SpO2 저하 악화 시',
    checklist: [
      'SpO2 및 호흡 수 즉시 확인 — 중증 지표: SpO2 < 90%, 보조 호흡근 사용, 청색증',
      '흉부 청진 — 전반적 천명음 또는 "silent chest" (무음 = 매우 위험)',
      '중증도 분류 (경증/중등도/중증/생명 위협)',
      '흡입 기관지 확장제 (SABA) 반응 평가 — 상급의 지시 후 흡입',
      'PEFR 또는 FEV1 측정 가능 시 기저치 대비 비교',
      '산소 보충 필요성 — SpO2 목표 > 94% (상급의 지시)',
      '전신 스테로이드 필요성 — 중등도 이상 시 상급의 결정',
      '개선 없거나 악화 시 즉시 상급의 호출 — 기관 삽관 준비 여부 판단',
    ],
    relatedScoreIds: [],
    relatedDrugIds: ['salbutamol', 'budesonide_formoterol'],
    relatedGuidelineKeywords: ['소아 천식', '기관지 경련', '천명음', 'SABA'],
    tips: [
      '"Silent chest" (청진 시 소리 없음) = 매우 나쁜 징후, 즉시 상급의 호출',
      '흡입기 사용 기법 확인 — 제대로 못 쓰면 효과 없음',
    ],
  },

  {
    id: 'peds-neonatal-jaundice',
    specialty: 'peds',
    title: '신생아 황달',
    titleEn: 'Neonatal Jaundice',
    urgency: 'high',
    when: '신생아(생후 28일 이내)에서 공막 또는 피부 황달 확인 시',
    checklist: [
      '출생 후 시간 수 확인 — 생후 24시간 이내 황달 = 병적 황달 (즉시 상급의 호출)',
      '총 빌리루빈 (TCB 또는 혈청 TSB) 수치 확인',
      '광선 요법 기준 확인 — Bhutani nomogram 또는 AAP 기준 참고',
      '직접/간접 빌리루빈 분리 — 직접 빌리루빈 상승 시 담도 폐쇄 감별',
      '혈액형, Coombs 검사 결과 확인 (용혈성 황달 감별)',
      '수유 상태 및 체중 감소율 확인 (수유 부족성 황달 가능성)',
      '광선 요법 중 수분 섭취 상태 및 눈 가리개 착용 확인',
      '교환 수혈 기준 도달 여부 — 상급의 판단',
    ],
    relatedScoreIds: [],
    relatedDrugIds: [],
    relatedGuidelineKeywords: ['신생아 황달', '빌리루빈', '광선 요법', '용혈'],
    tips: [
      '24시간 이내 황달은 무조건 병적 — "생리적 황달은 2-3일 이후" 기억',
      '광선 요법 중 눈 가리개 위치 확인 — 노출 시 각막 손상 위험',
    ],
  },

  // =========================================================================
  // 산부인과 (OB/GYN) × 5
  // =========================================================================

  {
    id: 'obgyn-pph',
    specialty: 'obgyn',
    title: '산후 출혈',
    titleEn: 'Postpartum Hemorrhage',
    urgency: 'critical',
    when: '분만 후 24시간 이내 출혈량 500 mL 이상 (질식분만) 또는 1,000 mL 이상 (제왕절개), 또는 혈역학적 불안정',
    checklist: [
      '출혈량 정량 확인 — 패드 무게, 흡입통 용량 측정',
      '원인 4T 감별: Tone (자궁 이완), Tissue (잔류 태반), Trauma (열상), Thrombin (응고 이상)',
      '자궁 수축 상태 확인 — 자궁 저부 촉진 (이완 여부)',
      '활력징후 및 의식 수준 모니터링 — 쇼크 지표 주의',
      '정맥 라인 확보 (대구경 2 라인) 및 수액 상태 확인',
      '혈액 검사 (CBC, 응고 검사, 혈액형) 결과 확인',
      '자궁 수축제 사용 — 상급의 지시에 따름',
      '즉시 담당 산과 전공의/교수 연락 — 수술적 대응 가능성 판단',
    ],
    relatedScoreIds: ['news2'],
    relatedDrugIds: [],
    relatedGuidelineKeywords: ['산후 출혈', 'PPH', '자궁 이완', '산과 출혈'],
    tips: [
      'PPH 는 분 단위로 악화 — 500 mL 넘으면 즉시 상급의 보고하고 출혈 원인 4T 체크',
      '자궁 저부 딱딱하면 자궁 이완 아님 — 태반 잔류, 열상 등 다른 원인 탐색',
    ],
  },

  {
    id: 'obgyn-preeclampsia',
    specialty: 'obgyn',
    title: '자간전증',
    titleEn: 'Preeclampsia',
    urgency: 'critical',
    when: '임신 20주 이후 혈압 140/90 mmHg 이상 + 단백뇨 (300 mg/24h 이상 또는 단백/크레아티닌 비 0.3 이상) 확인 시',
    checklist: [
      '혈압 재확인 (15분 간격 2회 이상) — 수치 기록',
      '단백뇨 검사 결과 확인 (소변 검사 + 단백/Cr 비)',
      '중증 징후 확인: 두통, 시각 이상, 상복부/RUQ 통증, 폐부종, 경련',
      '혈액 검사: CBC (혈소판), LFT, LDH, 크레아티닌 — HELLP 감별',
      '태아 심음 모니터링 상태 확인',
      '항경련 예방 목적 마그네슘 사용 — 상급의 지시',
      '혈압 조절 약물 관련 — 상급의 결정',
      '분만 시기 결정 — 상급의/교수 판단 (임신 주수 고려)',
    ],
    relatedScoreIds: [],
    relatedDrugIds: [],
    relatedGuidelineKeywords: ['자간전증', '자간증', 'HELLP', '임신 고혈압'],
    tips: [
      'RUQ 통증 + 혈소판 감소 + LFT 상승 = HELLP 가능성 — 즉시 상급의 호출',
      '마그네슘 독성 (호흡 저하, 심부건 반사 소실) 모니터링 필수',
    ],
  },

  {
    id: 'obgyn-fetal-distress',
    specialty: 'obgyn',
    title: '태아 심박수 이상',
    titleEn: 'Fetal Heart Rate Abnormality',
    urgency: 'critical',
    when: '태아 심박 모니터링에서 Category III 패턴, 지속적 만기 하강, 장기 서맥 확인 시',
    checklist: [
      'NST/CTG 파형 확인 — Category 분류 (I/II/III 기준 참고)',
      '즉시 담당 산과 전공의/교수 연락 (Category III = 즉각 대응)',
      '산모 체위 변경 — 좌측 측와위 (대정맥 압박 해제)',
      '산소 공급 — 상급의 지시에 따름',
      '자궁 수축 억제제 사용 여부 — 상급의 결정',
      '제대 탈출 여부 내진 확인 — 상급의 지시',
      '응급 제왕절개 준비 가능성 — 수술실 팀 사전 연락 여부 상급의 확인',
      '현재 분만 진행 상태 (경관 개대, 소실, 태위) 확인',
    ],
    relatedScoreIds: [],
    relatedDrugIds: [],
    relatedGuidelineKeywords: ['태아 심박수', '태아 곤란증', 'NST', 'CTG'],
    tips: [
      'Category III 는 즉각 대응 — 전화하면서 동시에 체위 변경 시작',
      '파형 인쇄해서 상급의에게 직접 보여주는 것이 전화 설명보다 빠름',
    ],
  },

  {
    id: 'obgyn-preterm-labor',
    specialty: 'obgyn',
    title: '조기 진통',
    titleEn: 'Preterm Labor',
    urgency: 'high',
    when: '임신 37주 미만 규칙적 자궁 수축 + 경관 변화 (개대 또는 소실) 확인 시',
    checklist: [
      '임신 주수 정확한 확인 (마지막 생리일 또는 초음파 기준)',
      '자궁 수축 간격 및 강도 확인 — 모니터링',
      '경관 내진 상태 확인 (개대 cm, 소실 %, 선진부 위치)',
      '감염 징후 확인 — 양수 파열 여부 (pooling, ferning, Nitrazine test)',
      'GBS 검사 결과 확인 (양수 파열 시 항생제 필요성)',
      '태아 심박 모니터링 상태 확인',
      '자궁 수축 억제 가능성 — 상급의 판단 (주수 고려)',
      '폐 성숙 촉진 스테로이드 필요성 — 상급의 결정',
    ],
    relatedScoreIds: [],
    relatedDrugIds: [],
    relatedGuidelineKeywords: ['조기 진통', '조산', '양수 파열', '자궁 경부'],
    tips: [
      '34주 이전 분만 예상 시 스테로이드 (폐 성숙) 타이밍 놓치지 않도록 상급의 빨리 연락',
      '양수 파열 여부 확인이 중요 — PPROM vs preterm labor 관리 방향 달라짐',
    ],
  },

  {
    id: 'obgyn-ectopic',
    specialty: 'obgyn',
    title: '자궁외임신',
    titleEn: 'Ectopic Pregnancy',
    urgency: 'critical',
    when: '가임기 여성에서 복통 + 무월경 + 질 출혈 3징후 또는 쇼크 징후 확인 시',
    checklist: [
      'hCG 수치 확인 (임신 여부 확인)',
      '활력징후 확인 — 쇼크 징후 (저혈압, 빈맥, 어지럼)',
      '경질 초음파 소견 — 자궁 내 임신낭 확인 여부 (IUP 없으면 자궁외임신 의심)',
      '혈색소, 혈액형, 교차적합 검사 결과 확인',
      '복강 내 출혈 의심 시 — 복부 초음파 (Morrison pouch fluid 확인)',
      '혈역학적 불안정 시 즉시 산과 상급의/교수 연락 — 응급 수술 가능성',
      '혈역학적 안정 + hCG 낮음 → 약물 요법 가능성 상급의 판단',
      'Rh 음성 혈액형 확인 — 면역 글로불린 필요성 검토',
    ],
    relatedScoreIds: ['news2'],
    relatedDrugIds: [],
    relatedGuidelineKeywords: ['자궁외임신', '이소성 임신', '복강 내 출혈'],
    tips: [
      'IUP 보인다고 자궁외임신 100% 배제 안 됨 — 이형성 임신 드물게 가능',
      '쇼크 징후 있으면 초음파 기다리지 말고 즉시 상급의 호출',
    ],
  },

  // =========================================================================
  // 응급의학과 (Emergency Medicine) × 5
  // =========================================================================

  {
    id: 'em-cardiac-arrest',
    specialty: 'em',
    title: '심정지 (ACLS)',
    titleEn: 'Cardiac Arrest — ACLS',
    urgency: 'critical',
    when: '의식 없고 맥박 촉지 안 되는 환자 확인 시',
    checklist: [
      '반응 없음 + 무호흡 확인 → 즉시 팀 소집 및 CODE BLUE 선언',
      '맥박 확인 (10초 이내) — 없으면 흉부 압박 시작',
      '고품질 CPR 확인: 분당 100-120회, 5-6cm 깊이, 완전 이완',
      '제세동기 부착 — 리듬 분석 (VF/pVT vs PEA/Asystole)',
      'VF/pVT → 즉각 제세동 후 CPR 재개',
      'PEA/Asystole → 가역 원인 4H4T 탐색 동시 CPR 지속',
      '기도 관리 (BVM 또는 LMA/ETT) — 과환기 피하기 (분당 10회)',
      '약물 (에피네프린, 아미오다론) 관련 — 상급의/팀 리더 지시',
    ],
    relatedScoreIds: ['news2'],
    relatedDrugIds: ['heparin_ufh'],
    relatedGuidelineKeywords: ['심정지', 'CPR', 'ACLS', '제세동', 'VF'],
    tips: [
      '팀 리더 역할 분명히 — 각자 역할 분담 없으면 효율 떨어짐',
      '인터럽션 10초 이내 — CPR 멈추는 시간 최소화가 핵심',
    ],
  },

  {
    id: 'em-anaphylaxis',
    specialty: 'em',
    title: '아나필락시스',
    titleEn: 'Anaphylaxis',
    urgency: 'critical',
    when: '알레르기 유발 요인 노출 후 두드러기/혈관부종 + 호흡 곤란 또는 혈압 저하 확인 시',
    checklist: [
      '활력징후 즉시 확인 — 혈압 저하, 빈맥, 산소포화도',
      '원인 물질 제거 또는 노출 중단 (수액 또는 약물 중단)',
      '에피네프린 근육 주사 — 즉각적 1차 대응 (상급의 지시)',
      '기도 확보 상태 확인 — 혀/인두 부종, 쉰 목소리 여부',
      '누운 자세 + 하지 거상 (혈압 저하 시) 또는 반좌위 (호흡 곤란 시)',
      '산소 보충 — SpO2 목표 > 95%',
      '항히스타민제, 스테로이드 — 2차 대응 (에피네프린 우선)',
      '에피네프린 반복 사용 가능성 — 5-15분 간격, 상급의 지시',
    ],
    relatedScoreIds: ['news2'],
    relatedDrugIds: ['salbutamol'],
    relatedGuidelineKeywords: ['아나필락시스', '알레르기 쇼크', '에피네프린'],
    tips: [
      '에피네프린이 1차 치료 — 항히스타민만 쓰면 사망 위험. "에피 먼저" 기억',
      '퇴원 후 재발 가능성 (biphasic reaction) — 최소 4시간 관찰 필요',
    ],
  },

  {
    id: 'em-stroke',
    specialty: 'em',
    title: '급성 뇌졸중',
    titleEn: 'Acute Stroke',
    urgency: 'critical',
    when: '갑작스러운 편측 마비, 언어 장애, 안면 비대칭, 시야 이상, 심한 두통 중 하나 이상 확인 시',
    checklist: [
      'FAST 확인: Face 비대칭, Arm 편측 약화, Speech 장애, Time 발생 시각',
      '정확한 증상 발생 시각 확인 (Last Known Well) — tPA 가능 여부 결정에 중요',
      '신경학적 검진 — NIHSS 점수 참고 평가',
      '즉시 뇌 CT (조영 없이) — 출혈성 vs 허혈성 감별',
      '활력징후 및 혈당 확인 — 저혈당 유사 증상 감별',
      'tPA 적응증 확인 (발생 4.5시간 이내, 금기 없는 경우) — 상급의 신경과 협진',
      '혈압 관리 기준 — 허혈성/출혈성 목표 상이 (상급의 지시)',
      '즉시 신경과 또는 뇌졸중 팀 연락',
    ],
    relatedScoreIds: ['nihss'],
    relatedDrugIds: ['heparin_ufh', 'apixaban'],
    relatedGuidelineKeywords: ['뇌졸중', 'tPA', '혈전용해', 'CT', 'NIHSS'],
    tips: [
      '"시간이 뇌다" — 발생 시각 확인이 tPA 가능 여부를 결정함. 반드시 물어볼 것',
      'CT 결과 나오기 전 혈압 강하 시도 주의 — 출혈인지 확인 전 강하 금기',
    ],
  },

  {
    id: 'em-sepsis',
    specialty: 'em',
    title: '패혈증',
    titleEn: 'Sepsis',
    urgency: 'critical',
    when: '감염 의심 + qSOFA 2점 이상 (의식 변화, 호흡 수 22 이상, 수축기 혈압 100 이하) 또는 NEWS2 상승',
    checklist: [
      'qSOFA 점수 확인 (의식 변화 + 호흡 수 + 혈압)',
      '감염 source 확인 — 폐/요로/복강/피부 등 focus 탐색',
      '혈액 배양 2 세트 채취 (항생제 시작 전)',
      '혈액 검사: Lactate, CBC, CRP, PCT, 신기능, 간기능, 응고',
      'Lactate 2 mmol/L 이상 → 패혈쇼크 가능성 — 즉시 수액 요법 (상급의 지시)',
      '항생제 시작 타이밍 — 1시간 이내 목표 (상급의 지시 후 시작)',
      '활력징후 모니터링 (지속 관찰 — 간격 단축)',
      '즉시 상급의/내과 협진 — ICU 입실 여부 판단',
    ],
    relatedScoreIds: ['qsofa', 'news2'],
    relatedDrugIds: ['ceftriaxone', 'vancomycin'],
    relatedGuidelineKeywords: ['패혈증', 'Sepsis-3', '패혈쇼크', 'qSOFA'],
    tips: [
      '항생제는 배양 후 1시간 이내 — "배양 → 항생제" 순서 기억',
      'Lactate 수치 높으면 겉으로 안정적으로 보여도 위험 — 반복 측정',
    ],
  },

  {
    id: 'em-airway',
    specialty: 'em',
    title: '기도 확보',
    titleEn: 'Airway Management',
    urgency: 'critical',
    when: '의식 저하 (GCS 8 이하), 기도 보호 반사 소실, 상기도 폐색, 호흡 부전 징후 확인 시',
    checklist: [
      '의식 수준 확인 (GCS 점수) — 8 이하면 기도 보호 능력 저하',
      '상기도 폐색 징후 확인 — stridor, 쉰 목소리, 목 부종',
      '자세 교정 — 두부 후굴-턱 들기 (head tilt-chin lift) 또는 턱 밀기 (jaw thrust)',
      'BVM 환기 가능 여부 확인 — 흉부 상승 확인',
      '흡인기 준비 — 구강 분비물 제거',
      '기관 삽관 필요성 — 상급의 판단 (기도관리 기준)',
      '어려운 기도 예측 지표 확인 (LEMON 평가)',
      '산소 보충 — pre-oxygenation 목표 SpO2 > 94%',
    ],
    relatedScoreIds: ['news2'],
    relatedDrugIds: [],
    relatedGuidelineKeywords: ['기도 확보', '기관 삽관', 'RSI', '어려운 기도'],
    tips: [
      'GCS 8 이하 = 기관 삽관 고려 기준 — 상급의에게 미리 알릴 것',
      '흡인 준비 없이 기도 시도하면 구토물 흡인 위험 — 흡인기 먼저',
    ],
  },

  // =========================================================================
  // 정신건강의학과 (Psychiatry) × 5
  // =========================================================================

  {
    id: 'psych-suicide-risk',
    specialty: 'psych',
    title: '자살 위험 평가',
    titleEn: 'Suicide Risk Assessment',
    urgency: 'critical',
    when: '자해/자살 생각, 시도, 또는 징후를 보이는 환자 확인 시',
    checklist: [
      '안전 확인 — 환자 곁에 머물며 단독 공간 최소화',
      '직접적 질문 허용 — "지금 스스로 해치고 싶은 생각이 있으신가요?"',
      'Columbia Suicide Severity Rating Scale (C-SSRS) 참고 평가',
      '위험 인자 확인: 이전 자해 시도, 계획 및 수단 접근성, 고립 상태',
      '현재 자해 수단 (약물, 날카로운 물건) 환경 제거 가능 여부 확인',
      '정신건강의학과 전공의/교수 즉시 연락',
      '가족 또는 보호자 연락 가능 여부 확인',
      '1:1 관찰 (sitter) 필요성 — 상급의 판단',
    ],
    relatedScoreIds: [],
    relatedDrugIds: [],
    relatedGuidelineKeywords: ['자살 위험', '자해', '정신과 응급', 'C-SSRS'],
    tips: [
      '자살 질문이 자살을 유발하지 않음 — 직접 물어보는 것이 더 안전',
      '계획 + 수단 보유 = 즉각적 고위험 — 상급의 즉시 호출',
    ],
  },

  {
    id: 'psych-acute-psychosis',
    specialty: 'psych',
    title: '급성 정신병',
    titleEn: 'Acute Psychosis',
    urgency: 'high',
    when: '환각, 망상, 와해된 언행, 행동 조절 어려움 등 급성 정신병 증상 확인 시',
    checklist: [
      '안전 환경 확인 — 위험 물건 제거, 팀원 2인 이상 접근',
      '기질성 원인 감별 — 혈당, 전해질, 산소포화도, 체온, 섬망 여부',
      '약물/알코올 복용 이력 확인',
      '현재 정신과 약물 복용 여부 및 복용 순응도 확인',
      '흥분 수준 평가 (BARS 또는 CIWA 참고)',
      '진정 필요성 — 상급의 지시에 따름',
      '정신건강의학과 전공의 연락 및 경과 보고',
      '입원 필요성 — 자해/타해 위험 포함 상급의 판단',
    ],
    relatedScoreIds: [],
    relatedDrugIds: ['risperidone'],
    relatedGuidelineKeywords: ['급성 정신병', '정신과 응급', '흥분 조절', '섬망'],
    tips: [
      '기질성 원인 (저혈당, 전해질 이상) 항상 먼저 배제 — 혈당 확인 빠름',
      '정신과 환자도 신체 질환 동반 가능 — 신체 증상 무시하지 말 것',
    ],
  },

  {
    id: 'psych-delirium',
    specialty: 'psych',
    title: '섬망',
    titleEn: 'Delirium',
    urgency: 'high',
    when: '입원 환자에서 주의력 저하, 의식 수준 변동, 지남력 장애, 행동 변화 확인 시',
    checklist: [
      'CAM (Confusion Assessment Method) 기준 참고 평가',
      '급성 발생 + 변동적 경과 + 주의력 저하 + 와해된 사고 = 섬망',
      '기저 원인 탐색 (PINCH ME 기억법 참고)',
      'P: Pain (통증), I: Infection (감염), N: Nutrition (영양 결핍)',
      'C: Constipation (변비), H: Hydration (탈수), M: Medication (약물)',
      'E: Environment (환경 — 낯선 환경, 소음, 조명)',
      '도뇨관/정맥 라인 등 불필요한 유치관 제거 가능성 검토',
      '비약물적 접근 우선 — 재정위 (시계, 달력, 가족 방문), 정상 수면/각성 주기',
    ],
    relatedScoreIds: [],
    relatedDrugIds: ['risperidone'],
    relatedGuidelineKeywords: ['섬망', '의식 변화', 'CAM', '급성 혼돈'],
    tips: [
      '할로페리돌/쿼티아핀 사용 전 ECG 확인 (QTc) — 상급의 지시 확인',
      '섬망은 증상 — 원인 치료 없이 진정제만 쓰면 악화 가능',
    ],
  },

  {
    id: 'psych-alcohol-withdrawal',
    specialty: 'psych',
    title: '알코올 금단',
    titleEn: 'Alcohol Withdrawal',
    urgency: 'high',
    when: '과도한 음주 이력 환자에서 마지막 음주 후 6-24시간 내 손 떨림, 발한, 빈맥, 불안, 구역 확인 시',
    checklist: [
      'CIWA-Ar 점수 확인 — 중증도 평가 참고',
      '마지막 음주 시각 확인 (금단 타이밍 추정)',
      '진전 (tremor) 정도, 발한, 심박수, 혈압 모니터링',
      '전해질 (Mg2+, K+, phosphate), 혈당, 간기능 검사 확인',
      '티아민 (비타민 B1) 결핍 위험 — Wernicke 뇌증 예방 참고 (상급의 지시)',
      '벤조디아제핀 필요성 — CIWA-Ar 기준에 따라 상급의 결정',
      '발작 이력 확인 (이전 알코올 금단 발작)',
      '자해/타해 위험 평가 포함 정신건강의학과 연락',
    ],
    relatedScoreIds: [],
    relatedDrugIds: ['lithium'],
    relatedGuidelineKeywords: ['알코올 금단', 'CIWA', 'Wernicke', '벤조디아제핀'],
    tips: [
      '티아민 (비타민 B1) 보충은 포도당 주기 전에 — 포도당 → Wernicke 악화 가능',
      'CIWA 8점 이상 → 적극적 대응 고려 — 상급의 빨리 연락',
    ],
  },

  {
    id: 'psych-nms',
    specialty: 'psych',
    title: '신경이완제 악성 증후군',
    titleEn: 'Neuroleptic Malignant Syndrome (NMS)',
    urgency: 'critical',
    when: '항정신병 약물 또는 메토클로프라미드 복용 후 발열 + 근육 강직 + 의식 변화 + 자율신경 이상 확인 시',
    checklist: [
      '4대 증상 확인: 고열, 근육 강직, 의식 변화, 자율신경 이상 (빈맥, 혈압 변동, 발한)',
      '원인 약물 즉시 중단 — 상급의 지시 확인',
      '체온 확인 (체온 38°C 이상 — 중추성 고열 특성)',
      'CK (creatine kinase) 수치 확인 — 수만 이상 상승 가능 (횡문근 용해)',
      '신기능 (Cr, BUN), 전해질, CBC 확인',
      '수액 요법 — 횡문근 용해증 예방 목적 (상급의 지시)',
      '중환자실 이송 가능성 — 상급의 판단',
      '즉시 정신건강의학과 + 내과 협진 요청',
    ],
    relatedScoreIds: [],
    relatedDrugIds: ['risperidone'],
    relatedGuidelineKeywords: ['NMS', '신경이완제 악성 증후군', '고열 + 강직', '횡문근 용해'],
    tips: [
      'NMS vs 세로토닌 증후군 감별 중요 — NMS = 서서히 진행, 납관 강직 / Serotonin = 빠름, 간대성 경련',
      'CK 수만 이상 = ICU 이송 가능성 — 즉시 상급의 연락',
    ],
  },

  // =========================================================================
  // 신경과 (Neurology) × 5
  // =========================================================================

  {
    id: 'neuro-status-epilepticus',
    specialty: 'neuro',
    title: '뇌전증 지속상태',
    titleEn: 'Status Epilepticus',
    urgency: 'critical',
    when: '5분 이상 지속되는 경련 또는 2회 이상 경련 사이 의식 회복 없는 경우',
    checklist: [
      '경련 시작 시각 정확히 기록 — 5분 기준 경과 시간 확인',
      '기도 확보 및 SpO2 모니터링 — 회복 자세 또는 흡인 방지',
      '혈당 즉시 확인 — 저혈당 유발 경련 감별 및 교정',
      '정맥 라인 확보 (굵은 라인 우선)',
      '활력징후 모니터링 지속',
      '1차 항경련제 사용 시기 — 상급의 지시에 따름',
      '2차/3차 약물 필요성 — 5분 이내 중단 없으면 상급의 즉시 호출',
      '원인 파악 — 항경련제 불순응, 전해질 이상, 뇌종양, 감염',
    ],
    relatedScoreIds: [],
    relatedDrugIds: ['ceftriaxone'],
    relatedGuidelineKeywords: ['뇌전증 지속상태', '경련', '항경련제', 'SE'],
    tips: [
      '혈당 확인은 1분 내 가능 — 저혈당 경련이면 즉각 해결 가능',
      '30분 이상 지속 = Refractory SE — ICU 이송 기준 가능성',
    ],
  },

  {
    id: 'neuro-acute-stroke',
    specialty: 'neuro',
    title: '급성 뇌졸중',
    titleEn: 'Acute Stroke (Neurology)',
    urgency: 'critical',
    when: '급성 신경학적 결손 (편측 마비/감각 저하, 언어 장애, 안면 마비, 시야 이상) 발생 시',
    checklist: [
      'NIHSS 점수 확인 — 신경학적 중증도 참고 평가',
      '정확한 증상 발생 시각 확인 (Last Known Well) — tPA 윈도우 결정',
      '뇌 CT (non-contrast) 즉시 확인 — 출혈 배제',
      'CTA 또는 MRI-DWI 필요성 — 상급의 판단',
      '혈압 관리 목표 확인 (허혈성 vs 출혈성 기준 상이)',
      '혈당 확인 및 저혈당 교정',
      '신경과 전문의 또는 뇌졸중 팀 즉시 연락',
      'tPA 금기 체크리스트 확인 — 최근 수술, 항응고제 복용, 출혈 이력',
    ],
    relatedScoreIds: ['nihss'],
    relatedDrugIds: ['heparin_ufh', 'apixaban'],
    relatedGuidelineKeywords: ['급성 뇌졸중', 'tPA', 'stroke', 'NIHSS', 'MRI'],
    tips: [
      '뇌졸중 = 시간 싸움 — 신경과 연락과 CT 오더 동시에',
      '혈압 조절 시작 전 반드시 CT 결과 확인 (허혈/출혈 구분)',
    ],
  },

  {
    id: 'neuro-meningitis',
    specialty: 'neuro',
    title: '수막염',
    titleEn: 'Meningitis',
    urgency: 'critical',
    when: '발열 + 두통 + 경부 강직 3징후 또는 의식 변화, 피부 점상 출혈 확인 시',
    checklist: [
      '수막 자극 징후 확인: 경부 강직, Kernig sign, Brudzinski sign',
      '점상 출혈 또는 자반 확인 — 수막구균 감염 시 급속 진행 가능성',
      '즉시 혈액 배양 2 세트 채취 (항생제 시작 전)',
      '뇌 CT 필요성 — 두개내압 상승 여부 확인 후 요추 천자 가능성',
      '요추 천자 금기 확인 (유두부종, 국소 신경학적 결손, 뇌헤르니아 위험)',
      '경험적 항생제 시작 타이밍 — 상급의 지시에 따름 (지체 금지)',
      'CSF 분석 결과 (세포 수, 단백, 당 비율) 확인',
      '즉시 신경과 또는 감염내과 협진',
    ],
    relatedScoreIds: ['news2'],
    relatedDrugIds: ['ceftriaxone', 'vancomycin'],
    relatedGuidelineKeywords: ['수막염', '뇌수막염', '수막구균', 'CSF'],
    tips: [
      '항생제는 요추 천자 결과 기다리지 않고 즉시 시작 가능 — 균혈증 사망률 결정',
      '자반 + 발열 = 수막구균 의심 → 가장 빠른 항생제 경로 확보',
    ],
  },

  {
    id: 'neuro-gbs',
    specialty: 'neuro',
    title: '길랑-바레 증후군',
    titleEn: 'Guillain-Barre Syndrome (GBS)',
    urgency: 'high',
    when: '선행 감염 1-4주 후 하지부터 상행하는 대칭성 사지 약화 + 심부건 반사 소실 확인 시',
    checklist: [
      '호흡 기능 모니터링 — 폐활량 (FVC), SpO2, 호흡 수 (가장 중요한 응급 지표)',
      '사지 근력 평가 — 대칭적 상행성 약화 패턴 확인',
      '심부건 반사 (DTR) 확인 — 소실 특징적',
      '자율신경 기능 확인 — 혈압 변동, 부정맥, 빈맥',
      '연하 기능 확인 — 흡인 위험 평가',
      'CSF 결과 확인 (단백-세포 해리 — 단백 상승, 세포 정상)',
      'IVIG 또는 혈장 교환 가능성 — 신경과 상급의 결정',
      '보행 능력 및 악화 추세 모니터링 — 급속 악화 시 ICU 이송',
    ],
    relatedScoreIds: [],
    relatedDrugIds: [],
    relatedGuidelineKeywords: ['길랑-바레', 'GBS', '상행성 마비', 'IVIG'],
    tips: [
      'FVC 20 mL/kg 미만 또는 최대 흡기압 30 cmH2O 미만 = 기계 환기 기준 고려',
      '자율신경 불안정 = ICU 모니터링 필요 — 갑자기 서맥/혈압 저하 가능',
    ],
  },

  {
    id: 'neuro-headache-red-flags',
    specialty: 'neuro',
    title: '두통 위험 징후',
    titleEn: 'Headache Red Flags',
    urgency: 'high',
    when: '두통 환자에서 위험 징후 (SNOOP4) 확인이 필요한 경우',
    checklist: [
      'Systemic: 발열, 체중 감소, 면역 억제 상태 확인',
      'Neurologic: 신경학적 결손, 의식 변화, 유두부종',
      'Onset: 번개 두통 (thunderclap — 최대 강도 즉각 도달)',
      'Older age: 50세 이후 처음 발생하는 두통',
      'Pattern change: 기존 패턴 변화 또는 기상 시 악화',
      'Positional: 체위 변화에 따른 두통 변화 (두개내압 시사)',
      'Precipitated: 기침/발살바/운동 시 유발',
      '번개 두통 = SAH 배제까지 뇌 CT 즉시 (CT 음성 시 LP 고려)',
    ],
    relatedScoreIds: ['nihss'],
    relatedDrugIds: [],
    relatedGuidelineKeywords: ['두통', '지주막하 출혈', 'SAH', '번개 두통'],
    tips: [
      '"최악의 두통" = SAH 배제 우선 — CT 정상이어도 LP 필요할 수 있음',
      '기저 두통 환자라도 "평소랑 다르다"면 위험 징후로 평가',
    ],
  },

  // =========================================================================
  // 정형외과 (Orthopedics) × 5
  // =========================================================================

  {
    id: 'ortho-compartment-syndrome',
    specialty: 'ortho',
    title: '구획증후군',
    titleEn: 'Compartment Syndrome',
    urgency: 'critical',
    when: '골절 또는 외상 후 6P — Pain (극심한), Pressure (팽팽함), Paresthesia (이상 감각), Pallor, Poikilothermia, Paralysis 중 조기 징후 확인 시',
    checklist: [
      'Pain 확인 — 수동적 스트레칭 시 극심한 통증 악화 (가장 조기 징후)',
      '구획 내 압박 증가 확인 — 팽팽함, 딱딱함',
      'Paresthesia 확인 — 해당 구획 신경 분포 감각 이상 (초기 신호)',
      'Paralysis 확인 — 근력 저하 (후기 징후, 나쁜 예후 신호)',
      '원위부 맥박 확인 (맥박 있어도 구획증후군 가능)',
      'Compartment pressure 측정 가능성 — 상급의 판단',
      '원형 석고 또는 압박 드레싱 즉시 제거 — 상급의 지시',
      '즉시 정형외과 상급의 호출 — 근막 절개 타이밍 판단',
    ],
    relatedScoreIds: [],
    relatedDrugIds: [],
    relatedGuidelineKeywords: ['구획증후군', '근막 절개', '골절 합병증'],
    tips: [
      '"Paralysis는 이미 늦은 것" — Pain + Paresthesia 단계에서 빨리 보고',
      '진통제 주면 통증 마스킹 → 조기 발견 어려움. 진통 제한 여부 상급의 확인',
    ],
  },

  {
    id: 'ortho-open-fracture',
    specialty: 'ortho',
    title: '개방성 골절',
    titleEn: 'Open Fracture',
    urgency: 'critical',
    when: '골절 부위와 연결된 피부 창상 확인 시 (골 노출 여부와 무관)',
    checklist: [
      'Gustilo-Anderson 분류 확인 (Type I/II/IIIa/IIIb/IIIc 참고)',
      '창상 크기, 오염도, 혈관/신경 손상 여부 기록',
      '활동성 출혈 확인 — 직접 압박 또는 지혈대 필요성',
      '말단 신경혈관 상태 확인 (맥박, 모세혈관 충전, 감각, 운동)',
      '생리식염수 세척 및 멸균 드레싱 — 골 건조 방지',
      '파상풍 예방접종 이력 확인',
      '항생제 시작 타이밍 — 상급의 지시에 따름',
      '즉시 정형외과 상급의 연락 — 응급 세척/변연 절제술 가능성',
    ],
    relatedScoreIds: [],
    relatedDrugIds: ['ceftriaxone', 'vancomycin'],
    relatedGuidelineKeywords: ['개방성 골절', 'Gustilo', '골 오염', '파상풍'],
    tips: [
      '개방성 골절 항생제는 손상 후 3시간 이내가 목표 — 지체 시 감염률 상승',
      '창상 탐침 또는 손가락 삽입 금지 — 오염 확산 위험',
    ],
  },

  {
    id: 'ortho-hip-fracture',
    specialty: 'ortho',
    title: '고관절 골절',
    titleEn: 'Hip Fracture',
    urgency: 'high',
    when: '낙상 후 고관절 통증, 외회전 변형, 하지 단축, 체중 부하 불가 확인 시 (특히 고령 환자)',
    checklist: [
      'AP 골반 X-ray 및 측면 고관절 X-ray 확인',
      '골절 유형 분류 (대퇴 경부 vs 전자간 vs 전자하 참고)',
      '활력징후 확인 — 고령 환자 다발성 동반 질환 고려',
      '통증 평가 및 조절 필요성 — 상급의 지시',
      '혈전 예방 조치 확인 (DVT 위험 높음)',
      '동반 질환 평가 — ASA 분류 참고 (마취 위험도)',
      '내과 협진 필요성 (수술 전 심장/폐 평가)',
      '수술 타이밍 — 대부분 48시간 이내 수술 목표 (상급의 결정)',
    ],
    relatedScoreIds: ['asa-ps', 'rcri', 'wells-dvt'],
    relatedDrugIds: ['enoxaparin'],
    relatedGuidelineKeywords: ['고관절 골절', '대퇴 경부 골절', '전자간 골절'],
    tips: [
      '고령 낙상 → 골절 원인 (실신, 부정맥, 저혈당) 배제 — 낙상 전 상황 문진',
      '수술 지연 시 합병증 (욕창, 폐렴, DVT) 위험 — 조기 수술 목표',
    ],
  },

  {
    id: 'ortho-spinal-cord-injury',
    specialty: 'ortho',
    title: '척수 손상',
    titleEn: 'Spinal Cord Injury',
    urgency: 'critical',
    when: '외상 후 경추/흉추/요추 부위 통증 + 사지 또는 양하지 감각/운동 이상 확인 시',
    checklist: [
      '척추 고정 유지 — 이동 최소화, 경추 보호대 적용 여부 확인',
      '신경학적 수준 평가 (ASIA 분류 참고)',
      '활력징후 확인 — 신경인성 쇼크 (서맥 + 저혈압) vs 출혈성 쇼크 감별',
      '호흡 기능 확인 (경추 손상 시 호흡근 마비 가능)',
      'ABCDE 접근 — 생명을 위협하는 동반 손상 우선 안정화',
      '척추 CT/MRI 필요성 — 상급의 판단',
      '요로 기능 확인 — 신경인성 방광 (Foley 삽입 필요성)',
      '즉시 정형외과 또는 신경외과 상급의 연락',
    ],
    relatedScoreIds: [],
    relatedDrugIds: [],
    relatedGuidelineKeywords: ['척수 손상', 'ASIA 분류', '경추 손상', '신경인성 쇼크'],
    tips: [
      '외상 환자 척추 손상 배제 전까지 log roll 이동 원칙 — 한 방향 고정 유지',
      '신경인성 쇼크 = 서맥 동반 저혈압 — 출혈과 감별 중요 (치료 방향 다름)',
    ],
  },

  {
    id: 'ortho-fat-embolism',
    specialty: 'ortho',
    title: '지방색전증후군',
    titleEn: 'Fat Embolism Syndrome',
    urgency: 'high',
    when: '장골 또는 골반 골절 후 24-72시간 내 호흡 곤란 + 의식 변화 + 점상 출혈 (Gurd 3대 징후) 확인 시',
    checklist: [
      'Gurd 기준 확인: 호흡 부전, 의식 변화, 점상 출혈 (axilla, 결막)',
      '산소포화도 및 호흡 수 확인 — PaO2 저하 여부',
      'CXR 또는 CT 흉부 확인 — 폐침윤, "snow storm" 패턴',
      '혈액 검사: 혈소판 감소 가능성',
      '안저 검사 가능 여부 — 망막 지방색전 (상급의 참고)',
      '산소 보충 및 호흡 지지 — 상급의 지시',
      'PE 감별 — Wells PE 점수 + D-dimer + CT-PA 고려 (상급의 판단)',
      '응급 수술 지연된 골절 → 조기 고정 예방 효과 참고',
    ],
    relatedScoreIds: ['wells-dvt', 'news2'],
    relatedDrugIds: [],
    relatedGuidelineKeywords: ['지방색전증', 'FES', '폐색전증', '골절 합병증'],
    tips: [
      '3대 징후 모두 갖추기 드묾 — 골절 후 호흡 저하만으로도 의심',
      '지지 요법이 주 — 특이적 치료 없으므로 호흡 상태 지속 모니터링',
    ],
  },

  // =========================================================================
  // 마취통증의학과 (Anesthesiology) × 5
  // =========================================================================

  {
    id: 'anes-malignant-hyperthermia',
    specialty: 'anes',
    title: '악성 고열증',
    titleEn: 'Malignant Hyperthermia',
    urgency: 'critical',
    when: '흡입 마취제 또는 숙시닐콜린 사용 후 체온 급상승 + 근육 강직 + CO2 급격한 증가 확인 시',
    checklist: [
      '유발 약물 즉시 중단 — 흡입 마취제, 숙시닐콜린 중단',
      '마취기 회로 교체 또는 새 기계로 환기 전환',
      'ETCO2 상승 확인 — 가장 초기 지표',
      '체온 확인 (직장 또는 방광 체온 — 혈중 온도 반영)',
      '냉각 조치 시작 — 냉각 수액, 표면 냉각 (상급의 지시)',
      'Dantrolene 사용 — 핵심 대응, 즉시 상급의 호출 (dantrolene 위치 확인)',
      '동맥혈 가스 분석 (ABG), 전해질, CK 확인',
      '악성 고열증 전국 긴급 연락처 참고 (KAOMS 핫라인)',
    ],
    relatedScoreIds: [],
    relatedDrugIds: [],
    relatedGuidelineKeywords: ['악성 고열증', 'MH', 'Dantrolene', '마취 합병증'],
    tips: [
      'Dantrolene 위치 미리 숙지 — 응급 시 찾는 시간이 생사를 가름',
      'MH 크리시스 프로토콜 포스터 수술실마다 비치 여부 확인',
    ],
  },

  {
    id: 'anes-difficult-airway',
    specialty: 'anes',
    title: '어려운 기도',
    titleEn: 'Difficult Airway',
    urgency: 'critical',
    when: '기관 삽관 시도 실패 또는 마스크 환기 어려움 + 산소포화도 저하 확인 시',
    checklist: [
      'LEMON 평가 확인: L-Look, E-Evaluate, M-Mallampati, O-Obstruction, N-Neck',
      '마스크 환기 가능 여부 재확인 (2인 기법 시도)',
      '산소포화도 모니터링 지속 — SpO2 90% 미만 위험 기준',
      'LMA (Laryngeal Mask Airway) 삽입 시도 가능성 — 상급의 판단',
      'Video laryngoscope 또는 Fiberoptic 기기 요청',
      '외과적 기도 (cricothyrotomy) 준비 가능성 — 상급의 판단',
      '"Can\'t intubate, can\'t oxygenate (CICO)" 상황 선언 및 팀 알림',
      '즉시 마취과 교수/선임 연락',
    ],
    relatedScoreIds: ['asa-ps', 'stop-bang'],
    relatedDrugIds: [],
    relatedGuidelineKeywords: ['어려운 기도', 'CICO', 'LMA', '기관 삽관 실패'],
    tips: [
      'CICO 선언 시 망설이지 말 것 — 외과적 기도 지연이 사망 원인',
      '삽관 시도는 3회 이내 — 반복 시도보다 상급 술기 요청이 중요',
    ],
  },

  {
    id: 'anes-last',
    specialty: 'anes',
    title: '국소마취제 전신 독성',
    titleEn: 'Local Anesthetic Systemic Toxicity (LAST)',
    urgency: 'critical',
    when: '국소마취제 주입 후 금속 맛, 이명, 입 저림, 흥분 또는 의식 저하, 경련, 심부정맥 확인 시',
    checklist: [
      '국소마취제 주입 즉시 중단',
      '초기 증상 확인 — CNS 증상 (이명, 금속 맛, 경련) → 심장 독성 (부정맥, 심정지) 진행 가능',
      '기도 확보 및 산소 100% 공급 — 과환기 (pH 유지)',
      '경련 시 — 벤조디아제핀 필요성 상급의 지시 (barbiturate, propofol 주의)',
      '심전도 모니터링 — VT, VF 여부',
      'Lipid Emulsion 20% 준비 — 핵심 해독제 (즉시 상급의 호출 및 위치 확인)',
      'CPR 시작 — 심정지 발생 시 (long CPR 필요 가능)',
      'LAST 관련 전국 핫라인 또는 ASRA 프로토콜 참고',
    ],
    relatedScoreIds: [],
    relatedDrugIds: [],
    relatedGuidelineKeywords: ['국소마취제 독성', 'LAST', 'Lipid Emulsion', '마취 합병증'],
    tips: [
      'Lipid Emulsion 위치 미리 숙지 — "lipid rescue" 는 빠를수록 효과',
      'LAST 에서 epinephrine은 소량으로 — 대량 사용 시 VF 악화 가능성',
    ],
  },

  {
    id: 'anes-intraop-anaphylaxis',
    specialty: 'anes',
    title: '수술 중 아나필락시스',
    titleEn: 'Intraoperative Anaphylaxis',
    urgency: 'critical',
    when: '수술 중 저혈압 + 기관지 경련 + 두드러기/홍조 (전형) 또는 급격한 혈역학적 붕괴 확인 시',
    checklist: [
      '원인 물질 중단 — 주입 중인 약물, 수액, 혈액 제제, 라텍스 노출',
      '수술 팀에 즉시 알림 — 수술 잠시 중단 또는 속도 조정 (상급의 판단)',
      '에피네프린 1차 대응 — 즉각 준비, 용량 및 경로 상급의 지시',
      '100% 산소 공급 — 기관지 경련 시 PEEP 조정',
      '수액 소생술 — 대량 수액 (상급의 지시)',
      '활력징후 및 SpO2 모니터링 지속',
      '항히스타민, 스테로이드 — 2차 대응 (에피 우선)',
      '원인 물질 기록 — 수술 후 알레르기 검사 의뢰 참고',
    ],
    relatedScoreIds: ['asa-ps'],
    relatedDrugIds: ['salbutamol'],
    relatedGuidelineKeywords: ['아나필락시스', '수술 중 알레르기', '에피네프린', '라텍스'],
    tips: [
      '수술 중 아나필락시스 = 원인 불분명한 저혈압과 기관지 경련 동시 발생 시 의심',
      '라텍스 알레르기 과거력 반드시 수술 전 확인',
    ],
  },

  {
    id: 'anes-mtp',
    specialty: 'anes',
    title: '대량수혈 프로토콜',
    titleEn: 'Massive Transfusion Protocol (MTP)',
    urgency: 'critical',
    when: '24시간 내 혈액량 전체 또는 3시간 내 반혈액량 이상 수혈 예상, 또는 지속적 출혈로 혈역학적 불안정 확인 시',
    checklist: [
      'MTP 활성화 기준 확인 — 상급의 판단 후 혈액은행에 MTP 알림',
      '혈액 제제 비율 확인 (pRBC:FFP:Plt = 1:1:1 참고)',
      '대구경 정맥 라인 및 중심정맥관 확보 상태 확인',
      'Permissive hypotension 목표 확인 (혈관 손상 외상 기준)',
      '응고 지표 모니터링 — TEG/ROTEM 또는 PT/aPTT, fibrinogen',
      'Calcium 보충 필요성 — 대량 수혈 시 저칼슘혈증 가능성',
      'TXA (Tranexamic acid) 사용 가능성 — 외상 3시간 이내 (상급의 지시)',
      '저체온/산증/응고 이상 "Lethal Triad" 예방 — 능동적 보온',
    ],
    relatedScoreIds: ['news2'],
    relatedDrugIds: ['heparin_ufh'],
    relatedGuidelineKeywords: ['대량 수혈', 'MTP', '외상 수혈', 'Lethal Triad'],
    tips: [
      'Lethal Triad = 저체온 + 산증 + 응고 이상 — 셋 중 하나 생기면 셋 다 나빠짐',
      'TXA는 시간이 중요 — 외상 1시간 이내가 가장 효과적, 3시간 이후 효과 미미',
    ],
  },
];

// ---------------------------------------------------------------------------
// Lookup helpers
// ---------------------------------------------------------------------------

/**
 * 분과별 프로토콜 목록 반환
 */
export function getProtocolsBySpecialty(
  specialty: NightShiftSpecialty,
): NightShiftProtocol[] {
  return NIGHT_SHIFT_PROTOCOLS.filter((p) => p.specialty === specialty);
}

/**
 * ID로 프로토콜 반환
 */
export function getProtocolById(id: string): NightShiftProtocol | undefined {
  return NIGHT_SHIFT_PROTOCOLS.find((p) => p.id === id);
}

/**
 * 긴급도별 프로토콜 반환
 */
export function getProtocolsByUrgency(
  urgency: ProtocolUrgency,
): NightShiftProtocol[] {
  return NIGHT_SHIFT_PROTOCOLS.filter((p) => p.urgency === urgency);
}

/**
 * 전체 분과 순서 목록
 */
export const SPECIALTY_ORDER: NightShiftSpecialty[] = [
  'im', 'sx', 'peds', 'obgyn', 'em', 'psych', 'neuro', 'ortho', 'anes',
];
