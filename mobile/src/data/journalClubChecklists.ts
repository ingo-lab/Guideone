/**
 * CP02 — 저널클럽 논문 비평 체크리스트 (Journal Club Critical Appraisal Guide)
 *
 * 설계 원칙:
 *   - 완전 오프라인 번들 데이터. DB / 백엔드 호출 없음.
 *   - F250: 모든 질문/팁 텍스트는 정보형/명사형만.
 *     "처방"/"투여"/"시행"/"권고"/"진단" 절대 X.
 *   - 4개 연구 유형 × 8-12개 질문.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface AppraisalQuestion {
  id: string;
  questionKo: string;
  categoryKo: string;
  tip: string;
}

export interface JournalClubChecklist {
  id: string;
  studyTypeKo: string;
  studyTypeEn: string;
  icon: string;
  questions: AppraisalQuestion[];
}

// ---------------------------------------------------------------------------
// Data
// ---------------------------------------------------------------------------

export const JOURNAL_CLUB_CHECKLISTS: JournalClubChecklist[] = [
  {
    id: 'rct',
    studyTypeKo: '무작위 대조군 연구 (RCT)',
    studyTypeEn: 'Randomized Controlled Trial',
    icon: 'Shuffle',
    questions: [
      {
        id: 'rct-01',
        questionKo: '무작위 배정 방법이 구체적으로 기술되어 있는가?',
        categoryKo: '내적 타당성',
        tip: '단순 무작위화, 블록 무작위화, 층화 무작위화 여부를 확인. 컴퓨터 난수 생성 또는 봉투 배정 방법이 명시되어 있는지 검토.',
      },
      {
        id: 'rct-02',
        questionKo: '배정 은폐(allocation concealment)가 적절히 이루어졌는가?',
        categoryKo: '내적 타당성',
        tip: '배정 은폐는 무작위 배정 후 다음 배정을 예측하지 못하도록 하는 절차. 중앙화 무작위화 또는 봉인된 봉투 사용 여부를 확인.',
      },
      {
        id: 'rct-03',
        questionKo: '눈가림(blinding) 방법과 대상(환자/연구자/평가자)이 명시되어 있는가?',
        categoryKo: '내적 타당성',
        tip: '이중맹검(double-blind), 단순맹검(single-blind), 공개(open-label) 여부 확인. 눈가림이 불가능한 경우 그 이유와 결과 평가에 미치는 영향 검토.',
      },
      {
        id: 'rct-04',
        questionKo: '분석 집단이 ITT(intention-to-treat) 원칙에 따르고 있는가?',
        categoryKo: '통계 분석',
        tip: 'ITT 분석은 배정된 군에 따라 모든 참여자를 분석. per-protocol 분석이 병용될 경우 두 분석 결과의 일치 여부 확인.',
      },
      {
        id: 'rct-05',
        questionKo: '표본 크기 산출 근거가 제시되어 있는가?',
        categoryKo: '통계 분석',
        tip: '일차 결과변수, 예상 효과 크기, 검정력(power), 유의 수준(α)이 기술되어 있는지 확인. 실제 등록 수가 계획 수에 도달했는지 검토.',
      },
      {
        id: 'rct-06',
        questionKo: '일차 결과변수(primary endpoint)가 사전에 명확히 정의되어 있는가?',
        categoryKo: '연구 설계',
        tip: '임상 등록(clinical trial registry)과 최종 결과 보고의 일차 결과변수가 일치하는지 확인. 결과변수 변경(outcome switching) 여부 검토.',
      },
      {
        id: 'rct-07',
        questionKo: '추적 관찰 기간과 탈락률(dropout rate)이 보고되어 있는가?',
        categoryKo: '연구 설계',
        tip: '탈락률이 20% 이상이면 결과 해석에 주의 필요. 탈락의 원인과 군간 차이 여부 확인. CONSORT flow diagram 검토.',
      },
      {
        id: 'rct-08',
        questionKo: '효과 크기(effect size)와 신뢰구간(confidence interval)이 보고되어 있는가?',
        categoryKo: '결과 해석',
        tip: 'RR, OR, HR, 절대 위험 감소(ARR) 등 효과 크기 지표 확인. p값만이 아닌 95% CI의 임상적 의미 해석 필요.',
      },
      {
        id: 'rct-09',
        questionKo: 'NNT(number needed to treat) 또는 NNH(number needed to harm)가 계산되어 있는가?',
        categoryKo: '결과 해석',
        tip: 'NNT = 1/ARR. NNT가 낮을수록 치료 효과가 큼. 절대 위험 감소와 상대 위험 감소의 차이를 구분하여 해석.',
      },
      {
        id: 'rct-10',
        questionKo: '베이스라인 특성이 두 군 간에 균형을 이루고 있는가?',
        categoryKo: '내적 타당성',
        tip: 'Table 1의 인구학적·임상적 특성 비교. 통계적 유의 차이가 없어도 임상적으로 중요한 불균형이 있는지 검토.',
      },
      {
        id: 'rct-11',
        questionKo: '결과의 외적 타당성(generalizability)이 검토되었는가?',
        categoryKo: '외적 타당성',
        tip: '연구 대상 집단이 실제 임상 환자와 유사한지 확인. 엄격한 포함/배제 기준이 실제 적용을 제한하는지 검토.',
      },
      {
        id: 'rct-12',
        questionKo: '연구 자금 출처와 이해충돌(conflict of interest)이 공개되어 있는가?',
        categoryKo: '비뚤림 평가',
        tip: '산업체 후원 연구는 긍정적 결과 보고 가능성이 높다는 문헌 근거 존재. 자금 출처와 결과의 연관성을 비판적으로 검토.',
      },
    ],
  },

  {
    id: 'observational',
    studyTypeKo: '관찰 연구',
    studyTypeEn: 'Observational Study',
    icon: 'Eye',
    questions: [
      {
        id: 'obs-01',
        questionKo: '연구 설계(코호트/환자-대조군/단면)가 연구 질문에 적합한가?',
        categoryKo: '연구 설계',
        tip: '코호트 연구: 노출→결과 방향. 환자-대조군: 결과→노출 역추적. 단면 연구: 유병률 파악에 적합. 각 설계의 강점과 한계 확인.',
      },
      {
        id: 'obs-02',
        questionKo: '노출(exposure) 측정 방법이 타당하고 일관되게 적용되었는가?',
        categoryKo: '내적 타당성',
        tip: '노출 정의의 명확성, 측정 시점의 적절성 확인. 자가보고, 의무기록, 생체지표 등 각 방법의 오분류(misclassification) 가능성 검토.',
      },
      {
        id: 'obs-03',
        questionKo: '결과(outcome) 평가가 노출 여부에 무관하게 이루어졌는가?',
        categoryKo: '내적 타당성',
        tip: '평가자 눈가림 여부 확인. 의무기록 기반 결과와 직접 평가 결과의 차이 검토. 결과 오분류의 차별적/비차별적 특성 판단.',
      },
      {
        id: 'obs-04',
        questionKo: '주요 교란 변수(confounders)가 확인되고 통계적으로 조정되었는가?',
        categoryKo: '내적 타당성',
        tip: '교란 변수의 이론적 근거 확인. 다변량 분석, 성향 점수 매칭, 제한(restriction) 등 조정 방법의 적절성 검토. 잔여 교란(residual confounding) 가능성.',
      },
      {
        id: 'obs-05',
        questionKo: '노출과 결과 간의 시간적 선행 관계(temporality)가 확립되어 있는가?',
        categoryKo: '인과 관계 평가',
        tip: "코호트 연구는 시간적 선행 관계가 내재되어 있으나, 노출 측정 시점과 결과 발생 시점의 간격을 확인. Bradford Hill 기준 중 '시간성' 검토.",
      },
      {
        id: 'obs-06',
        questionKo: '용량-반응 관계(dose-response relationship)가 평가되었는가?',
        categoryKo: '인과 관계 평가',
        tip: '노출 강도가 증가함에 따라 결과의 위험도가 체계적으로 변화하는지 확인. 선형 및 비선형 관계 모두 검토. Bradford Hill 기준 중 생물학적 기울기.',
      },
      {
        id: 'obs-07',
        questionKo: '효과 측정 방법(RR, OR, HR 등)이 연구 설계에 적합하게 선택되었는가?',
        categoryKo: '통계 분석',
        tip: '코호트: RR, HR 적합. 환자-대조군: OR 적합. 단면: 유병 OR 또는 유병 RR. 희귀 질환 가정이 OR ≈ RR을 성립시키는지 확인.',
      },
      {
        id: 'obs-08',
        questionKo: '선택 비뚤림(selection bias) 가능성이 검토되었는가?',
        categoryKo: '비뚤림 평가',
        tip: '대조군 선정 방법, 참여율, 탈락 패턴 검토. Berkson 비뚤림(병원 기반), 건강 근로자 효과, 생존자 비뚤림 등 확인.',
      },
      {
        id: 'obs-09',
        questionKo: '정보 비뚤림(information bias) 가능성이 검토되었는가?',
        categoryKo: '비뚤림 평가',
        tip: '회상 비뚤림(recall bias), 면담자 비뚤림(interviewer bias), 기록 오류 검토. 차별적 오분류는 효과 크기를 과장 또는 과소 추정.',
      },
      {
        id: 'obs-10',
        questionKo: '결과의 외적 타당성(external validity)과 일반화 가능성이 논의되었는가?',
        categoryKo: '외적 타당성',
        tip: '연구 집단의 인구학적 특성이 대상 모집단을 대표하는지 확인. 병원 기반 연구의 의뢰 비뚤림(referral bias) 가능성 검토.',
      },
    ],
  },

  {
    id: 'meta-analysis',
    studyTypeKo: '메타분석 / 체계적 문헌고찰',
    studyTypeEn: 'Meta-analysis / Systematic Review',
    icon: 'BarChart2',
    questions: [
      {
        id: 'meta-01',
        questionKo: '사전 등록된 프로토콜(PROSPERO 등)이 있으며 PRISMA 가이드라인을 따르고 있는가?',
        categoryKo: '방법론 투명성',
        tip: 'PROSPERO 등록 여부 확인. PRISMA 2020 체크리스트 준수 여부 검토. 프로토콜과 최종 보고의 일치성 확인.',
      },
      {
        id: 'meta-02',
        questionKo: '문헌 검색 전략이 포괄적이고 체계적으로 기술되어 있는가?',
        categoryKo: '방법론 투명성',
        tip: '검색 데이터베이스(PubMed, EMBASE, Cochrane 등), 검색어, 검색 기간, 언어 제한 여부 확인. 회색 문헌(grey literature) 검색 포함 여부 검토.',
      },
      {
        id: 'meta-03',
        questionKo: '포함/배제 기준(PICOS)이 사전 정의되고 적절히 적용되었는가?',
        categoryKo: '방법론 투명성',
        tip: 'Population, Intervention, Comparator, Outcomes, Study design 기준 확인. 포함된 연구의 특성이 PICOS 기준과 일치하는지 검토.',
      },
      {
        id: 'meta-04',
        questionKo: '개별 연구의 비뚤림 위험(risk of bias) 평가가 이루어졌는가?',
        categoryKo: '질 평가',
        tip: 'Cochrane RoB 2.0(RCT), ROBINS-I(관찰 연구), QUADAS-2(검사 정확도 연구) 등 표준화된 도구 사용 여부 확인. 두 명 이상의 독립 평가자 여부 검토.',
      },
      {
        id: 'meta-05',
        questionKo: 'GRADE 방법론을 통한 근거 수준 평가가 포함되어 있는가?',
        categoryKo: '질 평가',
        tip: 'GRADE는 비뚤림 위험, 비일관성, 간접성, 불정확성, 출판 비뚤림 5가지 영역으로 근거 수준을 평가. High/Moderate/Low/Very Low 분류 확인.',
      },
      {
        id: 'meta-06',
        questionKo: '이질성(heterogeneity) 평가가 적절히 이루어졌는가 (I² 통계량)?',
        categoryKo: '통계 분석',
        tip: 'I² < 25%: 낮은 이질성, 25-75%: 중등도, > 75%: 높은 이질성. Q 통계량의 p값과 함께 해석. 높은 이질성 시 무작위효과모형(random-effects) 사용 적절성 확인.',
      },
      {
        id: 'meta-07',
        questionKo: '깔때기 그림(funnel plot) 또는 통계적 검정으로 출판 비뚤림이 평가되었는가?',
        categoryKo: '비뚤림 평가',
        tip: "Egger's test, Begg's test 결과 확인. 깔때기 그림의 비대칭성 해석. 소규모 연구 효과(small-study effect)와 출판 비뚤림 구별 필요.",
      },
      {
        id: 'meta-08',
        questionKo: '민감도 분석(sensitivity analysis)이 수행되어 결과의 견고성이 확인되었는가?',
        categoryKo: '통계 분석',
        tip: '비뚤림 위험이 높은 연구 제외, 다른 통계 모형 적용, 이상치 제거 후 결과 변화 여부 확인. 주요 결론이 민감도 분석에서도 유지되는지 검토.',
      },
      {
        id: 'meta-09',
        questionKo: '포레스트 플롯(forest plot)에서 개별 연구 가중치와 통합 효과 추정치가 명확히 제시되었는가?',
        categoryKo: '결과 해석',
        tip: '각 연구의 효과 크기와 95% CI, 가중치(%) 확인. 통합 추정치의 신뢰구간이 귀무 효과(OR=1, RR=1)를 포함하는지 확인. 임상적 유의성과 통계적 유의성 구별.',
      },
      {
        id: 'meta-10',
        questionKo: '통합된 연구 결과의 임상적 관련성과 적용 가능성이 논의되었는가?',
        categoryKo: '결과 해석',
        tip: '통계적 유의성과 임상적 의미의 차이 검토. 효과 크기의 절대적 규모와 NNT 계산 가능 여부 확인. 대상 집단에 대한 적용 가능성 검토.',
      },
    ],
  },

  {
    id: 'case-report',
    studyTypeKo: '증례 보고',
    studyTypeEn: 'Case Report',
    icon: 'FileText',
    questions: [
      {
        id: 'cr-01',
        questionKo: '증례의 임상적 발현(주소, 현병력, 과거력)이 충분히 상세히 기술되어 있는가?',
        categoryKo: '증례 완결성',
        tip: 'CARE 가이드라인 기준: 주소, 증상 발현 시점, 경과, 관련 병력, 가족력, 사회력 포함 여부 확인. 독자가 증례를 재현할 수 있는 수준의 기술 여부 검토.',
      },
      {
        id: 'cr-02',
        questionKo: '임상 경과의 시간적 흐름(timeline)이 명확하게 제시되어 있는가?',
        categoryKo: '증례 완결성',
        tip: '증상 발현부터 최종 결과까지의 시간적 순서 확인. 표 또는 그림으로 시간 흐름이 시각화되어 있는지 검토. CARE 가이드라인 권장 사항.',
      },
      {
        id: 'cr-03',
        questionKo: '감별 질환 검토 과정과 최종 임상 판단 근거가 논리적으로 설명되어 있는가?',
        categoryKo: '임상 추론',
        tip: '감별 질환 목록과 각각의 가능성을 높이거나 낮춘 소견 확인. 검사 결과 해석의 타당성 검토. 임상적 불확실성이 솔직하게 기술되어 있는지 확인.',
      },
      {
        id: 'cr-04',
        questionKo: '치료 과정과 결과(outcome)가 구체적으로 보고되어 있는가?',
        categoryKo: '결과 기술',
        tip: '치료 내용, 반응, 부작용, 단기 및 장기 추적 결과 확인. 치료 변경이 있었다면 그 이유 기술 여부 검토. 환자의 관점(patient perspective) 포함 여부.',
      },
      {
        id: 'cr-05',
        questionKo: '환자 정보 보호와 동의(patient consent) 관련 내용이 명시되어 있는가?',
        categoryKo: '윤리 및 규정',
        tip: '개인정보 비식별화 방법 확인. 서면 동의서 취득 여부 기술. 기관 IRB 승인 또는 면제 여부 확인. HIPAA/PIPA 준수 관련 저자 선언 검토.',
      },
      {
        id: 'cr-06',
        questionKo: '유사 증례에 관한 문헌 검색과 비교 분석이 포함되어 있는가?',
        categoryKo: '문헌 맥락화',
        tip: '체계적이지는 않더라도 관련 문헌 검색 여부 확인. 유사 증례와의 공통점 및 차이점 분석. 기존 문헌과 비교하여 본 증례의 독특성 또는 유사성 기술.',
      },
      {
        id: 'cr-07',
        questionKo: '증례가 전달하는 교육적 교훈(teaching point)이 명확히 제시되어 있는가?',
        categoryKo: '교육적 가치',
        tip: '이 증례를 발표하는 이유, 임상에서의 학습 가치, 실무에 미치는 시사점 확인. 드문 질환, 비전형적 발현, 판단 오류 예방 등 교육적 메시지의 명확성 검토.',
      },
      {
        id: 'cr-08',
        questionKo: '연구의 한계점(limitations)과 일반화 불가능성이 논의되어 있는가?',
        categoryKo: '비판적 성찰',
        tip: '단일 증례의 인과 관계 확립 불가 인정. 선택적 보고 및 긍정적 결과 편향 가능성 인식. 향후 연구 방향 제안 여부 확인.',
      },
    ],
  },
];

// ---------------------------------------------------------------------------
// Helper: get unique categories for a given checklist
// ---------------------------------------------------------------------------

export function getCategoriesForChecklist(checklist: JournalClubChecklist): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const q of checklist.questions) {
    if (!seen.has(q.categoryKo)) {
      seen.add(q.categoryKo);
      result.push(q.categoryKo);
    }
  }
  return result;
}
