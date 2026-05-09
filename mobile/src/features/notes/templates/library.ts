/**
 * Round 106 — Note Template Library (10 templates).
 *
 * 5 회진 (rounds) + 2 문진 (history) + 2 동의서 (consent) + 1 progress note.
 *
 * SaMD-safe phrasing:
 *   - All field labels noun-form (현재 vital sign, 약물 현황, 검사 결과 등)
 *   - Phrase libraries pre-curated — no 처방·권고·시행·투여·진단
 *   - Documentation framework only, never clinical decision content
 *
 * Sources:
 *   - SAMPLE history: Standard EM framework (NAEMT)
 *   - SOAP note: Lawrence Weed 1968 + standard medical documentation
 *   - 수술/시술 동의서: 의료법 시행규칙 별지 (공공자료)
 *   - 회진 templates: 호흡기/심장/내분비/신장/신경 학회 입원 환자 케어 framework
 */

import type { NoteTemplate, TemplateField } from './types';

// ---------------------------------------------------------------------------
// Common field building blocks (DRY)
// ---------------------------------------------------------------------------

const VITAL_SIGNS_FIELD: TemplateField = {
  key: 'vital_signs',
  labelKo: '현재 vital sign',
  kind: 'text',
  hint: 'BP 120/80, HR 80, RR 16, Temp 36.5, SpO2 98%',
  required: true,
  phrases: [
    'BP 120/80, HR 80, RR 16, Temp 36.5, SpO2 98% RA',
    'BP 130/85, HR 88, RR 18, Temp 37.0, SpO2 96% RA',
    'BP 100/60, HR 110, RR 22, Temp 38.5, SpO2 92% RA',
    'BP 145/90, HR 96, RR 20, Temp 36.8, SpO2 94% O2 2L',
    'Vital sign 안정 — 어제와 동일',
  ],
};

const MENTAL_STATUS_FIELD: TemplateField = {
  key: 'mental_status',
  labelKo: 'Mental status',
  kind: 'choice',
  options: [
    { value: 'alert', labelKo: 'Alert (명료)' },
    { value: 'drowsy', labelKo: 'Drowsy (졸림)' },
    { value: 'lethargic', labelKo: 'Lethargic' },
    { value: 'stupor', labelKo: 'Stupor' },
    { value: 'coma', labelKo: 'Coma' },
  ],
  required: true,
};

const ANONYMIZE_NOTICE_PHRASES = [
  '환자 이름은 이니셜로만 기재',
  '주민번호 앞 6자리만 (생년월일)',
  'PHI 자동 마스킹 검토 권장 — 1줄 disclaimer 표시',
];

// ---------------------------------------------------------------------------
// 1. 회진 — 폐렴 입원 환자
// ---------------------------------------------------------------------------

export const ROUNDS_PNEUMONIA: NoteTemplate = {
  id: 'rounds-pneumonia',
  category: 'rounds',
  nameKo: '회진 — 폐렴 입원 환자',
  nameEn: 'Rounds — Pneumonia inpatient',
  description: '폐렴 입원 환자 일일 회진 framework — 호흡 / 객담 / 항생제 / CXR follow-up',
  icon: '🫁',
  estimatedMin: 3,
  source: '대한결핵및호흡기학회 (KATRD) 폐렴 진료지침 2023 framework',
  referenceUrl: 'https://www.lungkorea.org/',
  fields: [
    VITAL_SIGNS_FIELD,
    {
      key: 'respiratory_status',
      labelKo: '호흡 상태',
      kind: 'multichoice',
      options: [
        { value: 'dyspnea_none', labelKo: '호흡곤란 없음' },
        { value: 'dyspnea_mild', labelKo: '경도 호흡곤란' },
        { value: 'dyspnea_mod', labelKo: '중등도 호흡곤란' },
        { value: 'sputum_increased', labelKo: '객담 증가' },
        { value: 'sputum_purulent', labelKo: '농성 객담' },
        { value: 'cough_persistent', labelKo: '기침 지속' },
        { value: 'fever', labelKo: '발열' },
      ],
      required: true,
    },
    {
      key: 'lab_followup',
      labelKo: '검사 결과 (CBC / CRP / ABGA / 객담 배양)',
      kind: 'textarea',
      hint: 'WBC 13.2 → 10.5, CRP 184 → 92, 객담 G(+) S. pneumoniae',
      required: false,
      phrases: [
        'WBC 정상 범위 회복',
        'CRP 감소 추세 (호전)',
        'CRP 증가 — 추가 평가 필요',
        '객담 배양 G(+) Streptococcus pneumoniae',
        '객담 배양 G(-) Klebsiella',
        '혈액 배양 negative × 2 sets',
      ],
    },
    {
      key: 'cxr_status',
      labelKo: 'CXR follow-up 결과',
      kind: 'choice',
      options: [
        { value: 'improved', labelKo: '호전 (resolution)' },
        { value: 'stable', labelKo: '동일 (stable)' },
        { value: 'worsened', labelKo: '악화 (progression)' },
        { value: 'pending', labelKo: '미실시 / 대기' },
      ],
      required: true,
    },
    {
      key: 'antibiotics_current',
      labelKo: '항생제 현황',
      kind: 'textarea',
      hint: 'Ceftriaxone 2g IV q24h + Azithromycin 500mg IV q24h, day 4',
      required: true,
      phrases: [
        'Ceftriaxone 2g IV q24h, day X',
        'Azithromycin 500mg IV q24h, day X',
        'Levofloxacin 750mg IV q24h, day X',
        'Piperacillin/tazobactam 4.5g IV q6h, day X',
        'Vancomycin trough target 15-20',
        'De-escalation 검토',
        'IV → PO switch 검토',
      ],
    },
    {
      key: 'todo_items',
      labelKo: '오늘의 to-do',
      kind: 'multichoice',
      options: [
        { value: 'follow_lab', labelKo: 'Lab follow-up (CBC + CRP)' },
        { value: 'follow_cxr', labelKo: 'CXR follow-up 검토' },
        { value: 'culture_review', labelKo: '배양 결과 확인' },
        { value: 'pulm_consult', labelKo: '호흡기내과 협진' },
        { value: 'physiotherapy', labelKo: '호흡 재활 의뢰' },
        { value: 'discharge_planning', labelKo: '퇴원 계획 검토' },
      ],
      required: false,
    },
    {
      key: 'plan_summary',
      labelKo: '오늘 plan 요약',
      kind: 'textarea',
      hint: '항생제 day 4 유지, lab + CXR follow-up, 내일 reassess',
      required: false,
    },
  ],
};

// ---------------------------------------------------------------------------
// 2. 회진 — 심부전 입원 환자
// ---------------------------------------------------------------------------

export const ROUNDS_HEART_FAILURE: NoteTemplate = {
  id: 'rounds-heart-failure',
  category: 'rounds',
  nameKo: '회진 — 심부전 입원 환자',
  nameEn: 'Rounds — Heart Failure inpatient',
  description: '심부전 (HFrEF/HFpEF) 입원 환자 회진 — fluid status / 약물 / 합병증',
  icon: '🫀',
  estimatedMin: 4,
  source: '대한심장학회 (KSC) 심부전 진료지침 2024',
  referenceUrl: 'https://www.kshypertension.org/',
  fields: [
    VITAL_SIGNS_FIELD,
    {
      key: 'weight_change',
      labelKo: '체중 변화 (오늘 - 어제)',
      kind: 'text',
      hint: '+0.3 kg / -0.5 kg / 동일',
      required: true,
      phrases: ['+0.5 kg', '+1.0 kg', '동일', '-0.5 kg', '-1.0 kg', '-2.0 kg'],
    },
    {
      key: 'volume_status',
      labelKo: 'Volume status',
      kind: 'multichoice',
      options: [
        { value: 'edema_none', labelKo: '부종 없음' },
        { value: 'edema_pitting', labelKo: '하지 pitting edema' },
        { value: 'jvd', labelKo: 'JVD 증가' },
        { value: 'rales', labelKo: 'Lung rales' },
        { value: 'hepatomegaly', labelKo: 'Hepatomegaly' },
        { value: 'ascites', labelKo: 'Ascites' },
      ],
      required: true,
    },
    {
      key: 'diuretic_response',
      labelKo: '이뇨제 반응 (소변량)',
      kind: 'text',
      hint: '24h IO: in 2200 / out 2800 (net -600)',
      phrases: [
        'IO balanced',
        'Net negative 500-1000 mL',
        'Net negative >1500 mL',
        'Diuretic resistance 가능성',
      ],
    },
    {
      key: 'gdmt_meds',
      labelKo: 'GDMT 약물 현황',
      kind: 'textarea',
      hint: 'Carvedilol 6.25mg BID, Sacubitril/Valsartan 49/51 BID, Spironolactone 25mg QD, Dapagliflozin 10mg QD',
      required: true,
      phrases: [
        'Carvedilol 6.25mg BID',
        'Bisoprolol 2.5mg QD',
        'Sacubitril/Valsartan 49/51 BID',
        'Lisinopril 10mg QD',
        'Spironolactone 25mg QD',
        'Dapagliflozin 10mg QD',
        'Furosemide IV 40mg q12h',
      ],
    },
    {
      key: 'lab_followup',
      labelKo: 'Lab (BNP / electrolyte / Cr)',
      kind: 'textarea',
      phrases: [
        'BNP 850 → 420 (감소)',
        'NT-proBNP 4500 → 2100',
        'Na 138, K 4.2, Cr 1.2',
        'K+ 보정 필요',
        'AKI worsening',
      ],
    },
    {
      key: 'todo_items',
      labelKo: '오늘의 to-do',
      kind: 'multichoice',
      options: [
        { value: 'echo_followup', labelKo: 'Echo follow-up 검토' },
        { value: 'electrolyte_check', labelKo: 'Electrolyte 재확인' },
        { value: 'cardio_consult', labelKo: '순환기내과 협진' },
        { value: 'gdmt_titration', labelKo: 'GDMT titration 검토' },
        { value: 'discharge_planning', labelKo: '퇴원 계획' },
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
// 3. 회진 — CKD 입원 환자
// ---------------------------------------------------------------------------

export const ROUNDS_CKD: NoteTemplate = {
  id: 'rounds-ckd',
  category: 'rounds',
  nameKo: '회진 — CKD 입원 환자',
  nameEn: 'Rounds — CKD inpatient',
  description: 'CKD 입원 환자 회진 — eGFR / electrolyte / 약물 신기능 조정',
  icon: '🩸',
  estimatedMin: 3,
  source: '대한신장학회 (KSN) CKD 진료지침 2023',
  referenceUrl: 'https://ksn.or.kr/',
  fields: [
    VITAL_SIGNS_FIELD,
    {
      key: 'urine_output',
      labelKo: '24h 소변량',
      kind: 'text',
      hint: '1400 mL (UOP 0.6 mL/kg/h)',
      required: true,
      phrases: [
        '>1500 mL (정상)',
        '1000-1500 mL',
        '500-1000 mL (oliguria)',
        '<500 mL (oliguria)',
        '<100 mL (anuria)',
      ],
    },
    {
      key: 'lab_followup',
      labelKo: 'Lab (Cr / eGFR / K+ / phosphate)',
      kind: 'textarea',
      hint: 'Cr 2.1 → 1.9, eGFR 32 → 36, K 5.1, P 5.5',
      required: true,
      phrases: [
        'Cr 회복 추세 (improving AKI)',
        'Cr 동일 (stable)',
        'Cr 증가 (worsening)',
        'K+ 5.5 hyperkalemia',
        'Phosphate 6.2 hyperphosphatemia',
        'Bicarbonate 18 metabolic acidosis',
      ],
    },
    {
      key: 'med_renal_review',
      labelKo: '약물 신기능 조정 검토',
      kind: 'multichoice',
      options: [
        { value: 'metformin_held', labelKo: 'Metformin 보류 (eGFR<30)' },
        { value: 'noac_dose_adjust', labelKo: 'NOAC dose 조정' },
        { value: 'ace_arb_review', labelKo: 'ACE-I/ARB 검토 (K, Cr)' },
        { value: 'antibiotic_renal', labelKo: '항생제 신기능 dose 재검토' },
        { value: 'nsaid_avoid', labelKo: 'NSAID 회피 확인' },
      ],
    },
    {
      key: 'dialysis_indication',
      labelKo: 'Dialysis indication 검토',
      kind: 'multichoice',
      options: [
        { value: 'aeiou_a', labelKo: 'A: Acidosis (refractory)' },
        { value: 'aeiou_e', labelKo: 'E: Electrolyte (K+ refractory)' },
        { value: 'aeiou_i', labelKo: 'I: Intoxication' },
        { value: 'aeiou_o', labelKo: 'O: Overload (refractory)' },
        { value: 'aeiou_u', labelKo: 'U: Uremia' },
        { value: 'aeiou_none', labelKo: '해당 없음' },
      ],
    },
    {
      key: 'todo_items',
      labelKo: '오늘의 to-do',
      kind: 'multichoice',
      options: [
        { value: 'iv_volume', labelKo: 'IV fluid 조정 검토' },
        { value: 'nephrology_consult', labelKo: '신장내과 협진' },
        { value: 'dialysis_prep', labelKo: 'Dialysis 준비 (catheter)' },
        { value: 'biopsy', labelKo: '신생검 검토' },
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
// 4. 회진 — DM (당뇨병) 입원 환자
// ---------------------------------------------------------------------------

export const ROUNDS_DM: NoteTemplate = {
  id: 'rounds-dm',
  category: 'rounds',
  nameKo: '회진 — 당뇨병 입원 환자',
  nameEn: 'Rounds — DM inpatient',
  description: '당뇨병 입원 환자 회진 — glucose 패턴 / insulin / DKA/HHS rule out',
  icon: '🩺',
  estimatedMin: 3,
  source: '대한당뇨병학회 (KDA) 진료지침 2023',
  referenceUrl: 'https://www.diabetes.or.kr/',
  fields: [
    VITAL_SIGNS_FIELD,
    {
      key: 'glucose_pattern',
      labelKo: '24h glucose pattern (BST 4-point)',
      kind: 'textarea',
      hint: 'AC 145 / lunch 178 / dinner 220 / HS 165',
      required: true,
      phrases: [
        'AC 80-130 target 도달',
        'Postprandial >200 (목표 미달)',
        'Hypoglycemia 발생 — 점검 필요',
        'Dawn phenomenon 의심',
      ],
    },
    {
      key: 'insulin_regimen',
      labelKo: 'Insulin / 약물 regimen',
      kind: 'textarea',
      hint: 'Glargine 16U HS + RAA scale (sliding) AC + dapagliflozin held',
      phrases: [
        'Glargine 16U HS',
        'Lispro 4-6-4 AC + 4U HS',
        'NPH 14-0-8',
        'RAA sliding scale only',
        'Insulin drip — IV',
        'Metformin held (Cr concern)',
      ],
    },
    {
      key: 'dka_hhs_screen',
      labelKo: 'DKA / HHS screen',
      kind: 'choice',
      options: [
        { value: 'none', labelKo: '해당 없음 (정상 범위)' },
        { value: 'dka_suspect', labelKo: 'DKA 의심 (acidosis + ketone)' },
        { value: 'hhs_suspect', labelKo: 'HHS 의심 (high osm + glucose)' },
        { value: 'resolved', labelKo: 'DKA/HHS 회복 중' },
      ],
      required: true,
    },
    {
      key: 'todo_items',
      labelKo: '오늘의 to-do',
      kind: 'multichoice',
      options: [
        { value: 'a1c_check', labelKo: 'A1c follow-up' },
        { value: 'urine_ketone', labelKo: 'Urine ketone' },
        { value: 'foot_check', labelKo: '발 검진 (피부/궤양)' },
        { value: 'dietitian', labelKo: '영양사 의뢰' },
        { value: 'endo_consult', labelKo: '내분비내과 협진' },
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
// 5. 회진 — Stroke (acute) 입원 환자
// ---------------------------------------------------------------------------

export const ROUNDS_STROKE: NoteTemplate = {
  id: 'rounds-stroke',
  category: 'rounds',
  nameKo: '회진 — Stroke (acute) 입원 환자',
  nameEn: 'Rounds — Acute Stroke inpatient',
  description: 'Acute ischemic stroke 입원 회진 — NIHSS / 항혈전 / BP 관리 / 재활',
  icon: '🧠',
  estimatedMin: 4,
  source: '대한뇌졸중학회 (KSS) 진료지침 2023',
  referenceUrl: 'https://www.stroke.or.kr/',
  fields: [
    VITAL_SIGNS_FIELD,
    {
      key: 'nihss_today',
      labelKo: 'NIHSS today (어제 대비)',
      kind: 'text',
      hint: 'NIHSS 6 (어제 8 — 호전)',
      required: true,
      phrases: [
        'NIHSS 호전 (감소)',
        'NIHSS 동일',
        'NIHSS 악화 — 추가 영상 필요',
      ],
    },
    {
      key: 'bp_target',
      labelKo: 'BP 관리 target',
      kind: 'choice',
      options: [
        { value: 'permissive', labelKo: 'Permissive (≤220/120)' },
        { value: 'tpa_post', labelKo: 'tPA 후 (<185/110)' },
        { value: 'standard', labelKo: '표준 (<140/90)' },
      ],
      required: true,
    },
    {
      key: 'antiplatelet_anticoag',
      labelKo: '항혈전 / 항응고 현황',
      kind: 'textarea',
      hint: 'Aspirin 100mg + Clopidogrel 75mg dual (MASTER) day 14까지',
      phrases: [
        'Aspirin 100mg QD',
        'Clopidogrel 75mg QD',
        'Aspirin + Clopidogrel dual (DAPT)',
        'Apixaban 5mg BID (cardioembolic 시)',
        'Heparin drip',
      ],
    },
    {
      key: 'imaging_followup',
      labelKo: '영상 follow-up',
      kind: 'choice',
      options: [
        { value: 'mri_pending', labelKo: 'MRI 대기' },
        { value: 'mri_done', labelKo: 'MRI 완료 (안정)' },
        { value: 'cta_pending', labelKo: 'CTA 대기' },
        { value: 'no_imaging', labelKo: '추가 영상 미예정' },
      ],
    },
    {
      key: 'todo_items',
      labelKo: '오늘의 to-do',
      kind: 'multichoice',
      options: [
        { value: 'rehab_consult', labelKo: '재활의학과 협진' },
        { value: 'swallow_screen', labelKo: '연하 평가 (dysphagia)' },
        { value: 'dvt_ppx', labelKo: 'DVT 예방 (LMWH/SCDs)' },
        { value: 'fall_risk', labelKo: '낙상 위험 평가' },
        { value: 'discharge_plan', labelKo: '퇴원 계획' },
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
// 6. 문진 — SAMPLE history (응급)
// ---------------------------------------------------------------------------

export const HISTORY_SAMPLE: NoteTemplate = {
  id: 'history-sample',
  category: 'history',
  nameKo: '문진 — SAMPLE history',
  nameEn: 'SAMPLE History (EM)',
  description: 'NAEMT 표준 응급 문진 framework — 6 영역 (S/A/M/P/L/E)',
  icon: '🚑',
  estimatedMin: 5,
  source: 'NAEMT (National Association of EMT) SAMPLE framework',
  fields: [
    {
      key: 's_signs',
      labelKo: 'S — Signs / Symptoms',
      kind: 'textarea',
      hint: '주 호소 + 발생 시점 + 양상 + 동반 증상',
      required: true,
      phrases: [
        '흉통 30분 전 발생',
        '호흡곤란 어제부터',
        '복부 통증 — RLQ',
        '발열 38.5°C',
        '의식 변화 (gradual onset)',
        '경련 1회',
      ],
    },
    {
      key: 'a_allergies',
      labelKo: 'A — Allergies',
      kind: 'textarea',
      hint: '약물 / 음식 / 환경 (NKDA = 없음)',
      required: true,
      phrases: [
        'NKDA (No Known Drug Allergies)',
        'Penicillin allergy — rash',
        'NSAIDs allergy — angioedema',
        'Contrast media allergy',
        'Latex allergy',
        'Seafood allergy',
      ],
    },
    {
      key: 'm_medications',
      labelKo: 'M — Medications',
      kind: 'textarea',
      hint: '현재 복용 약물 + 용량 + 빈도 + 마지막 복용 시점',
      required: true,
      phrases: [
        'None (no medications)',
        'Aspirin 100mg QD',
        'Atorvastatin 20mg HS',
        'Lisinopril 10mg QD',
        'Metformin 1000mg BID',
        'Anticoagulant — date of last dose',
      ],
    },
    {
      key: 'p_past_history',
      labelKo: 'P — Past Medical / Surgical History',
      kind: 'textarea',
      hint: '과거 진단 + 수술력 + 입원력',
      phrases: [
        'HTN (5 years)',
        'DM2 (10 years)',
        'CAD s/p PCI 2020',
        'Stroke (2018) — minimal residual',
        'COPD GOLD II',
        'Cholecystectomy 2015',
      ],
    },
    {
      key: 'l_last_meal',
      labelKo: 'L — Last meal / Last menstrual period',
      kind: 'text',
      hint: 'Last meal: 6 hours ago / LMP: 2 weeks ago',
      phrases: [
        'Last meal: 2 hours ago',
        'Last meal: 6 hours ago',
        'NPO since admission',
        'LMP: 2 weeks ago',
        'LMP: pregnant 미상',
      ],
    },
    {
      key: 'e_events',
      labelKo: 'E — Events leading up',
      kind: 'textarea',
      hint: '발병 직전 활동 / 외상 / trigger',
      phrases: [
        'At rest, sudden onset',
        'During exertion (climbing stairs)',
        'After meal (1-2 hours)',
        'Trauma — fall / MVC',
        'Stress / argument',
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
// 7. 문진 — SOAP note
// ---------------------------------------------------------------------------

export const HISTORY_SOAP: NoteTemplate = {
  id: 'history-soap',
  category: 'history',
  nameKo: '문진 — SOAP note',
  nameEn: 'SOAP Note',
  description: '표준 의무기록 framework — Subjective / Objective / Assessment / Plan',
  icon: '📋',
  estimatedMin: 8,
  source: 'Lawrence Weed 1968 — Problem-Oriented Medical Record',
  fields: [
    {
      key: 's_subjective',
      labelKo: 'S — Subjective (환자 진술)',
      kind: 'textarea',
      hint: '주 호소 + HPI + ROS',
      required: true,
      phrases: [
        '주 호소: 흉통 (30분 전)',
        'HPI: pressure-like, 4/10, radiating to L arm',
        'ROS: SOB(+), nausea(-), diaphoresis(+)',
        'Denies fever, cough, recent travel',
      ],
    },
    {
      key: 'o_objective',
      labelKo: 'O — Objective (객관적 소견)',
      kind: 'textarea',
      hint: 'Vital + PE + 검사 결과',
      required: true,
      phrases: [
        'Vital: BP 130/80 HR 88 RR 18 SpO2 98% RA',
        'General: NAD, A&O × 3',
        'Heart: RRR, no MRG',
        'Lung: CTAB, no rales',
        'Abdomen: soft, NT, ND',
        'ECG: NSR, no acute changes',
        'Lab: troponin negative × 2',
      ],
    },
    {
      key: 'a_assessment',
      labelKo: 'A — Assessment (현재 임상 상태 요약)',
      kind: 'textarea',
      hint: '현 상태 임상 요약 + differential',
      required: true,
      phrases: [
        '안정 상태 — 추가 평가 진행 중',
        'Differential 평가 진행',
        '회복 추세',
        '악화 추세 — 추가 검사 진행',
      ],
    },
    {
      key: 'p_plan',
      labelKo: 'P — Plan (계획)',
      kind: 'textarea',
      hint: '추가 검사 / 약물 / follow-up 일정',
      required: true,
      phrases: [
        'Lab follow-up at 6 hours',
        'Imaging — MRI 검토',
        '입원 검토 / 외래 follow-up',
        '학회 가이드라인 link 첨부',
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
// 8. 동의서 — 수술
// ---------------------------------------------------------------------------

export const CONSENT_SURGERY: NoteTemplate = {
  id: 'consent-surgery',
  category: 'consent',
  nameKo: '동의서 — 수술',
  nameEn: 'Surgical Consent',
  description: '의료법 별지 수술 동의서 — 환자 본인 작성 항목 제외 framework',
  icon: '🏥',
  estimatedMin: 8,
  source: '의료법 시행규칙 별지 — 수술 동의서 (공공자료)',
  fields: [
    {
      key: 'patient_name',
      labelKo: '환자명 (이니셜)',
      kind: 'phi-text',
      hint: '홍ㄱㄷ — 익명화 권장',
      required: true,
      phi: true,
      phrases: ANONYMIZE_NOTICE_PHRASES,
    },
    {
      key: 'procedure_name',
      labelKo: '수술명',
      kind: 'text',
      hint: 'Laparoscopic cholecystectomy',
      required: true,
    },
    {
      key: 'diagnosis',
      labelKo: '주 진단명',
      kind: 'text',
      hint: 'Symptomatic gallstone disease (K80.20)',
      required: true,
    },
    {
      key: 'risk_category',
      labelKo: '수술 위험도',
      kind: 'choice',
      options: [
        { value: 'low', labelKo: '저위험 (low)' },
        { value: 'medium', labelKo: '중간 위험 (medium)' },
        { value: 'high', labelKo: '고위험 (high)' },
      ],
      required: true,
    },
    {
      key: 'alternatives_offered',
      labelKo: '대안 (대체 치료) 설명 항목',
      kind: 'multichoice',
      options: [
        { value: 'medical', labelKo: '약물 치료 옵션' },
        { value: 'observation', labelKo: '경과 관찰 옵션' },
        { value: 'no_treatment', labelKo: '치료 미실시 시 자연 경과' },
      ],
      required: true,
    },
    {
      key: 'complications_explained',
      labelKo: '합병증 설명 항목',
      kind: 'multichoice',
      options: [
        { value: 'bleeding', labelKo: '출혈' },
        { value: 'infection', labelKo: '감염' },
        { value: 'anesthesia', labelKo: '마취 합병증' },
        { value: 'organ_injury', labelKo: '주변 장기 손상' },
        { value: 'thromboembolism', labelKo: '혈전·색전증' },
        { value: 'conversion', labelKo: '개복 전환 가능성' },
        { value: 'recurrence', labelKo: '재발 / 잔존 가능성' },
      ],
      required: true,
    },
    {
      key: 'doctor_name',
      labelKo: '집도의 (성명)',
      kind: 'text',
      required: true,
    },
    {
      key: 'consent_date',
      labelKo: '동의서 작성 날짜',
      kind: 'date',
      required: true,
    },
    {
      key: 'patient_signature_note',
      labelKo: '환자 서명란 (별도 종이)',
      kind: 'checkbox',
      hint: '✓ 환자 본인 또는 보호자 서명을 종이 양식에 받음',
      required: true,
    },
  ],
};

// ---------------------------------------------------------------------------
// 9. 동의서 — 시술 (procedure)
// ---------------------------------------------------------------------------

export const CONSENT_PROCEDURE: NoteTemplate = {
  id: 'consent-procedure',
  category: 'consent',
  nameKo: '동의서 — 시술',
  nameEn: 'Procedure Consent',
  description: '시술 동의서 — 내시경 / 영상의학 / 마취 등 비수술 시술',
  icon: '💉',
  estimatedMin: 5,
  source: '의료법 시행규칙 별지 — 시술 동의서',
  fields: [
    {
      key: 'patient_name',
      labelKo: '환자명 (이니셜)',
      kind: 'phi-text',
      required: true,
      phi: true,
      phrases: ANONYMIZE_NOTICE_PHRASES,
    },
    {
      key: 'procedure_name',
      labelKo: '시술명',
      kind: 'text',
      hint: 'EGD (Esophagogastroduodenoscopy)',
      required: true,
    },
    {
      key: 'sedation_type',
      labelKo: '진정 종류',
      kind: 'choice',
      options: [
        { value: 'none', labelKo: '진정 없음 (none)' },
        { value: 'conscious', labelKo: 'Conscious sedation' },
        { value: 'deep', labelKo: 'Deep sedation' },
        { value: 'general', labelKo: '전신 마취' },
      ],
      required: true,
    },
    {
      key: 'risks',
      labelKo: '주요 위험 설명',
      kind: 'multichoice',
      options: [
        { value: 'bleeding', labelKo: '출혈' },
        { value: 'perforation', labelKo: '천공' },
        { value: 'aspiration', labelKo: '흡인성 폐렴' },
        { value: 'sedation_complication', labelKo: '진정 합병증' },
        { value: 'allergic_reaction', labelKo: '알레르기 반응' },
      ],
      required: true,
    },
    {
      key: 'doctor_name',
      labelKo: '시술의 (성명)',
      kind: 'text',
      required: true,
    },
    {
      key: 'consent_date',
      labelKo: '동의서 날짜',
      kind: 'date',
      required: true,
    },
  ],
};

// ---------------------------------------------------------------------------
// 10. 노트 — Progress note quick-fill
// ---------------------------------------------------------------------------

export const NOTE_PROGRESS_QUICKFILL: NoteTemplate = {
  id: 'note-progress-quickfill',
  category: 'note',
  nameKo: '노트 — Progress note (빠른 입력)',
  nameEn: 'Progress Note Quick-fill',
  description: '빠른 progress note 작성 — 주 변화 + plan 만 강조',
  icon: '⚡',
  estimatedMin: 2,
  fields: [
    {
      key: 'change_summary',
      labelKo: '주요 변화 (어제 대비)',
      kind: 'textarea',
      hint: '안정 / 호전 / 악화 + 주요 사건',
      required: true,
      phrases: [
        '안정 — 어제와 동일',
        '전반적 호전',
        'Vital sign 안정, lab 호전',
        '발열 호전 (38.5 → 36.8)',
        'CRP 감소 (180 → 90)',
        '호흡 곤란 호전',
        '의식 명료',
      ],
    },
    {
      key: 'lab_summary',
      labelKo: 'Lab 주요 변화',
      kind: 'textarea',
      phrases: [
        'Cr 회복 (1.8 → 1.4)',
        'WBC 정상 회복',
        'Hb 안정',
        'Electrolyte 안정',
      ],
    },
    {
      key: 'plan_today',
      labelKo: '오늘 plan',
      kind: 'textarea',
      required: true,
      phrases: [
        '약물 그대로 유지',
        'Lab follow-up at 6h',
        'CXR follow-up',
        '협진 의뢰 (분과)',
        '퇴원 계획 검토',
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
// All templates registry
// ---------------------------------------------------------------------------

export const ALL_TEMPLATES: NoteTemplate[] = [
  ROUNDS_PNEUMONIA,
  ROUNDS_HEART_FAILURE,
  ROUNDS_CKD,
  ROUNDS_DM,
  ROUNDS_STROKE,
  HISTORY_SAMPLE,
  HISTORY_SOAP,
  CONSENT_SURGERY,
  CONSENT_PROCEDURE,
  NOTE_PROGRESS_QUICKFILL,
];

export const TEMPLATE_BY_ID: Record<string, NoteTemplate> = Object.fromEntries(
  ALL_TEMPLATES.map((t) => [t.id, t]),
);

export function getTemplate(id: string): NoteTemplate | null {
  return TEMPLATE_BY_ID[id] ?? null;
}

export function templatesByCategory(category: NoteTemplate['category']): NoteTemplate[] {
  return ALL_TEMPLATES.filter((t) => t.category === category);
}
