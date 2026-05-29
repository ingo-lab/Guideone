/**
 * DR06 — drugInteractions.ts 단위 테스트
 *
 * 검증 항목:
 *   1. DRUG_LIST ≥30개
 *   2. INTERACTIONS ≥40개
 *   3. 모든 interaction drugA/drugB ID 가 DRUG_LIST 에 존재
 *   4. findInteractions — 알려진 조합 정확히 반환
 *   5. findInteractions — 상호작용 없는 조합에서 [] 반환
 *   6. searchDrugs — 한국어/영어 이름 검색 동작
 *   7. F250 금지 단어 스캔 (descriptionKo, clinicalNote)
 *   8. 모든 severity 값 유효
 *   9. getDrugById — 존재/미존재 반환
 *  10. INTERACTIONS ID 중복 없음
 *  11. DRUG_LIST ID 중복 없음
 */

import {
  DRUG_LIST,
  INTERACTIONS,
  findInteractions,
  getDrugById,
  searchDrugs,
  type SeverityLevel,
  type MechanismType,
} from '../drugInteractions';

// ---------------------------------------------------------------------------
// F250 금지 단어
// ---------------------------------------------------------------------------

const F250_BANNED = [
  '처방',
  '투여',
  '권고',
  '시행',
  '진단',
  '중단',
  '복용하세요',
  '해야 합니다',
];

function assertNoF250(text: string, context: string): void {
  F250_BANNED.forEach((word) => {
    if (text.includes(word)) {
      throw new Error(
        `F250 violation in ${context}: contains banned word "${word}"\n  Value: "${text}"`,
      );
    }
  });
}

// ---------------------------------------------------------------------------
// 1. DRUG_LIST ≥30개
// ---------------------------------------------------------------------------

describe('DRUG_LIST — 전체 수량', () => {
  test('약물 목록이 30개 이상', () => {
    expect(DRUG_LIST.length).toBeGreaterThanOrEqual(30);
  });

  test('ID 중복 없음', () => {
    const ids = DRUG_LIST.map((d) => d.id);
    const unique = new Set(ids);
    expect(unique.size).toBe(ids.length);
  });
});

// ---------------------------------------------------------------------------
// 2. INTERACTIONS ≥40개
// ---------------------------------------------------------------------------

describe('INTERACTIONS — 전체 수량', () => {
  test('상호작용 목록이 40개 이상', () => {
    expect(INTERACTIONS.length).toBeGreaterThanOrEqual(40);
  });

  test('상호작용 ID 중복 없음', () => {
    const ids = INTERACTIONS.map((i) => i.id);
    const unique = new Set(ids);
    expect(unique.size).toBe(ids.length);
  });
});

// ---------------------------------------------------------------------------
// 3. 모든 interaction의 약물 ID가 DRUG_LIST에 존재
// ---------------------------------------------------------------------------

describe('INTERACTIONS — drugA/drugB 유효성', () => {
  const drugIds = new Set(DRUG_LIST.map((d) => d.id));

  INTERACTIONS.forEach((interaction) => {
    test(`"${interaction.id}" — drugA "${interaction.drugA}" 존재`, () => {
      expect(drugIds.has(interaction.drugA)).toBe(true);
    });

    test(`"${interaction.id}" — drugB "${interaction.drugB}" 존재`, () => {
      expect(drugIds.has(interaction.drugB)).toBe(true);
    });
  });
});

// ---------------------------------------------------------------------------
// 4. findInteractions — 알려진 조합 반환
// ---------------------------------------------------------------------------

describe('findInteractions — 알려진 조합', () => {
  test('와파린 + 이부프로펜 상호작용 반환', () => {
    const results = findInteractions(['warfarin', 'ibuprofen']);
    expect(results.length).toBeGreaterThanOrEqual(1);
    const found = results.find(
      (r) =>
        (r.drugA === 'warfarin' && r.drugB === 'ibuprofen') ||
        (r.drugA === 'ibuprofen' && r.drugB === 'warfarin'),
    );
    expect(found).toBeDefined();
  });

  test('리시노프릴 + 스피로노락톤 상호작용 반환 (고칼륨혈증)', () => {
    const results = findInteractions(['lisinopril', 'spironolactone']);
    expect(results.length).toBeGreaterThanOrEqual(1);
  });

  test('모르핀 + 디아제팜 상호작용 반환 (호흡 억제)', () => {
    const results = findInteractions(['morphine', 'diazepam']);
    expect(results.length).toBeGreaterThanOrEqual(1);
    expect(results[0].severity).toBe('severe');
  });

  test('리튬 + 이부프로펜 상호작용 반환', () => {
    const results = findInteractions(['lithium', 'ibuprofen']);
    expect(results.length).toBeGreaterThanOrEqual(1);
    expect(results[0].severity).toBe('severe');
  });

  test('3개 약물 선택 시 해당 약물 조합의 모든 상호작용 반환', () => {
    // warfarin + ibuprofen + aspirin: di-001, di-002 포함 예상
    const results = findInteractions(['warfarin', 'ibuprofen', 'aspirin']);
    expect(results.length).toBeGreaterThanOrEqual(2);
  });
});

// ---------------------------------------------------------------------------
// 5. findInteractions — 상호작용 없는 조합
// ---------------------------------------------------------------------------

describe('findInteractions — 상호작용 없는 조합', () => {
  test('아목시실린 + 세프트리악손 조합에서 [] 반환', () => {
    const results = findInteractions(['amoxicillin', 'ceftriaxone']);
    expect(results).toEqual([]);
  });

  test('1개 약물만 선택 시 [] 반환', () => {
    const results = findInteractions(['warfarin']);
    expect(results).toEqual([]);
  });

  test('빈 배열 입력 시 [] 반환', () => {
    const results = findInteractions([]);
    expect(results).toEqual([]);
  });

  test('존재하지 않는 drug ID 입력 시 [] 반환', () => {
    const results = findInteractions(['unknown-drug-xyz', 'another-unknown']);
    expect(results).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// 6. searchDrugs — 한국어/영어 검색
// ---------------------------------------------------------------------------

describe('searchDrugs', () => {
  test('한국어 이름으로 검색 — 와파린', () => {
    const results = searchDrugs('와파린');
    expect(results.length).toBeGreaterThanOrEqual(1);
    expect(results[0].id).toBe('warfarin');
  });

  test('영어 이름으로 검색 — Warfarin', () => {
    const results = searchDrugs('Warfarin');
    expect(results.length).toBeGreaterThanOrEqual(1);
    expect(results.some((d) => d.id === 'warfarin')).toBe(true);
  });

  test('영어 이름 소문자로 검색 — warfarin', () => {
    const results = searchDrugs('warfarin');
    expect(results.some((d) => d.id === 'warfarin')).toBe(true);
  });

  test('한국어 분류명으로 검색 — 항응고제', () => {
    const results = searchDrugs('항응고제');
    expect(results.length).toBeGreaterThanOrEqual(2);
  });

  test('영어 분류명으로 검색 — NSAIDs', () => {
    const results = searchDrugs('NSAIDs');
    expect(results.length).toBeGreaterThanOrEqual(1);
  });

  test('빈 쿼리 입력 시 전체 목록 반환', () => {
    const results = searchDrugs('');
    expect(results.length).toBe(DRUG_LIST.length);
  });

  test('공백만 입력 시 전체 목록 반환', () => {
    const results = searchDrugs('   ');
    expect(results.length).toBe(DRUG_LIST.length);
  });

  test('존재하지 않는 약물 검색 시 빈 배열', () => {
    const results = searchDrugs('xyznonexistentdrugname999');
    expect(results).toEqual([]);
  });

  test('리튬 검색 — 정신과 분류', () => {
    const results = searchDrugs('리튬');
    expect(results.length).toBeGreaterThanOrEqual(1);
    expect(results[0].id).toBe('lithium');
  });
});

// ---------------------------------------------------------------------------
// 7. F250 금지 단어 스캔
// ---------------------------------------------------------------------------

describe('F250 — 금지 단어 검증', () => {
  INTERACTIONS.forEach((interaction) => {
    test(`"${interaction.id}" — descriptionKo F250 준수`, () => {
      expect(() => {
        assertNoF250(
          interaction.descriptionKo,
          `${interaction.id}.descriptionKo`,
        );
      }).not.toThrow();
    });

    test(`"${interaction.id}" — clinicalNote F250 준수`, () => {
      expect(() => {
        assertNoF250(interaction.clinicalNote, `${interaction.id}.clinicalNote`);
      }).not.toThrow();
    });
  });
});

// ---------------------------------------------------------------------------
// 8. 모든 severity 값 유효
// ---------------------------------------------------------------------------

describe('severity 필드 유효성', () => {
  const validSeverities: SeverityLevel[] = ['severe', 'moderate', 'mild'];

  INTERACTIONS.forEach((interaction) => {
    test(`"${interaction.id}" — severity 유효`, () => {
      expect(validSeverities).toContain(interaction.severity);
    });
  });
});

// ---------------------------------------------------------------------------
// 9. 모든 mechanism 값 유효
// ---------------------------------------------------------------------------

describe('mechanism 필드 유효성', () => {
  const validMechanisms: MechanismType[] = [
    'pharmacokinetic',
    'pharmacodynamic',
    'additive',
    'antagonistic',
  ];

  INTERACTIONS.forEach((interaction) => {
    test(`"${interaction.id}" — mechanism 유효`, () => {
      expect(validMechanisms).toContain(interaction.mechanism);
    });
  });
});

// ---------------------------------------------------------------------------
// 10. getDrugById
// ---------------------------------------------------------------------------

describe('getDrugById', () => {
  test('존재하는 ID — warfarin 반환', () => {
    const drug = getDrugById('warfarin');
    expect(drug).toBeDefined();
    expect(drug?.id).toBe('warfarin');
    expect(drug?.nameKo).toBe('와파린');
  });

  test('존재하는 ID — lithium 반환', () => {
    const drug = getDrugById('lithium');
    expect(drug).toBeDefined();
    expect(drug?.nameEn).toBe('Lithium');
  });

  test('존재하지 않는 ID — undefined 반환', () => {
    const drug = getDrugById('non_existent_drug_xyz');
    expect(drug).toBeUndefined();
  });

  test('빈 문자열 ID — undefined 반환', () => {
    const drug = getDrugById('');
    expect(drug).toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// 11. referenceKo 비어있지 않음
// ---------------------------------------------------------------------------

describe('referenceKo 비어있지 않음', () => {
  INTERACTIONS.forEach((interaction) => {
    test(`"${interaction.id}" — referenceKo 비어있지 않음`, () => {
      expect(interaction.referenceKo.trim().length).toBeGreaterThan(0);
    });
  });
});

// ---------------------------------------------------------------------------
// 12. 각 약물 필드 비어있지 않음
// ---------------------------------------------------------------------------

describe('DRUG_LIST — 필수 필드 비어있지 않음', () => {
  DRUG_LIST.forEach((drug) => {
    test(`"${drug.id}" — 모든 필수 필드 존재`, () => {
      expect(drug.id.trim().length).toBeGreaterThan(0);
      expect(drug.nameKo.trim().length).toBeGreaterThan(0);
      expect(drug.nameEn.trim().length).toBeGreaterThan(0);
      expect(drug.classKo.trim().length).toBeGreaterThan(0);
      expect(drug.classEn.trim().length).toBeGreaterThan(0);
    });
  });
});
