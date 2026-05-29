/**
 * MS02 — 의무기록 작성 가이드 (Medical Record Writing Guide) 시드 데이터
 *
 * 대상: 임상실습 본과 3·4학년 — 매일 의무기록을 작성하지만 형식을 정식으로
 * 배우지 못한 학생. 주석이 달린 템플릿 (SOAP / H&P / 경과기록 / 입원기록 /
 * 퇴원요약) + 가상 비식별 예시 + 의학 약어 사전 제공.
 *
 * 설계 원칙:
 *   - 완전 오프라인 번들 데이터. DB / 백엔드 호출 없음.
 *   - F250: 모든 내용은 기록의 "형식"을 설명. 액션 동사 (처방/투여/권고/시행/
 *     처치) 절대 X. 예시는 기록의 구조를 정보형/명사형으로 기술.
 *   - 모든 예시 환자 데이터는 가상·비식별 ("김OO", "환자 A"). 실명·주민번호·
 *     차트번호 절대 X.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type RecordType = 'soap' | 'hp' | 'progress' | 'admission' | 'discharge';

export interface RecordSection {
  id: string;
  /** 섹션 라벨 — 예: "S — 주관적 (Subjective)" */
  labelKo: string;
  /** 섹션이 담는 내용 설명 (형식 설명, 액션 X) */
  descriptionKo: string;
  /** 가상 비식별 예시 — 기록의 구조를 보여주는 정보형 문장 */
  exampleKo: string;
  /** 작성 시 참고 팁 2-3개 */
  tipsKo: string[];
}

export interface RecordTemplate {
  id: string;
  type: RecordType;
  titleKo: string;
  /** 언제 사용하는 기록인지 (형식 설명) */
  whenToUseKo: string;
  sections: RecordSection[];
  /** 흔한 실수 3-5개 */
  commonMistakesKo: string[];
}

export interface MedicalAbbreviation {
  abbr: string;
  fullForm: string;
  meaningKo: string;
  category: 'general' | 'exam' | 'lab' | 'plan' | 'time';
}

// ---------------------------------------------------------------------------
// Record Templates (5종 — RecordType 당 1개)
// ---------------------------------------------------------------------------

export const RECORD_TEMPLATES: RecordTemplate[] = [
  // =========================================================================
  // 1. SOAP 노트
  // =========================================================================
  {
    id: 'rec-soap',
    type: 'soap',
    titleKo: 'SOAP 노트',
    whenToUseKo:
      '외래·병동 경과 기록의 표준 형식. 한 번의 환자 접촉을 Subjective(주관적)·Objective(객관적)·Assessment(평가)·Plan(계획) 4단계 구조로 정리하는 기록란.',
    sections: [
      {
        id: 'soap-s',
        labelKo: 'S — 주관적 (Subjective)',
        descriptionKo:
          '환자가 직접 호소하는 증상·경과를 환자의 말로 기재하는 칸. 통증 양상, 호전·악화 여부, 동반 증상 등 환자 진술 중심 기록란.',
        exampleKo:
          '환자 A: "어제보다 가슴 답답한 느낌은 줄었습니다. 밤에 두 번 정도 깼습니다." 식욕 보통, 배변 정상이라 진술.',
        tipsKo: [
          '환자의 표현을 가능한 그대로 인용 부호로 기재하는 칸',
          '증상의 시간 경과(onset·duration·course)를 함께 적는 기록란',
          '"좋아짐/나빠짐" 대신 구체적 변화(예: 야간 각성 횟수)를 적는 형식',
        ],
      },
      {
        id: 'soap-o',
        labelKo: 'O — 객관적 (Objective)',
        descriptionKo:
          'vital sign, 신체 진찰 소견, 검사·영상 결과 등 측정·관찰된 객관적 데이터를 기재하는 칸. 수치와 소견 위주의 기록란.',
        exampleKo:
          'BP 124/78, HR 72, RR 16, BT 36.7℃, SpO2 98%(room air). 흉부 청진상 양폐 호흡음 깨끗(CTAB). Hb 12.8, WBC 7,200, CRP 0.4 기재.',
        tipsKo: [
          'vital → 신체소견 → 검사결과 순서로 일관되게 적는 형식',
          '정상 소견도 "WNL" 또는 구체 수치로 기록하는 칸',
          '단위와 측정 조건(예: room air)을 빠뜨리지 않는 기록란',
        ],
      },
      {
        id: 'soap-a',
        labelKo: 'A — 평가 (Assessment)',
        descriptionKo:
          '문제 목록(problem list)별로 현재 상태를 정리하는 칸. 각 문제의 경과 평가와 감별 고려 사항을 기재하는 기록란.',
        exampleKo:
          '#1 흉부 불편감 — 야간 증상 빈도 감소 경향, 경과 관찰 기록. #2 고혈압 — 외래 측정치 목표 범위 내 유지 상태 기재.',
        tipsKo: [
          '문제별 번호(#1, #2)로 나눠 적는 형식',
          '각 문제의 "안정/호전/악화" 경과 평가를 명시하는 칸',
          '감별 고려 항목은 가능성 순으로 나열하는 기록란',
        ],
      },
      {
        id: 'soap-p',
        labelKo: 'P — 계획 (Plan)',
        descriptionKo:
          '문제별 향후 경과 관찰·검사·상담 계획을 기재하는 칸. 정보형으로 다음 단계 항목을 정리하는 기록란.',
        exampleKo:
          '#1 흉부 불편감 — 경과 관찰 기록, 익일 아침 증상 재확인 항목. #2 고혈압 — 가정 혈압 기록지 지참 안내란, 다음 외래 일정 기재.',
        tipsKo: [
          'Assessment의 문제 번호와 1:1로 대응시키는 형식',
          '검사·상담·교육 항목을 구분해 적는 칸',
          '다음 평가 시점(f/u)을 함께 명시하는 기록란',
        ],
      },
    ],
    commonMistakesKo: [
      'S와 O를 섞어 적어(환자 진술과 측정치 혼재) 구분이 모호한 경우',
      'Objective에 평가·해석을 넣어 Assessment와 중복되는 경우',
      'Plan을 Assessment의 문제 번호와 연결하지 않아 추적이 어려운 경우',
      'vital sign 단위·측정 조건 누락으로 재현이 어려운 경우',
    ],
  },

  // =========================================================================
  // 2. History & Physical (입원 시 병력청취)
  // =========================================================================
  {
    id: 'rec-hp',
    type: 'hp',
    titleKo: 'H&P (병력청취 및 신체진찰)',
    whenToUseKo:
      '입원 또는 초진 시 작성하는 종합 기록. 주호소부터 신체진찰까지 환자의 전체 임상 맥락을 체계적으로 정리하는 기록란.',
    sections: [
      {
        id: 'hp-cc',
        labelKo: 'CC — 주호소 (Chief Complaint)',
        descriptionKo:
          '환자가 내원한 가장 주된 이유를 한두 문장으로 기재하는 칸. 가능하면 환자의 표현과 기간을 함께 적는 기록란.',
        exampleKo:
          '환자 B: "3일 전부터 시작된 명치 통증" — 주호소 기재. 내원 동기 1문장 요약란.',
        tipsKo: [
          '진단명이 아닌 증상 중심으로 적는 형식',
          '증상 지속 기간을 함께 기재하는 칸',
        ],
      },
      {
        id: 'hp-hpi',
        labelKo: 'HPI — 현병력 (History of Present Illness)',
        descriptionKo:
          '주호소의 발생·경과를 OLDCARTS 등 틀에 맞춰 시간 순으로 서술하는 칸. 증상의 양상·악화·완화 요인을 정리하는 기록란.',
        exampleKo:
          '김OO은 3일 전 식후 명치 통증이 발생, 점차 빈도 증가. 통증은 쥐어짜는 양상으로 등으로 방사, 공복 시 완화 경향이라 진술. 발열·구토 동반 없음 기재.',
        tipsKo: [
          'OLDCARTS(onset·location·duration·character 등) 틀을 활용하는 형식',
          '관련된 음성 소견(pertinent negative)도 함께 적는 칸',
          '시간 흐름이 드러나도록 순서대로 서술하는 기록란',
        ],
      },
      {
        id: 'hp-pmh',
        labelKo: 'PMH — 과거력 (Past Medical History)',
        descriptionKo:
          '기저 질환, 과거 수술력, 입원력, 알레르기, 복용 약물 등을 정리하는 칸. 약물 알레르기는 별도 강조해 적는 기록란.',
        exampleKo:
          '고혈압(5년), 제2형 당뇨(3년) 과거력 기재. 수술력 없음. 약물 알레르기: 없음(NKDA) 기재란.',
        tipsKo: [
          '약물 알레르기는 "NKDA" 또는 구체 약물명으로 명시하는 칸',
          '기저 질환은 진단 시점·조절 상태와 함께 적는 형식',
        ],
      },
      {
        id: 'hp-fhx',
        labelKo: 'FHx — 가족력 (Family History)',
        descriptionKo:
          '직계 가족의 주요 질환을 정리하는 칸. 현 주호소와 관련된 유전·가족성 질환을 강조해 기재하는 기록란.',
        exampleKo:
          '부 — 고혈압. 모 — 제2형 당뇨. 형제 중 조기 심혈관 질환 가족력 없음 기재.',
        tipsKo: [
          '주호소와 관련된 질환을 우선 적는 형식',
          '발병 연령을 함께 기재하면 위험도 참고에 유용한 칸',
        ],
      },
      {
        id: 'hp-shx',
        labelKo: 'SHx — 사회력 (Social History)',
        descriptionKo:
          '흡연·음주·직업·생활 습관 등 사회적 배경을 정리하는 칸. 정량적 지표(pack-year 등)로 적는 기록란.',
        exampleKo:
          '흡연: 10갑년(현재 금연 1년). 음주: 주 1회 소주 1병. 직업: 사무직. 규칙적 운동 없음 기재.',
        tipsKo: [
          '흡연은 pack-year로 정량화하는 형식',
          '직업·거주 환경 등 임상 관련 요소를 적는 칸',
        ],
      },
      {
        id: 'hp-ros',
        labelKo: 'ROS — 계통 문진 (Review of Systems)',
        descriptionKo:
          '각 신체 계통별로 동반 증상 유무를 점검해 기재하는 칸. 양성·음성 소견을 계통 순으로 정리하는 기록란.',
        exampleKo:
          '전신: 발열·체중 변화 없음. 소화기: 명치 통증(양성), 흑색변·혈변 없음. 심혈관: 흉통·호흡곤란 없음 기재.',
        tipsKo: [
          'HPI에서 다룬 증상은 중복하지 않는 형식',
          '계통 순서를 고정해 누락을 줄이는 칸',
        ],
      },
      {
        id: 'hp-pe',
        labelKo: 'PE — 신체진찰 (Physical Examination)',
        descriptionKo:
          'vital sign과 계통별 진찰 소견을 기재하는 칸. 머리부터 사지까지 일관된 순서로 정리하는 기록란.',
        exampleKo:
          'BP 138/86, HR 80, BT 36.8℃. 전신: 급성 병색 없음(NAD). 복부: 상복부 압통(+), 반발통 없음. 흉부: CTAB 기재.',
        tipsKo: [
          'vital → 계통별 순서로 일관되게 적는 형식',
          '주호소 관련 부위는 상세히, 정상은 간결히 기재하는 칸',
          '양성 소견은 위치·정도를 구체적으로 적는 기록란',
        ],
      },
    ],
    commonMistakesKo: [
      'CC에 증상이 아닌 진단명을 적어 추론 과정이 사라지는 경우',
      'HPI에 관련 음성 소견(pertinent negative)을 누락하는 경우',
      '약물 알레르기를 PMH에 묻혀 적어 눈에 띄지 않는 경우',
      'ROS와 HPI 내용을 중복 기재해 분량만 늘어나는 경우',
      'PE에서 vital sign 단위·측정 조건을 빠뜨리는 경우',
    ],
  },

  // =========================================================================
  // 3. 경과기록 (Progress Note)
  // =========================================================================
  {
    id: 'rec-progress',
    type: 'progress',
    titleKo: '경과기록 (Progress Note)',
    whenToUseKo:
      '입원 환자의 매일(또는 교대) 경과를 추적하는 기록. 전일 대비 변화와 당일 평가를 간결히 정리하는 기록란.',
    sections: [
      {
        id: 'progress-datetime',
        labelKo: '날짜·시간 (Date / Time)',
        descriptionKo:
          '기록 작성 시점과 입원 경과일(HD), 수술 후 경과일(POD) 등을 명시하는 칸. 기록의 시간 맥락을 분명히 하는 기록란.',
        exampleKo:
          '2099-01-03 08:30 / 입원 3일째(HD#3) / 작성자 이니셜 기재란.',
        tipsKo: [
          'HD·POD 등 경과일을 함께 적는 형식',
          '작성 시각을 분 단위까지 기재하는 칸',
        ],
      },
      {
        id: 'progress-interval',
        labelKo: 'Interval History (경과 변화)',
        descriptionKo:
          '전일 기록 이후 발생한 변화·새 증상·환자 호소를 요약하는 칸. 24시간 단위 변화를 정리하는 기록란.',
        exampleKo:
          '환자 A: "어젯밤 통증은 거의 없었습니다." 야간 발열 없음, 식이 절반 섭취. 새로운 호소 없음 기재.',
        tipsKo: [
          '"전일 대비" 변화에 초점을 맞추는 형식',
          '야간 이벤트(발열·통증·수면)를 빠뜨리지 않는 칸',
        ],
      },
      {
        id: 'progress-pe',
        labelKo: '신체소견 변화 (Physical Findings)',
        descriptionKo:
          '당일 vital sign과 주요 신체 진찰 소견 변화를 기재하는 칸. 전일 대비 호전·악화를 비교하는 기록란.',
        exampleKo:
          'BP 120/76, HR 70, BT 36.5℃. 복부 압통 전일 대비 감소. 창상 부위 발적·삼출 없음 기재.',
        tipsKo: [
          '주호소 관련 부위 변화를 우선 적는 형식',
          '전일 소견과 비교 표현(감소·소실)을 쓰는 칸',
        ],
      },
      {
        id: 'progress-labs',
        labelKo: '검사결과 (Lab / Imaging)',
        descriptionKo:
          '당일 확인된 혈액·영상 검사 결과와 전일 대비 추세를 기재하는 칸. 이상치는 강조해 정리하는 기록란.',
        exampleKo:
          'CRP 2.1 → 0.9 감소 추세. WBC 8,100(정상 범위). 흉부 X-ray 전일 대비 변화 없음 기재.',
        tipsKo: [
          '추세(↑·↓)가 드러나도록 이전 값과 함께 적는 형식',
          '대기 중인 검사는 "결과 대기" 표시하는 칸',
        ],
      },
      {
        id: 'progress-assessment',
        labelKo: '경과 평가 (Assessment / Plan)',
        descriptionKo:
          '문제별 당일 경과 평가와 다음 단계 계획을 정보형으로 정리하는 칸. SOAP의 A/P를 압축한 기록란.',
        exampleKo:
          '#1 감염 경과 — 염증 수치 호전, 경과 관찰 기록. #2 통증 — 안정적, 다음 회진 시 재평가 항목 기재.',
        tipsKo: [
          '문제별 번호로 나눠 적는 형식',
          '다음 평가 시점을 함께 명시하는 칸',
        ],
      },
    ],
    commonMistakesKo: [
      '전일 기록을 그대로 복사해 변화가 드러나지 않는 경우',
      '경과일(HD/POD)을 누락해 시간 맥락이 사라지는 경우',
      '검사 추세 없이 당일 단일 수치만 적는 경우',
      '야간 이벤트를 Interval History에서 빠뜨리는 경우',
    ],
  },

  // =========================================================================
  // 4. 입원기록 (Admission Note)
  // =========================================================================
  {
    id: 'rec-admission',
    type: 'admission',
    titleKo: '입원기록 (Admission Note)',
    whenToUseKo:
      '환자 입원 시 작성하는 종합 기록. 입원 사유부터 입원 시 상태까지 입원 시점의 임상 맥락을 정리하는 기록란.',
    sections: [
      {
        id: 'admission-reason',
        labelKo: '입원 사유 (Reason for Admission)',
        descriptionKo:
          '입원에 이른 주된 임상 사유를 한두 문장으로 기재하는 칸. 외래·응급실 경유 여부를 함께 적는 기록란.',
        exampleKo:
          '환자 C: 명치 통증 및 염증 수치 상승으로 응급실 경유 입원 사유 기재란.',
        tipsKo: [
          '입원 경로(외래/응급실/전원)를 명시하는 형식',
          '입원 사유는 증상·소견 중심으로 적는 칸',
        ],
      },
      {
        id: 'admission-hpi',
        labelKo: '현병력 (Present Illness)',
        descriptionKo:
          '입원에 이른 증상의 발생·경과를 시간 순으로 정리하는 칸. 외래/응급실 경과를 포함하는 기록란.',
        exampleKo:
          '김OO은 3일 전 명치 통증 발생, 외래 경유 후 염증 수치 상승 확인되어 입원 경과 기재. 발열 없음, 구토 1회 동반이라 진술.',
        tipsKo: [
          '입원 직전 외래·응급실 경과를 포함하는 형식',
          '관련 음성 소견도 함께 적는 칸',
        ],
      },
      {
        id: 'admission-pmh',
        labelKo: '과거력·약물력 (PMH / Medications)',
        descriptionKo:
          '기저 질환, 과거 입원·수술력, 복용 약물, 알레르기를 정리하는 칸. 입원 전 복용 약물 목록을 명확히 적는 기록란.',
        exampleKo:
          '고혈압·당뇨 과거력 기재. 입원 전 복용 약물 2종 목록 기재란. 약물 알레르기 없음(NKDA) 기재.',
        tipsKo: [
          '입원 전 약물은 용량·빈도와 함께 적는 형식',
          '약물 알레르기는 별도 강조하는 칸',
        ],
      },
      {
        id: 'admission-status',
        labelKo: '입원 시 상태 (Status on Admission)',
        descriptionKo:
          '입원 시점의 vital sign, 신체진찰 소견, 주요 검사 결과를 기재하는 칸. 입원 시 baseline을 남기는 기록란.',
        exampleKo:
          'BP 140/88, HR 84, BT 37.2℃. 전신: 급성 병색 경미(mild). 복부: 상복부 압통(+). 입원 시 CRP 4.2, WBC 9,800 기재.',
        tipsKo: [
          '입원 시 baseline 수치를 빠짐없이 적는 형식',
          'vital → 신체소견 → 검사 순서로 정리하는 칸',
          '추후 경과 비교를 위해 정상 소견도 기재하는 기록란',
        ],
      },
      {
        id: 'admission-problem',
        labelKo: '문제 목록·계획 (Problem List / Plan)',
        descriptionKo:
          '입원 시점 문제 목록과 입원 중 경과 관찰·검사 계획을 정보형으로 정리하는 칸. 입원 목표를 명시하는 기록란.',
        exampleKo:
          '#1 복통·염증 — 경과 관찰 기록, 추가 검사 일정 항목. #2 혈압 — 입원 중 측정 기록란, 목표 범위 참고.',
        tipsKo: [
          '문제별 번호로 나눠 적는 형식',
          '입원 목표·예상 재원 기간 참고를 함께 적는 칸',
        ],
      },
    ],
    commonMistakesKo: [
      '입원 경로(외래/응급실)를 누락해 맥락이 끊기는 경우',
      '입원 시 baseline 검사·vital을 빠뜨려 경과 비교가 어려운 경우',
      '입원 전 복용 약물 목록을 정리하지 않는 경우',
      '문제 목록 없이 서술형으로만 적어 추적이 어려운 경우',
    ],
  },

  // =========================================================================
  // 5. 퇴원요약 (Discharge Summary)
  // =========================================================================
  {
    id: 'rec-discharge',
    type: 'discharge',
    titleKo: '퇴원요약 (Discharge Summary)',
    whenToUseKo:
      '환자 퇴원 시 작성하는 종합 요약 기록. 입원 경과부터 추후 관리 안내까지 입원 전체를 한눈에 정리하는 기록란.',
    sections: [
      {
        id: 'discharge-course',
        labelKo: '입원경과 요약 (Hospital Course)',
        descriptionKo:
          '입원부터 퇴원까지의 주요 임상 경과를 시간 순으로 요약하는 칸. 문제별 경과를 압축해 정리하는 기록란.',
        exampleKo:
          '환자 D는 명치 통증으로 입원, 입원 중 염증 수치 호전 경과 기재. 통증 점차 감소, 식이 정상 회복 경과란.',
        tipsKo: [
          '문제별 경과를 시간 순으로 요약하는 형식',
          '주요 검사 추세 변화를 포함하는 칸',
          '입원 중 발생한 특이 이벤트를 빠뜨리지 않는 기록란',
        ],
      },
      {
        id: 'discharge-diagnosis',
        labelKo: '퇴원 진단명 (Discharge Diagnosis)',
        descriptionKo:
          '퇴원 시점의 주진단·부진단 목록을 정리하는 칸. 입원 시 진단과 변경 여부를 명시하는 기록란.',
        exampleKo:
          '주진단: 위염(가상 예시). 부진단: 고혈압·제2형 당뇨 기재. 입원 시 추정 진단 대비 변경 없음 기재란.',
        tipsKo: [
          '주진단·부진단을 구분해 적는 형식',
          '입원 시 진단과의 변화 여부를 명시하는 칸',
        ],
      },
      {
        id: 'discharge-status',
        labelKo: '퇴원 시 상태 (Status on Discharge)',
        descriptionKo:
          '퇴원 시점의 vital sign, 증상 호전 정도, 활동 가능 수준을 기재하는 칸. 퇴원 적합성을 보여주는 기록란.',
        exampleKo:
          'BP 124/78, BT 36.6℃. 통증 거의 소실, 식이 정상, 자가 보행 가능 상태 기재. 창상 부위 양호 기재란.',
        tipsKo: [
          '퇴원 가능 수준(보행·식이)을 구체적으로 적는 형식',
          '잔여 증상이 있으면 정도를 명시하는 칸',
        ],
      },
      {
        id: 'discharge-medication',
        labelKo: '퇴원 약물 안내란 (Discharge Medications)',
        descriptionKo:
          '퇴원 시 지속 약물 목록을 정리하는 칸. 입원 전 약물과의 변경 사항을 함께 기재하는 기록란.',
        exampleKo:
          '퇴원 지속 약물 3종 목록 기재란. 입원 전 약물 대비 추가 1종, 변경 사항 안내란. 복용 일정 정보 기재.',
        tipsKo: [
          '입원 전 약물과의 변경 사항을 표시하는 형식',
          '복용 일정·기간 정보를 함께 적는 칸',
        ],
      },
      {
        id: 'discharge-followup',
        labelKo: '추후 관리 안내란 (Follow-up Plan)',
        descriptionKo:
          '외래 재방문 일정, 추적 검사, 주의 증상 안내 등을 정보형으로 정리하는 칸. 퇴원 후 경과 관찰 항목을 적는 기록란.',
        exampleKo:
          '외래 재방문 1주 후 일정 안내란. 추적 혈액검사 항목 기재. 발열·통증 악화 시 재내원 기준 안내 정보란.',
        tipsKo: [
          '외래 일정·과를 명확히 적는 형식',
          '재내원이 필요한 주의 증상을 안내 정보로 적는 칸',
          '추적 검사 항목을 목록으로 정리하는 기록란',
        ],
      },
    ],
    commonMistakesKo: [
      'Hospital Course를 너무 상세히 적어 핵심이 묻히는 경우',
      '퇴원 약물의 입원 전 대비 변경 사항을 표시하지 않는 경우',
      '추후 관리 안내에 외래 일정·과를 누락하는 경우',
      '주의 증상(재내원 기준) 안내를 빠뜨리는 경우',
    ],
  },
];

// ---------------------------------------------------------------------------
// Medical Abbreviations (40종 — general / exam / lab / plan / time)
// ---------------------------------------------------------------------------

export const MEDICAL_ABBREVIATIONS: MedicalAbbreviation[] = [
  // ── general ───────────────────────────────────────────────────────────────
  { abbr: 'c/o', fullForm: 'complains of', meaningKo: '~을 호소함', category: 'general' },
  { abbr: 'r/o', fullForm: 'rule out', meaningKo: '~을 배제 고려', category: 'general' },
  { abbr: 's/p', fullForm: 'status post', meaningKo: '~을 받은 이후 상태', category: 'general' },
  { abbr: 'Hx', fullForm: 'history', meaningKo: '병력', category: 'general' },
  { abbr: 'Sx', fullForm: 'symptom', meaningKo: '증상', category: 'general' },
  { abbr: 'Dx', fullForm: 'diagnosis', meaningKo: '진단명 약어', category: 'general' },
  { abbr: 'Tx', fullForm: 'treatment', meaningKo: '치료 약어', category: 'general' },
  { abbr: 'CC', fullForm: 'chief complaint', meaningKo: '주호소', category: 'general' },
  { abbr: 'HPI', fullForm: 'history of present illness', meaningKo: '현병력', category: 'general' },
  { abbr: 'PMH', fullForm: 'past medical history', meaningKo: '과거력', category: 'general' },
  { abbr: 'FHx', fullForm: 'family history', meaningKo: '가족력', category: 'general' },
  { abbr: 'SHx', fullForm: 'social history', meaningKo: '사회력', category: 'general' },
  { abbr: 'w/u', fullForm: 'work up', meaningKo: '검사적 접근', category: 'general' },
  { abbr: 'NKDA', fullForm: 'no known drug allergy', meaningKo: '알려진 약물 알레르기 없음', category: 'general' },

  // ── exam ────────────────────────────────────────────────────────────────
  { abbr: 'ROS', fullForm: 'review of systems', meaningKo: '계통 문진', category: 'exam' },
  { abbr: 'PE', fullForm: 'physical examination', meaningKo: '신체진찰', category: 'exam' },
  { abbr: 'PERRLA', fullForm: 'pupils equal, round, reactive to light and accommodation', meaningKo: '동공 정상 반응', category: 'exam' },
  { abbr: 'CTAB', fullForm: 'clear to auscultation bilaterally', meaningKo: '양폐 청진 깨끗', category: 'exam' },
  { abbr: 'NAD', fullForm: 'no acute distress', meaningKo: '급성 병색 없음', category: 'exam' },
  { abbr: 'WNL', fullForm: 'within normal limits', meaningKo: '정상 범위 내', category: 'exam' },
  { abbr: 'RRR', fullForm: 'regular rate and rhythm', meaningKo: '심박 규칙적', category: 'exam' },
  { abbr: 'BS', fullForm: 'bowel sounds', meaningKo: '장음', category: 'exam' },
  { abbr: 'EOMI', fullForm: 'extraocular movements intact', meaningKo: '외안근 운동 정상', category: 'exam' },
  { abbr: 'LOC', fullForm: 'level of consciousness', meaningKo: '의식 수준', category: 'exam' },

  // ── lab ──────────────────────────────────────────────────────────────────
  { abbr: 'CBC', fullForm: 'complete blood count', meaningKo: '전혈구 검사', category: 'lab' },
  { abbr: 'WBC', fullForm: 'white blood cell', meaningKo: '백혈구 수치', category: 'lab' },
  { abbr: 'Hb', fullForm: 'hemoglobin', meaningKo: '혈색소', category: 'lab' },
  { abbr: 'CRP', fullForm: 'C-reactive protein', meaningKo: '염증 수치(C반응단백)', category: 'lab' },
  { abbr: 'BUN', fullForm: 'blood urea nitrogen', meaningKo: '혈중 요소질소', category: 'lab' },
  { abbr: 'Cr', fullForm: 'creatinine', meaningKo: '크레아티닌', category: 'lab' },
  { abbr: 'LFT', fullForm: 'liver function test', meaningKo: '간기능 검사', category: 'lab' },
  { abbr: 'ABGA', fullForm: 'arterial blood gas analysis', meaningKo: '동맥혈가스분석', category: 'lab' },

  // ── plan ──────────────────────────────────────────────────────────────────
  { abbr: 'NPO', fullForm: 'nil per os (nothing by mouth)', meaningKo: '금식 상태 표기', category: 'plan' },
  { abbr: 'PRN', fullForm: 'pro re nata (as needed)', meaningKo: '필요 시 표기', category: 'plan' },
  { abbr: 'f/u', fullForm: 'follow up', meaningKo: '추적 관찰', category: 'plan' },
  { abbr: 'D/C', fullForm: 'discharge / discontinue', meaningKo: '퇴원 또는 중단 표기', category: 'plan' },
  { abbr: 'PCA', fullForm: 'patient-controlled analgesia', meaningKo: '자가 통증 조절 표기', category: 'plan' },

  // ── time ──────────────────────────────────────────────────────────────────
  { abbr: 'BID', fullForm: 'bis in die (twice a day)', meaningKo: '하루 2회 표기', category: 'time' },
  { abbr: 'TID', fullForm: 'ter in die (three times a day)', meaningKo: '하루 3회 표기', category: 'time' },
  { abbr: 'QD', fullForm: 'quaque die (once a day)', meaningKo: '하루 1회 표기', category: 'time' },
  { abbr: 'HD', fullForm: 'hospital day', meaningKo: '입원 경과일', category: 'time' },
  { abbr: 'POD', fullForm: 'post-operative day', meaningKo: '수술 후 경과일', category: 'time' },
];

// ---------------------------------------------------------------------------
// Lookup helpers
// ---------------------------------------------------------------------------

export function getTemplateByType(type: RecordType): RecordTemplate | undefined {
  return RECORD_TEMPLATES.find((t) => t.type === type);
}

export function searchAbbreviations(query: string): MedicalAbbreviation[] {
  const q = query.trim().toLowerCase();
  if (!q) return MEDICAL_ABBREVIATIONS;
  return MEDICAL_ABBREVIATIONS.filter((a) => {
    const haystack = `${a.abbr} ${a.fullForm} ${a.meaningKo}`.toLowerCase();
    return haystack.includes(q);
  });
}
