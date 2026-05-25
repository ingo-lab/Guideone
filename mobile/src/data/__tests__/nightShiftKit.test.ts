/**
 * Round 192 — nightShiftKit.ts 단위 테스트
 *
 * 검증 항목:
 *   1. 9개 분과 각 5개 프로토콜 = 45개 총 항목
 *   2. F250 금지 단어 체크 (처방, 투여, 권고, 시행, 처치) in checklist 항목
 *   3. relatedScoreIds — CLINICAL_SCORES 에 존재하는 ID 만
 *   4. relatedDrugIds  — DRUG_DOSE_CATALOG 에 존재하는 ID 만
 *   5. 모든 프로토콜에 urgency 필드 존재
 *   6. 체크리스트 빈 배열 없음 (최소 5개)
 *   7. Lookup helpers 동작 확인
 */

import {
  NIGHT_SHIFT_PROTOCOLS,
  NIGHT_SHIFT_SPECIALTIES,
  SPECIALTY_ORDER,
  getProtocolsBySpecialty,
  getProtocolById,
  getProtocolsByUrgency,
  type NightShiftSpecialty,
  type ProtocolUrgency,
} from '../nightShiftKit';
import { CLINICAL_SCORES } from '../clinicalScores';
import { DRUG_DOSE_CATALOG } from '../drugDoseCatalog';

// ---------------------------------------------------------------------------
// F250 금지 단어 목록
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
// 1. 전체 프로토콜 수 = 45
// ---------------------------------------------------------------------------

describe('NIGHT_SHIFT_PROTOCOLS — 전체 수량', () => {
  test('총 프로토콜 수가 45개', () => {
    expect(NIGHT_SHIFT_PROTOCOLS.length).toBe(45);
  });

  test('ID 중복 없음', () => {
    const ids = NIGHT_SHIFT_PROTOCOLS.map((p) => p.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
  });
});

// ---------------------------------------------------------------------------
// 2. 분과별 정확히 5개
// ---------------------------------------------------------------------------

describe('분과별 프로토콜 수 = 5', () => {
  const specialties: NightShiftSpecialty[] = [
    'im', 'sx', 'peds', 'obgyn', 'em', 'psych', 'neuro', 'ortho', 'anes',
  ];

  test.each(specialties)('"%s" 분과 — 5개 프로토콜', (specialty) => {
    const protocols = NIGHT_SHIFT_PROTOCOLS.filter((p) => p.specialty === specialty);
    expect(protocols.length).toBe(5);
  });
});

// ---------------------------------------------------------------------------
// 3. F250 금지 단어 — checklist 항목
// ---------------------------------------------------------------------------

describe('F250 — 금지 단어 검증 (처방/투여/권고/시행/처치)', () => {
  NIGHT_SHIFT_PROTOCOLS.forEach((protocol) => {
    test(`"${protocol.id}" — checklist 에 F250 금지 단어 없음`, () => {
      protocol.checklist.forEach((item, idx) => {
        checkF250(item, `protocol "${protocol.id}" checklist[${idx}]`);
      });
    });

    test(`"${protocol.id}" — tips 에 F250 금지 단어 없음`, () => {
      protocol.tips.forEach((tip, idx) => {
        checkF250(tip, `protocol "${protocol.id}" tips[${idx}]`);
      });
    });

    test(`"${protocol.id}" — when 필드에 F250 금지 단어 없음`, () => {
      checkF250(protocol.when, `protocol "${protocol.id}" when`);
    });
  });
});

// ---------------------------------------------------------------------------
// 4. relatedScoreIds — CLINICAL_SCORES 에 존재
// ---------------------------------------------------------------------------

describe('relatedScoreIds — 유효한 ClinicalScoreId 참조', () => {
  const validScoreIds = new Set(Object.keys(CLINICAL_SCORES));

  NIGHT_SHIFT_PROTOCOLS.forEach((protocol) => {
    if (protocol.relatedScoreIds.length > 0) {
      test(`"${protocol.id}" — 모든 relatedScoreIds 가 CLINICAL_SCORES 에 존재`, () => {
        protocol.relatedScoreIds.forEach((scoreId) => {
          expect(validScoreIds.has(scoreId)).toBe(true);
        });
      });
    }
  });

  test('relatedScoreIds 참조 유효성 — 전체 sweep', () => {
    const violations: string[] = [];
    NIGHT_SHIFT_PROTOCOLS.forEach((protocol) => {
      protocol.relatedScoreIds.forEach((scoreId) => {
        if (!validScoreIds.has(scoreId)) {
          violations.push(`${protocol.id}: scoreId "${scoreId}" 없음`);
        }
      });
    });
    expect(violations).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// 5. relatedDrugIds — DRUG_DOSE_CATALOG 에 존재
// ---------------------------------------------------------------------------

describe('relatedDrugIds — 유효한 DrugDose id 참조', () => {
  const validDrugIds = new Set(Object.keys(DRUG_DOSE_CATALOG));

  NIGHT_SHIFT_PROTOCOLS.forEach((protocol) => {
    if (protocol.relatedDrugIds.length > 0) {
      test(`"${protocol.id}" — 모든 relatedDrugIds 가 DRUG_DOSE_CATALOG 에 존재`, () => {
        protocol.relatedDrugIds.forEach((drugId) => {
          expect(validDrugIds.has(drugId)).toBe(true);
        });
      });
    }
  });

  test('relatedDrugIds 참조 유효성 — 전체 sweep', () => {
    const violations: string[] = [];
    NIGHT_SHIFT_PROTOCOLS.forEach((protocol) => {
      protocol.relatedDrugIds.forEach((drugId) => {
        if (!validDrugIds.has(drugId)) {
          violations.push(`${protocol.id}: drugId "${drugId}" 없음`);
        }
      });
    });
    expect(violations).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// 6. urgency 필드 유효성
// ---------------------------------------------------------------------------

describe('urgency — 유효한 값', () => {
  const VALID_URGENCY: Set<ProtocolUrgency> = new Set(['critical', 'high', 'moderate']);

  NIGHT_SHIFT_PROTOCOLS.forEach((protocol) => {
    test(`"${protocol.id}" — urgency 가 valid enum 값`, () => {
      expect(VALID_URGENCY.has(protocol.urgency)).toBe(true);
    });
  });
});

// ---------------------------------------------------------------------------
// 7. 빈 체크리스트 없음 (최소 5개 항목)
// ---------------------------------------------------------------------------

describe('checklist — 최소 5개 항목', () => {
  NIGHT_SHIFT_PROTOCOLS.forEach((protocol) => {
    test(`"${protocol.id}" — checklist 길이 >= 5`, () => {
      expect(protocol.checklist.length).toBeGreaterThanOrEqual(5);
    });

    test(`"${protocol.id}" — checklist 항목이 비어있지 않음`, () => {
      protocol.checklist.forEach((item) => {
        expect(item.trim().length).toBeGreaterThan(0);
      });
    });
  });
});

// ---------------------------------------------------------------------------
// 8. 필수 필드 존재 확인
// ---------------------------------------------------------------------------

describe('필수 필드 — id / title / when / specialty', () => {
  NIGHT_SHIFT_PROTOCOLS.forEach((protocol) => {
    test(`"${protocol.id}" — 필수 필드 존재`, () => {
      expect(protocol.id.trim().length).toBeGreaterThan(0);
      expect(protocol.title.trim().length).toBeGreaterThan(0);
      expect(protocol.titleEn.trim().length).toBeGreaterThan(0);
      expect(protocol.when.trim().length).toBeGreaterThan(0);
      expect(protocol.specialty).toBeTruthy();
    });
  });
});

// ---------------------------------------------------------------------------
// 9. Lookup helpers
// ---------------------------------------------------------------------------

describe('getProtocolsBySpecialty', () => {
  test('내과 (im) 5개 반환', () => {
    const result = getProtocolsBySpecialty('im');
    expect(result.length).toBe(5);
    result.forEach((p) => expect(p.specialty).toBe('im'));
  });

  test('마취통증의학과 (anes) 5개 반환', () => {
    const result = getProtocolsBySpecialty('anes');
    expect(result.length).toBe(5);
  });

  test('9개 분과 모두 5개씩', () => {
    SPECIALTY_ORDER.forEach((specialty) => {
      expect(getProtocolsBySpecialty(specialty).length).toBe(5);
    });
  });
});

describe('getProtocolById', () => {
  test('존재하는 ID 반환', () => {
    const result = getProtocolById('im-hyperkalemia');
    expect(result).toBeDefined();
    expect(result!.title).toBe('고칼륨혈증');
  });

  test('없는 ID → undefined', () => {
    const result = getProtocolById('nonexistent-id');
    expect(result).toBeUndefined();
  });
});

describe('getProtocolsByUrgency', () => {
  test('critical 프로토콜이 1개 이상', () => {
    const result = getProtocolsByUrgency('critical');
    expect(result.length).toBeGreaterThan(0);
    result.forEach((p) => expect(p.urgency).toBe('critical'));
  });

  test('high 프로토콜이 1개 이상', () => {
    const result = getProtocolsByUrgency('high');
    expect(result.length).toBeGreaterThan(0);
  });

  test('moderate 프로토콜이 1개 이상', () => {
    const result = getProtocolsByUrgency('moderate');
    expect(result.length).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// 10. SPECIALTY_ORDER 완전성
// ---------------------------------------------------------------------------

describe('SPECIALTY_ORDER', () => {
  test('9개 분과 포함', () => {
    expect(SPECIALTY_ORDER.length).toBe(9);
  });

  test('NIGHT_SHIFT_SPECIALTIES 키와 일치', () => {
    const specialtyKeys = Object.keys(NIGHT_SHIFT_SPECIALTIES);
    SPECIALTY_ORDER.forEach((key) => {
      expect(specialtyKeys).toContain(key);
    });
  });
});

// ---------------------------------------------------------------------------
// 11. relatedGuidelineKeywords — 빈 배열 또는 유효한 문자열
// ---------------------------------------------------------------------------

describe('relatedGuidelineKeywords — 유효성', () => {
  NIGHT_SHIFT_PROTOCOLS.forEach((protocol) => {
    test(`"${protocol.id}" — 키워드 배열이 정의됨`, () => {
      expect(Array.isArray(protocol.relatedGuidelineKeywords)).toBe(true);
    });
  });
});

// ---------------------------------------------------------------------------
// 12. tips — 1-2개 항목
// ---------------------------------------------------------------------------

describe('tips — 1-3개 항목', () => {
  NIGHT_SHIFT_PROTOCOLS.forEach((protocol) => {
    test(`"${protocol.id}" — tips 1개 이상`, () => {
      expect(protocol.tips.length).toBeGreaterThanOrEqual(1);
    });

    test(`"${protocol.id}" — tips 최대 3개 이하`, () => {
      expect(protocol.tips.length).toBeLessThanOrEqual(3);
    });
  });
});
