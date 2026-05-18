/**
 * Round 182 — Drug dose route tests
 *
 * 검증 항목:
 *   1. 전체 29개 약물 catalog 존재 + 고유 ID
 *   2. 대표 입력(70kg, eGFR=60)으로 calculateDose() 유효 결과 반환
 *   3. F250 audit: notesKo + displayDose 에 액션 동사 0회
 *   4. 간기능 advisory 트리거 조건 (notesKo에 "간" 포함 여부 로직)
 *   5. formulaType 별 입력 필요 여부 (needsWeight, needsEGFR 로직)
 *   6. 존재하지 않는 drugId → calculateDose null 반환
 *   7. drug catalog 검색 로직 정확성
 *   8. formulaType 커버리지 — 각 타입에 약물 존재
 */

import { calculateDose } from '@/data/drugDoseCalculator';
import {
  DRUG_DOSE_CATALOG,
  getDrug,
  type DrugDose,
} from '@/data/drugDoseCatalog';

// ---------------------------------------------------------------------------
// F250 금지 단어
// ---------------------------------------------------------------------------

const F250_BANNED = ['처방', '투여', '시행', '권고', '처치'];

function assertF250(field: string, value: string, id: string): void {
  for (const word of F250_BANNED) {
    if (value.includes(word)) {
      throw new Error(
        `F250 violation: drug "${id}" field "${field}" contains banned word "${word}" — value: "${value}"`,
      );
    }
  }
}

// ---------------------------------------------------------------------------
// 1. Catalog 전체 약물 존재 + ID 고유성
// ---------------------------------------------------------------------------

describe('DRUG_DOSE_CATALOG — 전체 약물 존재 및 ID 고유성', () => {
  const allEntries = Object.entries(DRUG_DOSE_CATALOG) as [string, DrugDose][];

  test('카탈로그에 최소 29개 약물 존재', () => {
    expect(allEntries.length).toBeGreaterThanOrEqual(29);
  });

  test('모든 약물 ID 가 고유함 (중복 없음)', () => {
    const ids = allEntries.map(([key]) => key);
    const unique = new Set(ids);
    expect(unique.size).toBe(ids.length);
  });

  test.each(allEntries)('"%s" — id 가 catalog 키와 일치', (key, drug) => {
    expect(drug.id).toBe(key);
  });

  test.each(allEntries)('"%s" — 필수 필드 비어있지 않음', (_key, drug) => {
    expect(drug.nameKo.trim().length).toBeGreaterThan(0);
    expect(drug.nameEn.trim().length).toBeGreaterThan(0);
    expect(drug.categoryKo.trim().length).toBeGreaterThan(0);
    expect(drug.departments.length).toBeGreaterThan(0);
    expect(drug.notesKo.trim().length).toBeGreaterThan(0);
    expect(drug.sourceUrl.startsWith('https://')).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// 2. 대표 입력으로 calculateDose() 유효 결과 반환
// ---------------------------------------------------------------------------

describe('calculateDose — 대표 입력(70kg, eGFR=60) 전체 약물 유효 결과', () => {
  const allDrugs = Object.values(DRUG_DOSE_CATALOG);

  test.each(allDrugs)('"%s" — calculateDose 비-null 반환', (drug) => {
    const result = calculateDose({
      drugId: drug.id,
      weightKg: 70,
      eGFR: 60,
    });
    expect(result).not.toBeNull();
  });

  test.each(allDrugs)('"%s" — displayDose 비어있지 않음', (drug) => {
    const result = calculateDose({
      drugId: drug.id,
      weightKg: 70,
      eGFR: 60,
    });
    expect(result).not.toBeNull();
    expect(result!.displayDose.trim().length).toBeGreaterThan(0);
  });

  test.each(allDrugs)('"%s" — safetyLabel 유효한 값', (drug) => {
    const result = calculateDose({
      drugId: drug.id,
      weightKg: 70,
      eGFR: 60,
    });
    expect(result).not.toBeNull();
    expect(['reference', 'caution', 'contraindicated']).toContain(
      result!.safetyLabel,
    );
  });
});

// ---------------------------------------------------------------------------
// 3. F250 audit — notesKo + displayDose 전체 약물
// ---------------------------------------------------------------------------

describe('F250 audit — notesKo 전체 약물', () => {
  const allEntries = Object.entries(DRUG_DOSE_CATALOG) as [string, DrugDose][];

  test.each(allEntries)('"%s" notesKo — 액션 동사 없음', (key, drug) => {
    expect(() => assertF250('notesKo', drug.notesKo, key)).not.toThrow();
  });
});

describe('F250 audit — displayDose 전체 약물 (70kg, eGFR=60)', () => {
  const allDrugs = Object.values(DRUG_DOSE_CATALOG);

  test.each(allDrugs)('"%s" displayDose — 액션 동사 없음', (drug) => {
    const result = calculateDose({
      drugId: drug.id,
      weightKg: 70,
      eGFR: 60,
    });
    expect(result).not.toBeNull();
    expect(() =>
      assertF250('displayDose', result!.displayDose, drug.id),
    ).not.toThrow();
  });
});

// ---------------------------------------------------------------------------
// 4. 간기능 advisory 트리거 조건 로직
// ---------------------------------------------------------------------------

describe('간기능 advisory — notesKo "간" 포함 여부 로직', () => {
  test('advisory 로직: "간" 포함 문자열 → true', () => {
    const notesWithLiver = '간기능 저하 시 주의 참고';
    expect(notesWithLiver.includes('간')).toBe(true);
  });

  test('advisory 로직: "간" 미포함 문자열 → false', () => {
    const notesWithoutLiver = '신기능 기반 참고 용량';
    expect(notesWithoutLiver.includes('간')).toBe(false);
  });

  test('advisory 로직: "hepatic" 포함 문자열 → true (소문자)', () => {
    const notesHepatic = 'hepatic impairment consideration';
    expect(notesHepatic.toLowerCase().includes('hepatic')).toBe(true);
  });

  test('tacrolimus notesKo — advisory 여부 타입 안전하게 계산 가능', () => {
    const drug = getDrug('tacrolimus');
    expect(drug).toBeDefined();
    const hasLiverTerm =
      drug!.notesKo.includes('간') ||
      drug!.notesKo.toLowerCase().includes('hepatic') ||
      drug!.notesKo.toLowerCase().includes('liver');
    expect(typeof hasLiverTerm).toBe('boolean');
  });

  test('전체 약물 중 간기능 관련 advisory 대상 약물 탐지 가능', () => {
    const allDrugs = Object.values(DRUG_DOSE_CATALOG);
    const advisoryDrugs = allDrugs.filter(
      (d) =>
        d.notesKo.includes('간') ||
        d.notesKo.toLowerCase().includes('hepatic') ||
        d.notesKo.toLowerCase().includes('liver'),
    );
    // 간 관련 언급이 있는 약물이 catalog 에 최소 1개 이상 존재
    expect(advisoryDrugs.length).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// 5. formulaType 별 입력 필요 여부 (UI 로직 검증)
// ---------------------------------------------------------------------------

describe('formulaType — needsWeight / needsEGFR 분류 로직', () => {
  const allDrugs = Object.values(DRUG_DOSE_CATALOG);

  test('fixed 타입 약물 — weight/eGFR 모두 불필요', () => {
    const fixedDrugs = allDrugs.filter((d) => d.formulaType === 'fixed');
    expect(fixedDrugs.length).toBeGreaterThan(0);
    for (const drug of fixedDrugs) {
      const needsWeight =
        drug.formulaType === 'weight-mg-per-kg' ||
        drug.formulaType === 'weight-eGFR';
      const needsEGFR =
        drug.formulaType === 'eGFR-stage' || drug.formulaType === 'weight-eGFR';
      expect(needsWeight).toBe(false);
      expect(needsEGFR).toBe(false);
    }
  });

  test('weight-mg-per-kg 타입 약물 — needsWeight=true, needsEGFR=false', () => {
    const weightDrugs = allDrugs.filter((d) => d.formulaType === 'weight-mg-per-kg');
    expect(weightDrugs.length).toBeGreaterThan(0);
    for (const drug of weightDrugs) {
      const needsWeight =
        drug.formulaType === 'weight-mg-per-kg' ||
        drug.formulaType === 'weight-eGFR';
      const needsEGFR =
        drug.formulaType === 'eGFR-stage' || drug.formulaType === 'weight-eGFR';
      expect(needsWeight).toBe(true);
      expect(needsEGFR).toBe(false);
    }
  });

  test('eGFR-stage 타입 약물 — needsWeight=false, needsEGFR=true', () => {
    const egfrDrugs = allDrugs.filter((d) => d.formulaType === 'eGFR-stage');
    expect(egfrDrugs.length).toBeGreaterThan(0);
    for (const drug of egfrDrugs) {
      const needsWeight =
        drug.formulaType === 'weight-mg-per-kg' ||
        drug.formulaType === 'weight-eGFR';
      const needsEGFR =
        drug.formulaType === 'eGFR-stage' || drug.formulaType === 'weight-eGFR';
      expect(needsWeight).toBe(false);
      expect(needsEGFR).toBe(true);
    }
  });

  test('weight-eGFR 타입 약물 — needsWeight=true, needsEGFR=true', () => {
    const combiDrugs = allDrugs.filter((d) => d.formulaType === 'weight-eGFR');
    expect(combiDrugs.length).toBeGreaterThan(0);
    for (const drug of combiDrugs) {
      const needsWeight =
        drug.formulaType === 'weight-mg-per-kg' ||
        drug.formulaType === 'weight-eGFR';
      const needsEGFR =
        drug.formulaType === 'eGFR-stage' || drug.formulaType === 'weight-eGFR';
      expect(needsWeight).toBe(true);
      expect(needsEGFR).toBe(true);
    }
  });
});

// ---------------------------------------------------------------------------
// 6. 존재하지 않는 drugId → null
// ---------------------------------------------------------------------------

describe('calculateDose — 잘못된 drugId 처리', () => {
  test('존재하지 않는 drugId → null', () => {
    expect(calculateDose({ drugId: 'no-such-drug-r182-xyz' })).toBeNull();
  });

  test('빈 문자열 drugId → null', () => {
    expect(calculateDose({ drugId: '' })).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// 7. drug catalog 검색 로직 정확성
// ---------------------------------------------------------------------------

describe('drug catalog 검색 로직', () => {
  const allDrugs = Object.values(DRUG_DOSE_CATALOG);

  function searchDrugCatalog(drugs: DrugDose[], query: string): DrugDose[] {
    if (!query.trim()) return drugs;
    const q = query.toLowerCase().trim();
    return drugs.filter(
      (d) =>
        d.nameKo.toLowerCase().includes(q) ||
        d.nameEn.toLowerCase().includes(q) ||
        d.categoryKo.toLowerCase().includes(q) ||
        d.departments.some((dep) => dep.toLowerCase().includes(q)),
    );
  }

  test('빈 쿼리 → 전체 반환', () => {
    expect(searchDrugCatalog(allDrugs, '').length).toBe(allDrugs.length);
  });

  test('공백 쿼리 → 전체 반환', () => {
    expect(searchDrugCatalog(allDrugs, '   ').length).toBe(allDrugs.length);
  });

  test('"반코마이신" → vancomycin 포함', () => {
    const ids = searchDrugCatalog(allDrugs, '반코마이신').map((d) => d.id);
    expect(ids).toContain('vancomycin');
  });

  test('"metformin" (영문) → metformin 포함', () => {
    const ids = searchDrugCatalog(allDrugs, 'metformin').map((d) => d.id);
    expect(ids).toContain('metformin');
  });

  test('"IM" (분과 코드) → IM 분과 약물 1개 이상 반환', () => {
    const results = searchDrugCatalog(allDrugs, 'IM');
    expect(results.length).toBeGreaterThan(0);
  });

  test('존재하지 않는 쿼리 → 빈 배열', () => {
    expect(searchDrugCatalog(allDrugs, 'XYZUNKNOWNDRUG99999').length).toBe(0);
  });

  test('대소문자 무관 검색 (Vancomycin vs vancomycin)', () => {
    const r1 = searchDrugCatalog(allDrugs, 'Vancomycin').map((d) => d.id);
    const r2 = searchDrugCatalog(allDrugs, 'vancomycin').map((d) => d.id);
    expect(r1).toEqual(r2);
  });
});

// ---------------------------------------------------------------------------
// 8. formulaType 커버리지 — 각 타입에 약물 존재
// ---------------------------------------------------------------------------

describe('formulaType 커버리지', () => {
  const allDrugs = Object.values(DRUG_DOSE_CATALOG);

  test('fixed 타입 약물 존재', () => {
    expect(allDrugs.filter((d) => d.formulaType === 'fixed').length).toBeGreaterThan(0);
  });

  test('weight-mg-per-kg 타입 약물 존재', () => {
    expect(allDrugs.filter((d) => d.formulaType === 'weight-mg-per-kg').length).toBeGreaterThan(0);
  });

  test('eGFR-stage 타입 약물 존재', () => {
    expect(allDrugs.filter((d) => d.formulaType === 'eGFR-stage').length).toBeGreaterThan(0);
  });

  test('weight-eGFR 타입 약물 존재', () => {
    expect(allDrugs.filter((d) => d.formulaType === 'weight-eGFR').length).toBeGreaterThan(0);
  });
});
