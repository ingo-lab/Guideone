/**
 * Round 183 — Feature 2: Diagnosis-Adaptive Checklist data
 *
 * Maps common diagnosis keywords → additional CheckListItem shapes to
 * append after the 5 default items when a patient is added.
 *
 * F250 compliant: labelKo uses nouns + 확인/측정/평가 — no action verbs
 * (권고/시행/처방/투여/진단 are banned by ESLint rule).
 *
 * Matching logic in store.addPatient: case-insensitive substring search
 * against each key. First matching key wins.
 */

import type { CheckListCategory } from '@/features/rounds/types';

export interface DiagnosisChecklistEntry {
  labelKo: string;
  category: CheckListCategory;
}

/**
 * Record<diagnosisKeyword, DiagnosisChecklistEntry[]>
 *
 * Keys are Korean/English mixed — matched against patient.diagnosis
 * via case-insensitive includes().
 */
export const DIAGNOSIS_CHECKLISTS: Record<string, DiagnosisChecklistEntry[]> = {
  // 심부전 (CHF / Heart Failure)
  '심부전': [
    { labelKo: 'BNP / NT-proBNP 수치 확인', category: 'lab' },
    { labelKo: 'Furosemide 용량 기록', category: 'lab' },
    { labelKo: 'Orthopnea 정도 평가', category: 'vital' },
    { labelKo: 'JVP 측정', category: 'vital' },
  ],

  // STEMI / ACS
  'STEMI': [
    { labelKo: 'ECG 반복 측정', category: 'image' },
    { labelKo: 'Troponin 추세 확인', category: 'lab' },
    { labelKo: 'DAPT 복용 여부 확인', category: 'plan' },
    { labelKo: 'LVEF 측정 기록', category: 'lab' },
  ],

  // 폐렴 (Pneumonia / CAP / HAP)
  '폐렴': [
    { labelKo: 'CXR follow-up 결과 확인', category: 'image' },
    { labelKo: 'Sputum culture 결과 확인', category: 'lab' },
    { labelKo: 'O2 목표 포화도 기록', category: 'vital' },
    { labelKo: 'CURB-65 재평가', category: 'plan' },
  ],

  // COPD 급성 악화
  'COPD': [
    { labelKo: 'PFT 이전 결과 비교', category: 'lab' },
    { labelKo: 'ABG 결과 확인', category: 'lab' },
    { labelKo: 'Steroid 투약 일수 기록', category: 'plan' },
    { labelKo: 'Bronchodilator 반응 평가', category: 'vital' },
  ],

  // 당뇨 (DM / Diabetes)
  '당뇨': [
    { labelKo: 'HbA1c 수치 확인', category: 'lab' },
    { labelKo: 'FBS / PPG 기록', category: 'lab' },
    { labelKo: '발 상태 평가', category: 'vital' },
    { labelKo: 'Insulin sliding scale 기록', category: 'plan' },
  ],

  // AKI / 급성신손상
  'AKI': [
    { labelKo: '소변량 측정 (24h)', category: 'vital' },
    { labelKo: 'Creatinine 추세 확인', category: 'lab' },
    { labelKo: 'FENa 계산 기록', category: 'lab' },
    { labelKo: '수액 요법 기록', category: 'plan' },
  ],

  // Sepsis / 패혈증
  'Sepsis': [
    { labelKo: 'Lactate 수치 확인', category: 'lab' },
    { labelKo: 'Blood culture 결과 확인', category: 'lab' },
    { labelKo: 'SOFA 점수 재계산', category: 'plan' },
    { labelKo: 'Antibiotic narrowing 적절성 평가', category: 'plan' },
  ],
  '패혈증': [
    { labelKo: 'Lactate 수치 확인', category: 'lab' },
    { labelKo: 'Blood culture 결과 확인', category: 'lab' },
    { labelKo: 'SOFA 점수 재계산', category: 'plan' },
    { labelKo: 'Antibiotic narrowing 적절성 평가', category: 'plan' },
  ],

  // GIB / 위장관출혈
  'GIB': [
    { labelKo: 'Hgb 추세 확인', category: 'lab' },
    { labelKo: '금식 (NPO) 상태 확인', category: 'vital' },
    { labelKo: '내시경 일정 확인', category: 'plan' },
    { labelKo: 'PPI 용량 기록', category: 'plan' },
  ],
  '위장관출혈': [
    { labelKo: 'Hgb 추세 확인', category: 'lab' },
    { labelKo: '금식 (NPO) 상태 확인', category: 'vital' },
    { labelKo: '내시경 일정 확인', category: 'plan' },
    { labelKo: 'PPI 용량 기록', category: 'plan' },
  ],

  // Stroke / 뇌졸중
  '뇌졸중': [
    { labelKo: 'NIHSS 점수 기록', category: 'plan' },
    { labelKo: '혈압 목표 범위 확인', category: 'vital' },
    { labelKo: '연하 평가 결과 기록', category: 'plan' },
    { labelKo: '재활 조기 이동 기록', category: 'plan' },
  ],
  'Stroke': [
    { labelKo: 'NIHSS 점수 기록', category: 'plan' },
    { labelKo: '혈압 목표 범위 확인', category: 'vital' },
    { labelKo: '연하 평가 결과 기록', category: 'plan' },
    { labelKo: '재활 조기 이동 기록', category: 'plan' },
  ],

  // DKA / 당뇨 케톤산증
  'DKA': [
    { labelKo: '혈당 수치 기록', category: 'lab' },
    { labelKo: 'Anion gap 계산 확인', category: 'lab' },
    { labelKo: 'K+ 보충 여부 기록', category: 'lab' },
    { labelKo: 'Insulin drip 속도 기록', category: 'plan' },
  ],

  // PE / 폐색전증
  'PE': [
    { labelKo: 'D-dimer 수치 확인', category: 'lab' },
    { labelKo: 'CT angiography 결과 확인', category: 'image' },
    { labelKo: '항응고제 용량 기록', category: 'plan' },
    { labelKo: 'Wells 점수 재계산', category: 'plan' },
  ],
  '폐색전': [
    { labelKo: 'D-dimer 수치 확인', category: 'lab' },
    { labelKo: 'CT angiography 결과 확인', category: 'image' },
    { labelKo: '항응고제 용량 기록', category: 'plan' },
    { labelKo: 'Wells 점수 재계산', category: 'plan' },
  ],

  // AF / 심방세동
  'AF': [
    { labelKo: 'Rate vs Rhythm 전략 기록', category: 'plan' },
    { labelKo: 'CHA2DS2-VASc 점수 확인', category: 'plan' },
    { labelKo: '항응고제 필요성 평가', category: 'plan' },
  ],
  '심방세동': [
    { labelKo: 'Rate vs Rhythm 전략 기록', category: 'plan' },
    { labelKo: 'CHA2DS2-VASc 점수 확인', category: 'plan' },
    { labelKo: '항응고제 필요성 평가', category: 'plan' },
  ],

  // 간경변 / Cirrhosis
  '간경변': [
    { labelKo: '복수 정도 평가', category: 'vital' },
    { labelKo: '간성뇌증 여부 기록', category: 'vital' },
    { labelKo: 'INR 수치 확인', category: 'lab' },
    { labelKo: 'MELD 점수 추세 확인', category: 'plan' },
  ],
  'Cirrhosis': [
    { labelKo: '복수 정도 평가', category: 'vital' },
    { labelKo: '간성뇌증 여부 기록', category: 'vital' },
    { labelKo: 'INR 수치 확인', category: 'lab' },
    { labelKo: 'MELD 점수 추세 확인', category: 'plan' },
  ],

  // UTI / 요로감염
  'UTI': [
    { labelKo: 'Urine culture 결과 확인', category: 'lab' },
    { labelKo: '항생제 적절성 평가', category: 'plan' },
    { labelKo: 'Foley catheter 필요성 기록', category: 'plan' },
  ],
  '요로감염': [
    { labelKo: 'Urine culture 결과 확인', category: 'lab' },
    { labelKo: '항생제 적절성 평가', category: 'plan' },
    { labelKo: 'Foley catheter 필요성 기록', category: 'plan' },
  ],

  // 골절 / Fracture
  '골절': [
    { labelKo: '통증 조절 정도 평가', category: 'vital' },
    { labelKo: '보행 가능 여부 기록', category: 'vital' },
    { labelKo: 'DVT 예방 여부 기록', category: 'plan' },
    { labelKo: '정형외과 협진 결과 확인', category: 'plan' },
  ],
  'Fracture': [
    { labelKo: '통증 조절 정도 평가', category: 'vital' },
    { labelKo: '보행 가능 여부 기록', category: 'vital' },
    { labelKo: 'DVT 예방 여부 기록', category: 'plan' },
    { labelKo: '정형외과 협진 결과 확인', category: 'plan' },
  ],
};

// ---------------------------------------------------------------------------
// Lookup helper
// ---------------------------------------------------------------------------

/**
 * Given a patient diagnosis string, return the matching diagnosis checklist
 * items (or empty array if no keyword matches).
 *
 * Matching: case-insensitive substring search. First matching key wins.
 */
export function getDiagnosisChecklistItems(
  diagnosis: string,
): DiagnosisChecklistEntry[] {
  if (!diagnosis) return [];
  const lower = diagnosis.toLowerCase();
  for (const key of Object.keys(DIAGNOSIS_CHECKLISTS)) {
    if (lower.includes(key.toLowerCase())) {
      return DIAGNOSIS_CHECKLISTS[key] ?? [];
    }
  }
  return [];
}
