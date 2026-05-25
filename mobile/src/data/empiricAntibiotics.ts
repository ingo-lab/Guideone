/**
 * Round 196 — DR03 경험적 항생제 가이드 (Empiric Antibiotic Guide)
 *
 * 설계 원칙:
 *   - 완전 오프라인 번들 데이터. DB / 백엔드 호출 없음.
 *   - F250: 모든 텍스트는 정보형/명사형만.
 *     "처방"/"투여"/"시행"/"권고"/"처치"/"진단" 절대 X.
 *   - sourceReference: 학회 명칭 + 연도만 — 본문 저장 X, 메타데이터만.
 *   - 참고 용량은 성인 표준 신기능 기준 참고치 — 개별 환자 적용 시 임상 판단 필요.
 *   - relatedDrugIds: drugDoseCatalog.ts 의 실제 drug id 참조.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface AntibioticRegimen {
  id: string;
  drugNameKo: string;
  drugNameEn: string;
  routeKo: string;
  doseReference: string;
  durationReference: string;
  notes: string;
}

export type InfectionCategory =
  | 'respiratory'
  | 'urinary'
  | 'abdominal'
  | 'skin'
  | 'cns'
  | 'bloodstream'
  | 'bone';

export type InfectionSeverity = 'mild' | 'moderate' | 'severe';

export interface InfectionSiteGuide {
  id: string;
  siteKo: string;
  siteEn: string;
  category: InfectionCategory;
  categoryKo: string;
  severity: InfectionSeverity;
  severityKo: string;
  firstLine: AntibioticRegimen[];
  alternative: AntibioticRegimen[];
  notes: string;
  sourceReference: string;
  relatedDrugIds: string[];
}

// ---------------------------------------------------------------------------
// Catalog
// ---------------------------------------------------------------------------

export const EMPIRIC_ANTIBIOTICS: InfectionSiteGuide[] = [
  // =========================================================================
  // 호흡기 감염 (Respiratory)
  // =========================================================================
  {
    id: 'cap_mild',
    siteKo: '지역사회 획득 폐렴 (CAP) — 경증',
    siteEn: 'Community-Acquired Pneumonia (CAP) — Mild',
    category: 'respiratory',
    categoryKo: '호흡기 감염',
    severity: 'mild',
    severityKo: '경증',
    firstLine: [
      {
        id: 'cap_mild_fl_1',
        drugNameKo: '아목시실린',
        drugNameEn: 'Amoxicillin',
        routeKo: 'PO',
        doseReference: '1g q8h',
        durationReference: '5-7일 참고',
        notes: '비정형 병원체 비고려 시 1차 참고. 베타락탐 내성 저위험 지역사회 환경',
      },
    ],
    alternative: [
      {
        id: 'cap_mild_alt_1',
        drugNameKo: '아지스로마이신',
        drugNameEn: 'Azithromycin',
        routeKo: 'PO',
        doseReference: '500mg 1일 1회',
        durationReference: '5일 참고',
        notes: '마이코플라스마·클라미디아 등 비정형 병원체 포함 시 대안 참고',
      },
      {
        id: 'cap_mild_alt_2',
        drugNameKo: '독시사이클린',
        drugNameEn: 'Doxycycline',
        routeKo: 'PO',
        doseReference: '100mg q12h',
        durationReference: '5-7일 참고',
        notes: '페니실린 알레르기 시 대안 참고',
      },
    ],
    notes: '외래 치료 가능 경증 CAP. PSI class I-II / CURB-65 0-1 참고 기준.',
    sourceReference: '대한감염학회 지역사회폐렴 진료지침 2023',
    relatedDrugIds: ['amoxicillin'],
  },

  {
    id: 'cap_moderate',
    siteKo: '지역사회 획득 폐렴 (CAP) — 중등증',
    siteEn: 'Community-Acquired Pneumonia (CAP) — Moderate',
    category: 'respiratory',
    categoryKo: '호흡기 감염',
    severity: 'moderate',
    severityKo: '중등증',
    firstLine: [
      {
        id: 'cap_mod_fl_1',
        drugNameKo: '세프트리악손',
        drugNameEn: 'Ceftriaxone',
        routeKo: 'IV',
        doseReference: '1-2g q24h',
        durationReference: '5-7일 참고',
        notes: '입원 치료 기준. 비정형 커버 필요 시 마크로라이드 병용 참고',
      },
      {
        id: 'cap_mod_fl_2',
        drugNameKo: '아지스로마이신',
        drugNameEn: 'Azithromycin',
        routeKo: 'IV/PO',
        doseReference: '500mg q24h (병용)',
        durationReference: '세프트리악손과 병용 참고',
        notes: '비정형 병원체 커버 목적 병용 참고',
      },
    ],
    alternative: [
      {
        id: 'cap_mod_alt_1',
        drugNameKo: '레보플록사신',
        drugNameEn: 'Levofloxacin',
        routeKo: 'IV/PO',
        doseReference: '750mg q24h',
        durationReference: '5일 참고',
        notes: '호흡기 퀴놀론 단독 대안 참고. 퀴놀론 내성 고려 필요',
      },
    ],
    notes: '입원 일반 병동 수준 중등증 CAP. PSI class III / CURB-65 2 참고 기준. 폐렴구균 항원 검사 결과 확인 참고.',
    sourceReference: '대한감염학회 지역사회폐렴 진료지침 2023',
    relatedDrugIds: ['ceftriaxone'],
  },

  {
    id: 'cap_severe',
    siteKo: '지역사회 획득 폐렴 (CAP) — 중증',
    siteEn: 'Community-Acquired Pneumonia (CAP) — Severe',
    category: 'respiratory',
    categoryKo: '호흡기 감염',
    severity: 'severe',
    severityKo: '중증',
    firstLine: [
      {
        id: 'cap_sev_fl_1',
        drugNameKo: '세프트리악손',
        drugNameEn: 'Ceftriaxone',
        routeKo: 'IV',
        doseReference: '2g q24h',
        durationReference: '7-10일 참고',
        notes: 'ICU 중증 CAP 베타락탐 기반 참고. 아지스로마이신 병용 표준 참고',
      },
      {
        id: 'cap_sev_fl_2',
        drugNameKo: '아지스로마이신',
        drugNameEn: 'Azithromycin',
        routeKo: 'IV',
        doseReference: '500mg q24h (병용)',
        durationReference: '베타락탐과 병용 참고',
        notes: 'ICU 레지오넬라 포함 비정형 커버 목적',
      },
    ],
    alternative: [
      {
        id: 'cap_sev_alt_1',
        drugNameKo: '레보플록사신',
        drugNameEn: 'Levofloxacin',
        routeKo: 'IV',
        doseReference: '750mg q24h',
        durationReference: '7-10일 참고',
        notes: '베타락탐 알레르기 시 대안. 퀴놀론 저항성 현황 확인 참고',
      },
    ],
    notes: 'ICU 입원 기준 중증 CAP (PSI IV-V / CURB-65 3+). 레지오넬라 소변 항원 확인 참고. MRSA 고위험 시 반코마이신 추가 고려 참고.',
    sourceReference: '대한감염학회 지역사회폐렴 진료지침 2023',
    relatedDrugIds: ['ceftriaxone'],
  },

  {
    id: 'hap',
    siteKo: '병원획득 폐렴 (HAP)',
    siteEn: 'Hospital-Acquired Pneumonia (HAP)',
    category: 'respiratory',
    categoryKo: '호흡기 감염',
    severity: 'severe',
    severityKo: '중증',
    firstLine: [
      {
        id: 'hap_fl_1',
        drugNameKo: '피페라실린-타조박탐',
        drugNameEn: 'Piperacillin-Tazobactam',
        routeKo: 'IV',
        doseReference: '4.5g q6h',
        durationReference: '7-8일 참고',
        notes: '그람음성균 포함 광범위 스펙트럼 참고. 신기능 조정 참고',
      },
    ],
    alternative: [
      {
        id: 'hap_alt_1',
        drugNameKo: '메로페넴',
        drugNameEn: 'Meropenem',
        routeKo: 'IV',
        doseReference: '1g q8h',
        durationReference: '7-8일 참고',
        notes: 'ESBL/MDR 그람음성균 고위험 시 대안 참고',
      },
      {
        id: 'hap_alt_2',
        drugNameKo: '반코마이신',
        drugNameEn: 'Vancomycin',
        routeKo: 'IV',
        doseReference: '15-20mg/kg q8-12h (병용)',
        durationReference: '배양 결과 확인 후 조정 참고',
        notes: 'MRSA 고위험 시 병용 참고. TDM 모니터링 참고',
      },
    ],
    notes: '입원 48시간 이후 발생 폐렴. 입원 전 항생제 사용 이력, 병원 항생제 감수성 현황(antibiogram) 확인 필수 참고.',
    sourceReference: '대한감염학회 병원감염 항생제 사용 지침 2023',
    relatedDrugIds: ['vancomycin'],
  },

  {
    id: 'aspiration_pneumonia',
    siteKo: '흡인 폐렴',
    siteEn: 'Aspiration Pneumonia',
    category: 'respiratory',
    categoryKo: '호흡기 감염',
    severity: 'moderate',
    severityKo: '중등증',
    firstLine: [
      {
        id: 'asp_fl_1',
        drugNameKo: '아목시실린-클라불란산',
        drugNameEn: 'Amoxicillin-Clavulanate',
        routeKo: 'IV/PO',
        doseReference: '1.2g q8h (IV) / 875/125mg q12h (PO)',
        durationReference: '5-7일 참고',
        notes: '혐기균 포함 참고. 경증-중등증 지역사회 발생 흡인 폐렴 참고',
      },
    ],
    alternative: [
      {
        id: 'asp_alt_1',
        drugNameKo: '클린다마이신',
        drugNameEn: 'Clindamycin',
        routeKo: 'IV',
        doseReference: '600mg q8h',
        durationReference: '5-7일 참고',
        notes: '혐기균 특이 대안 참고. 구강 위생 불량 시 혐기균 비중 높음',
      },
      {
        id: 'asp_alt_2',
        drugNameKo: '메트로니다졸',
        drugNameEn: 'Metronidazole',
        routeKo: 'IV',
        doseReference: '500mg q8h (병용)',
        durationReference: '그람음성균 커버 항생제와 병용 참고',
        notes: '혐기균 추가 커버 시 세파계와 병용 참고',
      },
    ],
    notes: '흡인 발생 후 발열·폐침윤 확인 참고. 지역사회 vs 병원 발생에 따라 스펙트럼 조정 참고.',
    sourceReference: '대한감염학회 지역사회폐렴 진료지침 2023',
    relatedDrugIds: [],
  },

  // =========================================================================
  // 비뇨기 감염 (Urinary)
  // =========================================================================
  {
    id: 'uti_simple',
    siteKo: '단순 요로감염 (비복잡성 방광염)',
    siteEn: 'Uncomplicated Urinary Tract Infection (Cystitis)',
    category: 'urinary',
    categoryKo: '비뇨기 감염',
    severity: 'mild',
    severityKo: '경증',
    firstLine: [
      {
        id: 'uti_simple_fl_1',
        drugNameKo: '포스포마이신',
        drugNameEn: 'Fosfomycin Trometamol',
        routeKo: 'PO',
        doseReference: '3g 단회',
        durationReference: '1회 참고',
        notes: '단순 방광염 단회 요법 참고. 신우신염으로 진행 시 재평가 참고',
      },
    ],
    alternative: [
      {
        id: 'uti_simple_alt_1',
        drugNameKo: '트리메토프림-설파메톡사졸',
        drugNameEn: 'TMP-SMX',
        routeKo: 'PO',
        doseReference: '160/800mg q12h',
        durationReference: '3일 참고',
        notes: '지역 내성률 <20% 확인 후 참고. 내성률 높은 경우 다른 옵션 참고',
      },
      {
        id: 'uti_simple_alt_2',
        drugNameKo: '세파드록실',
        drugNameEn: 'Cefadroxil',
        routeKo: 'PO',
        doseReference: '500mg q12h',
        durationReference: '3-5일 참고',
        notes: '1세대 세파 PO 대안 참고',
      },
    ],
    notes: '비복잡성 여성 방광염. 요검사 + 배양 확인 참고. 당뇨·임신·해부학적 이상 시 복잡 UTI 기준 적용 참고.',
    sourceReference: '대한감염학회 요로감염 진료지침 2022',
    relatedDrugIds: [],
  },

  {
    id: 'uti_complicated',
    siteKo: '복잡성 요로감염',
    siteEn: 'Complicated Urinary Tract Infection',
    category: 'urinary',
    categoryKo: '비뇨기 감염',
    severity: 'moderate',
    severityKo: '중등증',
    firstLine: [
      {
        id: 'uti_comp_fl_1',
        drugNameKo: '세프트리악손',
        drugNameEn: 'Ceftriaxone',
        routeKo: 'IV',
        doseReference: '1-2g q24h',
        durationReference: '7-14일 참고',
        notes: '입원 치료 기준. 배양 결과 확인 후 de-escalation 참고',
      },
    ],
    alternative: [
      {
        id: 'uti_comp_alt_1',
        drugNameKo: '세픽심',
        drugNameEn: 'Cefixime',
        routeKo: 'PO',
        doseReference: '200mg q12h',
        durationReference: '7-10일 참고',
        notes: '경구 전환 가능 시 대안 참고',
      },
      {
        id: 'uti_comp_alt_2',
        drugNameKo: '레보플록사신',
        drugNameEn: 'Levofloxacin',
        routeKo: 'PO/IV',
        doseReference: '500mg q24h',
        durationReference: '5-7일 참고',
        notes: '퀴놀론 내성률 지역 현황 확인 필요 참고',
      },
    ],
    notes: '남성·임신·요로계 이상·카테터·당뇨 등 복잡 인자 동반 UTI. 배양 검사 선행 참고.',
    sourceReference: '대한감염학회 요로감염 진료지침 2022',
    relatedDrugIds: ['ceftriaxone'],
  },

  {
    id: 'pyelonephritis',
    siteKo: '신우신염',
    siteEn: 'Acute Pyelonephritis',
    category: 'urinary',
    categoryKo: '비뇨기 감염',
    severity: 'moderate',
    severityKo: '중등증',
    firstLine: [
      {
        id: 'pyelo_fl_1',
        drugNameKo: '세프트리악손',
        drugNameEn: 'Ceftriaxone',
        routeKo: 'IV',
        doseReference: '1-2g q24h',
        durationReference: '7-14일 참고 (배양 결과 확인 후 조정)',
        notes: '패혈증 동반 시 초기 IV 치료 참고. 임상 호전 후 경구 전환 참고',
      },
    ],
    alternative: [
      {
        id: 'pyelo_alt_1',
        drugNameKo: '레보플록사신',
        drugNameEn: 'Levofloxacin',
        routeKo: 'PO (경증 외래)',
        doseReference: '750mg q24h',
        durationReference: '5일 참고',
        notes: '외래 치료 가능 경증 신우신염 대안 참고. 지역 내성률 확인 필요',
      },
    ],
    notes: '발열·측복통·오심구토 동반 신우신염. ESBL 고위험 (입원력·항생제 최근 사용) 시 카바페넴 고려 참고.',
    sourceReference: '대한감염학회 요로감염 진료지침 2022',
    relatedDrugIds: ['ceftriaxone'],
  },

  // =========================================================================
  // 복강내 감염 (Abdominal)
  // =========================================================================
  {
    id: 'cholecystitis',
    siteKo: '급성 담낭염/담도염',
    siteEn: 'Acute Cholecystitis / Cholangitis',
    category: 'abdominal',
    categoryKo: '복강내 감염',
    severity: 'moderate',
    severityKo: '중등증',
    firstLine: [
      {
        id: 'chol_fl_1',
        drugNameKo: '세프트리악손',
        drugNameEn: 'Ceftriaxone',
        routeKo: 'IV',
        doseReference: '1-2g q24h',
        durationReference: '담낭절제 또는 담도 배액 후 4-7일 참고',
        notes: '장내세균 커버 참고. 혐기균 추가 커버 필요 시 메트로니다졸 병용 참고',
      },
      {
        id: 'chol_fl_2',
        drugNameKo: '메트로니다졸',
        drugNameEn: 'Metronidazole',
        routeKo: 'IV',
        doseReference: '500mg q8h (병용)',
        durationReference: '세프트리악손과 병용 참고',
        notes: '혐기균 커버 목적 병용 참고',
      },
    ],
    alternative: [
      {
        id: 'chol_alt_1',
        drugNameKo: '피페라실린-타조박탐',
        drugNameEn: 'Piperacillin-Tazobactam',
        routeKo: 'IV',
        doseReference: '4.5g q6-8h',
        durationReference: '중증 담도염 4-7일 참고',
        notes: 'Tokyo Guidelines Grade III (중증) 담도염 대안 참고',
      },
    ],
    notes: 'Tokyo Guidelines 2018 중등도 분류 기준 참고. 혈액배양 + 담즙배양 확인 참고. 외과/소화기내과 협진 참고.',
    sourceReference: '대한소화기학회 급성담도계감염 진료지침 2022',
    relatedDrugIds: ['ceftriaxone'],
  },

  {
    id: 'appendicitis',
    siteKo: '급성 충수염 (수술 전 경험적)',
    siteEn: 'Acute Appendicitis (Pre-operative Empiric)',
    category: 'abdominal',
    categoryKo: '복강내 감염',
    severity: 'moderate',
    severityKo: '중등증',
    firstLine: [
      {
        id: 'appy_fl_1',
        drugNameKo: '세폭시틴',
        drugNameEn: 'Cefoxitin',
        routeKo: 'IV',
        doseReference: '1-2g q6h',
        durationReference: '복잡성 충수염 3-5일 참고',
        notes: '혐기균 포함 단순 충수염 수술 전 예방 참고',
      },
    ],
    alternative: [
      {
        id: 'appy_alt_1',
        drugNameKo: '세프트리악손 + 메트로니다졸',
        drugNameEn: 'Ceftriaxone + Metronidazole',
        routeKo: 'IV',
        doseReference: '2g q24h + 500mg q8h',
        durationReference: '천공성 충수염 3-5일 참고',
        notes: '천공·복막염 동반 시 병용 참고',
      },
    ],
    notes: '단순 충수염 수술 전 1회 예방 항생제 참고. 천공·복막염 동반 시 치료 기간 연장 참고.',
    sourceReference: '대한외과학회 급성충수염 진료지침 2022',
    relatedDrugIds: ['ceftriaxone'],
  },

  {
    id: 'sbp',
    siteKo: '자발성 세균성 복막염 (SBP)',
    siteEn: 'Spontaneous Bacterial Peritonitis (SBP)',
    category: 'abdominal',
    categoryKo: '복강내 감염',
    severity: 'severe',
    severityKo: '중증',
    firstLine: [
      {
        id: 'sbp_fl_1',
        drugNameKo: '세포타심',
        drugNameEn: 'Cefotaxime',
        routeKo: 'IV',
        doseReference: '2g q8h',
        durationReference: '5일 참고',
        notes: 'SBP 1차 선택 참고. 복수 PMN ≥250/mm³ 기준 참고. 알부민 병용 참고 (간신증후군 예방)',
      },
    ],
    alternative: [
      {
        id: 'sbp_alt_1',
        drugNameKo: '세프트리악손',
        drugNameEn: 'Ceftriaxone',
        routeKo: 'IV',
        doseReference: '1-2g q24h',
        durationReference: '5일 참고',
        notes: '세포타심 대안 참고 (동등 효과 참고)',
      },
    ],
    notes: '간경화 복수 환자 SBP. 복수 세포 감별검사 필수 참고. 알부민 1.5g/kg Day1 + 1g/kg Day3 병용 참고.',
    sourceReference: '대한간학회 간경변증 진료지침 2022',
    relatedDrugIds: [],
  },

  {
    id: 'c_diff',
    siteKo: '클로스트리디오이데스 디피실 감염 (CDI)',
    siteEn: 'Clostridioides difficile Infection (CDI)',
    category: 'abdominal',
    categoryKo: '복강내 감염',
    severity: 'moderate',
    severityKo: '중등증',
    firstLine: [
      {
        id: 'cdiff_fl_1',
        drugNameKo: '반코마이신 (경구)',
        drugNameEn: 'Vancomycin (oral)',
        routeKo: 'PO',
        doseReference: '125mg q6h',
        durationReference: '10일 참고',
        notes: '경구 반코마이신 (정맥 주사 아님). 비중증 CDI 1차 참고.',
      },
    ],
    alternative: [
      {
        id: 'cdiff_alt_1',
        drugNameKo: '메트로니다졸',
        drugNameEn: 'Metronidazole',
        routeKo: 'PO',
        doseReference: '500mg q8h',
        durationReference: '10일 참고',
        notes: '경증 비재발 CDI 대안 참고. 재발 시 반코마이신 우선 참고.',
      },
      {
        id: 'cdiff_alt_2',
        drugNameKo: '피다목신',
        drugNameEn: 'Fidaxomicin',
        routeKo: 'PO',
        doseReference: '200mg q12h',
        durationReference: '10일 참고',
        notes: '재발 고위험 (면역저하·고령·중증) 시 대안 참고. 재발률 감소 효과 참고.',
      },
    ],
    notes: '최근 항생제 사용 후 설사. GDH/독소 검사 또는 PCR 확인 참고. 항생제 중단/변경 검토 참고.',
    sourceReference: '대한감염학회 CDI 진료지침 2023',
    relatedDrugIds: ['vancomycin'],
  },

  // =========================================================================
  // 피부/연조직 감염 (Skin)
  // =========================================================================
  {
    id: 'cellulitis',
    siteKo: '봉와직염 (비화농성)',
    siteEn: 'Non-purulent Cellulitis',
    category: 'skin',
    categoryKo: '피부/연조직 감염',
    severity: 'mild',
    severityKo: '경증',
    firstLine: [
      {
        id: 'cell_fl_1',
        drugNameKo: '세파드록실',
        drugNameEn: 'Cefadroxil',
        routeKo: 'PO',
        doseReference: '1g q12h',
        durationReference: '5-7일 참고',
        notes: '연쇄구균·황색포도구균 커버 경구 1차 참고',
      },
    ],
    alternative: [
      {
        id: 'cell_alt_1',
        drugNameKo: '세파졸린',
        drugNameEn: 'Cefazolin',
        routeKo: 'IV',
        doseReference: '1-2g q8h',
        durationReference: '입원 치료 5-7일 참고',
        notes: '입원 치료 시 IV 1세대 세파 참고',
      },
      {
        id: 'cell_alt_2',
        drugNameKo: '독시사이클린',
        drugNameEn: 'Doxycycline',
        routeKo: 'PO',
        doseReference: '100mg q12h',
        durationReference: '5-7일 참고',
        notes: '페니실린/세파 알레르기 시 대안 참고',
      },
    ],
    notes: '발열·홍반·종창·동통. MRSA 위험 인자 없는 비화농성 봉와직염 참고. 24-48시간 내 반응 확인 참고.',
    sourceReference: '대한감염학회 피부연조직감염 진료지침 2022',
    relatedDrugIds: [],
  },

  {
    id: 'necrotizing_fasciitis',
    siteKo: '괴사성 근막염',
    siteEn: 'Necrotizing Fasciitis',
    category: 'skin',
    categoryKo: '피부/연조직 감염',
    severity: 'severe',
    severityKo: '중증',
    firstLine: [
      {
        id: 'nf_fl_1',
        drugNameKo: '피페라실린-타조박탐',
        drugNameEn: 'Piperacillin-Tazobactam',
        routeKo: 'IV',
        doseReference: '4.5g q6h',
        durationReference: '수술적 변연절제 + 7-14일 참고',
        notes: '다균 감염 Type I 참고. 반코마이신 병용 참고 (MRSA 커버)',
      },
      {
        id: 'nf_fl_2',
        drugNameKo: '반코마이신',
        drugNameEn: 'Vancomycin',
        routeKo: 'IV',
        doseReference: '15-20mg/kg q8-12h (병용)',
        durationReference: '수술 후 7-14일 참고',
        notes: 'MRSA·연쇄구균 커버 목적 병용 참고. TDM 필수 참고',
      },
    ],
    alternative: [
      {
        id: 'nf_alt_1',
        drugNameKo: '클린다마이신',
        drugNameEn: 'Clindamycin',
        routeKo: 'IV',
        doseReference: '600-900mg q8h (병용)',
        durationReference: '독소 생성 억제 목적 병용 참고',
        notes: 'GAS(화농성 연쇄구균) 독소 억제 목적 추가 참고. 괴저가 확인된 경우',
      },
    ],
    notes: '외과적 응급. 즉각 수술팀 협진 참고. 항생제 단독 치료 불충분 — 수술적 변연절제 동시 참고.',
    sourceReference: '대한감염학회 피부연조직감염 진료지침 2022',
    relatedDrugIds: ['vancomycin'],
  },

  {
    id: 'diabetic_foot',
    siteKo: '당뇨병성 족부 감염',
    siteEn: 'Diabetic Foot Infection',
    category: 'skin',
    categoryKo: '피부/연조직 감염',
    severity: 'moderate',
    severityKo: '중등증',
    firstLine: [
      {
        id: 'dfi_fl_1',
        drugNameKo: '아목시실린-클라불란산',
        drugNameEn: 'Amoxicillin-Clavulanate',
        routeKo: 'PO',
        doseReference: '875/125mg q12h',
        durationReference: '경증 7-14일 참고',
        notes: '경도-중등도 당뇨발 연조직 감염 경구 참고',
      },
    ],
    alternative: [
      {
        id: 'dfi_alt_1',
        drugNameKo: '반코마이신 + 피페라실린-타조박탐',
        drugNameEn: 'Vancomycin + Pip-Tazo',
        routeKo: 'IV',
        doseReference: '각각 표준 참고 용량',
        durationReference: '중증 감염 2-4주 참고',
        notes: 'MRSA + 그람음성균 + 혐기균 포함 중증 당뇨발 참고',
      },
    ],
    notes: 'IDSA 당뇨발 감염 분류 참고. 골수염 동반 여부 확인 참고 (MRI 참고). 혈관외과 협진 참고.',
    sourceReference: '대한당뇨병학회 당뇨발 진료지침 2023',
    relatedDrugIds: ['vancomycin'],
  },

  // =========================================================================
  // 중추신경계 감염 (CNS)
  // =========================================================================
  {
    id: 'meningitis_community',
    siteKo: '세균성 수막염 (지역사회)',
    siteEn: 'Bacterial Meningitis (Community-Acquired)',
    category: 'cns',
    categoryKo: '중추신경계 감염',
    severity: 'severe',
    severityKo: '중증',
    firstLine: [
      {
        id: 'mening_fl_1',
        drugNameKo: '세프트리악손',
        drugNameEn: 'Ceftriaxone',
        routeKo: 'IV',
        doseReference: '2g q12h (성인)',
        durationReference: '원인균별 10-14일 참고',
        notes: '폐렴구균·수막구균 포함 지역사회 수막염 1차 참고. 덱사메타손 선행 참고',
      },
      {
        id: 'mening_fl_2',
        drugNameKo: '덱사메타손',
        drugNameEn: 'Dexamethasone',
        routeKo: 'IV',
        doseReference: '0.15mg/kg q6h (항생제 직전 또는 동시)',
        durationReference: '4일 참고',
        notes: '청력 손실 감소 목적 스테로이드 — 항생제 직전 또는 동시 참고',
      },
    ],
    alternative: [
      {
        id: 'mening_alt_1',
        drugNameKo: '암피실린',
        drugNameEn: 'Ampicillin',
        routeKo: 'IV',
        doseReference: '2g q4h (병용)',
        durationReference: '리스테리아 의심 시 병용 참고',
        notes: '50세 이상·면역저하·임신 시 리스테리아 커버 목적 세프트리악손과 병용 참고',
      },
    ],
    notes: '응급 LP 후 즉시 경험적 항생제 참고 (CT 지연으로 LP 못하면 혈액배양 후 항생제 선행). 페니실린 알레르기 시 클로람페니콜 대안 참고.',
    sourceReference: '대한신경과학회 세균성수막염 진료지침 2022',
    relatedDrugIds: ['ceftriaxone'],
  },

  {
    id: 'meningitis_hospital',
    siteKo: '세균성 수막염 (병원획득/뇌수술 후)',
    siteEn: 'Bacterial Meningitis (Hospital-Acquired / Post-neurosurgery)',
    category: 'cns',
    categoryKo: '중추신경계 감염',
    severity: 'severe',
    severityKo: '중증',
    firstLine: [
      {
        id: 'mening_hosp_fl_1',
        drugNameKo: '반코마이신',
        drugNameEn: 'Vancomycin',
        routeKo: 'IV',
        doseReference: '15-20mg/kg q8-12h',
        durationReference: '원인균 확인 후 10-14일 참고',
        notes: 'MRSA·CSF shunt 감염 커버 참고. TDM 필수. BBB 투과 참고',
      },
      {
        id: 'mening_hosp_fl_2',
        drugNameKo: '세페핌',
        drugNameEn: 'Cefepime',
        routeKo: 'IV',
        doseReference: '2g q8h (병용)',
        durationReference: '반코마이신과 병용 참고',
        notes: '그람음성 간균 포함 병원획득 수막염 참고',
      },
    ],
    alternative: [
      {
        id: 'mening_hosp_alt_1',
        drugNameKo: '메로페넴',
        drugNameEn: 'Meropenem',
        routeKo: 'IV',
        doseReference: '2g q8h',
        durationReference: '7-14일 참고',
        notes: 'MDR 그람음성균·Acinetobacter 고위험 시 대안 참고',
      },
    ],
    notes: '뇌수술 후·CSF shunt·EVD 관련 감염. 신경외과 협진 + device 제거 여부 검토 참고.',
    sourceReference: '대한신경과학회 세균성수막염 진료지침 2022',
    relatedDrugIds: ['vancomycin'],
  },

  // =========================================================================
  // 혈류 감염 (Bloodstream)
  // =========================================================================
  {
    id: 'sepsis_community',
    siteKo: '패혈증 경험적 (지역사회)',
    siteEn: 'Sepsis Empiric (Community-Acquired)',
    category: 'bloodstream',
    categoryKo: '혈류 감염',
    severity: 'severe',
    severityKo: '중증',
    firstLine: [
      {
        id: 'sep_comm_fl_1',
        drugNameKo: '세프트리악손',
        drugNameEn: 'Ceftriaxone',
        routeKo: 'IV',
        doseReference: '2g q24h',
        durationReference: '배양 결과 확인 후 조정 참고',
        notes: '지역사회 패혈증 1차 참고. 감염원 불명확 시 광범위 스펙트럼 고려 참고',
      },
    ],
    alternative: [
      {
        id: 'sep_comm_alt_1',
        drugNameKo: '피페라실린-타조박탐',
        drugNameEn: 'Piperacillin-Tazobactam',
        routeKo: 'IV',
        doseReference: '4.5g q6-8h',
        durationReference: '배양 결과 확인 후 조정 참고',
        notes: '최근 입원력·항생제 사용·요양원 거주 시 광범위 스펙트럼 대안 참고',
      },
    ],
    notes: 'Sepsis-3 기준 (SOFA ≥2) 확인 참고. 1시간 이내 항생제 목표 참고. 혈액배양 2세트 선행 참고. 감염원 동정 후 de-escalation 참고.',
    sourceReference: '대한중환자의학회 패혈증 진료지침 2022',
    relatedDrugIds: ['ceftriaxone'],
  },

  {
    id: 'sepsis_hospital',
    siteKo: '패혈증 경험적 (병원획득)',
    siteEn: 'Sepsis Empiric (Hospital-Acquired)',
    category: 'bloodstream',
    categoryKo: '혈류 감염',
    severity: 'severe',
    severityKo: '중증',
    firstLine: [
      {
        id: 'sep_hosp_fl_1',
        drugNameKo: '반코마이신',
        drugNameEn: 'Vancomycin',
        routeKo: 'IV',
        doseReference: '15-20mg/kg q8-12h',
        durationReference: '배양 결과 확인 후 조정 참고',
        notes: 'MRSA 포함 그람양성균 커버 참고. TDM 모니터링 참고',
      },
      {
        id: 'sep_hosp_fl_2',
        drugNameKo: '피페라실린-타조박탐',
        drugNameEn: 'Piperacillin-Tazobactam',
        routeKo: 'IV',
        doseReference: '4.5g q6h (병용)',
        durationReference: '반코마이신과 병용 참고',
        notes: '그람음성균·혐기균 포함 병원획득 패혈증 참고',
      },
    ],
    alternative: [
      {
        id: 'sep_hosp_alt_1',
        drugNameKo: '메로페넴',
        drugNameEn: 'Meropenem',
        routeKo: 'IV',
        doseReference: '1g q8h',
        durationReference: '배양 결과 확인 후 조정 참고',
        notes: 'ESBL·MDR 그람음성균 고위험 시 참고. 항생제 스튜어드십 고려 참고',
      },
    ],
    notes: '입원 48시간 이후 또는 의료기관 연관 패혈증. antibiogram + 최근 배양 결과 확인 참고. 감염내과 협진 참고.',
    sourceReference: '대한중환자의학회 패혈증 진료지침 2022',
    relatedDrugIds: ['vancomycin'],
  },

  {
    id: 'crbsi',
    siteKo: '카테터 관련 혈류 감염 (CRBSI)',
    siteEn: 'Catheter-Related Bloodstream Infection (CRBSI)',
    category: 'bloodstream',
    categoryKo: '혈류 감염',
    severity: 'severe',
    severityKo: '중증',
    firstLine: [
      {
        id: 'crbsi_fl_1',
        drugNameKo: '반코마이신',
        drugNameEn: 'Vancomycin',
        routeKo: 'IV',
        doseReference: '15-20mg/kg q8-12h',
        durationReference: '카테터 제거 시 7-14일 참고',
        notes: 'CoNS·MRSA 포함 그람양성균 1차 참고. TDM 필수 참고',
      },
    ],
    alternative: [
      {
        id: 'crbsi_alt_1',
        drugNameKo: '닥토마이신',
        drugNameEn: 'Daptomycin',
        routeKo: 'IV',
        doseReference: '6mg/kg q24h',
        durationReference: '7-14일 참고',
        notes: '반코마이신 내성 장구균(VRE) 또는 반코마이신 실패 시 대안 참고',
      },
    ],
    notes: '카테터 제거 여부 결정 참고. 혈액배양 쌍 검사 (말초 vs 카테터) 참고. S. aureus 균혈증 시 심내막염 평가 참고 (TTE/TEE).',
    sourceReference: '대한감염학회 혈관내 카테터 감염 지침 2022',
    relatedDrugIds: ['vancomycin'],
  },

  // =========================================================================
  // 골/관절 감염 (Bone)
  // =========================================================================
  {
    id: 'osteomyelitis',
    siteKo: '급성 혈행성 골수염',
    siteEn: 'Acute Hematogenous Osteomyelitis',
    category: 'bone',
    categoryKo: '골/관절 감염',
    severity: 'moderate',
    severityKo: '중등증',
    firstLine: [
      {
        id: 'osteo_fl_1',
        drugNameKo: '세파졸린',
        drugNameEn: 'Cefazolin',
        routeKo: 'IV',
        doseReference: '2g q8h',
        durationReference: '초기 4-6주 IV 참고 (경구 전환 시 조정)',
        notes: 'MSSA 골수염 1차 참고. 혈행성 골수염은 S. aureus 가장 흔함 참고',
      },
    ],
    alternative: [
      {
        id: 'osteo_alt_1',
        drugNameKo: '반코마이신',
        drugNameEn: 'Vancomycin',
        routeKo: 'IV',
        doseReference: '15-20mg/kg q8-12h',
        durationReference: '4-6주 참고',
        notes: 'MRSA 고위험 또는 확인된 MRSA 골수염 참고. 골 투과도 참고 (TDM 중요)',
      },
    ],
    notes: '골수염 의심 시 MRI 참고 (가장 민감). 배양 선행 후 항생제 참고. 정형외과 협진 참고. 장기 치료 필요 (총 4-6주).',
    sourceReference: '대한정형외과학회 골수염 진료지침 2022',
    relatedDrugIds: ['vancomycin'],
  },

  {
    id: 'septic_arthritis',
    siteKo: '화농성 관절염',
    siteEn: 'Septic Arthritis',
    category: 'bone',
    categoryKo: '골/관절 감염',
    severity: 'moderate',
    severityKo: '중등증',
    firstLine: [
      {
        id: 'sa_fl_1',
        drugNameKo: '세파졸린',
        drugNameEn: 'Cefazolin',
        routeKo: 'IV',
        doseReference: '2g q8h',
        durationReference: '3-4주 참고 (경구 전환 포함)',
        notes: 'MSSA·연쇄구균 포함 비임균성 화농성 관절염 1차 참고',
      },
    ],
    alternative: [
      {
        id: 'sa_alt_1',
        drugNameKo: '반코마이신',
        drugNameEn: 'Vancomycin',
        routeKo: 'IV',
        doseReference: '15-20mg/kg q8-12h',
        durationReference: '3-4주 참고',
        notes: 'MRSA 고위험 또는 확인 시 대안 참고',
      },
      {
        id: 'sa_alt_2',
        drugNameKo: '세프트리악손',
        drugNameEn: 'Ceftriaxone',
        routeKo: 'IV',
        doseReference: '2g q24h',
        durationReference: '임균 관절염 7-14일 참고',
        notes: '임균성 관절염 (성적 활동적 젊은 환자) 대안 참고',
      },
    ],
    notes: '관절천자 배양 선행 참고. 정형외과 협진 + 관절 세척/배액 참고. 반복 관절천자 또는 수술적 배액 참고.',
    sourceReference: '대한정형외과학회 골수염 진료지침 2022',
    relatedDrugIds: ['vancomycin', 'ceftriaxone'],
  },
];

// ---------------------------------------------------------------------------
// Lookup helpers
// ---------------------------------------------------------------------------

export function getGuidesByCategory(category: InfectionCategory): InfectionSiteGuide[] {
  return EMPIRIC_ANTIBIOTICS.filter((g) => g.category === category);
}

export function getGuideById(id: string): InfectionSiteGuide | undefined {
  return EMPIRIC_ANTIBIOTICS.find((g) => g.id === id);
}

export function getGuidesBySeverity(severity: InfectionSeverity): InfectionSiteGuide[] {
  return EMPIRIC_ANTIBIOTICS.filter((g) => g.severity === severity);
}

// ---------------------------------------------------------------------------
// Category metadata
// ---------------------------------------------------------------------------

export const INFECTION_CATEGORY_META: Record<
  InfectionCategory,
  { labelKo: string; labelEn: string }
> = {
  respiratory: { labelKo: '호흡기', labelEn: 'Respiratory' },
  urinary: { labelKo: '비뇨기', labelEn: 'Urinary' },
  abdominal: { labelKo: '복강내', labelEn: 'Abdominal' },
  skin: { labelKo: '피부/연조직', labelEn: 'Skin/Soft Tissue' },
  cns: { labelKo: 'CNS', labelEn: 'CNS' },
  bloodstream: { labelKo: '혈류', labelEn: 'Bloodstream' },
  bone: { labelKo: '골/관절', labelEn: 'Bone/Joint' },
};

export const INFECTION_CATEGORY_ORDER: InfectionCategory[] = [
  'respiratory',
  'urinary',
  'abdominal',
  'skin',
  'cns',
  'bloodstream',
  'bone',
];
