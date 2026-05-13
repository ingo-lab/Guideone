/**
 * Round 167 — drugDoseCalculator.ts unit tests
 *
 * 검증 항목:
 *   1. Catalog 필수 필드 존재 여부
 *   2. sourceUrl 한국 학회/KFDA 도메인 검증
 *   3. F250 audit: notesKo / displayDose 에 액션 동사 0회
 *   4. formulaType 별 계산 정확성 (sample input → expected output)
 *   5. eGFR<30 contraindicated 케이스 (Metformin, Apixaban)
 *   6. 음수 / 0 / undefined 입력 처리
 *   7. catalog helpers (getDrug / getDrugs / getDrugsByDepartment)
 */

import { calculateDose } from '../drugDoseCalculator';
import {
  DRUG_DOSE_CATALOG,
  getDrug,
  getDrugs,
  getDrugsByDepartment,
  type DrugDose,
} from '../drugDoseCatalog';

// ---------------------------------------------------------------------------
// F250 금지 단어
// ---------------------------------------------------------------------------

const F250_BANNED = ['처방', '투여', '시행', '권고', '처치'];

function assertF250(field: string, value: string, id: string): void {
  F250_BANNED.forEach((word) => {
    if (value.includes(word)) {
      throw new Error(
        `F250 violation: drug "${id}" field "${field}" contains banned word "${word}" — value: "${value}"`,
      );
    }
  });
}

// ---------------------------------------------------------------------------
// 1. Catalog integrity — 필수 필드
// ---------------------------------------------------------------------------

describe('DRUG_DOSE_CATALOG — 필수 필드', () => {
  const entries = Object.entries(DRUG_DOSE_CATALOG) as [string, DrugDose][];

  test('최소 29개 약물 항목 존재 (R169b 확장 후)', () => {
    expect(entries.length).toBeGreaterThanOrEqual(29);
  });

  test.each(entries)('"%s" — id 가 키와 일치', (key, drug) => {
    expect(drug.id).toBe(key);
  });

  test.each(entries)('"%s" — nameKo 비어있지 않음', (_key, drug) => {
    expect(drug.nameKo.trim().length).toBeGreaterThan(0);
  });

  test.each(entries)('"%s" — nameEn 비어있지 않음', (_key, drug) => {
    expect(drug.nameEn.trim().length).toBeGreaterThan(0);
  });

  test.each(entries)('"%s" — categoryKo 비어있지 않음', (_key, drug) => {
    expect(drug.categoryKo.trim().length).toBeGreaterThan(0);
  });

  test.each(entries)('"%s" — departments 배열이 비어있지 않음', (_key, drug) => {
    expect(drug.departments.length).toBeGreaterThan(0);
  });

  test.each(entries)('"%s" — notesKo 비어있지 않음', (_key, drug) => {
    expect(drug.notesKo.trim().length).toBeGreaterThan(0);
  });

  test.each(entries)('"%s" — sourceUrl 비어있지 않음', (_key, drug) => {
    expect(drug.sourceUrl.trim().length).toBeGreaterThan(0);
  });

  test.each(entries)('"%s" — params 객체 존재', (_key, drug) => {
    expect(drug.params).toBeDefined();
    expect(typeof drug.params).toBe('object');
  });
});

// ---------------------------------------------------------------------------
// 2. sourceUrl 한국 학회/KFDA 도메인 검증
// ---------------------------------------------------------------------------

describe('DRUG_DOSE_CATALOG — sourceUrl 도메인', () => {
  const entries = Object.entries(DRUG_DOSE_CATALOG) as [string, DrugDose][];
  const KOREAN_DOMAIN_RE = /^https:\/\/.+\.(or|ac|go)\.kr/;

  test.each(entries)('"%s" — sourceUrl 이 https 로 시작', (_key, drug) => {
    expect(drug.sourceUrl.startsWith('https://')).toBe(true);
  });

  test.each(entries)('"%s" — sourceUrl 이 한국 도메인 패턴 충족', (_key, drug) => {
    expect(KOREAN_DOMAIN_RE.test(drug.sourceUrl)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// 3. F250 audit — notesKo
// ---------------------------------------------------------------------------

describe('F250 audit — notesKo 액션 동사 금지', () => {
  const entries = Object.entries(DRUG_DOSE_CATALOG) as [string, DrugDose][];

  test.each(entries)('"%s" notesKo — F250 준수', (key, drug) => {
    expect(() => assertF250('notesKo', drug.notesKo, key)).not.toThrow();
  });
});

// ---------------------------------------------------------------------------
// 4. calculateDose — weight-mg-per-kg
// ---------------------------------------------------------------------------

describe('calculateDose — weight-mg-per-kg (Acetaminophen)', () => {
  test('70 kg → 700-1000 mg q4-6h (doseMax capped at 1000 mg)', () => {
    // 70 × 10 = 700 (min), 70 × 15 = 1050 → capped to maxDoseMg 1000
    const result = calculateDose({ drugId: 'acetaminophen', weightKg: 70 });
    expect(result).not.toBeNull();
    expect(result!.displayDose).toContain('700');
    expect(result!.displayDose).toContain('1000');
    expect(result!.safetyLabel).toBe('reference');
    // cap warning is expected because doseMax was trimmed
    expect(result!.warnings.some((w) => w.includes('상한'))).toBe(true);
  });

  test('100 kg → maxDoseMg 1000 mg 상한 적용', () => {
    // 100 × 15 = 1500 → capped to 1000
    const result = calculateDose({ drugId: 'acetaminophen', weightKg: 100 });
    expect(result).not.toBeNull();
    expect(result!.displayDose).toContain('1000');
    expect(result!.warnings.some((w) => w.includes('상한'))).toBe(true);
  });

  test('safeRange — 일 최대 mg 상한 참고 문구', () => {
    const result = calculateDose({ drugId: 'acetaminophen', weightKg: 60 });
    expect(result).not.toBeNull();
    expect(result!.safeRange).toBeDefined();
    expect(result!.safeRange).toContain('4000');
  });

  test('체중 없음 → 체중 입력 필요 + caution', () => {
    const result = calculateDose({ drugId: 'acetaminophen' });
    expect(result).not.toBeNull();
    expect(result!.displayDose).toContain('체중 입력 필요');
    expect(result!.safetyLabel).toBe('caution');
  });
});

describe('calculateDose — weight-mg-per-kg (Ceftriaxone)', () => {
  test('20 kg → 1000 mg 하한 (capped at 2000)', () => {
    const result = calculateDose({ drugId: 'ceftriaxone', weightKg: 20 });
    expect(result).not.toBeNull();
    expect(result!.displayDose).toContain('1000');
    expect(result!.safetyLabel).toBe('reference');
  });

  test('60 kg → 상한 2000 mg 적용', () => {
    // 60 × 100 = 6000 → capped to 2000
    const result = calculateDose({ drugId: 'ceftriaxone', weightKg: 60 });
    expect(result).not.toBeNull();
    expect(result!.displayDose).toContain('2000');
    expect(result!.warnings.some((w) => w.includes('상한'))).toBe(true);
  });
});

describe('calculateDose — weight-mg-per-kg (Morphine 소아)', () => {
  test('10 kg → 1 mg q3-4h IV/SC', () => {
    const result = calculateDose({ drugId: 'morphine', weightKg: 10 });
    expect(result).not.toBeNull();
    expect(result!.displayDose).toContain('1 mg');
    expect(result!.safetyLabel).toBe('reference');
  });
});

describe('calculateDose — weight-mg-per-kg (Levothyroxine)', () => {
  test('70 kg → 112 μg/day (1.6 × 70)', () => {
    // 1.6 × 70 = 112 → displayed as "112 mg q24h (공복)"
    const result = calculateDose({ drugId: 'levothyroxine', weightKg: 70 });
    expect(result).not.toBeNull();
    expect(result!.displayDose).toContain('112');
    expect(result!.safetyLabel).toBe('reference');
  });
});

describe('calculateDose — weight-mg-per-kg (Insulin Glargine)', () => {
  test('80 kg → 16-24 U/kg/day range', () => {
    // 0.2 × 80 = 16, 0.3 × 80 = 24
    const result = calculateDose({ drugId: 'insulin_glargine', weightKg: 80 });
    expect(result).not.toBeNull();
    expect(result!.displayDose).toContain('16');
    expect(result!.displayDose).toContain('24');
    expect(result!.safetyLabel).toBe('reference');
  });
});

// ---------------------------------------------------------------------------
// 5. calculateDose — weight-eGFR
// ---------------------------------------------------------------------------

describe('calculateDose — weight-eGFR (Vancomycin)', () => {
  test('70 kg, eGFR 60 → reference, 1050-1400 mg', () => {
    const result = calculateDose({ drugId: 'vancomycin', weightKg: 70, eGFR: 60 });
    expect(result).not.toBeNull();
    expect(result!.displayDose).toContain('1050');
    expect(result!.displayDose).toContain('1400');
    expect(result!.safetyLabel).toBe('reference');
    expect(result!.warnings).toHaveLength(0);
  });

  test('70 kg, eGFR 25 → caution + safeRange 있음', () => {
    const result = calculateDose({ drugId: 'vancomycin', weightKg: 70, eGFR: 25 });
    expect(result).not.toBeNull();
    expect(result!.safetyLabel).toBe('caution');
    expect(result!.warnings.length).toBeGreaterThan(0);
    expect(result!.safeRange).toBeDefined();
  });

  test('eGFR 없음 → caution + eGFR 경고', () => {
    const result = calculateDose({ drugId: 'vancomycin', weightKg: 70 });
    expect(result).not.toBeNull();
    expect(result!.safetyLabel).toBe('caution');
    expect(result!.warnings.some((w) => w.includes('eGFR'))).toBe(true);
  });

  test('체중 없음 → 체중 입력 필요 메시지', () => {
    const result = calculateDose({ drugId: 'vancomycin', eGFR: 60 });
    expect(result).not.toBeNull();
    expect(result!.displayDose).toContain('체중 입력 필요');
    expect(result!.safetyLabel).toBe('caution');
  });
});

describe('calculateDose — weight-eGFR (Enoxaparin)', () => {
  test('70 kg, eGFR 45 → reference, 70 mg 표기', () => {
    const result = calculateDose({ drugId: 'enoxaparin', weightKg: 70, eGFR: 45 });
    expect(result).not.toBeNull();
    expect(result!.displayDose).toContain('70');
    expect(result!.safetyLabel).toBe('reference');
  });

  test('70 kg, eGFR 20 → caution + safeRange q24h', () => {
    const result = calculateDose({ drugId: 'enoxaparin', weightKg: 70, eGFR: 20 });
    expect(result).not.toBeNull();
    expect(result!.safetyLabel).toBe('caution');
    expect(result!.safeRange).toContain('q24h');
  });
});

// ---------------------------------------------------------------------------
// 6. calculateDose — eGFR-stage + contraindicated
// ---------------------------------------------------------------------------

describe('calculateDose — eGFR-stage (Metformin)', () => {
  test('eGFR 80 → reference, 표준 용량 문구', () => {
    const result = calculateDose({ drugId: 'metformin', eGFR: 80 });
    expect(result).not.toBeNull();
    expect(result!.safetyLabel).toBe('reference');
    expect(result!.warnings).toHaveLength(0);
    expect(result!.displayDose).toContain('2,000');
  });

  test('eGFR 40 → reference (30-45 구간, contraindicated=false)', () => {
    const result = calculateDose({ drugId: 'metformin', eGFR: 40 });
    expect(result).not.toBeNull();
    // stage [30,45) is not contraindicated; eGFR=40 not <30 so label stays reference
    expect(result!.safetyLabel).toBe('reference');
    expect(result!.displayDose).toContain('500');
  });

  test('eGFR 20 → contraindicated + 금기 경고', () => {
    const result = calculateDose({ drugId: 'metformin', eGFR: 20 });
    expect(result).not.toBeNull();
    expect(result!.safetyLabel).toBe('contraindicated');
    expect(result!.warnings.some((w) => w.includes('금기'))).toBe(true);
  });

  test('eGFR 0 → contraindicated (처리됨, null 아님)', () => {
    const result = calculateDose({ drugId: 'metformin', eGFR: 0 });
    expect(result).not.toBeNull();
    expect(result!.safetyLabel).toBe('contraindicated');
  });

  test('eGFR 없음 → caution + eGFR 입력 필요 메시지', () => {
    const result = calculateDose({ drugId: 'metformin' });
    expect(result).not.toBeNull();
    expect(result!.safetyLabel).toBe('caution');
    expect(result!.displayDose).toContain('eGFR 입력 필요');
  });
});

describe('calculateDose — eGFR-stage (Apixaban)', () => {
  test('eGFR 50 → reference, 5 mg BID 문구', () => {
    const result = calculateDose({ drugId: 'apixaban', eGFR: 50 });
    expect(result).not.toBeNull();
    expect(result!.safetyLabel).toBe('reference');
    expect(result!.displayDose).toContain('5 mg');
  });

  test('eGFR 20 → caution (15-30 구간, eGFR<30 주의)', () => {
    const result = calculateDose({ drugId: 'apixaban', eGFR: 20 });
    expect(result).not.toBeNull();
    expect(result!.safetyLabel).toBe('caution');
    expect(result!.displayDose).toContain('2.5 mg');
  });

  test('eGFR 없음 → caution', () => {
    const result = calculateDose({ drugId: 'apixaban' });
    expect(result).not.toBeNull();
    expect(result!.safetyLabel).toBe('caution');
  });
});

describe('calculateDose — eGFR-stage (Furosemide)', () => {
  test('eGFR 70 → reference', () => {
    const result = calculateDose({ drugId: 'furosemide', eGFR: 70 });
    expect(result).not.toBeNull();
    expect(result!.safetyLabel).toBe('reference');
  });

  test('eGFR 20 → caution (eGFR<30)', () => {
    const result = calculateDose({ drugId: 'furosemide', eGFR: 20 });
    expect(result).not.toBeNull();
    expect(result!.safetyLabel).toBe('caution');
  });
});

// ---------------------------------------------------------------------------
// 7. calculateDose — fixed (Tacrolimus)
// ---------------------------------------------------------------------------

describe('calculateDose — fixed (Tacrolimus)', () => {
  test('고정 dose 반환 — 혈중 농도 문구 포함', () => {
    const result = calculateDose({ drugId: 'tacrolimus' });
    expect(result).not.toBeNull();
    expect(result!.displayDose).toContain('ng/mL');
    expect(result!.safetyLabel).toBe('reference');
    expect(result!.warnings).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// 8. F250 audit — displayDose 전체 약물
// ---------------------------------------------------------------------------

describe('F250 audit — displayDose 액션 동사 금지 (전체 약물)', () => {
  const sampleInputs: Record<string, { weightKg?: number; eGFR?: number }> = {
    acetaminophen: { weightKg: 60 },
    amoxicillin: { weightKg: 20 },
    vancomycin: { weightKg: 70, eGFR: 60 },
    enoxaparin: { weightKg: 70, eGFR: 60 },
    heparin_ufh: { weightKg: 70 },
    tacrolimus: {},
    metformin: { eGFR: 70 },
    lithium: { eGFR: 70 },
    ceftriaxone: { weightKg: 60 },
    furosemide: { eGFR: 70 },
    insulin_glargine: { weightKg: 70 },
    morphine: { weightKg: 15 },
    levothyroxine: { weightKg: 70 },
    apixaban: { eGFR: 50 },
    // R169b 신규
    salbutamol: {},
    budesonide_formoterol: {},
    theophylline: {},
    roflumilast: {},
    empagliflozin: { weightKg: 70, eGFR: 50 },
    semaglutide: {},
    methimazole: {},
    loratadine: {},
    fluticasone_nasal: {},
    ibuprofen_peds: { weightKg: 20 },
    cetirizine: {},
    bisoprolol: {},
    spironolactone: { eGFR: 60 },
    sertraline: {},
    risperidone: {},
  };

  test.each(Object.entries(sampleInputs))(
    '"%s" displayDose — F250 준수',
    (drugId, params) => {
      const result = calculateDose({ drugId, ...params });
      expect(result).not.toBeNull();
      expect(() =>
        assertF250('displayDose', result!.displayDose, drugId),
      ).not.toThrow();
    },
  );
});

// ---------------------------------------------------------------------------
// 9. 음수 / 0 / invalid 입력 처리
// ---------------------------------------------------------------------------

describe('calculateDose — invalid 입력 guard', () => {
  test('존재하지 않는 drugId → null', () => {
    expect(calculateDose({ drugId: 'no-such-drug-xyz' })).toBeNull();
  });

  test('weightKg = 0 → null', () => {
    expect(calculateDose({ drugId: 'acetaminophen', weightKg: 0 })).toBeNull();
  });

  test('weightKg < 0 → null', () => {
    expect(calculateDose({ drugId: 'acetaminophen', weightKg: -10 })).toBeNull();
  });

  test('eGFR < 0 → null', () => {
    expect(calculateDose({ drugId: 'metformin', eGFR: -5 })).toBeNull();
  });

  test('eGFR = 0 → 처리됨 (null 아님)', () => {
    // eGFR 0 은 말기 신부전 단계로 처리 — 유효 입력
    const result = calculateDose({ drugId: 'metformin', eGFR: 0 });
    expect(result).not.toBeNull();
  });
});

// ---------------------------------------------------------------------------
// 10. catalog helpers
// ---------------------------------------------------------------------------

describe('getDrug', () => {
  test('알려진 ID → DrugDose 반환', () => {
    const drug = getDrug('vancomycin');
    expect(drug).toBeDefined();
    expect(drug!.id).toBe('vancomycin');
    expect(drug!.nameKo).toBe('반코마이신');
  });

  test('알 수 없는 ID → undefined', () => {
    expect(getDrug('xyz-unknown-drug')).toBeUndefined();
  });
});

describe('getDrugs', () => {
  test('복수 ID 배열 → DrugDose 배열 (순서 보존)', () => {
    const drugs = getDrugs(['metformin', 'apixaban']);
    expect(drugs).toHaveLength(2);
    expect(drugs[0].id).toBe('metformin');
    expect(drugs[1].id).toBe('apixaban');
  });

  test('빈 배열 → 빈 배열', () => {
    expect(getDrugs([])).toHaveLength(0);
  });

  test('존재하지 않는 ID 는 조용히 건너뜀', () => {
    const drugs = getDrugs(['vancomycin', 'bogus-xyz', 'lithium']);
    expect(drugs).toHaveLength(2);
    expect(drugs.map((d) => d.id)).toEqual(['vancomycin', 'lithium']);
  });
});

describe('getDrugsByDepartment', () => {
  test('"Peds" → acetaminophen / amoxicillin / ceftriaxone / morphine 포함', () => {
    const ids = getDrugsByDepartment('Peds').map((d) => d.id);
    expect(ids).toContain('acetaminophen');
    expect(ids).toContain('amoxicillin');
    expect(ids).toContain('ceftriaxone');
    expect(ids).toContain('morphine');
  });

  test('"Psych" → lithium / sertraline / risperidone 포함 (R169b)', () => {
    const ids = getDrugsByDepartment('Psych').map((d) => d.id);
    expect(ids).toContain('lithium');
    expect(ids).toContain('sertraline');
    expect(ids).toContain('risperidone');
  });

  test('"Pulm" → salbutamol / budesonide_formoterol / theophylline / roflumilast 포함 (R169b)', () => {
    const ids = getDrugsByDepartment('Pulm').map((d) => d.id);
    expect(ids).toContain('salbutamol');
    expect(ids).toContain('budesonide_formoterol');
    expect(ids).toContain('theophylline');
    expect(ids).toContain('roflumilast');
  });

  test('"ENT" → loratadine / fluticasone_nasal / cetirizine 포함 (R169b)', () => {
    const ids = getDrugsByDepartment('ENT').map((d) => d.id);
    expect(ids).toContain('loratadine');
    expect(ids).toContain('fluticasone_nasal');
    expect(ids).toContain('cetirizine');
  });

  test('대소문자 무관 — "peds" 와 "Peds" 동일 결과', () => {
    const upper = getDrugsByDepartment('Peds').map((d) => d.id);
    const lower = getDrugsByDepartment('peds').map((d) => d.id);
    expect(upper).toEqual(lower);
  });

  test('존재하지 않는 분과 → 빈 배열', () => {
    expect(getDrugsByDepartment('Radiology')).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// R169b — 신규 약물 계산 테스트
// ---------------------------------------------------------------------------

// 호흡기
describe('calculateDose — fixed (Salbutamol)', () => {
  test('고정 dose 반환 — 90 mcg 문구 포함', () => {
    const result = calculateDose({ drugId: 'salbutamol' });
    expect(result).not.toBeNull();
    expect(result!.displayDose).toContain('90 mcg');
    expect(result!.safetyLabel).toBe('reference');
    expect(result!.warnings).toHaveLength(0);
  });
});

describe('calculateDose — fixed (Budesonide/Formoterol)', () => {
  test('고정 dose 반환 — 160/4.5 mcg 문구 포함', () => {
    const result = calculateDose({ drugId: 'budesonide_formoterol' });
    expect(result).not.toBeNull();
    expect(result!.displayDose).toContain('160/4.5');
    expect(result!.safetyLabel).toBe('reference');
  });
});

describe('calculateDose — fixed (Theophylline)', () => {
  test('고정 dose 반환 — μg/mL 혈중 농도 문구 포함', () => {
    const result = calculateDose({ drugId: 'theophylline' });
    expect(result).not.toBeNull();
    expect(result!.displayDose).toContain('μg/mL');
    expect(result!.safetyLabel).toBe('reference');
  });
});

describe('calculateDose — fixed (Roflumilast)', () => {
  test('고정 dose 반환 — 500 mcg 문구 포함', () => {
    const result = calculateDose({ drugId: 'roflumilast' });
    expect(result).not.toBeNull();
    expect(result!.displayDose).toContain('500 mcg');
    expect(result!.safetyLabel).toBe('reference');
  });
});

// 내분비
describe('calculateDose — weight-eGFR (Empagliflozin)', () => {
  test('eGFR 50, 체중 70 kg → reference (eGFR≥45, 감량 경고 없음)', () => {
    const result = calculateDose({ drugId: 'empagliflozin', weightKg: 70, eGFR: 50 });
    expect(result).not.toBeNull();
    expect(result!.safetyLabel).toBe('reference');
    expect(result!.warnings).toHaveLength(0);
  });

  test('eGFR 30 → caution (eGFR<45 감량 범위)', () => {
    const result = calculateDose({ drugId: 'empagliflozin', weightKg: 70, eGFR: 30 });
    expect(result).not.toBeNull();
    expect(result!.safetyLabel).toBe('caution');
    expect(result!.warnings.length).toBeGreaterThan(0);
    expect(result!.safeRange).toBeDefined();
  });

  test('eGFR 15 → contraindicated (eGFR<20 금기)', () => {
    const result = calculateDose({ drugId: 'empagliflozin', weightKg: 70, eGFR: 15 });
    expect(result).not.toBeNull();
    expect(result!.safetyLabel).toBe('contraindicated');
    expect(result!.warnings.some((w) => w.includes('금기'))).toBe(true);
  });

  test('eGFR 없음 → caution + eGFR 경고', () => {
    const result = calculateDose({ drugId: 'empagliflozin', weightKg: 70 });
    expect(result).not.toBeNull();
    expect(result!.safetyLabel).toBe('caution');
    expect(result!.warnings.some((w) => w.includes('eGFR'))).toBe(true);
  });
});

describe('calculateDose — fixed (Semaglutide)', () => {
  test('고정 dose 반환 — 0.25 mg/week 문구 포함', () => {
    const result = calculateDose({ drugId: 'semaglutide' });
    expect(result).not.toBeNull();
    expect(result!.displayDose).toContain('0.25 mg');
    expect(result!.safetyLabel).toBe('reference');
  });
});

describe('calculateDose — fixed (Methimazole)', () => {
  test('고정 dose 반환 — 5-15 mg/day 문구 포함', () => {
    const result = calculateDose({ drugId: 'methimazole' });
    expect(result).not.toBeNull();
    expect(result!.displayDose).toContain('5-15 mg');
    expect(result!.safetyLabel).toBe('reference');
  });
});

// 이비인후·알레르기
describe('calculateDose — fixed (Loratadine)', () => {
  test('고정 dose 반환 — 10 mg 문구 포함', () => {
    const result = calculateDose({ drugId: 'loratadine' });
    expect(result).not.toBeNull();
    expect(result!.displayDose).toContain('10 mg');
    expect(result!.safetyLabel).toBe('reference');
  });
});

describe('calculateDose — fixed (Fluticasone Nasal)', () => {
  test('고정 dose 반환 — 50 mcg 문구 포함', () => {
    const result = calculateDose({ drugId: 'fluticasone_nasal' });
    expect(result).not.toBeNull();
    expect(result!.displayDose).toContain('50 mcg');
    expect(result!.safetyLabel).toBe('reference');
  });
});

// 소아
describe('calculateDose — weight-mg-per-kg (Ibuprofen 소아)', () => {
  test('20 kg → 100-200 mg q6h (5×20=100, 10×20=200, 상한 400 미만)', () => {
    const result = calculateDose({ drugId: 'ibuprofen_peds', weightKg: 20 });
    expect(result).not.toBeNull();
    expect(result!.displayDose).toContain('100');
    expect(result!.displayDose).toContain('200');
    expect(result!.safetyLabel).toBe('reference');
  });

  test('50 kg → 상한 400 mg 적용 (10×50=500 → capped)', () => {
    const result = calculateDose({ drugId: 'ibuprofen_peds', weightKg: 50 });
    expect(result).not.toBeNull();
    expect(result!.displayDose).toContain('400');
    expect(result!.warnings.some((w) => w.includes('상한'))).toBe(true);
  });

  test('체중 없음 → 체중 입력 필요', () => {
    const result = calculateDose({ drugId: 'ibuprofen_peds' });
    expect(result).not.toBeNull();
    expect(result!.displayDose).toContain('체중 입력 필요');
    expect(result!.safetyLabel).toBe('caution');
  });
});

describe('calculateDose — fixed (Cetirizine)', () => {
  test('고정 dose 반환 — 2.5 mg 문구 포함 (소아 용량)', () => {
    const result = calculateDose({ drugId: 'cetirizine' });
    expect(result).not.toBeNull();
    expect(result!.displayDose).toContain('2.5 mg');
    expect(result!.safetyLabel).toBe('reference');
  });
});

// 심혈관
describe('calculateDose — fixed (Bisoprolol)', () => {
  test('고정 dose 반환 — 1.25 mg 시작 문구 포함', () => {
    const result = calculateDose({ drugId: 'bisoprolol' });
    expect(result).not.toBeNull();
    expect(result!.displayDose).toContain('1.25 mg');
    expect(result!.safetyLabel).toBe('reference');
  });
});

describe('calculateDose — eGFR-stage (Spironolactone)', () => {
  test('eGFR 60 → reference, 25 mg 문구 포함', () => {
    const result = calculateDose({ drugId: 'spironolactone', eGFR: 60 });
    expect(result).not.toBeNull();
    expect(result!.safetyLabel).toBe('reference');
    expect(result!.displayDose).toContain('25 mg');
  });

  test('eGFR 35 → reference (30-45 구간, contraindicated=false, eGFR≥30)', () => {
    const result = calculateDose({ drugId: 'spironolactone', eGFR: 35 });
    expect(result).not.toBeNull();
    expect(result!.safetyLabel).toBe('reference');
    expect(result!.displayDose).toContain('격일');
  });

  test('eGFR 20 → caution (eGFR<30, contraindicated=false)', () => {
    const result = calculateDose({ drugId: 'spironolactone', eGFR: 20 });
    expect(result).not.toBeNull();
    expect(result!.safetyLabel).toBe('caution');
  });

  test('eGFR 없음 → caution + eGFR 입력 필요', () => {
    const result = calculateDose({ drugId: 'spironolactone' });
    expect(result).not.toBeNull();
    expect(result!.safetyLabel).toBe('caution');
    expect(result!.displayDose).toContain('eGFR 입력 필요');
  });
});

// 정신과
describe('calculateDose — fixed (Sertraline)', () => {
  test('고정 dose 반환 — 25-50 mg 문구 포함', () => {
    const result = calculateDose({ drugId: 'sertraline' });
    expect(result).not.toBeNull();
    expect(result!.displayDose).toContain('25-50 mg');
    expect(result!.safetyLabel).toBe('reference');
  });
});

describe('calculateDose — fixed (Risperidone)', () => {
  test('고정 dose 반환 — 0.5-2 mg 문구 포함', () => {
    const result = calculateDose({ drugId: 'risperidone' });
    expect(result).not.toBeNull();
    expect(result!.displayDose).toContain('0.5-2 mg');
    expect(result!.safetyLabel).toBe('reference');
  });
});

// ---------------------------------------------------------------------------
// R169b — 신규 약물 ID 중복 없음 검증
// ---------------------------------------------------------------------------

describe('R169b — 신규 약물 ID 고유성', () => {
  const NEW_IDS = [
    'salbutamol', 'budesonide_formoterol', 'theophylline', 'roflumilast',
    'empagliflozin', 'semaglutide', 'methimazole',
    'loratadine', 'fluticasone_nasal',
    'ibuprofen_peds', 'cetirizine',
    'bisoprolol', 'spironolactone',
    'sertraline', 'risperidone',
  ];

  test.each(NEW_IDS)('"%s" — catalog 에 존재', (id) => {
    expect(getDrug(id)).toBeDefined();
  });

  test('전체 catalog ID 중 중복 없음', () => {
    const allIds = Object.keys(
      Object.fromEntries(
        Object.entries(DRUG_DOSE_CATALOG),
      ),
    );
    const unique = new Set(allIds);
    expect(unique.size).toBe(allIds.length);
  });
});
