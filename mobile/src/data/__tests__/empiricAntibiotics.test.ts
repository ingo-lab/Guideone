/**
 * Round 196 — empiricAntibiotics.ts 단위 테스트
 *
 * 검증 항목:
 *   1. 7개 카테고리 모두 존재
 *   2. 총 감염 부위 ≥20개
 *   3. 각 항목에 ≥1개 firstLine regimen
 *   4. F250 금지 단어 (처방/투여/권고/시행/처치) 스캔
 *   5. severity 값 유효성 ('mild' | 'moderate' | 'severe')
 *   6. 약물명 비어있지 않음
 *   7. sourceReference 비어있지 않음
 *   8. ID 중복 없음
 *   9. Lookup helpers 동작 확인
 *  10. regimen ID 전체 중복 없음
 */

import {
  EMPIRIC_ANTIBIOTICS,
  INFECTION_CATEGORY_ORDER,
  getGuidesByCategory,
  getGuideById,
  getGuidesBySeverity,
  type InfectionCategory,
  type InfectionSeverity,
} from '../empiricAntibiotics';

// ---------------------------------------------------------------------------
// F250 금지 단어
// ---------------------------------------------------------------------------

const F250_BANNED = ['처방', '투여', '권고', '시행', '처치'];

function checkF250(text: string, context: string): void {
  F250_BANNED.forEach((word) => {
    if (text.includes(word)) {
      throw new Error(
        `F250 violation in ${context}: contains banned word "${word}"\n  Value: "${text}"`,
      );
    }
  });
}

// ---------------------------------------------------------------------------
// 1. 총 감염 부위 ≥20개
// ---------------------------------------------------------------------------

describe('EMPIRIC_ANTIBIOTICS — 전체 수량', () => {
  test('총 감염 부위 수가 20개 이상', () => {
    expect(EMPIRIC_ANTIBIOTICS.length).toBeGreaterThanOrEqual(20);
  });

  test('ID 중복 없음', () => {
    const ids = EMPIRIC_ANTIBIOTICS.map((g) => g.id);
    const unique = new Set(ids);
    expect(unique.size).toBe(ids.length);
  });
});

// ---------------------------------------------------------------------------
// 2. 7개 카테고리 모두 존재
// ---------------------------------------------------------------------------

describe('카테고리 완전성', () => {
  const expectedCategories: InfectionCategory[] = [
    'respiratory',
    'urinary',
    'abdominal',
    'skin',
    'cns',
    'bloodstream',
    'bone',
  ];

  test.each(expectedCategories)('"%s" 카테고리 항목 존재', (category) => {
    const guides = EMPIRIC_ANTIBIOTICS.filter((g) => g.category === category);
    expect(guides.length).toBeGreaterThanOrEqual(1);
  });

  test('INFECTION_CATEGORY_ORDER에 7개 카테고리 포함', () => {
    expect(INFECTION_CATEGORY_ORDER.length).toBe(7);
    expectedCategories.forEach((c) => {
      expect(INFECTION_CATEGORY_ORDER).toContain(c);
    });
  });
});

// ---------------------------------------------------------------------------
// 3. 각 항목에 ≥1개 firstLine regimen
// ---------------------------------------------------------------------------

describe('firstLine 최소 1개 regimen', () => {
  EMPIRIC_ANTIBIOTICS.forEach((guide) => {
    test(`"${guide.id}" — firstLine ≥1개`, () => {
      expect(guide.firstLine.length).toBeGreaterThanOrEqual(1);
    });
  });
});

// ---------------------------------------------------------------------------
// 4. F250 금지 단어 스캔
// ---------------------------------------------------------------------------

describe('F250 — 금지 단어 검증 (처방/투여/권고/시행/처치)', () => {
  EMPIRIC_ANTIBIOTICS.forEach((guide) => {
    test(`"${guide.id}" — F250 금지 단어 없음`, () => {
      expect(() => {
        checkF250(guide.siteKo, `${guide.id}.siteKo`);
        checkF250(guide.notes, `${guide.id}.notes`);
        guide.firstLine.forEach((r, i) => {
          checkF250(r.notes, `${guide.id}.firstLine[${i}].notes`);
          checkF250(r.doseReference, `${guide.id}.firstLine[${i}].doseReference`);
          checkF250(r.durationReference, `${guide.id}.firstLine[${i}].durationReference`);
        });
        guide.alternative.forEach((r, i) => {
          checkF250(r.notes, `${guide.id}.alternative[${i}].notes`);
          checkF250(r.doseReference, `${guide.id}.alternative[${i}].doseReference`);
          checkF250(r.durationReference, `${guide.id}.alternative[${i}].durationReference`);
        });
      }).not.toThrow();
    });
  });
});

// ---------------------------------------------------------------------------
// 5. severity 값 유효성
// ---------------------------------------------------------------------------

describe('severity 필드 유효성', () => {
  const validSeverities: InfectionSeverity[] = ['mild', 'moderate', 'severe'];

  EMPIRIC_ANTIBIOTICS.forEach((guide) => {
    test(`"${guide.id}" — severity 유효`, () => {
      expect(validSeverities).toContain(guide.severity);
    });
  });
});

// ---------------------------------------------------------------------------
// 6. 약물명 비어있지 않음
// ---------------------------------------------------------------------------

describe('약물명 비어있지 않음', () => {
  EMPIRIC_ANTIBIOTICS.forEach((guide) => {
    test(`"${guide.id}" — firstLine 약물명 비어있지 않음`, () => {
      guide.firstLine.forEach((r) => {
        expect(r.drugNameKo.trim().length).toBeGreaterThan(0);
        expect(r.drugNameEn.trim().length).toBeGreaterThan(0);
      });
    });
  });
});

// ---------------------------------------------------------------------------
// 7. sourceReference 비어있지 않음
// ---------------------------------------------------------------------------

describe('sourceReference 비어있지 않음', () => {
  EMPIRIC_ANTIBIOTICS.forEach((guide) => {
    test(`"${guide.id}" — sourceReference 비어있지 않음`, () => {
      expect(guide.sourceReference.trim().length).toBeGreaterThan(0);
    });
  });
});

// ---------------------------------------------------------------------------
// 8. relatedDrugIds — drugDoseCatalog에 존재하는 ID 참조
// ---------------------------------------------------------------------------

describe('relatedDrugIds — 유효한 ID 참조', () => {
  const KNOWN_DRUG_IDS = [
    'acetaminophen', 'amoxicillin', 'vancomycin', 'enoxaparin', 'heparin_ufh',
    'tacrolimus', 'metformin', 'lithium', 'ceftriaxone', 'furosemide',
    'insulin_glargine', 'morphine', 'levothyroxine', 'apixaban', 'salbutamol',
  ];

  EMPIRIC_ANTIBIOTICS.forEach((guide) => {
    if (guide.relatedDrugIds.length > 0) {
      test(`"${guide.id}" — relatedDrugIds는 알려진 catalog ID 참조`, () => {
        guide.relatedDrugIds.forEach((id) => {
          expect(KNOWN_DRUG_IDS).toContain(id);
        });
      });
    }
  });
});

// ---------------------------------------------------------------------------
// 9. Lookup helpers 동작 확인
// ---------------------------------------------------------------------------

describe('Lookup helpers', () => {
  test('getGuidesByCategory — respiratory 결과 반환', () => {
    const result = getGuidesByCategory('respiratory');
    expect(result.length).toBeGreaterThan(0);
    result.forEach((g) => expect(g.category).toBe('respiratory'));
  });

  test('getGuideById — 존재하는 ID 반환', () => {
    const first = EMPIRIC_ANTIBIOTICS[0];
    const result = getGuideById(first.id);
    expect(result).not.toBeUndefined();
    expect(result?.id).toBe(first.id);
  });

  test('getGuideById — 존재하지 않는 ID는 undefined 반환', () => {
    const result = getGuideById('non_existent_id_xyz');
    expect(result).toBeUndefined();
  });

  test('getGuidesBySeverity — severe 항목 반환', () => {
    const result = getGuidesBySeverity('severe');
    expect(result.length).toBeGreaterThan(0);
    result.forEach((g) => expect(g.severity).toBe('severe'));
  });
});

// ---------------------------------------------------------------------------
// 10. regimen ID 전체 중복 없음
// ---------------------------------------------------------------------------

describe('regimen ID 전체 중복 없음', () => {
  test('모든 firstLine + alternative regimen ID 중복 없음', () => {
    const allIds: string[] = [];
    EMPIRIC_ANTIBIOTICS.forEach((g) => {
      g.firstLine.forEach((r) => allIds.push(r.id));
      g.alternative.forEach((r) => allIds.push(r.id));
    });
    const unique = new Set(allIds);
    expect(unique.size).toBe(allIds.length);
  });
});
