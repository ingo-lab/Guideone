/**
 * DR05 — 환자 설명 카드 시드 데이터 (Patient Explanation Cards)
 *
 * 설계 원칙:
 *   - 완전 오프라인 번들 데이터. DB / 백엔드 호출 없음.
 *   - F250: 모든 bodyKo / keyPoints 는 정보형/명사형만.
 *     "처방"/"투여"/"시행"/"권고"/"진단" 절대 X.
 *   - disclaimerKo 는 모든 항목에 동일하게 적용.
 *   - bodyKo: 환자가 이해할 수 있는 쉬운 한국어, 200자 이내.
 *   - 4개 category × 총 25개 이상 항목.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type ExplanationCategory = 'condition' | 'procedure' | 'medication' | 'lifestyle';

export type ExplanationSpecialty =
  | 'im'    // 내과
  | 'sx'    // 외과
  | 'er'    // 응급의학과
  | 'peds'  // 소아과
  | 'obgy'  // 산부인과
  | 'neuro' // 신경과
  | 'psych' // 정신건강의학과
  | 'ortho' // 정형외과
  | 'anes'; // 마취통증의학과

export interface PatientExplanationQA {
  q: string;
  a: string;
}

export interface PatientExplanation {
  id: string;
  /** 환자에게 보여줄 제목 (쉬운 한국어) */
  titleKo: string;
  /** 의학 용어 (의사용 검색 키워드) */
  titleMedical: string;
  category: ExplanationCategory;
  specialty: ExplanationSpecialty;
  /** 쉬운 한국어 설명 (환자용, 200자 이내) */
  bodyKo: string;
  /** 핵심 포인트 3-5개 */
  keyPoints: string[];
  /** 환자가 자주 묻는 질문 */
  commonQuestions: PatientExplanationQA[];
  /** 관련 약물명 (optional) */
  relatedDrugs?: string[];
  /** 면책 문구 */
  disclaimerKo: string;
}

// ---------------------------------------------------------------------------
// Shared disclaimer
// ---------------------------------------------------------------------------

export const PATIENT_EXPLANATION_DISCLAIMER =
  '이 자료는 참고용 안내이며, 담당 의사의 설명을 대체하지 않습니다.';

// ---------------------------------------------------------------------------
// Specialty metadata
// ---------------------------------------------------------------------------

export const EXPLANATION_SPECIALTY_META: Record<
  ExplanationSpecialty,
  { nameKo: string; nameEn: string }
> = {
  im:    { nameKo: '내과',     nameEn: 'Internal Medicine' },
  sx:    { nameKo: '외과',     nameEn: 'Surgery' },
  er:    { nameKo: '응급',     nameEn: 'Emergency' },
  peds:  { nameKo: '소아과',   nameEn: 'Pediatrics' },
  obgy:  { nameKo: '산부인과', nameEn: 'Ob-Gyn' },
  neuro: { nameKo: '신경과',   nameEn: 'Neurology' },
  psych: { nameKo: '정신과',   nameEn: 'Psychiatry' },
  ortho: { nameKo: '정형외과', nameEn: 'Orthopedics' },
  anes:  { nameKo: '마취과',   nameEn: 'Anesthesiology' },
};

// ---------------------------------------------------------------------------
// Category metadata
// ---------------------------------------------------------------------------

export const EXPLANATION_CATEGORY_META: Record<
  ExplanationCategory,
  { labelKo: string; color: 'blue' | 'purple' | 'amber' | 'green' }
> = {
  condition:   { labelKo: '질환',   color: 'blue'   },
  procedure:   { labelKo: '시술',   color: 'purple' },
  medication:  { labelKo: '약물',   color: 'amber'  },
  lifestyle:   { labelKo: '생활',   color: 'green'  },
};

// ---------------------------------------------------------------------------
// Seed data — 25 items across 4 categories
// ---------------------------------------------------------------------------

export const PATIENT_EXPLANATIONS: PatientExplanation[] = [

  // ==========================================================================
  // condition (8)
  // ==========================================================================

  {
    id: 'pe-001',
    titleKo: '고혈압이란?',
    titleMedical: 'Hypertension',
    category: 'condition',
    specialty: 'im',
    bodyKo:
      '고혈압은 혈관 안의 압력이 정상보다 높은 상태입니다. 대부분 증상이 없지만 오래 지속되면 심장·뇌·콩팥에 영향을 줄 수 있어 꾸준한 관리가 중요합니다.',
    keyPoints: [
      '정상 혈압은 120/80 mmHg 미만입니다',
      '소금 섭취를 줄이면 혈압 관리에 도움이 됩니다',
      '규칙적인 걷기 등 운동이 혈압에 유익합니다',
      '혈압약은 의사 안내에 따라 꾸준히 복용하는 것이 중요합니다',
    ],
    commonQuestions: [
      {
        q: '혈압이 높으면 항상 머리가 아픈가요?',
        a: '고혈압은 대부분 증상이 없습니다. 두통 등의 증상이 있어도 반드시 고혈압 때문은 아닐 수 있어 담당 의사와 상담하세요.',
      },
      {
        q: '혈압약을 평생 먹어야 하나요?',
        a: '개인마다 다릅니다. 생활 습관 개선으로 혈압이 조절되면 용량이 줄어들 수 있으나 임의로 중단하지 말고 담당 의사와 상의하세요.',
      },
    ],
    disclaimerKo: PATIENT_EXPLANATION_DISCLAIMER,
  },

  {
    id: 'pe-002',
    titleKo: '당뇨병이란?',
    titleMedical: 'Diabetes Mellitus',
    category: 'condition',
    specialty: 'im',
    bodyKo:
      '당뇨병은 혈액 속 포도당(혈당) 수치가 지속적으로 높은 상태입니다. 인슐린이 부족하거나 제대로 작동하지 않을 때 생깁니다. 식이요법·운동·약물 등으로 관리합니다.',
    keyPoints: [
      '공복 혈당이 126 mg/dL 이상이면 당뇨병 범위입니다',
      '정기적인 혈당 측정이 자기 관리의 기본입니다',
      '흰쌀·설탕·단음식 섭취를 줄이는 것이 도움이 됩니다',
      '발에 상처가 나지 않도록 주의가 필요합니다',
      '눈·콩팥·신경 등 합병증 정기 검사가 중요합니다',
    ],
    commonQuestions: [
      {
        q: '당뇨가 있으면 단 음식을 전혀 못 먹나요?',
        a: '완전히 금지는 아니지만 섭취량과 빈도를 줄이는 것이 혈당 관리에 좋습니다. 영양사 상담이 도움이 됩니다.',
      },
      {
        q: '당뇨병은 완치가 가능한가요?',
        a: '2형 당뇨는 체중 감량과 생활 습관 개선으로 혈당이 정상화될 수 있으나 지속적인 관리가 중요합니다.',
      },
    ],
    disclaimerKo: PATIENT_EXPLANATION_DISCLAIMER,
  },

  {
    id: 'pe-003',
    titleKo: '천식이란?',
    titleMedical: 'Asthma',
    category: 'condition',
    specialty: 'im',
    bodyKo:
      '천식은 기도(숨길)가 좁아지고 염증이 생겨 숨쉬기 어려운 상태입니다. 먼지·꽃가루·찬 공기·운동 등이 증상을 유발할 수 있습니다. 흡입기 등으로 관리합니다.',
    keyPoints: [
      '기침·쌕쌕거림·호흡 곤란이 주요 증상입니다',
      '증상 유발 요인(먼지, 담배 연기 등)을 피하는 것이 중요합니다',
      '흡입기 사용법을 익혀두면 증상 조절에 도움이 됩니다',
      '증상이 갑자기 심해지면 즉시 병원을 방문하세요',
    ],
    commonQuestions: [
      {
        q: '천식이 있어도 운동할 수 있나요?',
        a: '적절한 관리 하에 운동은 가능합니다. 담당 의사와 상의해 운동 전 흡입기 사용 여부를 확인하세요.',
      },
      {
        q: '천식 흡입기는 중독이 되나요?',
        a: '흡입기는 중독성이 없습니다. 정해진 방법대로 사용하면 기도를 안전하게 넓혀줍니다.',
      },
    ],
    disclaimerKo: PATIENT_EXPLANATION_DISCLAIMER,
  },

  {
    id: 'pe-004',
    titleKo: '대상포진이란?',
    titleMedical: 'Herpes Zoster (Shingles)',
    category: 'condition',
    specialty: 'im',
    bodyKo:
      '대상포진은 어릴 때 앓았던 수두 바이러스가 신경 안에 잠복해 있다가 면역력이 떨어질 때 다시 활성화되어 생깁니다. 통증과 함께 피부에 물집이 생깁니다.',
    keyPoints: [
      '피부에 띠 모양으로 물집이 생기고 심한 통증이 특징입니다',
      '면역력이 낮을 때 잘 발생합니다',
      '초기에 항바이러스제를 사용하면 증상 완화에 도움이 됩니다',
      '50세 이상은 예방 백신 접종을 고려할 수 있습니다',
    ],
    commonQuestions: [
      {
        q: '대상포진이 다른 사람에게 전염되나요?',
        a: '수두에 걸린 적 없거나 백신을 맞지 않은 사람에게는 물집의 체액을 통해 수두 형태로 전파될 수 있습니다.',
      },
      {
        q: '물집이 사라지면 완치된 건가요?',
        a: '물집이 사라져도 신경통이 수개월에서 수년간 지속될 수 있어 통증 관리가 필요할 수 있습니다.',
      },
    ],
    disclaimerKo: PATIENT_EXPLANATION_DISCLAIMER,
  },

  {
    id: 'pe-005',
    titleKo: '빈혈이란?',
    titleMedical: 'Anemia',
    category: 'condition',
    specialty: 'im',
    bodyKo:
      '빈혈은 혈액 안의 헤모글로빈(혈색소)이 부족해서 온몸에 산소가 충분히 공급되지 않는 상태입니다. 피로감·어지럼증·창백함 등이 나타날 수 있습니다.',
    keyPoints: [
      '철분 결핍이 가장 흔한 원인입니다',
      '붉은 고기·시금치·두부 등 철분이 풍부한 음식이 도움이 됩니다',
      '철분 보충제는 공복보다 식후에 복용하면 위장 부작용이 줄어듭니다',
      '원인에 따라 관리 방법이 달라집니다',
    ],
    commonQuestions: [
      {
        q: '빈혈이 있으면 어지럼증이 꼭 생기나요?',
        a: '경미한 빈혈은 증상이 없을 수도 있습니다. 어지럼증이 있다면 다른 원인도 고려해 담당 의사와 상담하세요.',
      },
      {
        q: '철분제를 먹으면 변이 검게 되는데 괜찮나요?',
        a: '철분제 복용 시 변이 검거나 어두워질 수 있으며 이는 정상적인 반응입니다.',
      },
    ],
    disclaimerKo: PATIENT_EXPLANATION_DISCLAIMER,
  },

  {
    id: 'pe-006',
    titleKo: '갑상선기능저하증이란?',
    titleMedical: 'Hypothyroidism',
    category: 'condition',
    specialty: 'im',
    bodyKo:
      '갑상선기능저하증은 목에 있는 갑상선에서 호르몬이 충분히 만들어지지 않는 상태입니다. 쉽게 피곤하고 체중이 늘며 추위를 많이 느낄 수 있습니다.',
    keyPoints: [
      '갑상선 호르몬 보충제로 증상 조절이 가능합니다',
      '약은 아침 공복에 물과 함께 복용하는 것이 권장됩니다',
      '정기적인 혈액 검사로 호르몬 수치 확인이 필요합니다',
      '임신 중에는 호르몬 수치 관리가 더욱 중요합니다',
    ],
    commonQuestions: [
      {
        q: '갑상선약은 평생 먹어야 하나요?',
        a: '원인에 따라 다릅니다. 많은 경우 장기 복용이 필요하지만 담당 의사와 정기적으로 용량을 조정합니다.',
      },
      {
        q: '갑상선 호르몬제를 다른 약과 함께 복용해도 되나요?',
        a: '일부 약물이나 음식(칼슘제, 철분제 등)은 흡수를 방해할 수 있으므로 복용 중인 약을 담당 의사에게 알려주세요.',
      },
    ],
    disclaimerKo: PATIENT_EXPLANATION_DISCLAIMER,
  },

  {
    id: 'pe-007',
    titleKo: '폐렴이란?',
    titleMedical: 'Pneumonia',
    category: 'condition',
    specialty: 'im',
    bodyKo:
      '폐렴은 폐 안의 작은 공기주머니에 세균·바이러스 등이 침입해 염증이 생긴 상태입니다. 열·기침·가래·호흡 곤란 등의 증상이 나타날 수 있습니다.',
    keyPoints: [
      '고열·심한 기침·숨찬 증상이 주요 신호입니다',
      '충분한 수분 섭취와 휴식이 회복에 도움이 됩니다',
      '항생제 등 약물이 필요한 경우 정해진 기간 동안 복용해야 합니다',
      '고령자와 면역력이 낮은 분은 폐렴구균 백신 접종이 도움이 됩니다',
    ],
    commonQuestions: [
      {
        q: '폐렴은 전염되나요?',
        a: '원인에 따라 다릅니다. 바이러스성 폐렴은 전파 가능성이 있어 기침 예절과 손 씻기가 중요합니다.',
      },
      {
        q: '열이 내리면 완치된 건가요?',
        a: '증상이 좋아져도 폐 회복에는 시간이 걸립니다. 담당 의사의 안내에 따라 치료를 마무리하는 것이 중요합니다.',
      },
    ],
    disclaimerKo: PATIENT_EXPLANATION_DISCLAIMER,
  },

  {
    id: 'pe-008',
    titleKo: '요로감염이란?',
    titleMedical: 'Urinary Tract Infection (UTI)',
    category: 'condition',
    specialty: 'im',
    bodyKo:
      '요로감염은 소변이 지나가는 길(방광·요도 등)에 세균이 들어가 염증을 일으키는 상태입니다. 소변 볼 때 따끔함·잦은 소변·흐린 소변 등이 나타날 수 있습니다.',
    keyPoints: [
      '하루 6~8잔의 충분한 물 섭취가 예방에 도움이 됩니다',
      '소변을 오래 참지 않는 것이 좋습니다',
      '여성은 앞에서 뒤로 닦는 위생 습관이 예방에 도움이 됩니다',
      '증상이 있을 때 조기에 확인하는 것이 중요합니다',
    ],
    commonQuestions: [
      {
        q: '요로감염이 자주 재발하는 이유는 뭔가요?',
        a: '여성은 구조적으로 재발이 잦습니다. 수분 섭취·위생 관리·배뇨 습관이 예방에 도움이 됩니다.',
      },
      {
        q: '증상이 없어져도 약을 끝까지 먹어야 하나요?',
        a: '증상이 좋아져도 정해진 기간 동안 항생제를 복용해야 재발 예방에 효과적입니다.',
      },
    ],
    disclaimerKo: PATIENT_EXPLANATION_DISCLAIMER,
  },

  // ==========================================================================
  // procedure (6)
  // ==========================================================================

  {
    id: 'pe-009',
    titleKo: '위내시경이란?',
    titleMedical: 'Upper GI Endoscopy (EGD)',
    category: 'procedure',
    specialty: 'im',
    bodyKo:
      '위내시경은 입을 통해 가느다란 카메라(내시경)를 넣어 식도·위·십이지장 안쪽을 직접 관찰하는 검사입니다. 검사 전 최소 8시간 금식이 필요합니다.',
    keyPoints: [
      '검사 8~12시간 전부터 금식(물 포함)이 필요합니다',
      '수면 내시경을 선택하면 검사 중 의식이 없어 편안합니다',
      '검사 후 수면 내시경 시 당일 운전은 피해야 합니다',
      '이상 소견 발견 시 조직 검사를 동시에 할 수 있습니다',
    ],
    commonQuestions: [
      {
        q: '내시경 검사가 많이 아픈가요?',
        a: '수면 내시경의 경우 검사 중 통증을 거의 느끼지 못합니다. 일반 내시경은 구역감이 있을 수 있습니다.',
      },
      {
        q: '검사 후 바로 밥을 먹을 수 있나요?',
        a: '조직 검사를 하지 않은 경우 1~2시간 후 식사가 가능합니다. 담당 의사의 안내를 따르세요.',
      },
    ],
    disclaimerKo: PATIENT_EXPLANATION_DISCLAIMER,
  },

  {
    id: 'pe-010',
    titleKo: '대장내시경이란?',
    titleMedical: 'Colonoscopy',
    category: 'procedure',
    specialty: 'sx',
    bodyKo:
      '대장내시경은 항문을 통해 카메라(내시경)를 넣어 대장 전체 안쪽을 관찰하는 검사입니다. 검사 전날 장 세척약을 마셔 대장을 깨끗이 비워야 합니다.',
    keyPoints: [
      '검사 전날 저녁부터 장 세척약(장청소약)을 복용해야 합니다',
      '장 세척이 충분해야 정확한 검사가 가능합니다',
      '용종(폴립) 발견 시 그 자리에서 절제할 수 있습니다',
      '검사 당일 운전은 금지이며 보호자 동반이 권장됩니다',
    ],
    commonQuestions: [
      {
        q: '대장내시경 준비가 힘든데 꼭 해야 하나요?',
        a: '장 세척이 충분해야 작은 용종도 놓치지 않습니다. 검사 정확도를 위해 안내를 따르는 것이 중요합니다.',
      },
      {
        q: '용종을 제거하면 암이 되지 않나요?',
        a: '용종은 일부가 암으로 진행될 수 있어 발견 즉시 제거하는 것이 예방에 도움이 됩니다.',
      },
    ],
    disclaimerKo: PATIENT_EXPLANATION_DISCLAIMER,
  },

  {
    id: 'pe-011',
    titleKo: 'CT 촬영이란?',
    titleMedical: 'Computed Tomography (CT)',
    category: 'procedure',
    specialty: 'er',
    bodyKo:
      'CT는 X선을 다방향으로 찍어 몸 안의 구조를 단면 사진으로 보는 검사입니다. 검사 시간은 보통 5~10분이며 조영제를 사용하는 경우도 있습니다.',
    keyPoints: [
      '검사 자체는 통증이 없습니다',
      '조영제 사용 시 알레르기 이력을 미리 알려야 합니다',
      '조영제 CT는 신장 기능이 낮은 경우 주의가 필요합니다',
      '방사선이 사용되므로 의학적으로 필요한 경우에만 촬영하는 검사입니다',
    ],
    commonQuestions: [
      {
        q: '조영제를 맞으면 뜨거운 느낌이 드는데 정상인가요?',
        a: '조영제 주입 시 몸이 따뜻하거나 뜨거운 느낌이 드는 것은 정상적인 반응입니다. 갑자기 숨이 막히거나 두드러기가 나면 즉시 알려주세요.',
      },
      {
        q: 'CT를 자주 찍으면 암에 걸리나요?',
        a: '방사선 피폭이 있지만 의학적으로 필요한 경우 검사의 유익이 위험보다 큽니다. 불필요한 반복 촬영은 피하는 것이 좋습니다.',
      },
    ],
    disclaimerKo: PATIENT_EXPLANATION_DISCLAIMER,
  },

  {
    id: 'pe-012',
    titleKo: 'MRI 검사란?',
    titleMedical: 'Magnetic Resonance Imaging (MRI)',
    category: 'procedure',
    specialty: 'neuro',
    bodyKo:
      'MRI는 자기장과 전파를 이용해 몸 안의 연조직(근육·인대·뇌 등)을 자세히 보는 검사입니다. 방사선이 없고 검사 시간은 보통 20~60분입니다.',
    keyPoints: [
      '몸 안에 금속(심박조율기·금속 클립 등)이 있으면 미리 알려야 합니다',
      '좁고 시끄러운 기계 안에서 약 20~60분 있어야 합니다',
      '폐쇄 공포증이 있는 분은 미리 의료진에게 말씀하세요',
      '방사선이 없어 임산부에게도 비교적 안전합니다',
    ],
    commonQuestions: [
      {
        q: 'MRI 촬영 중 소음이 심한데 괜찮나요?',
        a: '기계음은 정상입니다. 귀마개나 헤드폰을 제공받을 수 있으니 담당자에게 요청하세요.',
      },
      {
        q: 'CT와 MRI 중 어떤 게 더 정확한가요?',
        a: '검사 부위와 목적에 따라 적합한 검사가 다릅니다. 뇌·척추·근육·인대는 MRI가, 뼈나 응급 상황에는 CT가 유용할 수 있습니다.',
      },
    ],
    disclaimerKo: PATIENT_EXPLANATION_DISCLAIMER,
  },

  {
    id: 'pe-013',
    titleKo: '요추천자란?',
    titleMedical: 'Lumbar Puncture (Spinal Tap)',
    category: 'procedure',
    specialty: 'neuro',
    bodyKo:
      '요추천자는 허리 사이에 가는 바늘을 넣어 척수액(뇌척수액)을 소량 채취하는 검사입니다. 뇌수막염이나 특정 뇌 질환을 알아보기 위해 필요합니다.',
    keyPoints: [
      '검사 전 국소 마취를 하므로 시술 중 통증이 줄어듭니다',
      '검사 후 1~4시간 누워 있으면 두통 예방에 도움이 됩니다',
      '검사 후 수분 섭취를 충분히 하는 것이 권장됩니다',
      '두통이 지속되거나 이상 증상이 생기면 즉시 의료진에게 알려주세요',
    ],
    commonQuestions: [
      {
        q: '요추천자 후 마비가 오지 않나요?',
        a: '요추천자는 척수보다 아래쪽에서 진행하므로 마비 위험이 매우 낮습니다. 의사가 안전한 위치를 확인하고 바늘을 넣습니다.',
      },
      {
        q: '검사 후 두통이 심하면 어떻게 해야 하나요?',
        a: '검사 후 두통이 24시간 이상 지속되거나 심해지면 담당 의료진에게 알려주세요. 대부분 수분 섭취와 안정으로 호전됩니다.',
      },
    ],
    disclaimerKo: PATIENT_EXPLANATION_DISCLAIMER,
  },

  {
    id: 'pe-014',
    titleKo: '중심정맥관 삽입이란?',
    titleMedical: 'Central Venous Catheter (CVC)',
    category: 'procedure',
    specialty: 'sx',
    bodyKo:
      '중심정맥관은 목·쇄골 아래·허벅지 안쪽의 큰 정맥에 가는 관(카테터)을 넣는 시술입니다. 약물·수액·영양액을 빠르게 전달하거나 채혈 시 사용됩니다.',
    keyPoints: [
      '삽입 전 국소 마취를 하므로 시술 중 통증이 줄어듭니다',
      '시술 후 X선 사진으로 위치를 확인합니다',
      '삽입 부위가 붉어지거나 열이 나면 즉시 알려주세요',
      '카테터 삽입 중 움직이지 않는 것이 중요합니다',
    ],
    commonQuestions: [
      {
        q: '중심정맥관이 삽입되어 있으면 활동에 제한이 있나요?',
        a: '삽입 부위와 종류에 따라 다릅니다. 의료진의 안내에 따라 샤워와 움직임 등을 조절해야 합니다.',
      },
      {
        q: '카테터가 빠지거나 이상한 느낌이 들면 어떻게 하나요?',
        a: '카테터 부위에 이상한 느낌·출혈·통증이 생기면 즉시 담당 의료진에게 알려주세요.',
      },
    ],
    disclaimerKo: PATIENT_EXPLANATION_DISCLAIMER,
  },

  // ==========================================================================
  // medication (6)
  // ==========================================================================

  {
    id: 'pe-015',
    titleKo: '와파린(항응고제) 안내',
    titleMedical: 'Warfarin (Anticoagulant)',
    category: 'medication',
    specialty: 'im',
    bodyKo:
      '와파린은 혈액이 굳는 것을 억제하는 약입니다. 심방세동·인공 판막·정맥 혈전 등에 사용됩니다. 음식·다른 약과의 상호작용이 있어 정기적인 혈액 검사가 필요합니다.',
    keyPoints: [
      '매일 같은 시간에 복용하는 것이 중요합니다',
      '녹색 채소(시금치, 브로콜리 등)를 갑자기 많이 늘리거나 줄이지 마세요',
      '코피·잇몸 출혈·멍이 쉽게 드는 경우 의료진에게 알려주세요',
      '수술 전 반드시 담당 의사에게 복용 중임을 알려야 합니다',
    ],
    commonQuestions: [
      {
        q: '와파린을 먹으면 상처가 났을 때 피가 안 멈추나요?',
        a: '지혈 시간이 다소 길어질 수 있습니다. 직접 눌러서 지혈하고 출혈이 멈추지 않으면 의료진에게 연락하세요.',
      },
      {
        q: '와파린 복용 중 어떤 음식을 주의해야 하나요?',
        a: '비타민 K가 많은 녹색 채소는 약의 효과를 줄일 수 있습니다. 갑자기 식습관을 바꾸지 말고 담당 의사와 상의하세요.',
      },
    ],
    relatedDrugs: ['와파린', '쿠마딘'],
    disclaimerKo: PATIENT_EXPLANATION_DISCLAIMER,
  },

  {
    id: 'pe-016',
    titleKo: '인슐린 주사 안내',
    titleMedical: 'Insulin Injection',
    category: 'medication',
    specialty: 'im',
    bodyKo:
      '인슐린은 혈당을 낮추는 호르몬입니다. 혈당 조절이 잘 안 될 때 피부 아래에 주사합니다. 복부·허벅지·팔 바깥쪽 등에 주사 부위를 돌아가며 사용합니다.',
    keyPoints: [
      '주사 전 손을 깨끗이 씻어야 합니다',
      '주사 부위를 매번 바꾸어 피부 굳음을 예방합니다',
      '저혈당 증상(어지럼증·식은땀·손 떨림) 발생 시 빠른 당류(사탕·주스)를 섭취합니다',
      '인슐린은 냉장 보관하되 얼리지 않습니다',
    ],
    commonQuestions: [
      {
        q: '주사가 아프지 않게 맞는 방법이 있나요?',
        a: '가느다란 바늘을 사용하고 살을 살짝 집어 올린 뒤 빠르게 주사합니다. 주사 전 알코올 솜으로 닦은 후 완전히 건조시키세요.',
      },
      {
        q: '인슐린을 맞으면 평생 의존하게 되나요?',
        a: '인슐린은 중독성이 없습니다. 혈당 조절 상태에 따라 담당 의사와 용량을 조정합니다.',
      },
    ],
    relatedDrugs: ['인슐린', '노보래피드', '란투스', '레버미르'],
    disclaimerKo: PATIENT_EXPLANATION_DISCLAIMER,
  },

  {
    id: 'pe-017',
    titleKo: '스테로이드 약 안내',
    titleMedical: 'Corticosteroids (Steroids)',
    category: 'medication',
    specialty: 'im',
    bodyKo:
      '스테로이드(부신피질호르몬)는 염증을 줄이고 면역 반응을 조절하는 약입니다. 천식·알레르기·관절염·자가면역 질환 등에 사용됩니다. 장기 복용 시 주의가 필요합니다.',
    keyPoints: [
      '임의로 중단하지 말고 의사 안내에 따라 서서히 줄여야 합니다',
      '장기 복용 시 혈당·골밀도·혈압 등 정기 모니터링이 필요합니다',
      '감염에 취약해질 수 있어 위생 관리가 중요합니다',
      '식후 복용이 위장 부작용을 줄이는 데 도움이 됩니다',
    ],
    commonQuestions: [
      {
        q: '스테로이드를 먹으면 살이 찌나요?',
        a: '스테로이드는 식욕 증가와 체내 수분 저류로 체중이 늘 수 있습니다. 담당 의사와 복용 기간을 최소화하도록 상의하세요.',
      },
      {
        q: '스테로이드를 갑자기 끊으면 왜 위험한가요?',
        a: '장기 복용 시 몸 안의 스테로이드 생산이 줄어들어 갑자기 중단하면 부신부전이 생길 수 있습니다. 반드시 의사 안내에 따라 줄여야 합니다.',
      },
    ],
    relatedDrugs: ['프레드니솔론', '덱사메타손', '메틸프레드니솔론'],
    disclaimerKo: PATIENT_EXPLANATION_DISCLAIMER,
  },

  {
    id: 'pe-018',
    titleKo: '항생제 안내',
    titleMedical: 'Antibiotics',
    category: 'medication',
    specialty: 'im',
    bodyKo:
      '항생제는 세균 감염을 치료하는 약입니다. 바이러스 감염(감기 등)에는 효과가 없습니다. 정해진 기간 동안 꾸준히 복용해야 하며 임의로 중단하면 내성균이 생길 수 있습니다.',
    keyPoints: [
      '증상이 좋아져도 안내된 기간 동안 계속 복용해야 합니다',
      '술은 일부 항생제의 효과를 줄이고 부작용을 높일 수 있습니다',
      '설사·복통·알레르기 반응이 생기면 의료진에게 알려주세요',
      '남은 항생제를 다음에 사용하거나 타인에게 주는 것은 위험합니다',
    ],
    commonQuestions: [
      {
        q: '항생제를 먹으면 배탈이 나는데 왜 그런가요?',
        a: '항생제는 나쁜 균뿐만 아니라 장에 있는 유익균도 줄여 설사나 복통이 생길 수 있습니다. 프로바이오틱스 섭취가 도움이 될 수 있으나 담당 의사와 상의하세요.',
      },
      {
        q: '항생제 과민반응이 있는데 알려야 하나요?',
        a: '반드시 담당 의사에게 알려야 합니다. 어떤 항생제에 어떤 반응이 있었는지 구체적으로 전달하세요.',
      },
    ],
    relatedDrugs: ['아목시실린', '세파졸린', '아지트로마이신', '독시사이클린'],
    disclaimerKo: PATIENT_EXPLANATION_DISCLAIMER,
  },

  {
    id: 'pe-019',
    titleKo: '소염진통제(NSAIDs) 안내',
    titleMedical: 'NSAIDs (Non-Steroidal Anti-Inflammatory Drugs)',
    category: 'medication',
    specialty: 'ortho',
    bodyKo:
      '소염진통제(NSAIDs)는 통증과 염증을 줄이는 약입니다. 두통·근육통·관절통·생리통 등에 사용됩니다. 공복에 복용하면 위장 자극이 생길 수 있어 식후 복용이 권장됩니다.',
    keyPoints: [
      '식후 또는 음식과 함께 복용하는 것이 위장 보호에 도움이 됩니다',
      '신장 기능이 낮거나 심장 질환이 있는 경우 주의가 필요합니다',
      '혈액을 묽게 하는 효과가 있어 수술 전 복용을 중단해야 할 수 있습니다',
      '위장약을 함께 복용하면 속 쓰림 완화에 도움이 됩니다',
    ],
    commonQuestions: [
      {
        q: '소염진통제를 오래 먹으면 위가 상하나요?',
        a: '장기 복용 시 위 점막에 자극이 될 수 있습니다. 담당 의사와 상의해 위 보호약을 함께 복용하는 것을 고려할 수 있습니다.',
      },
      {
        q: '아세트아미노펜(타이레놀)과 다른가요?',
        a: '아세트아미노펜은 NSAIDs와 달리 염증 억제 효과는 적지만 위장 부작용이 적습니다. 어떤 약이 적합한지 담당 의사와 상의하세요.',
      },
    ],
    relatedDrugs: ['이부프로펜', '나프록센', '디클로페낙', '셀레콕시브'],
    disclaimerKo: PATIENT_EXPLANATION_DISCLAIMER,
  },

  {
    id: 'pe-020',
    titleKo: '고혈압약 안내',
    titleMedical: 'Antihypertensive Medications',
    category: 'medication',
    specialty: 'im',
    bodyKo:
      '고혈압약은 혈압을 낮춰 심장·뇌·콩팥을 보호하는 약입니다. 여러 종류가 있으며 단독 또는 복합으로 사용됩니다. 매일 꾸준히 복용하는 것이 중요합니다.',
    keyPoints: [
      '매일 같은 시간에 복용하는 것이 혈압 조절에 효과적입니다',
      '임의로 중단하면 혈압이 갑자기 올라 위험할 수 있습니다',
      '일부 약은 현기증·기침 등의 부작용이 있을 수 있습니다',
      '생활 습관 개선(저염식, 운동)과 병행하면 더욱 효과적입니다',
    ],
    commonQuestions: [
      {
        q: '혈압이 정상이 됐는데 약을 끊어도 되나요?',
        a: '약 때문에 혈압이 조절되는 것일 수 있습니다. 임의로 중단하지 말고 담당 의사와 상의해 결정하세요.',
      },
      {
        q: '고혈압약 복용 중 두통이 생기면 어떻게 하나요?',
        a: '두통이 약 부작용일 수 있으므로 담당 의사에게 알려주세요. 용량 조정이나 다른 약으로 변경할 수 있습니다.',
      },
    ],
    relatedDrugs: ['암로디핀', '로사르탄', '카르베딜올', '하이드로클로로티아지드'],
    disclaimerKo: PATIENT_EXPLANATION_DISCLAIMER,
  },

  // ==========================================================================
  // lifestyle (5)
  // ==========================================================================

  {
    id: 'pe-021',
    titleKo: '저염식 안내',
    titleMedical: 'Low Sodium Diet',
    category: 'lifestyle',
    specialty: 'im',
    bodyKo:
      '저염식은 소금(나트륨) 섭취를 줄이는 식이 방법입니다. 고혈압·신장 질환·심부전 등에서 혈압과 체액 조절에 도움이 됩니다. 하루 나트륨 2,000 mg 이하가 목표입니다.',
    keyPoints: [
      '국물 요리는 건더기 위주로 국물은 적게 섭취하는 것이 좋습니다',
      '가공식품(라면·햄·통조림)의 나트륨 함량에 주의하세요',
      '식품 영양표시에서 나트륨 함량을 확인하는 습관이 도움이 됩니다',
      '소금 대신 레몬즙·식초·허브로 맛을 낼 수 있습니다',
    ],
    commonQuestions: [
      {
        q: '저염식을 하면 무기력해지나요?',
        a: '적절한 수준의 저염식은 건강에 유익합니다. 과도한 나트륨 제한이 걱정되면 담당 의사 또는 영양사와 상의하세요.',
      },
      {
        q: '음식 맛이 없어서 저염식을 오래 유지하기 어려워요.',
        a: '처음에는 싱겁게 느껴지지만 2~4주 후 미각이 적응됩니다. 다양한 향신료와 신선한 재료를 활용하면 도움이 됩니다.',
      },
    ],
    disclaimerKo: PATIENT_EXPLANATION_DISCLAIMER,
  },

  {
    id: 'pe-022',
    titleKo: '당뇨 식이 안내',
    titleMedical: 'Diabetic Diet Management',
    category: 'lifestyle',
    specialty: 'im',
    bodyKo:
      '당뇨병 식이 관리는 혈당을 안정적으로 유지하기 위한 식사 방법입니다. 규칙적인 식사 시간·적절한 탄수화물 섭취량·과식 금지가 핵심입니다.',
    keyPoints: [
      '식사는 하루 3끼를 규칙적으로 하는 것이 혈당 관리에 도움이 됩니다',
      '흰쌀밥 대신 잡곡밥·현미밥이 혈당 상승 완화에 도움이 됩니다',
      '단음료(주스·탄산음료)보다 물을 선택하세요',
      '식품 혈당 지수(GI)가 낮은 음식을 우선 선택하면 좋습니다',
    ],
    commonQuestions: [
      {
        q: '과일은 먹으면 안 되나요?',
        a: '과일에는 당이 포함되어 있어 과도한 섭취는 주의가 필요합니다. 소량씩 다양한 과일을 식후 디저트로 먹는 것은 괜찮습니다.',
      },
      {
        q: '아이스크림 같은 달콤한 음식을 먹고 싶을 때는 어떻게 하나요?',
        a: '완전히 금지하기보다는 양을 제한하고 운동 후 소량 섭취하는 방법이 있습니다. 담당 영양사와 상의하세요.',
      },
    ],
    disclaimerKo: PATIENT_EXPLANATION_DISCLAIMER,
  },

  {
    id: 'pe-023',
    titleKo: '금연 안내',
    titleMedical: 'Smoking Cessation',
    category: 'lifestyle',
    specialty: 'im',
    bodyKo:
      '흡연은 폐암·심장병·뇌졸중·만성폐쇄성폐질환(COPD) 등 수많은 질병의 위험을 높입니다. 금연은 언제 시작해도 건강에 긍정적인 변화를 가져옵니다.',
    keyPoints: [
      '금연 후 20분이면 심박수와 혈압이 안정됩니다',
      '금연 후 1년이면 심장 관련 위험이 크게 줄어듭니다',
      '니코틴 패치·껌·금연 약물 등이 성공률을 높여줍니다',
      '금연 클리닉이나 전화 상담(1544-9030)을 활용할 수 있습니다',
    ],
    commonQuestions: [
      {
        q: '전자담배는 덜 위험한가요?',
        a: '전자담배도 니코틴을 포함하며 건강에 해로운 것으로 알려져 있습니다. 완전한 금연을 목표로 하는 것이 가장 좋습니다.',
      },
      {
        q: '금연 후 살이 찌는 게 걱정돼요.',
        a: '금연 후 체중 증가는 있을 수 있지만 흡연의 건강 위험보다 훨씬 작습니다. 규칙적인 운동과 균형 잡힌 식사로 관리할 수 있습니다.',
      },
    ],
    disclaimerKo: PATIENT_EXPLANATION_DISCLAIMER,
  },

  {
    id: 'pe-024',
    titleKo: '수술 후 관리 안내',
    titleMedical: 'Post-Operative Care',
    category: 'lifestyle',
    specialty: 'sx',
    bodyKo:
      '수술 후 회복을 위해 상처 관리·통증 조절·적절한 활동량 유지가 중요합니다. 의료진의 안내를 따르면 합병증 예방과 빠른 회복에 도움이 됩니다.',
    keyPoints: [
      '상처 부위를 건조하게 유지하고 오염을 피해야 합니다',
      '의사 안내에 따른 조기 보행이 혈전 예방에 도움이 됩니다',
      '발열·상처 부위 분비물 증가·극심한 통증이 생기면 즉시 연락하세요',
      '충분한 단백질 섭취가 상처 회복에 도움이 됩니다',
    ],
    commonQuestions: [
      {
        q: '수술 후 상처가 가려운데 긁어도 되나요?',
        a: '상처 부위를 긁으면 감염 위험이 있습니다. 가려움이 심하면 담당 의사에게 알려주세요.',
      },
      {
        q: '수술 후 언제부터 목욕할 수 있나요?',
        a: '상처 종류와 봉합 방법에 따라 다릅니다. 담당 의사의 안내를 따르세요. 일반적으로 실밥 제거 전에는 상처 부위를 물에 직접 담그지 않습니다.',
      },
    ],
    disclaimerKo: PATIENT_EXPLANATION_DISCLAIMER,
  },

  {
    id: 'pe-025',
    titleKo: '퇴원 후 주의사항',
    titleMedical: 'Post-Discharge Instructions',
    category: 'lifestyle',
    specialty: 'im',
    bodyKo:
      '퇴원 후 안전한 회복을 위해 안내된 약 복용·외래 방문 일정 준수·이상 증상 인지 및 대응이 중요합니다. 모르는 것이 있으면 담당 의사에게 적극적으로 문의하세요.',
    keyPoints: [
      '안내된 약은 담당 의사 지시대로 복용합니다',
      '예약된 외래 방문 일정을 꼭 지키세요',
      '갑작스러운 증상 악화나 새로운 증상 발생 시 응급실을 방문하세요',
      '충분한 수분 섭취와 균형 잡힌 식사가 회복에 도움이 됩니다',
    ],
    commonQuestions: [
      {
        q: '퇴원 약이 너무 많아서 어떻게 먹어야 할지 모르겠어요.',
        a: '약사 또는 담당 간호사에게 복약 안내를 다시 요청하세요. 복약 시간표를 만들어 보는 것도 도움이 됩니다.',
      },
      {
        q: '퇴원 후 어떤 증상이 생기면 응급실에 가야 하나요?',
        a: '갑작스러운 호흡 곤란·심한 통증·의식 변화·지혈이 되지 않는 출혈 등이 있으면 즉시 응급실을 방문하세요.',
      },
    ],
    disclaimerKo: PATIENT_EXPLANATION_DISCLAIMER,
  },
];
