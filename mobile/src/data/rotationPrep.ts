/**
 * 실습/인턴/레지던트 — 분과별 준비 체크리스트 (Round 27).
 *
 * 처음 도는 과 / 인턴 첫 주에 빠르게 훑어볼 만한 항목 모음.
 * "권고" 단어 X (의료기기 회피), 학습 보조 자료로만 표시.
 */

export interface PrepItem {
  /** Stable id for completion tracking */
  id: string;
  text: string;
  /** Hint or explanation shown in expanded view */
  hint?: string;
}

export interface PrepSection {
  title: string;
  items: PrepItem[];
}

export interface RotationPrep {
  specialty: string;
  /** Display label */
  labelKo: string;
  emoji: string;
  /** Target audience (실습/인턴/R1+ 모두 / R1+ 만 등) */
  audience: string;
  sections: PrepSection[];
}

export const ROTATION_PREPS: RotationPrep[] = [
  {
    specialty: 'cardiology',
    labelKo: '순환기',
    emoji: '❤️',
    audience: '실습 · 인턴 · R1+',
    sections: [
      {
        title: '도착 전 외울 것',
        items: [
          { id: 'card_ekg_basics', text: 'EKG 기본 패턴 — STEMI/NSTEMI/AF/SVT', hint: 'ST 편위 위치 → 폐색 부위 매칭' },
          { id: 'card_acs_alg', text: 'ACS 알고리즘 (TIMI / GRACE / HEART)' },
          { id: 'card_hf_classes', text: 'NYHA Class I-IV + ACC/AHA Stage A-D' },
          { id: 'card_doac_dose', text: 'DOAC 4종 신기능별 용량 (Apixaban/Rivaroxaban/Edoxaban/Dabigatran)' },
          { id: 'card_inotrope', text: '주요 vasopressor/inotrope — 시작 기준' },
        ],
      },
      {
        title: '첫 주 손에 익혀야 할 것',
        items: [
          { id: 'card_ekg_read_speed', text: '정상 EKG 30초 안에 읽기' },
          { id: 'card_echo_basics', text: '심초음파 보고서 LVEF / RWMA 해석' },
          { id: 'card_chest_pain_protocol', text: '응급실 흉통 환자 첫 평가 흐름' },
        ],
      },
      {
        title: '꼭 읽을 가이드라인',
        items: [
          { id: 'card_gl_esc_acs', text: 'ESC 2023 ACS' },
          { id: 'card_gl_esc_hf', text: 'ESC 2021/2023 HF' },
          { id: 'card_gl_kshs_htn', text: '대한고혈압학회 2022' },
        ],
      },
    ],
  },
  {
    specialty: 'infectious_disease',
    labelKo: '감염',
    emoji: '🦠',
    audience: '실습 · 인턴 · R1+',
    sections: [
      {
        title: '도착 전 외울 것',
        items: [
          { id: 'id_ssti', text: 'SSTI / cellulitis empiric 항생제' },
          { id: 'id_cap', text: 'CAP outpatient vs inpatient 항생제 (CURB-65 활용)' },
          { id: 'id_uti', text: 'UTI complicated vs uncomplicated 분리' },
          { id: 'id_sepsis_bundle', text: 'Sepsis 1-hour bundle' },
          { id: 'id_meningitis', text: 'Meningitis empiric — Cefri + Vanco + (?Ampi/Acyclovir)' },
        ],
      },
      {
        title: '첫 주 손에 익혀야 할 것',
        items: [
          { id: 'id_culture', text: 'Blood culture 2 sets — 항생제 전' },
          { id: 'id_sensitivity', text: 'Sensitivity report 읽기 (S/I/R/MIC)' },
          { id: 'id_dose_renal', text: '주요 항생제 신기능별 용량 (Vanco trough 15-20)' },
        ],
      },
      {
        title: '꼭 읽을 가이드라인',
        items: [
          { id: 'id_gl_sccm', text: 'SCCM Surviving Sepsis 2021' },
          { id: 'id_gl_atsidsa', text: 'ATS/IDSA CAP 2019' },
          { id: 'id_gl_idsa_uti', text: 'IDSA Uncomplicated UTI' },
        ],
      },
    ],
  },
  {
    specialty: 'critical_care',
    labelKo: '중환자',
    emoji: '🚨',
    audience: '인턴 · R1+',
    sections: [
      {
        title: '도착 전 외울 것',
        items: [
          { id: 'icu_abga', text: 'ABGA 해석 — Henderson-Hasselbalch + AG' },
          { id: 'icu_vent', text: '기본 ventilator mode (AC / SIMV / PS) 구분' },
          { id: 'icu_pressors', text: 'NE → Vaso → Epi 순 시작 기준' },
          { id: 'icu_news2', text: 'NEWS2 — 5점 이상 의사 호출' },
          { id: 'icu_sedation', text: 'Sedation: Propofol vs Dexmedetomidine 차이' },
        ],
      },
      {
        title: '첫 주 손에 익혀야 할 것',
        items: [
          { id: 'icu_abga_quick', text: 'ABGA 5초 안에 산-염기 분류' },
          { id: 'icu_central_line', text: 'Central line / A-line 셋업 관찰 → 직접' },
          { id: 'icu_vent_alarm', text: 'Vent alarm 5종 빠른 감별' },
        ],
      },
      {
        title: '꼭 읽을 가이드라인',
        items: [
          { id: 'icu_gl_sccm', text: 'SCCM Surviving Sepsis' },
          { id: 'icu_gl_ardsnet', text: 'ARDSnet Lung Protective' },
          { id: 'icu_gl_pad', text: 'PADIS / SCCM PAD 가이드라인' },
        ],
      },
    ],
  },
  {
    specialty: 'emergency',
    labelKo: '응급의학',
    emoji: '🚑',
    audience: '실습 · 인턴 · R1+',
    sections: [
      {
        title: '도착 전 외울 것',
        items: [
          { id: 'er_triage', text: 'KTAS 1-5 등급 분류' },
          { id: 'er_atls', text: 'ATLS Primary Survey ABCDE' },
          { id: 'er_chest_pain', text: '흉통 — STEMI / PE / Aortic dissection 감별' },
          { id: 'er_stroke_window', text: 'IV thrombolysis 4.5h / EVT 24h window' },
          { id: 'er_anaphylaxis', text: 'Anaphylaxis — Epi 0.3-0.5 mg IM' },
        ],
      },
      {
        title: '첫 주 손에 익혀야 할 것',
        items: [
          { id: 'er_handover', text: 'Handover SBAR 형식 작성' },
          { id: 'er_xray_quick', text: '흉부 X-ray 5초 read (pneumothorax / consolidation)' },
          { id: 'er_iv_access', text: 'Difficult IV — IO 결정' },
        ],
      },
      {
        title: '꼭 읽을 가이드라인',
        items: [
          { id: 'er_gl_atls', text: 'ATLS 10th edition' },
          { id: 'er_gl_aha_acls', text: 'AHA ACLS / BLS 최신' },
          { id: 'er_gl_aha_stroke', text: 'AHA/ASA Stroke 2023' },
        ],
      },
    ],
  },
  {
    specialty: 'gastroenterology',
    labelKo: '소화기',
    emoji: '🩺',
    audience: '실습 · 인턴 · R1+',
    sections: [
      {
        title: '도착 전 외울 것',
        items: [
          { id: 'gi_ugib', text: 'UGI 출혈 — Glasgow-Blatchford / Rockall' },
          { id: 'gi_pancreatitis', text: 'Acute pancreatitis — Ranson criteria' },
          { id: 'gi_chf_ascites', text: 'Cirrhosis ascites grading + diuretic' },
          { id: 'gi_lft', text: 'LFT 패턴 — hepatocellular vs cholestatic' },
        ],
      },
      {
        title: '첫 주 손에 익혀야 할 것',
        items: [
          { id: 'gi_endo_obs', text: '내시경 보고서 표준 용어 익히기' },
          { id: 'gi_paracentesis', text: 'Paracentesis 관찰 → SAAG 계산' },
        ],
      },
      {
        title: '꼭 읽을 가이드라인',
        items: [
          { id: 'gi_gl_acg_ugib', text: 'ACG Upper GI Bleeding' },
          { id: 'gi_gl_aasld', text: 'AASLD Cirrhosis 2021' },
        ],
      },
    ],
  },
];

export function prepForSpecialty(key: string): RotationPrep | undefined {
  return ROTATION_PREPS.find((p) => p.specialty === key);
}

export const PREP_SPECIALTIES = ROTATION_PREPS.map((p) => ({
  key: p.specialty,
  labelKo: p.labelKo,
  emoji: p.emoji,
}));
